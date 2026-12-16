import { createRemoteJWKSet, jwtVerify } from "jose";
import { ISSUER } from "./reference-common";

/** The keys are cached by the set and refetched when a `kid` is unknown. */
const keys = createRemoteJWKSet(new URL(`${ISSUER}/jwks.json`));

/** Verifies an ID token or an access token signed by the tenant. */
export async function verify(token: string, audience: string) {
  const { payload } = await jwtVerify(token, keys, {
    issuer: ISSUER,
    audience,
    algorithms: ["ES256"],
  });
  return payload;
}
