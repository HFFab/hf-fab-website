import fs from "node:fs";
import { load } from "cheerio";
import b from "../content/business.json" with { type: "json" };
// Only ship static HTML and the small hand-written behavior layer.
const root = "out/";
fs.rmSync(root + "_next", { recursive: true, force: true });
fs.rmSync(root + "404", { recursive: true, force: true });
const urls = [];
for (const f of fs
  .readdirSync(root, { recursive: true })
  .filter((p) => p.endsWith(".html"))) {
  const $ = load(fs.readFileSync(root + f, "utf8"));
  $(
    'script:not([type="application/ld+json"]),link[href*="/_next/"],meta[name=next-head-count]',
  ).remove();
  $("head").append(
    '<link rel="stylesheet" href="/site.css"><link rel="icon" href="/images/logo.webp"><script src="/site.js" defer></script>',
  );
  const path = "/" + f.replace(/index.html$/, "");
  if (f !== "404.html") urls.push(b.url + path);
  $(".navlink").each((_, a) => {
    if (
      path.startsWith($(a).attr("href")) ||
      ($(a).attr("href") === "/capabilities/" && $(".detail-panel").length)
    )
      $(a).addClass("active");
  });
  fs.writeFileSync(root + f, $.html());
}
fs.writeFileSync(
  root + "robots.txt",
  "User-agent: *\nAllow: /\nSitemap: " + b.url + "/sitemap.xml\n",
);
fs.writeFileSync(
  root + "sitemap.xml",
  '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
    urls
      .sort()
      .map((u) => "<url><loc>" + u + "</loc></url>")
      .join("\n") +
    "</urlset>",
);
