// src/config/clavix.ts (schematic: `redis` and `users` are your application's own)
import { clavixResource } from "@softistx/alxia-clavix";
import { clavixEnv } from "@softistx/alxia-clavix/env";
import { redisDpopReplayStore } from "@softistx/alxia-redis";

// A bad environment stops the boot, naming every variable (never a value or a path).
export const settings = clavixEnv({ resource: true });

export const resource = clavixResource({
  issuer: settings.issuer,
  audience: settings.audience,
  origin: settings.origin,
  scope: settings.scope,
  replay: redisDpopReplayStore(redis.client, { name: "example:dpop" }), // shared by every instance
  viewerOf: async (principal) => {
    const user = await users.find(principal.subject); // `sub` is the janus id: no mapping
    return user && !user.disabled ? { id: user.id, roles: user.roles } : null; // null: 401 inactive
  },
});

// Stand-ins for the application's own parts (not shown on the page).
declare const redis: { client: Parameters<typeof redisDpopReplayStore>[0] };
declare const users: {
  find(
    id: string,
  ): Promise<{ id: string; disabled: boolean; roles: string[] } | null>;
};
