/**
 * What must never appear in this public repository, kept as SHA-256 hashes of
 * the lower-cased names so that the list is not itself a leak: the owner's
 * private applications and tenants, and parts of the hosting setup. Add a name
 * with `bun scripts/hash-name.ts <name>`. Packages (`@softistx/...`) are public
 * and are never listed. Matched by `check-private-names.ts`, per word and per
 * run of hyphenated words.
 */
export const PRIVATE_NAME_HASHES: readonly string[] = [
  "3261d0c8e2a8ce66ecf84d88e797a2c3f6915bdc8e0ba5ee966d1de5d7bf4b35",
  "22aea50d2d6dbc4a3200b46eaf33d9a3676d4e76c8ed2f390c5d3f9e215f110b",
  "cbaea545a429a7336ebf5e68cd15f529bb6090694ce1864258cc049158148226",
  "5717f9b47001106af9bbfbf84c90349d21854727bc8a8166f40aa0ac444f3c03",
  "dad02b140ac07935480c9ca0b2cf3a4f0b651af4489163844f0de046bb3cfdc4",
  "7cd45bce59229999c866380e11b339990054b99858effb82d199f2a380e3eb20",
  "bb32c2a26ff5ef9a621e778beabb5921f0c98411674b2afd29507d34eef63ac4",
  "54a0ac0bb4cabdfa921beef2fd034dd2e069be880f84ee8c4645f6a17d1a49cd",
  "b27c1dfa95da70a87c0d84eca8ec1925a59e5547cf748f4767f1f42a14b97686",
  "315de15d6bf2bf74fa34c6397328d4a92698d2035d4b40179d991285a3e62097",
  "fefaa42da40ecf93662a6f2852c1d4315ff7593420cd3538f6eaf6afee38f1a2",
];

/** Infrastructure words that are generic and safe to keep in plain text. */
export const PRIVATE_WORDS: readonly string[] = ["vps", "traefik"];

/** The hosts a URL in this repository may name: the site, and reserved example domains. */
export const ALLOWED_HOSTS: readonly RegExp[] = [
  /^(?:[\w-]+\.)*clavixid\.com$/,
  /^(?:[\w-]+\.)*example\.(?:com|net|org)$/,
  /^(?:[\w-]+\.)*(?:test|example|invalid|localhost)$/,
  /^registry\.npmjs\.org$/,
  /^(?:www\.)?npmjs\.com$/,
  /^claude\.(?:ai|com)$/,
  /^creativecommons\.org$/,
  /^fontawesome\.com$/,
  /^www\.w3\.org$/,
  /^(?:www\.)?sitemaps\.org$/,
  /^schema\.org$/,
  /^schemas\.openid\.net$/,
  /^(?:127\.0\.0\.1|0\.0\.0\.0)$/,
];

/** GitHub is allowed for the owner's organisation only: `github.com/softistx/...`. */
export const GITHUB_PATH = /^[/:]softistx(?:[/.]|$)/;

/** Hashes that are allowed although a word matches them (a false positive), with the reason beside each. */
export const ALLOWED_HASHES: readonly string[] = [];
