# agent-base

**Agents write the code. This catches their mistakes before they reach `main`, with messages they can act on.**

A TypeScript starting point with short instructions, automatic checks and a path from idea to release. No framework, and nothing added to what you ship.

[Start](#start) | [What it catches](#what-it-catches) | [How work goes](#how-work-goes) | [When checks run](#when-checks-run) | [Limits](#limits)

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/catch-dark.svg">
  <img src="docs/images/catch-light.svg" alt="An agent writes its own groupBy using any. The commit stops, and the message says Object.groupBy already exists. The agent silences the rule and is stopped again. It then uses Object.groupBy, four checks pass and the commit goes through.">
</picture>

We planted these mistakes. The code, messages and times come from real commits in this repository, with the output shortened.

## Start

Paste one of these to your coding agent.

### New project

```text
Start a new project from https://github.com/BrunoAccorsi/agent-base.
Follow "New project" in its docs/start.md.
```

### Existing project

```text
Adopt the guardrails from https://github.com/BrunoAccorsi/agent-base in this project.
Follow "Existing project" in its docs/start.md. Ask me before replacing a tool we already use.
```

The [steps](docs/start.md) tell the agent what to copy, what to adapt, what to ask you and how to prove the checks work.

To look around first:

```bash
git clone https://github.com/BrunoAccorsi/agent-base.git
cd agent-base
pnpm install
pnpm verify
```

It needs Node 22 or later and pnpm 10.

## What it catches

| The agent                         | What it reads                                                                                                                      |
| --------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| Rewrites something that exists    | `This already exists in the platform (structuredClone, Object.groupBy, crypto.randomUUID, Intl) or in a mature library. Use that.` |
| Adds a library nobody needs       | `moment: the platform already does this: Intl, or date-fns`                                                                        |
| Copies code and changes the names | `Clone found (typescript, similar (ast) ~1.00)`                                                                                    |
| Silences a rule to get past it    | `1 silenced rule(s), 0 allowed. Fix the cause.`                                                                                    |
| Skips a test                      | `Don't disable tests.`                                                                                                             |
| Forgets to wait for a promise     | `A "floating" Promise was found`                                                                                                   |
| Leaves code nobody uses           | `Unused files (1)`                                                                                                                 |
| Writes a test that proves nothing | `Final mutation score 33.33 under breaking threshold 85`                                                                           |

It also stops keys and tokens, library releases less than 7 days old, and install scripts nobody approved.

**The last row matters most.** This test runs every line of the function, and it passes:

```ts
test("clamp returns a number", () => {
  expect(typeof clamp(5, 0, 10)).toBe("number");
});
```

[Stryker](https://stryker-mutator.io) then broke `clamp` in three ways, and the test noticed one. Coverage would not have told you.

**Who checks the checks?** `pnpm guard:self-test` plants eight mistakes and fails if any of them gets through, so an update cannot quietly turn a rule off.

## How work goes

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/stages-dark.svg">
  <img src="docs/images/stages-light.svg" alt="Plan, Design, Build, Test, Deploy and Maintain form a loop. Plan commits intent.md, Design spec.md and Build plan.md. Test runs pnpm verify, Deploy uses REVIEW.md, and Maintain writes lessons.md. You accept the intent, the spec, the plan and the merge.">
</picture>

The stages come from Anthropic's [AI-native SDLC playbook](https://claude.com/resources/articles/the-ai-native-sdlc-playbook). Here they are files ready to fill in.

- **One folder for each change.** Copy [intent/_template](intent/_template) and you have the [intent](intent/_template/intent.md), the [spec](intent/_template/spec.md) and the [plan](intent/_template/plan.md). Several changes can run at once.
- **Small fixes skip the documents.** If they touch money, personal data, sign-in or stored data, they are not small.
- **Whoever wrote it does not approve it.** A new session reviews with [REVIEW.md](REVIEW.md), and you decide the merge.

Agents get all of this from [AGENTS.md](AGENTS.md), which fits on a page. `CLAUDE.md` only points to it.

<details>
<summary>Who decides what at each stage</summary>

| Stage    | Your role                      | What you bring      | What is committed                                                                        |
| -------- | ------------------------------ | ------------------- | ---------------------------------------------------------------------------------------- |
| Plan     | Product owner                  | What is worth doing | `intent.md`: the problem, the outcome and the limits                                     |
| Design   | Product owner                  | Taste               | `spec.md`: requirements, concerns and a mockup                                           |
| Build    | Engineer                       | Judgment            | `plan.md`: files, order, risks and proof. Then the code                                  |
| Test     | Engineer                       | Judgment            | Tests, all run by `pnpm verify`                                                          |
| Deploy   | Reviewer, then release manager | Accountability      | The reviewed pull request and the merge                                                  |
| Maintain | Product owner                  | Judgment            | A line in `docs/lessons.md`, and a new `intent.md` when the problem is bigger than a fix |

One person can play every role.

</details>

## When checks run

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/when-dark.svg">
  <img src="docs/images/when-light.svg" alt="A commit runs format, lint, copied code, keys and silenced rules in about 1 second. A push runs every check in about 7 seconds. A pull request runs everything again on a clean machine in about 35 seconds.">
</picture>

Measured on this repository, which is almost empty. The push grows with your code and tests, mostly because of Stryker.

An agent also cannot loosen a rule unseen. A pull request that touches the files in [guards/protected.txt](guards/protected.txt) shows a failed check until you add the `guards-approved` label.

<details>
<summary>The tool behind each check</summary>

| Check                                          | Tool                                                                          |
| ---------------------------------------------- | ----------------------------------------------------------------------------- |
| Format, lint, types used safely, import cycles | [Biome](https://biomejs.dev), with our own rule in `guards/biome`             |
| Types and tests                                | [TypeScript](https://www.typescriptlang.org) and [Vitest](https://vitest.dev) |
| Copied code                                    | [jscpd](https://github.com/kucherenko/jscpd)                                  |
| Unused files, exports and libraries            | [knip](https://knip.dev)                                                      |
| Tests that prove nothing                       | [Stryker](https://stryker-mutator.io)                                         |
| Keys and tokens                                | [Betterleaks](https://github.com/betterleaks/betterleaks)                     |
| Abandoned, repeated or unexplained libraries   | `guards/dependencies.mjs`                                                     |
| Silenced rules                                 | `guards/suppressions.mjs`                                                     |
| New releases and install scripts               | pnpm, in `pnpm-workspace.yaml`                                                |
| Git hooks                                      | [Lefthook](https://github.com/evilmartians/lefthook)                          |

</details>

## Why checks instead of longer instructions

An instruction is a request. [Claude Code's documentation](https://code.claude.com/docs/en/memory) calls `CLAUDE.md` context, not enforced configuration. One [study of these files](https://arxiv.org/abs/2602.11988) found that they did not generally raise success rates and added more than 20% to the cost. They helped to state practices an agent would not guess.

So `AGENTS.md` keeps only those, and everything a tool can decide is a check.

## Limits

- **It does not know if you are building the right thing.** That is what the intent, the spec and your review are for.
- **It can be bypassed.** `--no-verify` skips the hooks, and an agent with your account can add your label. Make the CI checks required on GitHub to close the first gap.
- **It is TypeScript.** The documents, copied code, keys and hooks work in other languages. The rest needs other tools.
- **It is new.** It has been tried on small test projects, one new and one existing, not on a large codebase.
- **It leaves things out on purpose.** Framework, database, login and hosting are your choice. So are the playbook's agent evals, production gate and monitoring.

## Contributing

Found a mistake that agents make and nothing here catches? Open an issue with the code and the message you wish the agent had read.

## License and credits

[MIT](LICENSE). The stages follow [Anthropic's playbook](https://claude.com/resources/articles/the-ai-native-sdlc-playbook). This is an independent project, not made or endorsed by Anthropic.
