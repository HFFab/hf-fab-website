import fs from "node:fs";
const r = JSON.parse(fs.readFileSync(process.argv[3]));
if (r.runtimeError) throw Error(r.runtimeError.code);
console.log(
  JSON.stringify({
    mode: process.argv[2],
    date: r.fetchTime,
    version: r.lighthouseVersion,
    url: r.finalUrl,
    scores: Object.fromEntries(
      Object.entries(r.categories)
        .slice(0, 4)
        .map(([k, v]) => [k, Math.round(100 * v.score)]),
    ),
    lcpMs: Math.round(r.audits["largest-contentful-paint"].numericValue),
    cls: r.audits["cumulative-layout-shift"].numericValue,
    tbtMs: Math.round(r.audits["total-blocking-time"].numericValue),
    failed: Object.values(r.audits)
      .filter((a) => a.score === 0 && a.scoreDisplayMode === "binary")
      .map((a) => a.id),
  }),
);
