await jwtVerify(token, keys, {
  issuer: "https://example.clavixid.com",
  audience: "https://api.example.com",
  typ: "at+jwt",
  clockTolerance: 5,
});

// Stand-ins for the resource server's own parts (not shown on the page).
import { type createRemoteJWKSet, jwtVerify } from "jose";

declare const token: string;
declare const keys: ReturnType<typeof createRemoteJWKSet>;
