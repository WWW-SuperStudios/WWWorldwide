#!/usr/bin/env node
// Fails if any tracked text file holds a word that must never be public here.
// The words are kept only as SHA-256 hashes, so this public file does not name them.
// Each lowercase word and each pair of neighbouring words ("a b") is hashed and compared.
// usage: node scripts/leak-check.mjs            (checks every tracked text file)
//        node scripts/leak-check.mjs --hash "<word or two words>"   (prints a hash to add below)
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";

const sha = (s) => createHash("sha256").update(s).digest("hex");
if (process.argv[2] === "--hash") { console.log(sha(process.argv.slice(3).join(" ").toLowerCase())); process.exit(0); }

const DENY = new Set([
  "0d0235710ed89dc5e3d4b8a8b943ce3ff7b5c1b708470f570337d94e9ba6a17b",
  "2fdcbc8615c275ffbe49106cf85fbab1566b92559a251a5535a217f211dfa3f2",
  "3af44580f7f02ffa8b433d39c72690fd4b0c8397325272a04d4c626faf80ca64",
  "b7190150c73ef3936b3d48d392025983aef71f43b7a5a654045c4c15453ee32b",
  "dd85a30d7f248b937ea11d29d8ea7c04dc3b9b14b4ad4e783fe2145642bef87e",
  "f7d200cf7ec1d6d38ef3f847ce6fc1d1afae9d479770d266d13ccc22e781e39f",
  "365d741929f866bcf7a5edf2d4745f1166488b50a0debd3b39868704cd1c322e",
  "08d4b05b1fb5d84e346f7088aacfa93a321523b9dc1f54bafd7f475e28547457",
  "a871c47a7f48a12b38a994e48a9659fab5d6376f3dbce37559bcb617efe8662d",
  "469dfc0b18c73eb263c4a1476545e7b064a7f862ef53827c22026c97268b2ebf",
  "637c8316ce1d3a2d3af3ae0ef657ea712b661d3399f4a8720e918403d00c79cf",
  "82b1b53c62cf94206973e24c5884ef2f57e8399f57666a74e5954e1d201c0fe1",
  "9fbc76b5aa5a9b792b7f22cc21bfa4761e09a9eb1833fd45ca60d94bfcf4ddd1",
]);
const TEXT = /\.(md|txt|svg|json|ya?ml|mjs|js|html|css)$|^(LICENSE[^/]*|CODEOWNERS)$/;

const files = execFileSync("git", ["ls-files"], { encoding: "utf8" }).split("\n").filter((f) => f && TEXT.test(f.split("/").pop()));
let hits = 0;
for (const f of files) {
  readFileSync(f, "utf8").split("\n").forEach((line, i) => {
    const w = line.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
    for (let k = 0; k < w.length; k++) {
      for (const t of [w[k], k + 1 < w.length ? `${w[k]} ${w[k + 1]}` : null]) {
        if (t && DENY.has(sha(t))) { console.log(`${f}:${i + 1}: blocked word`); hits++; }
      }
    }
  });
}
if (hits) { console.error(`leak-check: ${hits} blocked word(s)`); process.exit(1); }
console.log(`leak-check: ${files.length} files clean`);
