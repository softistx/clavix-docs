import { basicAuth, ISSUER, readJson } from "./reference-common";

export interface PushedRequest {
  request_uri: string;
  expires_in: number;
}

/** Pushes an authorization request; the answer is `201` with a `request_uri`. */
export async function pushAuthorizationRequest(
  clientId: string,
  clientSecret: string,
  codeChallenge: string,
  state: string,
): Promise<PushedRequest> {
  const response = await fetch(`${ISSUER}/par`, {
    method: "POST",
    headers: { authorization: basicAuth(clientId, clientSecret) },
    body: new URLSearchParams({
      response_type: "code",
      redirect_uri: "https://app.example.com/auth/callback",
      scope: "openid profile email offline_access",
      state,
      code_challenge: codeChallenge,
      code_challenge_method: "S256",
    }),
  });
  return readJson<PushedRequest>(response);
}
