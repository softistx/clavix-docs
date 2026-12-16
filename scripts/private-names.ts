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
  "01de1183502ff18d17906c32b2df6bde9b4ce67f92eb0be2ffd6813da3a92c2c",
  "03c5f23952810eb92c4f9f2105da35bf7e9eb130bff3ee0b045b2eba4a2d01cc",
  "0ff9a28899c7e3d06cc5134bf825cd989c70c984ba0f00f74e3d60c1d20260c3",
  "2d676fe19cda0e5804065c49908b2efddee7e9292fc98073010f7977f80272a3",
  "40959158635117bdfe7a641d48739275b857ffcba186d707fa3165bc7634e80f",
  "41f0981651019263d87564922fa51547d78b93ab698ada2353286d90e78a8a6a",
  "422332977c41eb77f40c745b92473878e3828f7bc0041f54fa45f8ca2f962c09",
  "4d1264721a176e9e12ff6ce3a3054c854428ffb2cb3bd83710acaadf0709f803",
  "4fc04bc4d1a1d7413b4677791d9a8f51a2b1cd20118e5c3aaa329c60cff282da",
  "5259f7b8df9b3483e403f15eb7ba8812c1df4b53d1a68417bdcf5da9cf9f687b",
  "571b0207166b38b1f47ae6de122e24f01003b7a623da4a9b9b9163fc5df52124",
  "62db006f5f94d741fc9f36b4be9f38ebc9d7b61b9b8d3d840bbe9273d0e6543e",
  "7f638ebf579cde12a2935933f51531ef54cb5fdbf182e59f959625cf1dbc75e4",
  "91fe72791f9baf78a0cf64b56f4b81ae81f7736cb41b9796733234a6aa5f0216",
  "98f38f12db221a8cf8ca7aadfdcd759b01d52eb4ebb3eedbb2d97e92805c6960",
  "a31a7f0ca073c23e820e2a7d82c2ad7f6a38ba51eaebd1f2f4a5bcbc1b4640fb",
  "ac95ed98ec0d9f34b128ade0cca72998e19de866895a5dfa94dabdbad532e974",
  "af8c3c72bd3b6982764968a77d31f299d760f38a5711906f520d3d9ef28130c3",
  "d61290eff6056d2e75d9847c76676421a3f188bbccd37bdd0f16c117fcd4c19d",
  "e54154cc0a4e97e99609fad08e18f6b463e7c530d836baef6d67c1ec11ddde59",
  "e7851046b98a8d5d8a633e9ed9668552a99dc4469a090a6c5663d2145febcebc",
  "e92c90628a9bf3484bf499ad448c7df5cebdd833cbcf827be48f9d6cc8800b61",
  "ecb27c885fe364e7b3791e04be31bd7a45c36a320b19e2e162612bc6df13ee00",
  "fa964dbd127ca6fd7d4caf15da453b6527e3d0a55df1f653895b15fcbb6e31d8",
  "fab0347cfb014cd94f15841ea56d69893b1ee707b086a26ce5d42d28c26a88bd",
];

/** Infrastructure words that are generic and safe to keep in plain text. */
export const PRIVATE_WORDS: readonly string[] = ["vps", "traefik"];

/** The hosts a URL in this repository may name: the site, and reserved example domains. */
export const ALLOWED_HOSTS: readonly RegExp[] = [
  /^(?:[\w-]+\.)*clavixid\.com$/,
  /^(?:[\w-]+\.)*example\.(?:com|net|org)$/,
  /^(?:[\w-]+\.)*(?:test|example|invalid|localhost)$/,
  /^registry\.npmjs\.org$/,
  // The org registry that proxies @softistx for CI installs.
  /^npm\.softistx\.com$/,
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
