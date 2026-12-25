---
paths:
  - "src/**"
  - "tests/**"
---

# End-to-End Verification Rule

- Every behavioral change must be verified through a real execution surface
  (test suite, CLI run, HTTP check, or browser smoke flow)—not just static
  reading.
- Never weaken or delete failing assertions to make checks pass.
- Report exact commands run and observed exit codes in the final summary.
