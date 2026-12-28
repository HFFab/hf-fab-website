import fs from "node:fs";
import assert from "node:assert/strict";
import os from "node:os";
import path from "node:path";
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "hf-test-"));
Object.assign(process.env, {
  HF_REPORTS: dir,
  GA_PROPERTY: "123",
  GA_TOKEN: "fixture",
  GSC_SITE: "sc-domain:example.invalid",
  GSC_TOKEN: "fixture",
  PSI_KEY: "fixture",
  QUARTERLY: "1",
});
let count = 0;
global.fetch = async (url, config) => {
  count++;
  if (url.includes("analyticsdata.googleapis.com")) {
    const q = JSON.parse(config.body);
    return Response.json({
      rows: [
        {
          dimensionValues: [{ value: "chatgpt.com" }],
          metricValues: q.metrics.map(() => ({ value: "3" })),
        },
      ],
    });
  }
  if (url.includes("searchAnalytics"))
    return Response.json({
      rows: [{ keys: ["sample"], clicks: 1, impressions: 10 }],
    });
  if (url.includes("urlInspection"))
    return Response.json({
      inspectionResult: { indexStatusResult: { verdict: "PASS" } },
    });
  if (url.includes("sitemaps")) return Response.json({ sitemap: [] });
  if (url.includes("pagespeedonline"))
    return Response.json({
      lighthouseResult: {
        categories: { performance: { score: 1 } },
        audits: {
          "largest-contentful-paint": { numericValue: 1000 },
          "cumulative-layout-shift": { numericValue: 0 },
        },
      },
    });
  return new Response("<h1>Sample</h1>", {
    headers: { "X-HF-Release": "123" },
  });
};
globalThis.hfMockRunner = true;
await import("./report.mjs");
const file = path.join(dir, fs.readdirSync(dir)[0]);
const r = JSON.parse(fs.readFileSync(file));
assert.equal(fs.statSync(file).mode & 0o777, 0o600);
assert.equal(r.periods["28recent"].ga.identifiableAI[0].sessions, 3);
assert.equal(r.periods["90prior"].search.query[0].clicks, 1);
assert.equal(r.lab.mobile.lcp, 1000);
assert.equal(r.health.release, "123");
assert.equal(r.unavailable.length, 0);
assert(!JSON.stringify(r).includes("fixture"));
console.log(
  "PASS synthetic reporting,",
  count,
  "mock requests, private permissions and no credential output",
);
fs.unlinkSync(file);
fs.rmdirSync(dir);
