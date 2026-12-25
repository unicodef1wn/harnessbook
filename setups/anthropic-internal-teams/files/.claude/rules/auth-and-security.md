---
paths:
  - "src/auth/**"
  - "src/security/**"
  - "**/permissions/**"
---

# Auth & Access-Control Rules

- Fail closed on missing or malformed tokens, roles, or policy entries—never fall back to permissive defaults.
- Never log raw credentials, session cookies, API keys, or PII payloads.
- Every permission or auth change requires both an allow-case and a deny-case test.
- Run the `infra-security-review` subagent before handoff.
