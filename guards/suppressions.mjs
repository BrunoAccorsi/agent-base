// Fails when a file has more silenced rules than guards/suppressions.json allows.
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";

const MARKS =
  /biome-ignore|oxfmt-ignore|@ts-(?:ignore|expect-error|nocheck)|@boundaries-ignore|jscpd:ignore|cpd-disable|Stryker disable|knip-ignore|v8 ignore|istanbul ignore|eslint-disable|oxlint-disable|betterleaks:allow|gitleaks:allow/g;
const allowed = JSON.parse(readFileSync("guards/suppressions.json", "utf8"));
const patterns = ["*.ts", "*.tsx", "*.js", "*.jsx", "*.mjs", "*.cjs", "*.css", "*.html", "*.json", "*.yml", "*.yaml"];
const files = execFileSync("git", ["ls-files", "-co", "--exclude-standard", ...patterns], { encoding: "utf8" });

let failed = false;
for (const file of files.trim().split("\n")) {
  if (file.startsWith("guards/") || !existsSync(file)) continue;
  const count = readFileSync(file, "utf8").match(MARKS)?.length ?? 0;
  const limit = allowed[file] ?? 0;
  if (count <= limit) continue;
  failed = true;
  console.error(
    `${file}: ${count} silenced rule(s), ${limit} allowed. Fix the cause. If it is a false alarm, ask the owner.`,
  );
}
process.exit(failed ? 1 : 0);
