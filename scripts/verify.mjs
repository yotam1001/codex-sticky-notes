import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";

const files = [
  "codex-sticky-notes.js",
  "demo.html",
  "README.md",
  "Start-Codex-Sticky.cmd",
  "Start-Codex-Sticky.vbs",
];

execFileSync(process.execPath, ["--check", "codex-sticky-notes.js"], { stdio: "inherit" });

const forbidden = [
  new RegExp("[A-Z]:" + "\\\\" + "Us" + "ers" + "\\\\" + "[^\\\\]+" + "\\\\" + "App" + "Data", "i"),
  new RegExp("codex-" + "sticky-" + "work", "i"),
  new RegExp("gh" + "o_[A-Za-z0-9_]+", "i"),
  new RegExp("gh" + "p_[A-Za-z0-9_]+", "i"),
  new RegExp("github" + "_pat_[A-Za-z0-9_]+", "i"),
  /sk-[A-Za-z0-9]{20,}/,
  new RegExp("OPENAI" + "_API_KEY"),
  /Bearer\s+[A-Za-z0-9._-]+/,
];

for (const file of files) {
  const source = readFileSync(file, "utf8");
  for (const pattern of forbidden) {
    if (pattern.test(source)) {
      throw new Error(`${file} contains forbidden private pattern ${pattern}`);
    }
  }
}

console.log("Verification passed.");
