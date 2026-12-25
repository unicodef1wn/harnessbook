---
paths:
  - "src/**"
  - "apps/**"
---

# Code Quality & Minimalism Rules

- Solve the stated goal directly; avoid speculative abstractions or drive-by
  refactors outside the task scope.
- When optimizing a metric (latency, CI time, bundle size), measure baseline
  first, verify improvement with the same command, and report before/after
  numbers.
- Remove dead code, unused exports, and obsolete feature flags when encountered
  during routine maintenance passes.
