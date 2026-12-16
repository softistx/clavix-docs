import { ISSUER, type OAuthErrorBody, readJson } from "./reference-common";
import type { TokenResponse } from "./token";

export interface DeviceAuthorization {
  device_code: string;
  user_code: string;
  verification_uri: string;
  verification_uri_complete?: string;
  expires_in: number;
  interval: number;
}

export function startDevice(): Promise<DeviceAuthorization> {
  return fetch(`${ISSUER}/device_authorization`, {
    method: "POST",
    body: new URLSearchParams({
      client_id: "living-room-tv",
      scope: "openid email",
    }),
  }).then((response) => readJson<DeviceAuthorization>(response));
}

/** Polls until the user decides, honouring `interval` and `slow_down`. */
export async function pollDevice(
  start: DeviceAuthorization,
): Promise<TokenResponse> {
  let interval = start.interval;
  for (;;) {
    await new Promise((resolve) => setTimeout(resolve, interval * 1000));
    const response = await fetch(`${ISSUER}/token`, {
      method: "POST",
      body: new URLSearchParams({
        grant_type: "urn:ietf:params:oauth:grant-type:device_code",
        device_code: start.device_code,
        client_id: "living-room-tv",
      }),
    });
    if (response.ok) return (await response.json()) as TokenResponse;
    const { error } = (await response.json()) as OAuthErrorBody;
    if (error === "slow_down") interval += 5;
    else if (error !== "authorization_pending") throw new Error(error);
  }
}
