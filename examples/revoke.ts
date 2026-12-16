import { basicAuth, ISSUER } from "./reference-common";

/** RFC 7009: `200` with an empty body, also for a token that is unknown. */
export async function revoke(refreshToken: string): Promise<void> {
  const response = await fetch(`${ISSUER}/revoke`, {
    method: "POST",
    headers: { authorization: basicAuth("CLIENT_ID", "CLIENT_SECRET") },
    body: new URLSearchParams({
      token: refreshToken,
      token_type_hint: "refresh_token",
    }),
  });
  if (!response.ok) throw new Error(`revocation refused: ${response.status}`);
}
