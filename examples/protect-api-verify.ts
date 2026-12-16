import { errors, type JWTPayload, type JWTVerifyGetKey, jwtVerify } from "jose";

/** What the resource server knows about Clavix: the tenant's issuer and its own Resource URI. */
export interface Trust {
  /** The tenant's issuer, e.g. `https://example.clavixid.com` (no trailing slash). */
  issuer: string;
  /** The Resource's `uri` in Clavix: the `aud` every accepted token carries. */
  resource: string;
}

/** The `Authorization` scheme a token arrived under. */
export type Scheme = "Bearer" | "DPoP";

/**
 * Step 2: verify the access token. Throws a `jose` error when anything is wrong. A token
 * bound to a key (`cnf`) is valid under `DPoP` only, and a `DPoP` token must be bound.
 */
export async function verifyAccessToken(
  token: string,
  keys: JWTVerifyGetKey,
  trust: Trust,
  scheme: Scheme = "Bearer",
): Promise<JWTPayload> {
  const { payload } = await jwtVerify(token, keys, {
    issuer: trust.issuer,
    audience: trust.resource,
    algorithms: ["ES256"],
    typ: "at+jwt",
    clockTolerance: 5,
  });
  if (payload.sub === undefined)
    throw new errors.JWTInvalid("the token has no sub");
  if (scheme === "Bearer" && payload.cnf !== undefined)
    throw new errors.JWTInvalid("a DPoP-bound token is not a Bearer token");
  if (scheme === "DPoP" && payload.cnf === undefined)
    throw new errors.JWTInvalid("the token is not DPoP-bound");
  return payload;
}

/** The `WWW-Authenticate` value of a refused token (RFC 6750). */
export const challenge = (
  error: "invalid_token" | "insufficient_scope" | "invalid_dpop_proof",
  scope?: string,
  scheme: Scheme = "Bearer",
) =>
  scope === undefined
    ? `${scheme} error="${error}"`
    : `${scheme} error="${error}", scope="${scope}"`;

/** A token that fails verification is the caller's 401; an issuer you cannot reach is your 503. */
export function failure(error: unknown, scheme: Scheme = "Bearer"): Response {
  if (error instanceof errors.JOSEError) {
    const issuerDown = [
      "ERR_JWKS_TIMEOUT",
      "ERR_JWKS_INVALID",
      "ERR_JOSE_GENERIC",
    ].includes(error.code);
    if (issuerDown) {
      return new Response(null, {
        status: 503,
        headers: { "retry-after": "5" },
      });
    }
    return new Response(null, {
      status: 401,
      headers: {
        "www-authenticate": challenge("invalid_token", undefined, scheme),
      },
    });
  }
  if (error instanceof TypeError) {
    // A network failure while fetching the keys.
    return new Response(null, { status: 503, headers: { "retry-after": "5" } });
  }
  throw error;
}
