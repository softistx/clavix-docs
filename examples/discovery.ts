// The quickstart's discovery snippet, compiled so it never drifts from the API
// it shows. Examples import published packages only.
export async function discover(issuer: string) {
  const response = await fetch(`${issuer}/.well-known/openid-configuration`);
  if (!response.ok) throw new Error(`Discovery failed: ${response.status}`);
  return (await response.json()) as {
    issuer: string;
    authorization_endpoint: string;
    token_endpoint: string;
  };
}
