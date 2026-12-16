import { basicAuth, ISSUER, readJson } from "./reference-common";

export interface TokenResponse {
  access_token: string;
  token_type: "Bearer" | "DPoP";
  expires_in: number;
  scope?: string;
  refresh_token?: string;
  id_token?: string;
}

/** Posts a form to the token endpoint, with or without client authentication. */
async function token(
  form: Record<string, string>,
  client?: { id: string; secret: string },
): Promise<TokenResponse> {
  const response = await fetch(`${ISSUER}/token`, {
    method: "POST",
    headers: client
      ? { authorization: basicAuth(client.id, client.secret) }
      : {},
    body: new URLSearchParams(form),
  });
  return readJson<TokenResponse>(response);
}

const CLIENT = { id: "CLIENT_ID", secret: "CLIENT_SECRET" };

export const exchangeCode = (code: string, verifier: string) =>
  token(
    {
      grant_type: "authorization_code",
      code,
      redirect_uri: "https://app.example.com/auth/callback",
      code_verifier: verifier,
    },
    CLIENT,
  );

export const refresh = (refreshToken: string) =>
  token({ grant_type: "refresh_token", refresh_token: refreshToken }, CLIENT);

export const machineToken = () =>
  token(
    {
      grant_type: "client_credentials",
      resource: "https://api.example.com",
      scope: "reports:read",
    },
    CLIENT,
  );

export const deviceToken = (deviceCode: string) =>
  token({
    grant_type: "urn:ietf:params:oauth:grant-type:device_code",
    device_code: deviceCode,
    client_id: "living-room-tv",
  });

export const delegatedToken = (subjectToken: string) =>
  token(
    {
      grant_type: "urn:ietf:params:oauth:grant-type:token-exchange",
      subject_token: subjectToken,
      subject_token_type: "urn:ietf:params:oauth:token-type:access_token",
      resource: "https://api.example.com",
    },
    CLIENT,
  );
