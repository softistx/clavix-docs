import {
  generateDpopKey,
  signDpopProof,
} from "@softistx/alxia-react-router/oidc";

async function exchange(client: Client, code: string, verifier: string) {
  const key = await generateDpopKey(); // one key per sign-in, kept with the session

  let nonce: string | undefined;
  for (let attempt = 0; attempt < 2; attempt++) {
    const proof = await signDpopProof(key, {
      method: "POST",
      url: `${client.issuer}/token`,
      nonce,
    });
    const response = await fetch(`${client.issuer}/token`, {
      method: "POST",
      headers: {
        authorization: basic(client),
        "content-type": "application/x-www-form-urlencoded",
        dpop: proof,
      },
      body: new URLSearchParams({
        grant_type: "authorization_code",
        code,
        redirect_uri: client.redirectUri,
        code_verifier: verifier,
      }),
    });
    nonce = response.headers.get("dpop-nonce") ?? undefined;
    if (response.ok) return await response.json(); // access_token, id_token, ...
    if (nonce === undefined)
      throw new Error(`token answered ${response.status}`);
  }
  throw new Error("the DPoP nonce was refused twice");
}

// Not shown on the page.
import { basic, type Client } from "./client";
