<p align="center">
  <img src="assets/banner.jpg" alt="Harnessbook: runnable Claude Code and Codex harnesses from real engineering teams" width="100%" />
</p>

<p align="center">
  <a href="#catalog"><img src="https://img.shields.io/badge/setups-7-0D1117?style=flat-square&logo=github" alt="Setups" /></a>
  <img src="https://img.shields.io/badge/tools-Claude_Code_%7C_Codex-161B22?style=flat-square" alt="Tools" />
  <a href="BENCHMARK.md"><img src="https://img.shields.io/badge/validation-Level_1_passing-238636?style=flat-square" alt="Validation" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MITNC--1.0_(No_Claude)-D93F0B?style=flat-square" alt="MIT + No Claude License" /></a>
</p>

<p align="center">
  Real <strong>Claude Code</strong> and <strong>Codex</strong> harnesses distilled from engineering blogs, public repos, and talks by OpenAI, Anthropic, HumanLayer, and independent builders. Drop the configs, hooks, and scripts straight into your repo.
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
| [**Two-Agent Long-Running Harness**](setups/anthropic-long-running-harness/breakdown.md) | Anthropic Engineering | `claude-code` | `subagent-delegation` | `initializer` + `coding-worker` subagents, `/run-shift`, `feature_list.json`, `Stop` hook `verify-handoff.mjs` | [Browse `files/`](setups/anthropic-long-running-harness/files) |
| [**Cloud Projects, Auto Mode & Routines (Dec 2026)**](setups/boris-cherny-claude-code/breakdown.md) | Boris Cherny (Anthropic) | `claude-code` | `subagent-delegation` | <25-line `CLAUDE.md`, path-scoped `.claude/rules/`, `/routine-dead-code`, `/routine-fuzz`, `/optimize-metric`, `/explain-codebase`, `.mcp.json`, PR Actions | [Browse `files/`](setups/boris-cherny-claude-code/files) |
| [**Frequent Intentional Compaction (RPI)**](setups/dex-horthy-context-engineering/breakdown.md) | Dex Horthy (HumanLayer) | `claude-code` | `plan-execute-review` | `codebase-locator` & `codebase-analyzer` subagents, `/research`, `/plan`, `/implement`, `thoughts/` compaction layout | [Browse `files/`](setups/dex-horthy-context-engineering/files) |
| [**Official Codex CLI Production Setup**](setups/openai-codex-official-setup/breakdown.md) | OpenAI Codex Team | `codex` | `single-agent-loop` | `.codex/config.toml` (4 profiles, `[agents]`, Context7 & GitHub MCP), `AGENTS.override.md`, `pr-review` (`collect-diff.mjs`) & `bugfix-triage` (`capture-repro.mjs`) skills | [Browse `files/`](setups/openai-codex-official-setup/files) |
| [**4 Behavioral Guardrails + Surgical Hooks**](setups/andrej-karpathy-agent-rules/breakdown.md) | Andrej Karpathy | `claude-code`, `codex` | `single-agent-loop` | 35-line `CLAUDE.md`/`AGENTS.md`, `PreToolUse` `guard-surgical.mjs` (`exit 2`), `Stop` `check-diff-scope.mjs --hook`, strict `.codex/config.toml` | [Browse `files/`](setups/andrej-karpathy-agent-rules/files) |
| [**Anthropic Internal Teams Full Stack**](setups/anthropic-internal-teams/breakdown.md) | Anthropic Internal Teams | `claude-code` | `parallel-worktrees` | `.worktreeinclude`, `PreToolUse` `guard-infra-bash.mjs` & `Stop` `check-worktree-clean.mjs`, path-scoped `.claude/rules/`, isolated `infra-security-review` (`worktree` + `memory`), `.mcp.json` | [Browse `files/`](setups/anthropic-internal-teams/files) |

## Quick start

Pick a setup from the table, skim its `breakdown.md`, and copy `files/` into your repo:

```bash
git clone https://github.com/unicodef1wn/harnessbook.git
cp -R harnessbook/setups/openai-harness-engineering-codex/files/. /path/to/your-repo/
```

If you only need one piece, grab that file directly (for instance `scripts/guard-surgical.mjs`, `scripts/lint-arch.mjs`, or `.claude/agents/verify-app.md`).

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
