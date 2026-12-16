import {
  clavixWebhookRoute,
  clavixWebhooks,
} from "@softistx/alxia-clavix/webhooks";
import {
  redisWebhookDedupeStore,
  redisWebhookStatusOrderStore,
} from "@softistx/alxia-redis";

export const webhooks = clavixWebhooks({
  secretFile: settings.webhookSecretFile,
  dedupe: redisWebhookDedupeStore(redis.client, { name: "clavix-webhooks" }),
  order: redisWebhookStatusOrderStore(redis.client, { name: "clavix-status" }),
  // null for a sub that is only a linked identity: the event is skipped
  resolve: async (sub) => (await users.findOne({ id: sub })) ?? null,
  on: {
    "user.disabled": ({ user }) => usersService.disable(user.id), // and end its sessions
    "user.enabled": ({ user }) => usersService.enable(user.id),
    "user.deleted": ({ user }) => usersService.erase(user.id),
  },
});

app.plugin(clavixWebhookRoute(webhooks)); // POST /webhooks/clavix

// Stand-ins for the application's own parts (not shown on the page).
declare const settings: { webhookSecretFile: string };
declare const redis: { client: Parameters<typeof redisWebhookDedupeStore>[0] };
declare const users: {
  findOne(query: { id: string }): Promise<{ id: string } | null>;
};
declare const usersService: {
  disable(id: string): Promise<void>;
  enable(id: string): Promise<void>;
  erase(id: string): Promise<void>;
};
declare const app: { plugin(plugin: unknown): unknown };
