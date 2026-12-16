import { ISSUER } from "./reference-common";

export interface AuthorizationServerMetadata {
  issuer: string;
  authorization_endpoint: string;
  token_endpoint: string;
  jwks_uri: string;
  pushed_authorization_request_endpoint?: string;
  device_authorization_endpoint?: string;
  revocation_endpoint?: string;
  userinfo_endpoint?: string;
  end_session_endpoint?: string;
  grant_types_supported: string[];
  dpop_signing_alg_values_supported?: string[];
}

/** `document` is `openid-configuration` (OpenID Connect) or `oauth-authorization-server` (OAuth). */
export async function fetchMetadata(
  document: "openid-configuration" | "oauth-authorization-server",
): Promise<AuthorizationServerMetadata> {
  const response = await fetch(`${ISSUER}/.well-known/${document}`);
  if (!response.ok) throw new Error(`discovery answered ${response.status}`);
  const metadata = (await response.json()) as AuthorizationServerMetadata;
  if (metadata.issuer !== ISSUER) throw new Error("another issuer answered");
  return metadata;
}
