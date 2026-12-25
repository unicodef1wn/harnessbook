<p align="center">
  <img src="assets/banner.jpg" alt="Harnessbook: runnable Claude Code and Codex harnesses from real engineering teams" width="100%" />
</p>

<p align="center">
  <a href="#catalog"><img src="https://img.shields.io/badge/setups-11-0D1117?style=flat-square&logo=github" alt="Setups" /></a>
  <img src="https://img.shields.io/badge/tools-Claude_Code_%7C_Codex-161B22?style=flat-square" alt="Tools" />
  <a href="BENCHMARK.md"><img src="https://img.shields.io/badge/validation-Level_1_passing-238636?style=flat-square" alt="Validation" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MITNC--1.0_(No_Claude)-D93F0B?style=flat-square" alt="MIT + No Claude License" /></a>
</p>

<p align="center">
  Real <strong>Claude Code</strong> and <strong>Codex</strong> harnesses distilled from engineering blogs, public repos, and talks by OpenAI, Anthropic, Spotify, Vercel, HumanLayer, and independent builders. Drop the configs, hooks, and scripts straight into your repo.
</p>

## Why this exists

Most coding-agent repos are either giant link dumps or made-up "10x engineer" prompt packs. Harnessbook keeps a narrower bar:

- Every setup links back to a concrete primary source (engineering post, public repo, X thread, or talk).
- Each folder ships working files you can actually drop into a project: `CLAUDE.md`, `AGENTS.md`, `.claude/settings.json`, `.claude/rules/`, `.claude/agents/`, `.codex/config.toml`, `.codex/skills/`, `.mcp.json`, `.worktreeinclude`, and zero-dependency Node/Bash guard scripts.
- Every file is tagged honestly as `verbatim`, `excerpt`, `reconstructed`, or `implementation`. No invented private prompts and no guessed model names.
- Every setup has to pass `node scripts/validate.ts` (schema, workflow graph, JSON/JS/Bash syntax, frontmatter, and a 150-line cap on root instruction files).

## Catalog

| Setup | Author / Team | Tool | Pattern | What is inside | Files |
|---|---|---|---|---|---|
| [**Harness Engineering with Codex**](setups/openai-harness-engineering-codex/breakdown.md) | Ryan Lopopolo & OpenAI Engineering | `codex` | `ci-autonomous` | ~60-line `AGENTS.md` map, `lint-arch.mjs` layer guard, `.codex/config.toml`, `exec-plan` & `doc-gardening` skills | [Browse `files/`](setups/openai-harness-engineering-codex/files) |
| [**Two-Agent Long-Running Harness**](setups/anthropic-long-running-harness/breakdown.md) | Anthropic Engineering | `claude-code` | `subagent-delegation` | `initializer` + `coding-worker`, `/run-shift`, `feature_list.json`, `PreToolUse` `guard-command-allowlist.mjs`, `Stop` `verify-handoff.mjs` | [Browse `files/`](setups/anthropic-long-running-harness/files) |
| [**Cloud Projects, Auto Mode & Routines (Dec 2026)**](setups/boris-cherny-claude-code/breakdown.md) | Boris Cherny (Anthropic) | `claude-code` | `subagent-delegation` | <25-line `CLAUDE.md`, path-scoped `.claude/rules/`, `/routine-dead-code`, `/routine-fuzz`, `/optimize-metric`, `/explain-codebase`, `.mcp.json`, PR Actions | [Browse `files/`](setups/boris-cherny-claude-code/files) |
| [**Frequent Intentional Compaction (RPI)**](setups/dex-horthy-context-engineering/breakdown.md) | Dex Horthy (HumanLayer) | `claude-code` | `plan-execute-review` | `codebase-locator` & `codebase-analyzer`, `/research`, `/plan`, `/implement`, `thoughts/`, `hack/verify.sh`, `Stop` `check-compaction.mjs` | [Browse `files/`](setups/dex-horthy-context-engineering/files) |
| [**Official Codex CLI Production Setup**](setups/openai-codex-official-setup/breakdown.md) | OpenAI Codex Team | `codex` | `single-agent-loop` | `.codex/config.toml` (4 profiles, `[agents]`, Context7 & GitHub MCP), `AGENTS.override.md`, `pr-review` (`collect-diff.mjs`) & `bugfix-triage` (`capture-repro.mjs`) skills | [Browse `files/`](setups/openai-codex-official-setup/files) |
| [**4 Behavioral Guardrails + Surgical Hooks**](setups/andrej-karpathy-agent-rules/breakdown.md) | Andrej Karpathy | `claude-code`, `codex` | `single-agent-loop` | 35-line `CLAUDE.md`/`AGENTS.md`, `PreToolUse` `guard-surgical.mjs` (`exit 2`), `Stop` `check-diff-scope.mjs --hook`, strict `.codex/config.toml` | [Browse `files/`](setups/andrej-karpathy-agent-rules/files) |
| [**Anthropic Internal Teams Full Stack**](setups/anthropic-internal-teams/breakdown.md) | Anthropic Internal Teams | `claude-code` | `parallel-worktrees` | `.worktreeinclude`, `PreToolUse` `guard-infra-bash.mjs` & `Stop` `check-worktree-clean.mjs`, path-scoped `.claude/rules/`, isolated `infra-security-review` (`worktree` + `memory`), `.mcp.json` | [Browse `files/`](setups/anthropic-internal-teams/files) |
| [**Two-Context Spec & Parallel VibeTunnel Fleet**](setups/peter-steinberger-two-context-spec/breakdown.md) | Peter Steinberger (`@steipete`) | `claude-code` | `parallel-worktrees` | CLI-first `CLAUDE.md`, `/spec` & `/ship` (`docs/spec.md`), `vt-fleet.sh`, `fleet-status.mjs` dashboard, `Notification` `notify-idle.mjs`, `claude-wrapper.zsh`, `PreToolUse`/`Stop` hooks | [Browse `files/`](setups/peter-steinberger-two-context-spec/files) |
| [**Honk Background Coding Agent & Verification Loop**](setups/spotify-honk-claude-code/breakdown.md) | Spotify Engineering | `claude-code` | `ci-autonomous` | End-state `.claude/rules/migration-end-state.md`, `preload-repo-context.mjs`, `guard-tool-surface.mjs`, anti-cheat `honk-diff-gate.mjs`, `diff-judge` subagent, `honk-runner.mjs` | [Browse `files/`](setups/spotify-honk-claude-code/files) |
| [**Durable Claude Code Harness on Vercel Sandbox**](setups/vercel-durable-claude-sandbox/breakdown.md) | Vercel Engineering | `claude-code` | `ci-autonomous` | `HarnessAgent` + `createVercelNetworkSandboxSession` + `@workflow/world-vercel`, `sandbox-config.json`, `guard-sandbox-boundary.mjs`, secret-leak `verify-sandbox-exit.mjs`, `sandbox-auditor` | [Browse `files/`](setups/vercel-durable-claude-sandbox/files) |
| [**Autoresearch Ratchet Loop (`program.md`)**](setups/andrej-karpathy-autoresearch/breakdown.md) | Andrej Karpathy | `claude-code`, `codex` | `single-agent-loop` | `program.md` steering contract, read-only evaluator guard `guard-readonly-eval.mjs` (`exit 2`), `ratchet-step.sh` keep-or-revert runner, `results.tsv`, Codex `ratchet` profile | [Browse `files/`](setups/andrej-karpathy-autoresearch/files) |

