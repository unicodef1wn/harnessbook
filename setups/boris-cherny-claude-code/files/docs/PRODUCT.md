# Product & Engineering Principles

Keep this document concise so agents can make autonomous design decisions
without step-by-step micromanagement.

## Core Principles
1. **Default to simplicity:** Prefer the simplest architecture that meets the
   requirement; delete complexity as models and tooling improve.
2. **Observable outcomes:** Define success by measurable user or system metrics
   (latency, error rate, CI duration, passing e2e flows).
3. **Explainable systems:** For unfamiliar or high-risk subsystems, generate
   concise architecture diagrams or walkthrough notes alongside the change.
