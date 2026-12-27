import { generateKeyPairSync } from "node:crypto";
import { execFileSync } from "node:child_process";
import { pack, manifest } from "./package.mjs";
import fs from "node:fs";
const pair = generateKeyPairSync("ed25519");
const key = pair.publicKey.export({ format: "jwk" }).x;
const commit = "a".repeat(40);
fs.writeFileSync("release.json", pack(manifest(1, commit), pair.privateKey));
execFileSync("php", ["scripts/verify.php"], {
  stdio: "inherit",
  env: {
    ...process.env,
    HF_PUBLIC_KEY: Buffer.from(key, "base64url").toString("base64"),
    GITHUB_RUN_ID: "1",
    GITHUB_SHA: commit,
  },
});
fs.unlinkSync("release.json");
