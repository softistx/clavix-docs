import { ISSUER } from "./reference-common";

/** A browser navigation: redirect the user's browser here. */
export function endSessionUrl(idToken: string, state: string): string {
  const url = new URL(`${ISSUER}/end-session`);
  url.searchParams.set("id_token_hint", idToken);
  url.searchParams.set("client_id", "CLIENT_ID");
  url.searchParams.set(
    "post_logout_redirect_uri",
    "https://app.example.com/signed-out",
  );
  url.searchParams.set("state", state);
  return url.toString();
}
