export {};

declare const process: { env: Record<string, string | undefined> };
const response = await fetch("https://example.clavixid.com/token", {
  method: "POST",
  headers: {
    authorization: `Basic ${btoa(`agent:${process.env.SECRET}`)}`,
    "content-type": "application/x-www-form-urlencoded",
  },
  body: new URLSearchParams({
    grant_type: "urn:ietf:params:oauth:grant-type:token-exchange",
    subject_token: userAccessToken,
    subject_token_type: "urn:ietf:params:oauth:token-type:access_token",
    resource: "https://api.example.com",
    scope: "read",
  }),
});
const { access_token } = await response.json();

declare const userAccessToken: string;
