import { type OidcClient, OidcError } from "@softistx/alxia-react-router/oidc";

/** A client whose `requireOidcUser` answers 503 when Clavix cannot refresh an ended session. */
export function outageAs503(client: OidcClient): OidcClient {
  return {
    ...client,
    async requireOidcUser(request) {
      try {
        return await client.requireOidcUser(request);
      } catch (error) {
        if (!(error instanceof OidcError) || !error.transient) throw error;
        throw new Response(null, { status: 503 });
      }
    },
  };
}
