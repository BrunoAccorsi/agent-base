# Review instructions

Whoever wrote the change does not approve it. An agent reviews in a new session, and the owner decides the merge and the release.

## Passes

Tag each finding with its pass.

- **Bugs:** logic errors, broken edge cases, errors swallowed in silence, and behaviour with no test that would fail without it.
- **Security:** secrets, missing permission checks, unsafe input, and personal data in logs.
- **Compliance:** the change matches its `spec.md` and `plan.md`, follows `AGENTS.md`, weakens no check and takes no decision the owner did not approve.

## What Important means here

Findings that would break behaviour, lose or leak data, spend or show money wrongly, or cannot be undone. Style and naming are nits.

## Cap the nits

Report at most five, and the rest as a count.

## Do not report

Anything `pnpm verify` already checks, and generated files.
