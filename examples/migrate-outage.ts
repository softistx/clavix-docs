import { OidcError } from "@softistx/alxia-react-router/oidc";

/** Runs a session read or a call as the user: Clavix unable to refresh it is a 503. */
export async function orUnavailable<T>(run: () => Promise<T>): Promise<T> {
  try {
    return await run();
  } catch (error) {
    if (!(error instanceof OidcError) || !error.transient) throw error;
    throw new Response(null, { status: 503 });
  }
}

const viewer = await orUnavailable(() => clavix.viewer(request, viewerOf));

// Stand-ins for the application's own parts (not shown on the page).
import { clavix } from "./migrate-routes";

declare const request: Request;
declare function viewerOf(send: unknown): Promise<{ id: string } | null>;
