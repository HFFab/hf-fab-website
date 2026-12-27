// Public, read-only checks. Limit load on shared hosting.
import { load } from "cheerio";
import b from "../content/business.json" with { type: "json" };
import redirects from "../content/redirects.json" with { type: "json" };
const origin = process.env.LOCAL_TEST === "1" ? "http://localhost:8790" : b.url;
const issues = [],
  links = new Set(),
  assets = new Set();
async function read(path) {
  if (
    !path.startsWith("/") ||
    path.startsWith("//") ||
    new URL(path, origin).origin !== origin
  )
    throw Error("Non-site URL");
  const r = await fetch(origin + path, {
    redirect: "manual",
    signal: AbortSignal.timeout(15000),
  });
  if (!r.ok) issues.push(path + " HTTP " + r.status);
  if (
    !path.endsWith(".txt") &&
    !path.endsWith(".xml") &&
    /noindex|nofollow/i.test(r.headers.get("x-robots-tag") || "")
  )
    issues.push(path + " indexing header");
  return r;
}
const home = await read("/"),
  release = home.headers.get("x-hf-release");
const robots = await (await read("/robots.txt")).text();
if (/^Disallow:\s*\/\s*$/im.test(robots)) issues.push("crawler block");
const site = release ? "/sitemap.xml" : "/page-sitemap.xml";
const xml = load(await (await read(site)).text(), { xml: true });
const pages = xml("url > loc")
  .map((_, n) => xml(n).text())
  .get()
  .filter((u) => u.startsWith(b.url + "/"))
  .map((u) => new URL(u).pathname);
if (!pages.includes("/")) issues.push("missing homepage in sitemap");
const checked = new Set();
for (const p of new Set(["/", ...pages.slice(0, 60)])) {
  const r = p === "/" ? home : await read(p);
  if (!r.ok) continue;
  const $ = load(await r.text());
  checked.add(p);
  if (!/text\/html/.test(r.headers.get("content-type")))
    issues.push(p + " content type");
  if (
    /noindex|nofollow/i.test($("meta[name=robots]").attr("content") || "")
  )
    issues.push(p + " robots meta");
  if ($("link[rel=canonical]").attr("href") !== b.url + p)
    issues.push(p + " canonical");
  if (
    !$("title").text() ||
    !$("meta[name=description]").attr("content") ||
    !$("h1").length
  )
    issues.push(p + " metadata or heading");
  if (release && r.headers.get("x-hf-release") !== release)
    issues.push(p + " release mismatch");
  for (const el of $(
    "a[href],img[src],script[src],link[rel=stylesheet]",
  ).get()) {
    const url = new URL($(el).attr("href") || $(el).attr("src"), origin + p);
    if (
      ![origin, b.url].includes(url.origin) ||
      url.pathname.startsWith("/wp-")
    )
      continue;
    if (el.name === "a") links.add(url.pathname);
    else assets.add(url.pathname);
  }
}
for (const p of [...new Set([...links, ...assets])]
  .filter((p) => !checked.has(p))
  .slice(0, 60)) {
  const r = await read(p);
  await r.body?.cancel();
}
if (release)
  for (const [from, to] of Object.entries(redirects)) {
    const r = await fetch(origin + from, {
      redirect: "manual",
      signal: AbortSignal.timeout(10000),
    });
    if (
      r.status !== 301 ||
      new URL(r.headers.get("location"), origin).pathname !== to
    )
      issues.push(from + " redirect");
  }
console.log(
  JSON.stringify(
    {
      date: new Date(),
      release,
      checked: checked.size,
      issues: [...new Set(issues)],
    },
    null,
    2,
  ),
);
if (issues.length) process.exitCode = 1;
