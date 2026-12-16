import { createRemoteJWKSet, errors, jwtVerify } from "jose";

const issuer = "https://example.clavixid.com";
const clientId = "web-app";
const keys = createRemoteJWKSet(new URL(`${issuer}/jwks.json`));

/** How long a `jti` is remembered, in seconds: longer than a logout token lives. */
const TTL = 300;

/** The one event a logout token must name (OpenID Connect Back-Channel Logout 1.0). */
const EVENT = "http://schemas.openid.net/event/backchannel-logout";

/** Verify a logout token, then end the sessions it names. `firstUse` answers true the first time it sees a `jti`; `endSessions` must be idempotent. */
export async function receiveLogout(
  request: Request,
  firstUse: (jti: string, ttlSeconds: number) => Promise<boolean>,
  endSessions: (who: { sub?: string; sid?: string }) => Promise<void>,
): Promise<Response> {
  const form = await request.formData();
  const logoutToken = form.get("logout_token");
  if (typeof logoutToken !== "string")
    return new Response(null, { status: 400 });
  try {
    const { payload } = await jwtVerify(logoutToken, keys, {
      issuer, // iss: your tenant
      audience: clientId, // aud: your client
      typ: "logout+jwt", // never an ID token or an access token
      algorithms: ["ES256"],
      requiredClaims: ["iat", "exp", "jti", "events"],
    });
    const events = payload.events as Record<string, unknown> | undefined;
    if (events === undefined || !(EVENT in events))
      throw new errors.JWTClaimValidationFailed(
        "no logout event",
        payload,
        "events",
      );
    if ("nonce" in payload)
      throw new errors.JWTClaimValidationFailed(
        "a logout token has no nonce",
        payload,
        "nonce",
      );
    const sid = typeof payload.sid === "string" ? payload.sid : undefined;
    if (sid === undefined && payload.sub === undefined)
      throw new errors.JWTClaimValidationFailed(
        "neither sid nor sub",
        payload,
        "sub",
      );
    // End the sessions first, record the jti after: a retry of a failed delivery must still end them.
    await endSessions({ sub: payload.sub, sid });
    await firstUse(payload.jti as string, TTL);
    return new Response(null, { status: 200 });
  } catch (error) {
    // Keys unreachable: not the token's fault, answer 503 so Clavix retries.
    if (
      error instanceof TypeError ||
      (error instanceof errors.JOSEError &&
        ["ERR_JWKS_TIMEOUT", "ERR_JWKS_INVALID", "ERR_JOSE_GENERIC"].includes(
          error.code,
        ))
    )
      return new Response(null, { status: 503 });
    if (error instanceof errors.JOSEError)
      return new Response(null, { status: 400 });
    throw error; // your store is down: let Clavix retry
  }
}
