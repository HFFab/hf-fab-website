// Run privately with short-lived, read-only OAuth tokens. Never in Actions.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import b from "../content/business.json" with { type: "json" };
const env = process.env;
if ((env.CI && !globalThis.hfMockRunner) || !env.HF_REPORTS)
  throw Error("Private runner and HF_REPORTS required");
process.umask(0o077);
const dir = env.HF_REPORTS;
fs.mkdirSync(dir, { recursive: true, mode: 0o700 });
const real = fs.realpathSync(dir),
  repo = fs.realpathSync(fileURLToPath(new URL("..", import.meta.url)));
if (
  !path.isAbsolute(dir) ||
  real === repo ||
  real.startsWith(repo + "/") ||
  fs.statSync(real).mode & 0o077
)
  throw Error("Use a private 0700 directory outside the repository");
const day = (n) =>
  new Date(Date.now() - 86400000 * n).toISOString().slice(0, 10);
const result = {
  date: day(0),
  periods: {},
  unavailable: [],
  inspections: {},
  lab: {},
};
async function request(name, url, token, body) {
  try {
    const r = await fetch(url, {
      method: body ? "POST" : "GET",
      headers: {
        ...(token ? { Authorization: "Bearer " + token } : {}),
        "Content-Type": "application/json",
      },
      body: body ? JSON.stringify(body) : undefined,
      redirect: "error",
      signal: AbortSignal.timeout(60000),
    });
    if (!r.ok) {
      result.unavailable.push(name + " HTTP " + r.status);
      return;
    }
    return await r.json();
  } catch {
    result.unavailable.push(name + " request failed");
  }
}
const ga = env.GA_TOKEN,
  sc = env.GSC_TOKEN,
  property = env.GA_PROPERTY,
  site = env.GSC_SITE;
const search =
  "https://www.googleapis.com/webmasters/v3/sites/" + encodeURIComponent(site);
