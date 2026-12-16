export {};

const response = await fetch("https://example.clavixid.com/register", {
  method: "POST",
  headers: { "content-type": "application/json" },
  body: JSON.stringify({
    client_name: "My agent",
    redirect_uris: ["https://claude.ai/api/mcp/auth_callback"],
    token_endpoint_auth_method: "none",
  }),
});
const { client_id } = await response.json();
