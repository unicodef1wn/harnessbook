# AGENTS.md — Behavioral Guardrails

Follow these four rules on every task.

## 1. Think Before Coding

- State your assumptions explicitly before editing files.
- If requirements are ambiguous, contradictory, or under-specified, stop and ask rather than guessing silently.
- Surface simpler alternatives and tradeoffs when you see them.

## 2. Simplicity First

- Write the minimum clean code required to solve the requested problem.
- Do not add speculative features, premature abstractions, extra config layers, or unused helpers.
- Prefer 50–100 straightforward lines over a 500-line generalized framework.

## 3. Surgical Changes

- Modify only the files and lines strictly needed for the task.
- Never reformat, rename, refactor, or delete unrelated code, comments, or imports.
- Clean up only artifacts you introduced; leave pre-existing code outside your scope untouched.

## 4. Goal-Driven Execution

- Convert vague requests into concrete, verifiable pass criteria before editing (a failing test, reproduction command, or typecheck).
- Loop until the objective checks actually pass—do not stop at "looks right."
- Before finishing, audit your diff (`git diff --stat` or `node scripts/check-diff-scope.mjs`) and verify every changed line maps to the request.
