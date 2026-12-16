export {};

const issuer = "https://example.clavixid.com";

const start = await fetch(`${issuer}/device_authorization`, {
  method: "POST",
  body: new URLSearchParams({
    client_id: "living-room-tv",
    scope: "openid email",
  }),
}).then((response) => response.json());

console.log(`Go to ${start.verification_uri} and enter ${start.user_code}`);

let interval = start.interval as number;
while (true) {
  await new Promise((resolve) => setTimeout(resolve, interval * 1000));
  const response = await fetch(`${issuer}/token`, {
    method: "POST",
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:device_code",
      device_code: start.device_code,
      client_id: "living-room-tv",
    }),
  });
  const body = await response.json();
  if (response.ok) break; // body.access_token
  if (body.error === "slow_down") interval += 5;
  else if (body.error !== "authorization_pending") throw new Error(body.error);
}
