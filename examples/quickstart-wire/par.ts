/** Step 1: push the authorization request. Keep `verifier`, `state` and `nonce` for the callback. */
async function push(
  client: Client,
  state: string,
  nonce: string,
  verifier: string,
): Promise<string> {
  const response = await fetch(`${client.issuer}/par`, {
    method: "POST",
    headers: {
      authorization: basic(client), // Basic base64(client_id:client_secret)
      "content-type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({
      response_type: "code",
      redirect_uri: client.redirectUri,
      scope: "openid profile email offline_access",
      state,
      nonce,
      code_challenge: await challengeOf(verifier), // base64url(SHA-256(verifier))
      code_challenge_method: "S256",
    }),
  });
  if (response.status !== 201)
    throw new Error(`PAR answered ${response.status}`);
  const { request_uri } = await response.json();
  return request_uri;
}

// Not shown on the page.
import { basic, type Client, challengeOf } from "./client";
