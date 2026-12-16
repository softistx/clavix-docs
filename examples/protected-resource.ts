export interface ProtectedResourceMetadata {
  resource: string;
  authorization_servers: string[];
  scopes_supported?: string[];
  bearer_methods_supported?: string[];
  dpop_signing_alg_values_supported?: string[];
  dpop_bound_access_tokens_required?: boolean;
}

/** Finds the metadata URL in the `WWW-Authenticate` challenge of a 401. */
export function metadataUrlOf(challenge: string): string | undefined {
  return /resource_metadata="([^"]+)"/.exec(challenge)?.[1];
}

/** Calls the resource with no token, then follows its challenge to the document. */
export async function discoverResource(
  resourceUrl: string,
): Promise<ProtectedResourceMetadata> {
  const refused = await fetch(resourceUrl);
  const url = metadataUrlOf(refused.headers.get("www-authenticate") ?? "");
  if (url === undefined) throw new Error("the resource names no metadata");
  const response = await fetch(url);
  if (!response.ok) throw new Error(`metadata answered ${response.status}`);
  return (await response.json()) as ProtectedResourceMetadata;
}
