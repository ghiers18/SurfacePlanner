// Design-token guardian: fails if raw hex colors appear in src/ outside the token source.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const ROOT = "src";
const ALLOWLIST = ["src/theme/tokens.ts"];
const HEX = /#[0-9a-fA-F]{3,8}\b/;
const violations = [];

function walk(dir) {
  for (const entry of readdirSync(dir)) {
    const p = join(dir, entry);
    if (statSync(p).isDirectory()) {
      walk(p);
    } else if (/\.(ts|tsx)$/.test(p) && !ALLOWLIST.includes(p.replace(/\\/g, "/"))) {
      readFileSync(p, "utf8")
        .split("\n")
        .forEach((line, i) => {
          if (HEX.test(line)) violations.push(`  ${p}:${i + 1}  ${line.trim()}`);
        });
    }
  }
}

walk(ROOT);

if (violations.length) {
  console.error("✗ Raw hex colors found — use theme tokens instead:\n" + violations.join("\n"));
  process.exit(1);
}
console.log("✓ Token check passed: no raw hex outside src/theme/tokens.ts");
