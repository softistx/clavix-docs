// The quickstart's BFF, compiled so it never drifts from the package it shows.
// Examples import published packages only.
import {
  callbackRoute,
  dpopFetch,
  type OidcClient,
  oidcClient,
  signInRoute,
  signOutRoute,
} from "@softistx/alxia-react-router/oidc";
import { outageAs503 } from "./quickstart-app/app/outage.server";

/** What the application reads from its environment (never committed). */
export interface AppEnv {
  /** Your tenant's issuer, e.g. `https://example.clavixid.com`. */
  issuer: string;
  clientId: string;
  clientSecret: string;
  /** 32 characters or more; seals the session cookie. */
  sessionSecret: string;
  /** Your application's public origin, e.g. `https://app.example.com`. */
  appOrigin: string;
  /** True behind HTTPS (always, outside local development). */
  secure: boolean;
}

/** Step 3: the relying party, with PAR, DPoP and PKCE (always on). */
export function createOidc(env: AppEnv): OidcClient {
  const client = oidcClient({
    issuer: env.issuer,
    clientId: env.clientId,
    clientSecret: env.clientSecret,
    redirectUri: `${env.appOrigin}/auth/callback`,
    postLogoutRedirectUri: `${env.appOrigin}/signed-out`,
    scopes: ["openid", "profile", "email", "offline_access"],
    par: "always", // push the authorization request to /par
    dpop: {}, // a key per sign-in; proofs on the token requests
    revokeOnLogout: true, // revoke the tokens at sign-out
    secret: env.sessionSecret,
    secure: env.secure,
    name: "app-session",
    signInPath: "/auth/sign-in",
  });
  return outageAs503(client);
}

/** The three route modules: each file of `app/routes/` exports one of these. */
export function authRoutes(oidc: OidcClient) {
  return {
    signIn: signInRoute(oidc), // export const loader = signIn.loader
    callback: callbackRoute(oidc, { errorPath: "/sign-in/failed" }), // loader
    signOut: signOutRoute(oidc), // export const action and loader
  };
}

/** Step 4: the user, from the ID token's claims. */
export async function whoAmI(
  oidc: OidcClient,
  request: Request,
): Promise<Response> {
  // Redirects to the sign-in route when nobody is signed in (503 in an outage).
  const user = await oidc.requireOidcUser(request);
  const { sub, name, email, picture } = user.claims;
  return Response.json(
    { sub, name, email, picture },
    { headers: user.headers },
  );
}

/** Step 4, the other way: ask the userinfo endpoint, as the user, with a DPoP proof. */
export async function userinfo(
  oidc: OidcClient,
  issuer: string,
  request: Request,
): Promise<Response> {
  const user = await oidc.requireOidcUser(request);
  const response = await dpopFetch(oidc, user)(`${issuer}/userinfo`);
  return Response.json(await response.json(), { headers: user.headers });
}