## Which harness should I pick?

- **Solo feature work without over-engineering:** `andrej-karpathy-agent-rules` (works on both Claude Code and Codex) or `dex-horthy-context-engineering` (Research -> Plan -> Implement).
- **Running 3-8 parallel branches at once:** `peter-steinberger-two-context-spec` (worktree fleet + `fleet-status.mjs` + idle notifications) or `anthropic-internal-teams` (`.worktreeinclude` + isolated security reviewer).
- **Codex CLI daily driver or repo architecture guardrails:** `openai-codex-official-setup` (4 profiles, `[agents]`, MCP) or `openai-harness-engineering-codex` (`lint-arch.mjs` + `exec-plan`).
- **Overnight or multi-session autonomous builds:** `anthropic-long-running-harness` (`feature_list.json` + anti-tamper hooks), `andrej-karpathy-autoresearch` (`program.md` + metric Ratchet Loop), or `boris-cherny-claude-code` (routines + PR workflows).
- **Background CI migrations or cloud sandboxes:** `spotify-honk-claude-code` (context preloader + anti-cheat diff gate + `diff-judge`) or `vercel-durable-claude-sandbox` (Vercel Sandbox + AI Gateway + durable replay).

## Feature matrix

| Setup | Hooks | Subagents | Skills / Cmds | Worktrees | MCP | Codex |
|---|:---:|:---:|:---:|:---:|:---:|:---:|
| `openai-harness-engineering-codex` | - | - | ✓ | - | - | ✓ |
| `anthropic-long-running-harness` | ✓ | ✓ | ✓ | - | - | - |
| `boris-cherny-claude-code` | ✓ | ✓ | ✓ | - | ✓ | - |
| `dex-horthy-context-engineering` | ✓ | ✓ | ✓ | - | - | - |
| `openai-codex-official-setup` | - | ✓ | ✓ | - | ✓ | ✓ |
| `andrej-karpathy-agent-rules` | ✓ | - | - | - | - | ✓ |
| `anthropic-internal-teams` | ✓ | ✓ | ✓ | ✓ | ✓ | - |
| `peter-steinberger-two-context-spec` | ✓ | - | ✓ | ✓ | - | - |
| `spotify-honk-claude-code` | ✓ | ✓ | - | - | ✓ | - |
| `vercel-durable-claude-sandbox` | ✓ | ✓ | - | - | - | - |
| `andrej-karpathy-autoresearch` | ✓ | - | - | - | - | ✓ |

