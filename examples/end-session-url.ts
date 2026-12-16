function endSessionUrl(idToken: string, state: string): string {
  const url = new URL("https://example.clavixid.com/end-session");
  url.searchParams.set("id_token_hint", idToken); // the ID token you got at sign-in
  url.searchParams.set("client_id", "web-app");
  url.searchParams.set(
    "post_logout_redirect_uri",
    "https://app.example.com/signed-out",
  );
  url.searchParams.set("state", state); // given back on the redirect
  return url.toString();
}

// In a route handler: send the browser there.
export function signOut(idToken: string, state: string): Response {
  return Response.redirect(endSessionUrl(idToken, state), 302);
}
