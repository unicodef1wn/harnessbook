# Security & Safety Principles

Guardrails for autonomous execution (Auto Mode, cloud Projects, and scheduled
Routines):

1. **Never commit secrets:** Credentials, tokens, and `.env` files must never be
   staged, printed, or copied into docs.
2. **Human checkpoints for irreversible actions:** Require explicit human
   approval before production deploys, destructive DB migrations, force pushes,
   or external side effects.
3. **Validate trust boundaries:** Sanitize external input, enforce auth checks
   server-side, and keep permission scopes minimal in CI workflows.
