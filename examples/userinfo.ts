import { ISSUER, readJson } from "./reference-common";

export interface UserInfo {
  sub: string;
  name?: string;
  email?: string;
  email_verified?: boolean;
  roles?: string[];
}

/** A Bearer access token (a tenant that does not require DPoP). */
export async function userinfo(accessToken: string): Promise<UserInfo> {
  const response = await fetch(`${ISSUER}/userinfo`, {
    headers: { authorization: `Bearer ${accessToken}` },
  });
  return readJson<UserInfo>(response);
}
