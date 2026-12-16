import { signInRoute } from "@softistx/alxia-react-router/oidc";
import { oidc } from "../oidc.server";

export const loader = signInRoute(oidc).loader;
