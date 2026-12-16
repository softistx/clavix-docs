import { trustProxy } from "@softistx/alxia";

/**
 * The proxies in front of the app, from `TRUST_PROXY`: a number (how many
 * proxies there are) or a comma-separated list of CIDR ranges. Unset or empty
 * means none: forwarded headers are ignored.
 */
export function trustedProxies(
  env: Record<string, string | undefined> = process.env,
): number | string[] | undefined {
  const raw = env.TRUST_PROXY?.trim();
  if (!raw) return undefined;
  if (/^\d+$/.test(raw)) return Number(raw);
  const ranges = raw
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  return ranges.length ? ranges : undefined;
}

/** `createServer`'s `proxy` option, or undefined when no proxy is declared. */
export function proxyOption(
  env: Record<string, string | undefined> = process.env,
) {
  const trusted = trustedProxies(env);
  return trusted === undefined ? undefined : trustProxy({ trusted });
}