if (!ga || !/^\d+$/.test(property)) result.unavailable.push("GA4");
if (!sc || !site) result.unavailable.push("Search Console");
for (const days of [7, 28, ...(env.QUARTERLY ? [90] : [])]) {
  for (const previous of [0, 1]) {
    const end = 3 + previous * days,
      range = { startDate: day(end + days - 1), endDate: day(end) };
    const key = days + (previous ? "prior" : "recent"),
      data = (result.periods[key] = { ...range, ga: {}, search: {} });
    if (ga && /^\d+$/.test(property)) {
      const groups = {
        totals: [],
        traffic: ["sessionDefaultChannelGroup"],
        visitors: ["newVsReturning"],
        landing: ["landingPage"],
        region: ["country"],
        sources: ["sessionSource"],
        pages: ["pagePath"],
        actions: ["eventName"],
      };
      for (const [group, dims] of Object.entries(groups)) {
        const metrics =
          group === "actions"
            ? ["eventCount"]
            : group === "pages"
              ? ["screenPageViews", "activeUsers"]
              : [
                  "activeUsers",
                  "sessions",
                  "engagedSessions",
                  "engagementRate",
                  "newUsers",
                ];
        const events = [
          "telephone_click",
          "email_click",
          "quote_referral",
          "service_view",
          "material_view",
        ];
        const r = await request(
          key + group,
          "https://analyticsdata.googleapis.com/v1beta/properties/" +
            property +
            ":runReport",
          ga,
          {
            dateRanges: [range],
            dimensions: dims.map((name) => ({ name })),
            metrics: metrics.map((name) => ({ name })),
            limit: "50",
            orderBys: [{ metric: { metricName: metrics[0] }, desc: true }],
            ...(group === "actions"
              ? {
                  dimensionFilter: {
                    filter: {
                      fieldName: "eventName",
                      inListFilter: { values: events },
                    },
                  },
                }
              : {}),
          },
        );
        if (!r) continue;
        data.ga[group] = (r.rows || []).map((row) => ({
          label: row.dimensionValues?.[0]?.value?.split("?")[0] || "total",
          ...Object.fromEntries(
            metrics.map((m, i) => [m, Number(row.metricValues[i].value)]),
          ),
        }));
        if (group === "sources")
          data.ga.identifiableAI = data.ga.sources.filter((x) =>
            /(^|\.)(chatgpt\.com|perplexity\.ai|copilot\.microsoft\.com|gemini\.google\.com|claude\.ai|chat\.openai\.com)$/i.test(
              x.label,
            ),
          );
      }
    }
    if (sc && site)
      for (const dim of ["", "query", "page", "device"]) {
        const r = await request(
          key + dim,
          search + "/searchAnalytics/query",
          sc,
          {
            ...range,
            type: "web",
            dataState: "final",
            dimensions: dim ? [dim] : [],
            rowLimit: 50,
          },
        );
        if (r)
          data.search[dim || "totals"] = (r.rows || []).map((row) => ({
            ...row,
            keys: row.keys?.map((k) => (dim === "page" ? k.split("?")[0] : k)),
          }));
      }
  }
}
if (sc && site) {
  result.sitemaps = (
    await request("sitemaps", search + "/sitemaps", sc)
  )?.sitemap;
  for (const p of ["/", "/materials/", "/waterjet-cutting/", "/contact/"]) {
    const r = await request(
      "inspection " + p,
      "https://searchconsole.googleapis.com/v1/urlInspection/index:inspect",
      sc,
      { siteUrl: site, inspectionUrl: b.url + p },
    );
    const x = r?.inspectionResult?.indexStatusResult;
    if (x)
      result.inspections[p] = {
        verdict: x.verdict,
        coverage: x.coverageState,
        canonical: x.googleCanonical,
        lastCrawl: x.lastCrawlTime,
      };
  }
}
if (env.PSI_KEY)
  for (const strategy of ["mobile", "desktop"]) {
    const params = new URLSearchParams({
      strategy,
      url: b.url + "/",
      key: env.PSI_KEY,
    });
    for (const category of [
      "performance",
      "accessibility",
      "best-practices",
      "seo",
    ])
      params.append("category", category);
    const r = await request(
      "PSI " + strategy,
      "https://www.googleapis.com/pagespeedonline/v5/runPagespeed?" + params,
    );
    const l = r?.lighthouseResult;
    if (l)
      result.lab[strategy] = {
        scores: Object.fromEntries(
          Object.entries(l.categories).map(([k, v]) => [k, v.score]),
        ),
        lcp: l.audits["largest-contentful-paint"].numericValue,
        cls: l.audits["cumulative-layout-shift"].numericValue,
        fieldIfAvailable: r.loadingExperience?.metrics,
      };
  }
else result.unavailable.push("PageSpeed Insights");
try {
  const r = await fetch(b.url + "/", { signal: AbortSignal.timeout(12000) });
  result.health = {
    status: r.status,
    release: r.headers.get("x-hf-release"),
    blocked: /noindex/i.test(
      (r.headers.get("x-robots-tag") || "") + (await r.text()),
    ),
  };
} catch {
  result.unavailable.push("public site");
}
const prev = fs
  .readdirSync(real)
  .filter((f) => /^hf-\d{4}-\d\d-\d\d.json$/.test(f))
  .sort();
const current = "hf-" + day(0) + ".json";
const prior = prev.filter((f) => f < current).at(-1);
if (prior) result.previous = prior;
const file = path.join(real, current);
fs.writeFileSync(file + ".new", JSON.stringify(result, null, 2), {
  flag: "wx",
  mode: 0o600,
});
fs.renameSync(file + ".new", file);
for (const f of prev)
  if (f < "hf-" + day(400) + ".json") fs.unlinkSync(path.join(real, f));
console.log(
  "Private report written. Unavailable checks:",
  result.unavailable.length,
);
