---
description: Generate a clear architectural walkthrough and Mermaid diagram for an unfamiliar module or codebase
---

Act like a senior staff architect explaining `$ARGUMENTS` (or the current
repository if no target is given) at a whiteboard:

1. **Map the boundaries:** Identify entry points, core modules, external
   dependencies, and where state lives.
2. **Trace the primary data/control flow:** Walk through one concrete end-to-end
   request or execution path with exact `file:line` references.
3. **Draw an architecture diagram:** Produce a clean Mermaid `flowchart` or
   `sequenceDiagram` showing how components interact.
4. **Highlight invariants & sharp edges:** Point out non-obvious constraints,
   coupling, failure modes, and where tests live.
5. **Save artifact (optional):** If the user asks for a persistent walkthrough,
   write it to `docs/walkthrough-<topic>.md` (or a self-contained interactive
   HTML file if visual exploration was requested).
