/**
 * THE one list of words that must never appear in this public repository: the
 * names of the owner's private applications, and the words of the hosting
 * setup. Packages (`@softistx/...`) are public and are never listed here.
 * Matched as whole words, case-insensitive, by `check-private-names.ts`.
 */
export const PRIVATE_NAMES = [
  // Applications
  "pulsarix",
  "bumail",
  "schoolz",
  "healthix",
  "operix",
  "publix",
  "rouvix",
  "ruxia",
  "campix",
  "self-learning",
  // Hosting setup
  "vps",
  "traefik",
  "hostinger",
] as const;