## Cherry-pick a single script

You do not need to adopt a full setup to get value out of it. Each script below is zero-dependency Node or Bash and drops straight into an existing repo:

- [`honk-diff-gate.mjs`](setups/spotify-honk-claude-code/files/scripts/honk-diff-gate.mjs): `Stop` hook that blocks deleted test files, added `it.skip`/`@Ignore`/`eslint-disable`, and oversized diffs.
- [`verify-sandbox-exit.mjs`](setups/vercel-durable-claude-sandbox/files/scripts/verify-sandbox-exit.mjs): `Stop` hook that scans newly added diff lines for leaked API keys (`sk-ant-`, `sk-proj-`, `ghp_`, `AKIA`, private keys).
- [`guard-surgical.mjs`](setups/andrej-karpathy-agent-rules/files/scripts/guard-surgical.mjs): `PreToolUse` hook that blocks destructive git commands and out-of-scope edits with exit code 2.
- [`fleet-status.mjs`](setups/peter-steinberger-two-context-spec/files/scripts/fleet-status.mjs) & [`notify-idle.mjs`](setups/peter-steinberger-two-context-spec/files/scripts/notify-idle.mjs): terminal status table for parallel git worktrees (branch, dirty count, `docs/spec.md` checklist progress) plus idle tab notifications.
- [`preload-repo-context.mjs`](setups/spotify-honk-claude-code/files/scripts/preload-repo-context.mjs): scans repo stack, build/test scripts, top-level layout, and recent git hotspots into compact JSON before an agent run starts.
- [`ratchet-step.sh`](setups/andrej-karpathy-autoresearch/files/scripts/ratchet-step.sh) & [`guard-readonly-eval.mjs`](setups/andrej-karpathy-autoresearch/files/scripts/guard-readonly-eval.mjs): time-boxed keep-or-revert metric loop with a `PreToolUse` lock on read-only evaluator files.
- [`lint-arch.mjs`](setups/openai-harness-engineering-codex/files/scripts/lint-arch.mjs): enforces directional architecture layer boundaries across imports.

## Quick start (CLI installer & repo doctor)

Harnessbook ships a zero-dependency Node 22+ CLI (`bin/harnessbook.mjs`) that safely merges `.claude/settings.json` and `.mcp.json` instead of clobbering your existing config:

```bash
# Run directly via npx (no install) or from a local clone
npx github:unicodef1wn/harnessbook list
npx github:unicodef1wn/harnessbook inspect spotify-honk-claude-code

# Preview what will be created or merged into your repo
npx github:unicodef1wn/harnessbook add andrej-karpathy-agent-rules --dry-run

# Cherry-pick only hooks and scripts without touching your CLAUDE.md
npx github:unicodef1wn/harnessbook add andrej-karpathy-agent-rules --only hooks,scripts

# Audit your current repo's CLAUDE.md/AGENTS.md, hooks, permissions, and secret hygiene
npx github:unicodef1wn/harnessbook doctor .
```

Or copy files manually from a local clone:

```bash
git clone https://github.com/unicodef1wn/harnessbook.git
node harnessbook/bin/harnessbook.mjs add openai-harness-engineering-codex --target /path/to/your-repo
```

## Repo layout

Each setup under `setups/<slug>/` is plain files and YAML, easy to parse or copy by hand:

```text
setups/<slug>/
├── meta.yaml       # Author, sources, pattern, building blocks, workflow graph, artifact list
├── breakdown.md    # Walkthrough, attribution notes, trade-offs
└── files/          # Drop-in configs using real target paths (.claude/, .codex/, docs/, scripts/)
```

### Attribution tags (`artifacts[].origin`)

| Tag | Meaning |
|---|---|
| `verbatim` | Copied directly from the author's public repo, gist, or post |
| `excerpt` | Short referenced excerpt from a primary source |
| `reconstructed` | Transcribed from shown terminal screens, demos, or slides |
| `implementation` | Working Claude Code or Codex config/script built from the author's documented mechanism |

## Validation

Run the local validator with Node 22+ (plus Ruby or Python with PyYAML):

```bash
node scripts/validate.ts
```

It checks every setup against [schema/setup.schema.json](schema/setup.schema.json), verifies all role/step graph links and declared file paths, runs syntax checks on `.json`, `.mjs`/`.js`, `.sh`, and YAML frontmatter, and enforces the 150-line cap on root `CLAUDE.md` and `AGENTS.md`. Details on our two-level eval live in [BENCHMARK.md](BENCHMARK.md).

## Contributing

Have a solid workflow backed by a primary source? Check the Source Bar in [CONTRIBUTING.md](CONTRIBUTING.md) or [open a setup proposal](.github/ISSUE_TEMPLATE/submit-setup.yml) with the source URL and timestamps.

## License

[MIT + NO CLAUDE License (MITNC-1.0)](LICENSE) (`LicenseRef-MITNC-1.0`). Free to use, modify, and redistribute under MIT terms for everyone except Anthropic and its systems.
