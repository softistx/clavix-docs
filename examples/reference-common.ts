/** The issuer of a tenant: `example` stands for your tenant's slug. */
export const ISSUER = "https://example.clavixid.com";

/** The error body of every OAuth endpoint (RFC 6749 section 5.2). */
export interface OAuthErrorBody {
  error: string;
  error_description?: string;
}

/** `client_secret_basic`: the id and the secret form-urlencoded, then Basic. */
export function basicAuth(clientId: string, clientSecret: string): string {
  const encode = (value: string) =>
    encodeURIComponent(value).replace(/%20/g, "+");
  return `Basic ${btoa(`${encode(clientId)}:${encode(clientSecret)}`)}`;
}

/** Throws the endpoint's refusal as an Error whose message is the error code. */
export async function readJson<T>(response: Response): Promise<T> {
  const body: unknown = await response.json();
  if (!response.ok) {
    const refusal = body as OAuthErrorBody;
    throw new Error(
      `${response.status} ${refusal.error}: ${refusal.error_description ?? ""}`,
    );
  }
  return body as T;
}
