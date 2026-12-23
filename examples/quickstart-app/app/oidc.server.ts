declare const process: { env: Record<string, string | undefined> };

import { oidcClient } from "@softistx/alxia-react-router/oidc";
import { outageAs503 } from "./outage.server";

const client = oidcClient({
  issuer: "https://example.clavixid.com",
  clientId: process.env.CLIENT_ID!,
  clientSecret: process.env.CLIENT_SECRET!,
  redirectUri: "https://app.example.com/auth/callback",
  postLogoutRedirectUri: "https://app.example.com/signed-out",
  scopes: ["openid", "profile", "email", "offline_access"],
  par: "always", // push the authorization request to /par
  dpop: {}, // a key per sign-in; proofs on the token requests
  revokeOnLogout: true, // revoke the tokens at sign-out
  secret: process.env.SESSION_SECRET!, // 32 characters or more, from your secret store
  secure: process.env.NODE_ENV === "production", // `__Host-` cookies when true
  name: "app-session",
  signInPath: "/auth/sign-in",
});

export const oidc = outageAs503(client);
