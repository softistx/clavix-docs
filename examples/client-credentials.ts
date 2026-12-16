export {};

declare const process: { env: Record<string, string | undefined> };
const response = await fetch("https://example.clavixid.com/token", {
  method: "POST",
  headers: {
    authorization: `Basic ${btoa(`billing-worker:${process.env.SECRET}`)}`,
    "content-type": "application/x-www-form-urlencoded",
  },
  body: new URLSearchParams({
    grant_type: "client_credentials",
    resource: "https://api.example.com/v1",
    scope: "read",
  }),
});
const { access_token } = await response.json();
