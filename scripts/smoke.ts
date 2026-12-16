import { join } from "node:path";

const ROOT = join(import.meta.dir, "..");
const PORT = 3900 + Math.floor(Math.random() * 90);
const BASE = `http://127.0.0.1:${PORT}`;
const SERVER = join(ROOT, "build/server/index.js");

const failures: string[] = [];
const check = (ok: boolean, what: string) => {
  if (!ok) failures.push(what);
};

function start(env: Record<string, string>) {
  return Bun.spawn(["bun", SERVER], {
    cwd: ROOT,
    env: { ...process.env, NODE_ENV: "production", ...env },
    stdout: "ignore",
    stderr: "ignore",
  });
}

async function waitHealthy(): Promise<boolean> {
  for (let i = 0; i < 50; i++) {
    try {
      if ((await fetch(`${BASE}/health`)).ok) return true;
    } catch {}
    await Bun.sleep(100);
  }
  return false;
}

// 1. Production refuses to start without SITE_URL.
const bare = start({ PORT: String(PORT), SITE_URL: "" });
const code = await Promise.race([
  bare.exited,
  Bun.sleep(5000).then(() => null),
]);
check(
  code !== null && code !== 0,
  "the server must refuse to start without SITE_URL",
);
if (code === null) bare.kill();

// 2. With it, the routes answer.
const server = start({
  PORT: String(PORT),
  SITE_URL: "https://docs.example.com",
});
try {
  check(await waitHealthy(), "the server must answer /health");
  for (const path of ["/en", "/fr", "/en/quickstart", "/fr/quickstart"]) {
    const res = await fetch(`${BASE}${path}`);
    const html = await res.text();
    check(res.status === 200, `${path} must answer 200 (got ${res.status})`);
    // A fr stub is noindex only, with no canonical.
    const stub = path === "/fr/quickstart";
    check(
      stub
        ? html.includes("noindex") && !html.includes('rel="canonical"')
        : html.includes('rel="canonical"') && html.includes("docs.example.com"),
      stub
        ? `${path} must be noindex with no canonical`
        : `${path} must carry its canonical on SITE_URL`,
    );
    check(html.includes("Font Awesome"), `${path} must carry the icon credit`);
  }
  const missing = await fetch(`${BASE}/en/does-not-exist`);
  const html = await missing.text();
  check(
    missing.status === 404,
    `an unknown page must answer 404 (got ${missing.status})`,
  );
  check(
    html.includes('name="robots" content="noindex"'),
    "the 404 page must be noindex",
  );
  check(
    /href="\/en"/.test(html) || /href="\/fr"/.test(html),
    "the 404 page must link home",
  );
  check(
    (await fetch(`${BASE}/sitemap.xml`)).headers
      .get("content-type")
      ?.includes("xml") === true,
    "/sitemap.xml must be XML",
  );
} finally {
  server.kill();
}

if (failures.length) {
  console.error(`Smoke test failed:\n- ${failures.join("\n- ")}`);
  process.exit(1);
}
console.log("Smoke test passed: boot guard, /en, /fr, pages, 404, sitemap.");
