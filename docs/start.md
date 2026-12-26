# Start

Steps for an agent. "The owner" is the person who asked. Needs Node 22 or later, pnpm 10 and git.

## New project

1. Copy every file except `.git`, and run `git init -b main`. Delete `docs/start.md` and `docs/images/`, which are only about agent-base. Move `LICENSE` to `guards/LICENSE`, because it covers what came from here and not the new project.
2. Ask the owner for the project's name, why it exists, who it is for and what the first version is not. Put the name in `package.json` and a short answer under "This project" in `AGENTS.md`.
3. Replace this README with one about the project.
4. Run `pnpm install`, then `pnpm verify`. It must pass before any product code.
5. Start the first change: copy `intent/_template` and write its `intent.md` with the owner.
6. Replace the example in `src` and `test` together with the first real module.
7. On GitHub, create the `guards-approved` label. `Protected files` fails on a pull request that changes the checks until the owner adds it.

## Existing project

Work on a branch, and never overwrite a file that is already there without comparing the two.

1. **Look first.** Note the package manager, folders, linter, formatter, test runner, CI, hooks and any `AGENTS.md` or `CLAUDE.md`.
2. **Ask the owner** before replacing a tool that does the same job as one here, such as ESLint, Prettier, Jest or Husky, and before reformatting the code. Keep the existing tool if there is no answer.
3. **Copy as is:** `guards/`, `LICENSE` as `guards/LICENSE`, `.betterleaks.toml`, `CLAUDE.md`, `REVIEW.md`, `intent/_template/` and `docs/lessons.md`.
4. **Merge:**

   | File                                              | What to adapt                                                                    |
   | ------------------------------------------------- | -------------------------------------------------------------------------------- |
   | `AGENTS.md`                                       | Keep the project's own rules, under "This project"                               |
   | `package.json`                                    | Add the missing scripts and development dependencies, and keep the project's own |
   | `biome.json`, `knip.json`, `.jscpd.json`          | Real source folders, entry files and generated files to ignore                   |
   | `stryker.config.json`                             | `mutate` covers only business rules, not screens                                 |
   | `tsconfig.json`, `vitest.config.ts`               | Keep the project's, and bring over only the stricter options                     |
   | `pnpm-workspace.yaml`, `lefthook.yml`, `.github/` | Keep existing packages, hooks and jobs. Without pnpm, translate the commands     |
   | `guards/protected.txt`                            | The paths of every file that configures a check in this project                  |

5. **Write what is true today:** "This project" in `AGENTS.md` and `docs/decisions.md`, from the code and what the owner confirms, and one line for each direct dependency in `docs/dependencies.json`.
6. **Run each check on its own** and list what it finds. Fix what is small and safe. For the rest, show the owner the count for each check and let them choose: fix now, or record it as an exception. Exceptions go in `guards/suppressions.json` and `guards/dependency-exceptions.json`. Never lower a limit silently.
7. **Prove it:** `pnpm guard:self-test` plants mistakes and must catch them all. Then run `pnpm verify` and put both results in the pull request, with what was left out and why.

In another language, keep the documents, Betterleaks, jscpd and Lefthook, and ask the owner which linter, type checker and test runner should replace the rest.
