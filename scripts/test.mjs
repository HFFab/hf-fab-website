import { chromium } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { load } from "cheerio";
import fs from "node:fs";
import assert from "node:assert/strict";
import { server } from "./serve.mjs";
import redirects from "../content/redirects.json" with { type: "json" };
import b from "../content/business.json" with { type: "json" };
import grades from "../content/materials.json" with { type: "json" };
import services from "../content/services.json" with { type: "json" };
const origin = process.env.TARGET || "http://127.0.0.1:4179";
if (!process.env.TARGET) server.listen(4179, "127.0.0.1");
const paths = fs
  .readdirSync("out", { recursive: true })
  .filter((p) => p.endsWith("index.html"))
  .map((p) => "/" + p.slice(0, -10));
const seen = new Set(),
  titles = new Set(),
  descs = new Set();
async function get(path, status = 200) {
  const r = await fetch(origin + path, { redirect: "manual" });
  assert.equal(r.status, status, path);
  if (status === 200)
    assert.doesNotMatch(
      r.headers.get("x-robots-tag") || "",
      /noindex|nofollow/i,
    );
  return r;
}
async function check() {
  const xml = load(await (await get("/sitemap.xml")).text(), { xml: true });
  assert.deepEqual(
    xml("loc")
      .map((_, n) => xml(n).text())
      .get()
      .sort(),
    paths.map((p) => b.url + p).sort(),
  );
  assert.doesNotMatch(
    await (await get("/robots.txt")).text(),
    /^Disallow:\s*\/\s*$/im,
  );
  for (const path of [
    "/",
    ...grades.map((g) => "/materials/" + g.id + "/"),
    ...services.map((s) => "/" + s.slug + "/"),
    "/quality/",
    "/contact/",
    "/industries/",
    "/terms-conditions/",
    "/learning-center/",
    "/materials/",
    "/capabilities/",
  ])
    assert(paths.includes(path));
  for (const path of paths) {
    const html = await (await get(path)).text();
    assert.doesNotMatch(
      html,
      /noindex|nofollow|app\.hf-fab\.com|data:image|\/_next\/|<form\b/i,
    );
    const $ = load(html),
      title = $("title").text(),
      desc = $("meta[name=description]").attr("content");
    assert(title && desc && !titles.has(title) && !descs.has(desc), path);
    titles.add(title);
    descs.add(desc);
    assert.equal($("h1").length, 1, path);
    assert.equal($("link[rel=canonical]").attr("href"), b.url + path);
    assert.equal($('meta[property="og:url"]').attr("content"), b.url + path);
    assert(
      $('a[href="' + b.tel + '"]').length &&
        $('a[href="mailto:' + b.email + '"]').length,
    );
    const graph = JSON.parse($('script[type="application/ld+json"]').text())[
      "@graph"
    ];
    assert.equal(graph[0].telephone, b.tel.slice(4));
    if (path !== "/")
      assert.equal(graph[1].itemListElement.at(-1).item, b.url + path);
    if ($(".detail-panel").length)
      assert.equal(graph.at(-1)["@type"], "Service");
    assert.equal($("img:not([alt])").length, 0);
    for (const n of $("a,link[href],script[src],img").get()) {
      const href = $(n).attr("href") || $(n).attr("src");
      assert(href, path + $.html(n));
      if (href.startsWith("#"))
        assert($('[id="' + href.slice(1) + '"]').length);
      if (href.startsWith("/")) seen.add(href.split("#")[0]);
    }
  }
  for (const p of seen) if (!paths.includes(p)) await get(p);
  for (const [source, target] of Object.entries(redirects))
    assert.equal(
      new URL((await get(source, 301)).headers.get("location"), origin)
        .pathname,
      target,
    );
  await get("/no-such-page/", 404);
  console.log(
    paths.length,
    "canonical pages, sitemap, assets, schema, contacts, redirects and 404 passed",
  );
}
async function browserTests() {
  const browser = await chromium.launch({
    executablePath: process.env.CHROME_PATH,
    args: ["--no-sandbox"],
  });
  try {
    for (const width of [1440, 390]) {
      const ctx = await browser.newContext({
        viewport: { width, height: 900 },
        ignoreHTTPSErrors: true,
      });
      const p = await ctx.newPage();
      p.setDefaultTimeout(8000);
      const errors = [];
      p.on("pageerror", (e) => errors.push(e.message));
      await p.goto(origin);
      for (const name of ["Instant Quote", "Customer Portal"]) {
        if (width === 390 && !(await p.locator("#mobileNav").isVisible()))
          await p.click("#mobileToggle");
        await p
          .locator("header [data-quote]:visible")
          .filter({ hasText: name })
          .first()
          .click();
        assert(await p.locator("dialog[open]").isVisible());
        await p.keyboard.press("Escape");
        assert(!(await p.locator("dialog").isVisible()));
      }
      await p.locator("header [data-route=materials]:visible").first().click();
      await p.click('[data-family="Aluminum"]');
      await p.fill("#materialSearch", "6061");
      assert.equal(await p.locator(".mat-product-card:visible").count(), 1);
      await p.click("[data-units=mm]");
      await p.click(".mat-product-card:visible");
      await p.click("[data-units=mm]");
      await p.click('button[data-inch=".250"]');
      assert.equal(await p.inputValue("#gradeDesiredThickness"), "6.35");
      await p.click(".mat-grade-actions [data-quote]");
      await p.click("#soonContact");
      await p.waitForURL("**/contact/");
      for (const path of width === 390
        ? [
            "/",
            "/materials/",
            "/materials/6061/",
            "/industries/",
            "/contact/",
            "/waterjet-cutting/",
            "/quality/",
            "/capabilities/",
            "/learning-center/",
            "/terms-conditions/",
          ]
        : ["/"]) {
        await p.goto(origin + path);
        assert(
          await p.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
          path,
        );
        if (!process.env.TARGET) {
          const a = await new AxeBuilder({ page: p })
            .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
            .analyze();
          for (const v of a.violations)
            console.log(
              path,
              v.id,
              v.nodes.slice(0, 3).map((n) => n.html.slice(0, 65)),
            );
          assert(!a.violations.some((v) => v.impact === "critical"));
        }
      }
      assert.deepEqual(errors, []);
      console.log(width, "navigation, popup, materials, sizing, layout passed");
      await ctx.close();
    }
  } finally {
    await browser.close();
  }
}
try {
  await check();
  await browserTests();
} finally {
  server.close();
}
