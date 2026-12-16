declare const process: { env: Record<string, string | undefined> };

import { oidcClient } from "@softistx/alxia-react-router/oidc";

export const oidc = oidcClient({
  issuer: "https://example.clavixid.com",
  clientId: process.env.CLIENT_ID!,
  clientSecret: process.env.CLIENT_SECRET!,
  redirectUri: "https://app.example.com/auth/callback",
  scopes: ["openid", "profile", "email", "offline_access", "invoices:read"],
  // RFC 8707: the API's resource, on the authorization request, the code
  // exchange and the refresh. Without it the issuer picks its userinfo resource.
  authorizationParams: { resource: "https://api.example.com" },
  tokenParams: { resource: "https://api.example.com" },
  par: "always", // push the authorization request to /par
  dpop: {}, // a key per sign-in; proofs on the token requests
  secret: process.env.SESSION_SECRET!,
  secure: process.env.NODE_ENV === "production",
  name: "app-session",
  signInPath: "/auth/sign-in",
  revokeOnLogout: true, // RFC 7009 at sign-out
});
