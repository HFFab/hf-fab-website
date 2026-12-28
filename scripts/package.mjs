import fs from "node:fs";
import { createHash, sign } from "node:crypto";
import redirects from "../content/redirects.json" with { type: "json" };
export function manifest(sequence, commit) {
  const files = fs
    .readdirSync("out", { recursive: true })
    .filter((p) => fs.statSync("out/" + p).isFile())
    .sort()
    .map((path) => {
      const bytes = fs.readFileSync("out/" + path);
      return {
        path,
        sha256: createHash("sha256").update(bytes).digest("hex"),
        data: bytes.toString("base64"),
      };
    });
  return { format: 1, sequence, commit, redirects, files };
}
export function pack(m, key) {
  const body = JSON.stringify(m);
  const signature = sign(null, Buffer.from(body), key).toString("base64");
  return "HF1." + signature + "\n" + body;
}
if (import.meta.main) {
  const m = manifest(Number(process.env.GITHUB_RUN_ID), process.env.GITHUB_SHA);
  if (!Number.isSafeInteger(m.sequence) || !/^\w{40}$/.test(m.commit))
    throw Error("Missing release identity");
  const blob = pack(m, process.env.HF_SIGNING_KEY);
  if (blob.length > 6291456) throw Error("Oversize");
  fs.writeFileSync("release.json", blob);
}
