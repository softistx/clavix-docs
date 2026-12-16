import { dpopFetch } from "@softistx/alxia-react-router/oidc";

const user = await oidc.requireOidcUser(request);
// Signs the proof, retries once on a new nonce and refreshes the token when due.
const response = await dpopFetch(
  oidc,
  user,
)("https://example.clavixid.com/userinfo");
const claims = await response.json();

// Stand-ins for what a route provides (not shown on the page).
import { oidc } from "./oidc.server";

declare const request: Request;
