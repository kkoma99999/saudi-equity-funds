// Usage: node data/dl-decode.js <jsonfile>
// jsonfile contains { "<key>": "<base64>", ... }. Writes data/pdfs/<key>.pdf for each
// valid %PDF, skips/marks invalid. Prints a compact summary line.
const fs = require("fs");
const path = require("path");
const inFile = process.argv[2];
if (!inFile) { console.error("need json file arg"); process.exit(1); }
const map = JSON.parse(fs.readFileSync(inFile, "utf8"));
const outDir = path.join("data", "pdfs");
fs.mkdirSync(outDir, { recursive: true });
let ok = 0, bad = 0;
const badKeys = [];
for (const [key, b64] of Object.entries(map)) {
  if (!b64 || typeof b64 !== "string") { bad++; badKeys.push(key); continue; }
  const buf = Buffer.from(b64, "base64");
  if (buf.length < 1000 || buf.slice(0, 5).toString("latin1") !== "%PDF-") {
    bad++; badKeys.push(key); continue;
  }
  fs.writeFileSync(path.join(outDir, key + ".pdf"), buf);
  ok++;
}
console.log(`decoded ok=${ok} bad=${bad}` + (badKeys.length ? ` badKeys=${badKeys.join(",")}` : ""));
