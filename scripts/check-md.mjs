// Self-check: node scripts/check-md.mjs [baseUrl]  (needs a running server)
const base = process.argv[2] ?? "http://localhost:3111";
const fail = (m) => { console.error("FAIL", m); process.exit(1); };
for (const p of ["/index.md", "/blog/best-cafes-to-work-from-in-bandra.md", "/collections.md", "/mumbai.md"]) {
  const r = await fetch(base + p);
  if (r.status !== 200) fail(`${p} status ${r.status}`);
  if (r.headers.get("content-type") !== "text/markdown; charset=utf-8") fail(`${p} type ${r.headers.get("content-type")}`);
  const t = await r.text();
  if (!/^#\s/m.test(t) || /<(script|nav)\b/i.test(t)) fail(`${p} bad body`);
  console.log("ok", p, t.length, "bytes");
}
if ((await fetch(base + "/nope-xyz.md")).status !== 404) fail("missing page should 404");
const html = await fetch(base + "/blog/best-cafes-to-work-from-in-bandra");
if (!html.headers.get("content-type").startsWith("text/html")) fail("html url changed");
console.log("all ok");
