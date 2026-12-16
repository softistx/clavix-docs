// The values every request of "What goes over the wire" uses. Examples import published packages only.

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
export const basic = (client: Client): string =>
  `Basic ${btoa(`${client.clientId}:${client.clientSecret}`)}`;
