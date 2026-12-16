import { signOutRoute } from "@softistx/alxia-react-router/oidc";
import { oidc } from "../oidc.server";

const route = signOutRoute(oidc);
export const action = route.action;
export const loader = route.loader;
