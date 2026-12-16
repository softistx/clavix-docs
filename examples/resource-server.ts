// The protect-your-API guide, compiled so it never drifts from the libraries
// it shows. Examples import published packages only.
import {
  createRemoteJWKSet,
  errors,
  type JWTPayload,
  type JWTVerifyGetKey,
  jwtVerify,
} from "jose";

/** What the resource server knows about Clavix: the tenant's issuer and its own Resource URI. */
export interface Trust {
  /** The tenant's issuer, e.g. `https://example.clavixid.com` (no trailing slash). */
  issuer: string;
  /** The Resource's `uri` in Clavix: the `aud` every accepted token carries. */
  resource: string;
}

/** The `Authorization` scheme a token arrived under. */
export type Scheme = "Bearer" | "DPoP";

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/** Step 1: read the tenant's discovery document and take its JWKS address. */
export async function discover(issuer: string): Promise<{ jwksUri: string }> {
  const response = await fetch(`${issuer}/.well-known/openid-configuration`);
  if (!response.ok) throw new Error(`discovery answered ${response.status}`);
  const document: unknown = await response.json();
  // The document must name the issuer you asked for.
  if (
    !isRecord(document) ||
    document["issuer"] !== issuer ||
    typeof document["jwks_uri"] !== "string"
  ) {
    throw new Error("discovery names another issuer or no jwks_uri");
  }
  return { jwksUri: document["jwks_uri"] };
}

/** The keys of the issuer: fetched on demand, cached, refetched when a `kid` is unknown. */
export const remoteKeys = (jwksUri: string): JWTVerifyGetKey =>
  createRemoteJWKSet(new URL(jwksUri));

/**
 * Step 2: verify the access token. Throws a `jose` error when anything is wrong. A token
 * bound to a key (`cnf`) is valid under `DPoP` only, and a `DPoP` token must be bound.
 */
export async function verifyAccessToken(
  token: string,
  keys: JWTVerifyGetKey,
  trust: Trust,
  scheme: Scheme = "Bearer",
): Promise<JWTPayload> {
  const { payload } = await jwtVerify(token, keys, {
    issuer: trust.issuer,
    audience: trust.resource,
    algorithms: ["ES256"],
    typ: "at+jwt",
    clockTolerance: 5,
  });
  if (payload.sub === undefined)
    throw new errors.JWTInvalid("the token has no sub");
  if (scheme === "Bearer" && payload["cnf"] !== undefined)
    throw new errors.JWTInvalid("a DPoP-bound token is not a Bearer token");
  if (scheme === "DPoP" && payload["cnf"] === undefined)
    throw new errors.JWTInvalid("the token is not DPoP-bound");
  return payload;
}

/** The `WWW-Authenticate` value of a refused token (RFC 6750). */
export const challenge = (
  error: "invalid_token" | "insufficient_scope" | "invalid_dpop_proof",
  scope?: string,
  scheme: Scheme = "Bearer",
) =>
  scope === undefined
    ? `${scheme} error="${error}"`
    : `${scheme} error="${error}", scope="${scope}"`;

const strings = (value: unknown): string[] =>
  Array.isArray(value) && value.every((item) => typeof item === "string")
    ? value
    : [];

/** Step 3: what a route needs to decide, read from the verified claims. */
export function principalOf(payload: JWTPayload) {
  const scopes =
    typeof payload["scope"] === "string"
      ? payload["scope"].split(" ").filter(Boolean)
      : [];
  return {
    id: payload.sub ?? "",
    // A client_credentials token has the client id as `sub` and no roles.
    kind: payload.sub === payload["client_id"] ? "client" : "user",
    scopes,
    roles: strings(payload["roles"]),
    // Absent when the Resource does not enforce RBAC: then `scope` alone decides.
    permissions: Array.isArray(payload["permissions"])
      ? strings(payload["permissions"])
      : undefined,
  };
}

/** Step 4: a permission holds when it is in `scope` and, if present, in `permissions`. */
export function can(
  principal: ReturnType<typeof principalOf>,
  permission: string,
): boolean {
  return (
    principal.scopes.includes(permission) &&
    (principal.permissions === undefined ||
      principal.permissions.includes(permission))
  );
}

/** A token that fails verification is the caller's 401; an issuer you cannot reach is your 503. */
export function failure(error: unknown, scheme: Scheme = "Bearer"): Response {
  if (error instanceof errors.JOSEError) {
    const issuerDown = [
      "ERR_JWKS_TIMEOUT",
      "ERR_JWKS_INVALID",
      "ERR_JOSE_GENERIC",
    ].includes(error.code);
    if (issuerDown) {
      return new Response(null, {
        status: 503,
        headers: { "retry-after": "5" },
      });
    }
    return new Response(null, {
      status: 401,
      headers: {
        "www-authenticate": challenge("invalid_token", undefined, scheme),
      },
    });
  }
  if (error instanceof TypeError) {
    // A network failure while fetching the keys.
    return new Response(null, { status: 503, headers: { "retry-after": "5" } });
  }
  throw error;
}

/** Step 5: the HTTP edge. 401 for a missing or bad token, 403 for a refusal, else your code. */
export const handler =
  (keys: JWTVerifyGetKey, trust: Trust) =>
  async (request: Request): Promise<Response> => {
    const match = /^Bearer (\S+)$/i.exec(
      request.headers.get("authorization") ?? "",
    );
    if (match?.[1] === undefined) {
      return new Response(null, {
        status: 401,
        headers: { "www-authenticate": "Bearer" },
      });
    }
    try {
      const payload = await verifyAccessToken(match[1], keys, trust);
      if (!can(principalOf(payload), "invoices:read")) {
        return Response.json(
          { error: "forbidden" },
          {
            status: 403,
            headers: {
              "www-authenticate": challenge(
                "insufficient_scope",
                "invoices:read",
              ),
            },
          },
        );
      }
      return Response.json({ invoices: [] }); // your route runs here
    } catch (error) {
      return failure(error);
    }
  };
