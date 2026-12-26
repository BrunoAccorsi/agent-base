/** Plants one mistake at a time in a throwaway copy and checks that the guard notices it. */
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { after, before, test } from "node:test";

const root = path.resolve(import.meta.dirname, "../..");
const bin = (name) => path.join(root, "node_modules/.bin", name);
let copy;

before(() => {
  copy = mkdtempSync(path.join(tmpdir(), "guards-"));
  for (const file of ["biome.json", ".jscpd.json", ".betterleaks.toml", "guards", "tsconfig.json"])
    cpSync(path.join(root, file), path.join(copy, file), { recursive: true });
  symlinkSync(path.join(root, "node_modules"), path.join(copy, "node_modules"));
  writeFileSync(path.join(copy, ".gitignore"), "node_modules\n");
  spawnSync("git", ["init", "-q"], { cwd: copy });
});
after(() => rmSync(copy, { recursive: true, force: true }));

function run(files, command, args) {
  for (const [file, text] of Object.entries(files)) {
    mkdirSync(path.dirname(path.join(copy, file)), { recursive: true });
    writeFileSync(path.join(copy, file), text);
  }
  const { status, stdout, stderr } = spawnSync(command, args, { cwd: copy, encoding: "utf8" });
  for (const file of Object.keys(files)) rmSync(path.join(copy, file));
  return { status, output: stdout + stderr };
}

const CODE = "src/planted.ts";
const mistakes = [
  ["any", CODE, "export const f = (x: any) => x;", "noExplicitAny"],
  ["an unsafe cast", CODE, "export const f = (x: unknown) => x as string;", "noUnsafeTypeAssertion"],
  ["a forgotten promise", CODE, "async function save() {}\nexport function f() {\n  save();\n}", "noFloatingPromises"],
  ["a rewritten library function", CODE, "export function debounce() {}", "This already exists"],
  [
    "a skipped test",
    "test/planted.test.ts",
    'import { expect, test } from "vitest";\ntest.skip("a", () => expect(1).toBe(1));',
    "noSkippedTests",
  ],
];
for (const [name, file, code, expected] of mistakes) {
  test(`Biome catches ${name}`, () => {
    const { status, output } = run({ [file]: code }, bin("biome"), ["lint", "--colors=off", file]);
    assert.ok(output.includes(expected), output);
    assert.equal(status, 1);
  });
}

test("suppressions catches a silenced rule", () => {
  const files = { [CODE]: "// biome-ignore lint: later\nexport const a = 1;" };
  assert.equal(run(files, "node", ["guards/suppressions.mjs"]).status, 1);
});

test("jscpd catches a copy with other names", () => {
  const body = (list, sum, item) =>
    `export function ${list}Total(${list}: { price: number; count: number; ok: boolean }[]) {\n  let ${sum} = 0;\n  for (const ${item} of ${list}) {\n    if (!${item}.ok) continue;\n    ${sum} += ${item}.price * ${item}.count;\n    if (${sum} > 1000) ${sum} = Math.round(${sum} / 10) * 10;\n  }\n  return Math.max(${sum}, 0);\n}\n`;
  const files = { "src/a.ts": body("orders", "sum", "order"), "src/b.ts": body("items", "amount", "item") };
  assert.notEqual(run(files, bin("jscpd"), ["."]).status, 0);
});

test("Betterleaks catches a key", () => {
  const key = ["gh", "p_", "Bx7Kq2Lm9Zr4Tw8Yp3Nc6Vd1Hs5Jf0GaQw2E"].join("");
  const args = ["dir", "src", "-c", ".betterleaks.toml", "--no-banner", "--redact"];
  const { status, output } = run({ [CODE]: `export const key = "${key}";` }, bin("betterleaks"), args);
  assert.equal(status, 1, output);
});
