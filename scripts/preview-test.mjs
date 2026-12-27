import { chromium } from "@playwright/test";
import assert from "node:assert/strict";
let b = await chromium.launch({
  executablePath: process.env.CHROME_PATH,
  args: ["--no-sandbox"],
});
try {
  const p = await b.newPage({ ignoreHTTPSErrors: true });
  p.setDefaultTimeout(15000);
  const base = "http://localhost:8790";
  let r = await p.request.get(base + "/?hf_preview=2");
  assert.equal(r.status(), 403);
  await p.goto(base + "/wp-login.php");
  await p.fill("#user_login", "review");
  await p.fill("#user_pass", process.env.LOCAL_PASSWORD);
  await p.click("#wp-submit");
  await p.goto(base + "/wp-admin/tools.php?page=hf-static");
  r = await p.goto(base + "/?hf_preview=2");
  console.log(
    r.status(),
    r.headers()["x-robots-tag"],
    r.headers()["cache-control"],
  );
  assert.equal(r.status(), 200);
  assert.match(r.headers()["x-robots-tag"], /noindex/);
  assert.match(await p.title(), /Test title/);
  assert(await p.locator(".review-layout").count());
  assert(await p.locator('a[href="tel:+14805550100"]').count());
  await p.keyboard.press("F2");
  await p.waitForSelector("dialog[open]");
  await p.click("#soonClose");
  for (const route of ["demo/", "learning-center/example/"]) {
    assert.equal(
      (await p.request.get(base + "/" + route + "?hf_preview=2")).status(),
      200,
    );
  }
  console.log(
    "PASS changed telephone, layout, new page, SEO, article, F2 functionality",
  );
  await p.click("header [data-quote]:visible");
  await p.waitForSelector("dialog[open]");
  await p.click("#soonClose");
  await p.click("header [data-route=materials]:visible");
  await p.waitForURL("**/materials/?hf_preview=2");
  console.log("PASS authenticated preview, popup and navigation");
} finally {
  await b.close();
}
