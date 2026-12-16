// What the BFF sends to Clavix, step by step, compiled so it never drifts from the
// packages it shows. Examples import published packages only.
import {
  type DpopKey,
  generateDpopKey,
  signDpopProof,
} from "@softistx/alxia-react-router/oidc";

/** A confidential client registered with PAR and DPoP required. */
export interface Client {
  /** Your tenant's issuer, e.g. `https://example.clavixid.com`. */
  issuer: string;
  clientId: string;
  clientSecret: string;
  redirectUri: string;
}

const base64url = (bytes: Uint8Array): string =>
  btoa(String.fromCharCode(...bytes))
    .replaceAll("+", "-")
    .replaceAll("/", "_")
    .replaceAll("=", "");

/** A random URL-safe string: the PKCE verifier, `state` and `nonce`. */
export const randomString = (): string =>
  base64url(crypto.getRandomValues(new Uint8Array(32)));

/** The PKCE challenge: the base64url SHA-256 of the verifier (`S256`). */
export async function challengeOf(verifier: string): Promise<string> {
  const digest = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(verifier),
  );
  return base64url(new Uint8Array(digest));
}

/** A confidential client authenticates with HTTP Basic (`client_secret_basic`). */
const basic = (client: Client): string =>
  `Basic ${btoa(`${client.clientId}:${client.clientSecret}`)}`;

/** Push the authorization request. Keep `verifier`, `state` and `nonce` for the callback. */
export async function push(client: Client) {
  const verifier = randomString();
  const state = randomString();
  const nonce = randomString();
  const response = await fetch(`${client.issuer}/par`, {
    method: "POST",
    headers: {
      authorization: basic(client),
      "content-type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({
      response_type: "code",
      redirect_uri: client.redirectUri,
      scope: "openid profile email offline_access",
      state,
      nonce,
      code_challenge: await challengeOf(verifier),
      code_challenge_method: "S256",
    }),
  });
  if (response.status !== 201)
    throw new Error(`PAR answered ${response.status}`);
  const pushed = (await response.json()) as {
    request_uri: string;
    expires_in: number;
  };
  return { requestUri: pushed.request_uri, verifier, state, nonce };
}

/** The address to send the browser to: the request itself stays at Clavix. */
export const authorizeUrl = (client: Client, requestUri: string): string =>
  `${client.issuer}/authorize?${new URLSearchParams({
    client_id: client.clientId,
    request_uri: requestUri,
  })}`;

/**
 * One request with a DPoP proof. The first request of a session is answered with a
 * `DPoP-Nonce` header (400 at the token endpoint, 401 at userinfo): sign a new proof
 * with that nonce and retry once.
 */
async function withProof(
  key: DpopKey,
  url: string,
  init: RequestInit & { method: string },
  headers: Record<string, string>,
  accessToken?: string,
): Promise<Response> {
  let nonce: string | undefined;
  for (let attempt = 0; attempt < 2; attempt++) {
    const proof = await signDpopProof(key, {
      method: init.method,
      url,
      accessToken,
      nonce,
    });
    const response = await fetch(url, {
      ...init,
      headers: { ...headers, dpop: proof },
    });
    nonce = response.headers.get("dpop-nonce") ?? undefined;
    if (response.ok || nonce === undefined) return response;
  }
  throw new Error("the DPoP nonce was refused twice");
}

/** What the token endpoint answers. */
export interface Tokens {
  access_token: string;
  token_type: string;
  expires_in: number;
  id_token: string;
  refresh_token?: string;
}

/** Exchange the code, with the PKCE verifier and a DPoP proof. */
export async function exchange(
  client: Client,
  key: DpopKey,
  code: string,
  verifier: string,
): Promise<Tokens> {
  const response = await withProof(
    key,
    `${client.issuer}/token`,
    {
      method: "POST",
      body: new URLSearchParams({
        grant_type: "authorization_code",
        code,
        redirect_uri: client.redirectUri,
        code_verifier: verifier,
      }),
    },
    {
      authorization: basic(client),
      "content-type": "application/x-www-form-urlencoded",
    },
  );
  if (!response.ok) throw new Error(`token answered ${response.status}`);
  return (await response.json()) as Tokens;
}

/** Read the user at the userinfo endpoint, with the access token and a proof of its key. */
export async function userinfo(
  client: Client,
  key: DpopKey,
  accessToken: string,
): Promise<Record<string, unknown>> {
  const response = await withProof(
    key,
    `${client.issuer}/userinfo`,
    { method: "GET" },
    { authorization: `DPoP ${accessToken}` },
    accessToken,
  );
  if (!response.ok) throw new Error(`userinfo answered ${response.status}`);
  return (await response.json()) as Record<string, unknown>;
}

/** The whole sequence, as a script would run it (the browser step is yours). */
export async function signIn(
  client: Client,
  code: (url: string) => Promise<string>,
) {
  const key = await generateDpopKey();
  const { requestUri, verifier } = await push(client);
  const returned = await code(authorizeUrl(client, requestUri));
  const tokens = await exchange(client, key, returned, verifier);
  return userinfo(client, key, tokens.access_token);
}
