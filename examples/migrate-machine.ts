import { clavixEnv } from "@softistx/alxia-clavix/env";
import { clavixMachine } from "@softistx/alxia-clavix/machine";

const machine = clavixMachine.fromEnv(clavixEnv({ resource: true }));
const { sub, created } = await machine.ensureUserByEmail({ email });

declare const email: string;
