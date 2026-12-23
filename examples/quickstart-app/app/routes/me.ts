import { oidc } from "../oidc.server";

export async function loader({ request }: { request: Request }) {
  // Redirects to the sign-in route when nobody is signed in (503 in an outage).
  const user = await oidc.requireOidcUser(request);
  const { sub, name, email, picture } = user.claims;
  // `headers` holds a Set-Cookie when the tokens were just refreshed: always send it.
  return Response.json(
    { sub, name, email, picture },
    { headers: user.headers },
  );
}
