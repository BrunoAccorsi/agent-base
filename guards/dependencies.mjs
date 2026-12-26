/**
 * Libraries are welcome when they help. This stops the ones that only add weight or risk.
 * - Every direct dependency says what it is for in docs/dependencies.json.
 * - Two libraries for the same job, or one for something the platform already does, are refused.
 * - A dependency that is new compared to the base branch is looked up on npm. With no base branch yet, all of them are.
 * Approved exceptions live in guards/dependency-exceptions.json.
 */
import { execFile, execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { promisify } from "node:util";

const MAX_NEW_PACKAGES = 40;
const MAX_MONTHS_QUIET = 18;
const MIN_REASON = 20;
const LICENSES = /^\(?(?:MIT|ISC|Apache-2\.0|BSD-[23]-Clause|0BSD|MPL-2\.0|OFL-1\.1|CC0-1\.0|Unlicense)\b/;
const SAME_JOB = {
  dates: ["date-fns", "dayjs", "luxon", "moment", "@js-temporal/polyfill", "temporal-polyfill"],
  http: ["axios", "ky", "got", "node-fetch", "ofetch", "undici", "superagent"],
  validation: ["zod", "valibot", "yup", "joi", "arktype", "ajv", "superstruct"],
  utilities: ["lodash", "lodash-es", "radash", "remeda", "ramda", "es-toolkit", "underscore"],
  state: ["zustand", "jotai", "redux", "@reduxjs/toolkit", "mobx", "valtio", "recoil"],
  ids: ["uuid", "nanoid", "cuid", "@paralleldrive/cuid2", "ulid"],
  charts: ["recharts", "chart.js", "victory", "@visx/visx", "echarts", "apexcharts", "@nivo/core"],
  icons: ["lucide-react", "react-icons", "@heroicons/react", "@phosphor-icons/react", "@tabler/icons-react"],
  forms: ["react-hook-form", "formik", "@tanstack/react-form", "final-form"],
  translation: ["use-intl", "next-intl", "i18next", "react-intl", "@lingui/core"],
  "class names": ["cn", "clsx", "classnames", "tailwind-merge"],
  "unit tests": ["vitest", "jest", "mocha", "ava"],
  "browser tests": ["@playwright/test", "cypress", "puppeteer", "webdriverio"],
  databases: ["drizzle-orm", "@prisma/client", "typeorm", "kysely", "sequelize", "mikro-orm"],
};
const BUILT_IN = {
  uuid: "crypto.randomUUID()",
  "node-fetch": "fetch",
  lodash: "Object.groupBy, structuredClone, toSorted, or es-toolkit for the rest",
  underscore: "Object.groupBy, structuredClone, toSorted, or es-toolkit for the rest",
  "is-odd": "n % 2",
  "is-even": "n % 2",
  "left-pad": "padStart",
  rimraf: "fs.rm",
  mkdirp: "fs.mkdir with recursive",
  moment: "Intl, or date-fns",
  dotenv: "node --env-file",
};

const git = (...args) => execFileSync("git", args, { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] });
const readJson = (path) => JSON.parse(readFileSync(path, "utf8"));
const external = (manifest) =>
  Object.entries({ ...manifest.dependencies, ...manifest.devDependencies })
    .filter(([, version]) => !version.startsWith("workspace:"))
    .map(([name]) => name);
const atBase = (base, file) => {
  try {
    return git("show", `${base}:${file}`);
  } catch {
    return null; // The file is new on this branch.
  }
};
const countPackages = (lock) =>
  lock
    .split("\npackages:\n")[1]
    ?.split("\nsnapshots:\n")[0]
    ?.match(/^ {2}\S.*:$/gm)?.length ?? 0;

function checkOverlap(name, used, before) {
  const errors = [];
  if (BUILT_IN[name]) errors.push(`${name}: the platform already does this: ${BUILT_IN[name]}`);
  for (const [job, names] of Object.entries(SAME_JOB)) {
    const other = names.includes(name) && names.find((n) => n !== name && used.has(n) && (before.has(n) || n < name));
    if (other) errors.push(`${name}: ${other} already covers ${job}. Use that one`);
  }
  return errors;
}

async function checkOnNpm(name) {
  const fields = [
    "deprecated",
    "time.modified",
    "license",
    "scripts.preinstall",
    "scripts.install",
    "scripts.postinstall",
  ];
  const { stdout } = await promisify(execFile)("npm", ["view", name, ...fields, "--json"]);
  const info = JSON.parse(stdout || "{}");
  const errors = [];
  if (info.deprecated) errors.push(`${name}: deprecated (${info.deprecated.slice(0, 80)}). Use what it recommends`);
  const months = Math.round((Date.now() - Date.parse(info["time.modified"])) / (30.4 * 24 * 60 * 60 * 1000));
  if (!(months <= MAX_MONTHS_QUIET))
    errors.push(`${name}: nothing published for ${months} months. Look for one that is maintained`);
  const script = fields.find((field) => field.startsWith("scripts.") && info[field]);
  if (script) errors.push(`${name}: runs a script when installed (${script})`);
  if (!LICENSES.test(info.license ?? ""))
    errors.push(
      `${name}: license ${info.license ?? "missing"} is not on our list. Look for one with MIT, ISC, Apache or BSD`,
    );
  return errors;
}

const base = process.env.GUARD_BASE ?? "origin/main";
const manifests = git("ls-files", "package.json", "*/package.json").trim().split("\n");
const used = new Set(manifests.flatMap((file) => external(readJson(file))));
const before = new Set(manifests.flatMap((file) => external(JSON.parse(atBase(base, file) ?? "{}"))));
const registry = readJson("docs/dependencies.json");
const exceptions = readJson("guards/dependency-exceptions.json");
const added = [...used].filter((name) => !before.has(name) && !exceptions.packages[name]);

const errors = [
  ...[...used]
    .filter((name) => (registry[name]?.length ?? 0) < MIN_REASON)
    .map((name) => `${name}: say in docs/dependencies.json what it is for and why it is worth having`),
  ...Object.keys(registry)
    .filter((name) => !used.has(name))
    .map((name) => `${name}: no longer used, so remove it from docs/dependencies.json`),
  ...added.flatMap((name) => checkOverlap(name, used, before)),
  ...(await Promise.all(added.map(checkOnNpm))).flat(),
];
const lockBefore = atBase(base, "pnpm-lock.yaml");
if (lockBefore) {
  const growth = countPackages(readFileSync("pnpm-lock.yaml", "utf8")) - countPackages(lockBefore);
  const limit = exceptions.maxNewPackages ?? MAX_NEW_PACKAGES;
  if (growth > limit)
    errors.push(`${growth} more packages installed than on ${base}, the limit is ${limit}. Look for a lighter library`);
}
for (const error of errors) console.error(error);
if (errors.length) console.error("\nIf one of these is worth it, ask the owner for an exception.");
process.exit(errors.length ? 1 : 0);
