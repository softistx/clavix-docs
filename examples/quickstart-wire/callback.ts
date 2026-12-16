import { createRemoteJWKSet, jwtVerify } from "jose";

async function verifySignIn(
  client: Client,
  saved: Saved,
  returned: URLSearchParams,
  idToken: string,
) {
  if (returned.get("state") !== saved.state) throw new Error("state mismatch");

  const keys = createRemoteJWKSet(new URL(`${client.issuer}/jwks.json`));
  const { payload } = await jwtVerify(idToken, keys, {
    issuer: client.issuer,
    audience: client.clientId,
    algorithms: ["ES256"],
  });
  if (payload.nonce !== saved.nonce) throw new Error("nonce mismatch");
  return payload; // `sub` is the user's stable id
}

// Not shown on the page.
import type { Client } from "./client";

/** What you kept at step 1, in a sealed cookie or a server-side session. */
interface Saved {
  state: string;
  nonce: string;
}
