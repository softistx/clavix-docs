declare const process: { env: Record<string, string | undefined> };

// app/clavix.server.ts
import { clavixRoutes } from "@softistx/alxia-react-router/clavix";

export const clavix = clavixRoutes({
  secure: !import.meta.env.DEV,
  api: {
    publicUrl: process.env.API_PUBLIC_URL!,
    internalUrl: process.env.API_URL,
  },
  appOrigin: process.env.APP_ORIGIN,
  scopes: ["example:api"],
});
await clavix.ready(); // a bad environment stops the boot, every variable named
