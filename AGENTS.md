# Rules for agents

"The owner" is the person who runs this project. Agents draft and build; the owner accepts, merges and releases.

## Commands

- Install: `pnpm install`
- While working: `pnpm format`, `pnpm check-types`, `pnpm test`
- Before handing over: `pnpm verify`, which runs every check and must finish with no error

## How a change goes

Each change has a folder, `intent/<date>-<name>/`, copied from [intent/_template](intent/_template). Each stage reads the file of the one before.

1. **Plan:** write `intent.md` with the owner.
2. **Design:** from the accepted intent, write `spec.md`, with a mockup if there is a screen. Put what worries you first.
3. **Build:** from the accepted spec, write `plan.md`. Write code only after the owner accepts it.
4. **Test:** check your own work until `pnpm verify` passes. For a screen, compare it with the mockup.
5. **Deploy:** open a pull request that links the folder. A new session reviews it with [REVIEW.md](REVIEW.md).
6. **Maintain:** a problem in use becomes a line in [docs/lessons.md](docs/lessons.md), and a new intent if it is bigger than one fix.

**Small change:** a fix, a text or a refactor that adds no behaviour skips the folder and starts at Build, with the plan in the pull request. If it touches money, personal data, sign-in or stored data, it is not small.

## Rules

- **Decisions:** do not add or replace a framework, service or important library, or change anything costly to reverse, without the owner's approval. Bring options, trade-offs and a recommendation. Read [docs/decisions.md](docs/decisions.md) first, and record the answer there in the same change.
- **Open points:** never settle on your own what an intent or a spec lists as open. Ask.
- **Language:** code, documents, commits and pull requests are in English.
- **Libraries:** use one instead of rewriting what it does, and prefer what the platform has. Say what it is for in `docs/dependencies.json`.
- **Data:** no real user data and no secrets in the repository.
- **Evidence:** write the result of `pnpm verify` in the pull request. Never use `--no-verify`.

## Tests

- Test a behaviour once, where it lives. Extend an existing test before adding one. Do not test a library, a type or a constant.
- **Fixing a bug:** first write a test that fails because of it, and commit it. Then fix the code without changing that test.
- Never compute the expected value with the same formula as the code.

## When a check fails

Fix the cause. Do not silence a rule, lower a limit or edit what `guards/protected.txt` lists. If a rule is wrong, explain why and wait for the owner. Only the owner adds the `guards-approved` label.

## This project

Only what an agent cannot find out from the code. Keep this file under a page.

### What it is and who it is for

### Architecture

### Things agents get wrong

When the same mistake happens twice, write the correction here, or better, turn it into a check.
