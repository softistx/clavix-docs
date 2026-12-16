import { callbackRoute } from "@softistx/alxia-react-router/oidc";
import { oidc } from "../oidc.server";

export const loader = callbackRoute(oidc, {
  errorPath: "/sign-in/failed",
}).loader;
