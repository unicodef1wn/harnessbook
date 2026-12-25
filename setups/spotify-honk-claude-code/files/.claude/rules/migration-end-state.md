---
paths:
  - "src/**"
  - "tests/**"
---

# Migration End-State Specification (Template)

Replace the placeholders below with a version-controlled, static specification for each fleet migration campaign.

## Preconditions
- Confirm the repository actually depends on the target library/API before making edits. If not applicable, stop with zero file changes and explain why.

## Target End-State
- All call sites of `legacyClient.fetch(...)` are migrated to `newClient.request(...)`.
- Existing error-handling semantics and retry behavior remain identical.
- No unrelated files or formatting are modified.

## Concrete Before / After Example

Before:
```ts
const res = await legacyClient.fetch(userId, { timeoutMs: 3000 });
```

After:
```ts
const res = await newClient.request({ userId, timeoutMs: 3000 });
```

## Required Verification
- Build, lint, and unit tests pass via the Stop hook (`HONK_BUILD_CMD`, `HONK_LINT_CMD`, `HONK_TEST_CMD`).
- `diff-judge` subagent returns `PASS`.
