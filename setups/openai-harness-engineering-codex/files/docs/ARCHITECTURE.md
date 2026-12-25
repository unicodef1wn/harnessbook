# Architecture & Enforced Boundaries

This document is the repository's architectural system of record. Every rule
listed here is mechanically enforced by `node scripts/lint-arch.mjs`.

## 1. Forward-Only Layering Model (`src/`)

Code under `src/` is organized into six ordered layers. A layer may import only
from itself or strictly lower layers:

```text
types  ->  config  ->  repo  ->  service  ->  runtime  ->  ui
```

| Layer | Responsibility | Allowed Internal Imports |
|---|---|---|
| `src/types/` | Pure domain types, schemas, error contracts | `types` only |
| `src/config/` | Env parsing, feature flags, static settings | `types`, `config` |
| `src/repo/` | Storage, DB queries, file/API persistence | `types`, `config`, `repo` |
| `src/service/` | Business logic and domain use cases | `types`, `config`, `repo`, `providers`, `service` |
| `src/runtime/` | Bootstrapping, DI wiring, workers, HTTP/CLI entrypoints | `types`, `config`, `repo`, `providers`, `service`, `runtime` |
| `src/ui/` | Presentation components and view state | All lower layers + `providers` |

## 2. Cross-Cutting Layer (`src/providers/`)

`src/providers/` holds cross-cutting adapters (logging, telemetry, external SDK
wrappers, browser/CDP drivers).
- `providers/` may depend only on `types/` and `config/`.
- `service/`, `runtime/`, and `ui/` may consume `providers/`.
- `types/`, `config/`, and `repo/` must stay provider-agnostic.

## 3. Handling Violations

When `node scripts/lint-arch.mjs` fails:
1. Read the `Remediation:` line printed by the linter.
2. Refactor the dependency downward (extract an interface into `src/types/` or invert control).
3. Never delete or bypass a linter rule to make CI green; if the architecture itself needs to change, update this file and `scripts/lint-arch.mjs` in the same PR.
