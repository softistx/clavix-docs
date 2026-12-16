import {
  calculateJwkThumbprint,
  decodeProtectedHeader,
  EmbeddedJWK,
  errors,
  type JWTPayload,
  jwtVerify,
} from "jose";

/** What the API knows about one request, to check a DPoP proof against it. */
export interface DpopRequest {
  method: string;
  /** The public URL the client called, query and fragment left out. */
  url: string;
  /** The access token, as sent after the `DPoP` scheme. */
  token: string;
  /** The value of the single `DPoP` header. */
  proof: string;
  /** The `cnf.jkt` claim of the verified access token. */
  jkt: string | undefined;
}

/** A URL as RFC 9449 section 4.3 compares it: no query, no fragment. */
const htuOf = (value: unknown): string | undefined => {
  if (typeof value !== "string") return undefined;
  try {
    const { origin, pathname } = new URL(value);
    return `${origin}${pathname}`;
  } catch {
    return undefined;
  }
};

/** The base64url SHA-256 of the access token: the proof's `ath` claim. */
export async function athOf(token: string): Promise<string> {
  const digest = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(token),
  );
  return btoa(String.fromCharCode(...new Uint8Array(digest)))
    .replaceAll("+", "-")
    .replaceAll("/", "_")
    .replaceAll("=", "");
}

const mismatch = (payload: JWTPayload, claim: string) =>
  new errors.JWTClaimValidationFailed(
    "the proof does not match this call",
    payload,
    claim,
    "check_failed",
  );

/** A proof is accepted from `iat` up to this age, with `CLOCK_TOLERANCE` of skew either way. */
const MAX_PROOF_AGE = 60;
const CLOCK_TOLERANCE = 5;
/** A `jti` stays remembered for the whole acceptance window: MAX_PROOF_AGE + 2 x CLOCK_TOLERANCE = 70 s. */
const JTI_TTL = MAX_PROOF_AGE + 2 * CLOCK_TOLERANCE;

/**
 * Check the proof of one call (RFC 9449 section 4.3 and 7). `firstUse` answers true the
 * first time it sees a `jti`: back it with a store shared by every instance.
 */
export async function verifyDpopProof(
  request: DpopRequest,
  firstUse: (jti: string, ttlSeconds: number) => Promise<boolean>,
): Promise<JWTPayload> {
  if (request.jkt === undefined)
    throw new errors.JWTInvalid("the access token is not DPoP-bound");
  const { payload } = await jwtVerify(request.proof, EmbeddedJWK, {
    typ: "dpop+jwt",
    algorithms: ["ES256", "EdDSA"],
    maxTokenAge: MAX_PROOF_AGE,
    clockTolerance: CLOCK_TOLERANCE,
    requiredClaims: ["htm", "htu", "iat", "jti", "ath"],
  });
  if (payload.htm !== request.method) throw mismatch(payload, "htm");
  const htu = htuOf(payload.htu);
  if (htu === undefined || htu !== htuOf(request.url))
    throw mismatch(payload, "htu");
  if (payload.ath !== (await athOf(request.token)))
    throw mismatch(payload, "ath");
  // The token is bound to the key that signed the proof, not to any key.
  const { jwk } = decodeProtectedHeader(request.proof);
  if (jwk === undefined || request.jkt !== (await calculateJwkThumbprint(jwk)))
    throw mismatch(payload, "cnf");
  if (typeof payload.jti !== "string") throw mismatch(payload, "jti");
  if (!(await firstUse(payload.jti, JTI_TTL)))
    throw new errors.JWTInvalid("the proof was already used");
  return payload;
}
