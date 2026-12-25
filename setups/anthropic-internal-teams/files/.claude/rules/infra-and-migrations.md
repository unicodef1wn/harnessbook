---
paths:
  - "infra/**"
  - "**/*.tf"
  - "**/migrations/**"
  - "**/*.sql"
---

# Infrastructure & Database Migration Rules

- Never execute `terraform apply`, `terraform destroy`, or destructive SQL (`DROP TABLE`, `TRUNCATE`, `DELETE` without `WHERE`) directly from an agent session.
- Always pair schema migrations with an explicit rollback or forward-fix note.
- Prefer additive, backward-compatible migrations (expand -> backfill -> contract) over in-place column renames or drops.
- Before finishing any PR touching these paths, delegate a read-only pass to `infra-security-review`.
