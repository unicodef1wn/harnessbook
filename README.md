<p align="center">
  <img src="assets/banner.jpg" alt="Harnessbook — Runnable Claude Code & Codex harnesses from top engineering teams" width="100%" />
</p>

<p align="center">
  <a href="#catalog"><img src="https://img.shields.io/badge/setups-7_curated-0D1117?style=flat-square&logo=github" alt="Setups" /></a>
  <img src="https://img.shields.io/badge/tools-Claude_Code_%7C_Codex-161B22?style=flat-square" alt="Tools" />
  <a href="BENCHMARK.md"><img src="https://img.shields.io/badge/validation-Level_1_passing-238636?style=flat-square" alt="Validation" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-161B22?style=flat-square" alt="MIT License" /></a>
</p>

<p align="center">
  <strong>Stop copying generic prompt dumps.</strong><br />
  Harnessbook distills real engineering workflows from Anthropic, OpenAI, HumanLayer, and top builders into clean, drop-in <strong>Claude Code</strong> and <strong>Codex</strong> harnesses—with orchestration graphs, mechanical guard scripts, and honest attribution.
</p>

---

## Why Harnessbook

Most coding-agent repos are either 1,000-link awesome lists or fabricated "god mode" prompt packs. Harnessbook takes a stricter approach:

- **Primary sources only** — Every setup links directly to the original engineering post, thread, repo, or talk.
- **Runnable, not boilerplate** — Drop-in `AGENTS.md`, `CLAUDE.md`, `.claude/agents/`, `.claude/rules/`, `.codex/skills/`, hooks, and zero-dependency guard scripts (`lint-arch.mjs`, `verify-handoff.mjs`, `auto-format.mjs`).
- **Honest attribution** — Every artifact is explicitly tagged as `verbatim`, `excerpt`, `reconstructed`, or `implementation`. We never invent private prompts or unstated models.
- **Validated structure** — Every setup passes schema, workflow-graph, syntax, and context-budget checks (`node scripts/validate.ts`).

---

## Catalog

| Setup | Author / Team | Tool | Pattern | Key Artifacts | Files |
|---|---|---|---|---|---|
| [**Harness Engineering with Codex**](setups/openai-harness-engineering-codex/breakdown.md) | Ryan Lopopolo & OpenAI Engineering | `codex` | `ci-autonomous` | ~60-line `AGENTS.md` map, `lint-arch.mjs` layer guard, `.codex/config.toml`, `exec-plan` & `doc-gardening` skills | [Browse `files/`](setups/openai-harness-engineering-codex/files) |
| [**Two-Agent Long-Running Harness**](setups/anthropic-long-running-harness/breakdown.md) | Anthropic Engineering | `claude-code` | `subagent-delegation` | `initializer` + `coding-worker` subagents, `/run-shift`, `feature_list.json`, `Stop`-hook `verify-handoff.mjs` | [Browse `files/`](setups/anthropic-long-running-harness/files) |
| [**Cloud Projects, Auto Mode & Routines (Dec 2026)**](setups/boris-cherny-claude-code/breakdown.md) | Boris Cherny (Anthropic) | `claude-code` | `subagent-delegation` | <25-line `CLAUDE.md`, path-scoped `.claude/rules/`, `/routine-dead-code`, `/routine-fuzz`, `/optimize-metric`, `/explain-codebase`, `.mcp.json`, PR Actions | [Browse `files/`](setups/boris-cherny-claude-code/files) |
| [**Frequent Intentional Compaction (RPI)**](setups/dex-horthy-context-engineering/breakdown.md) | Dex Horthy (HumanLayer) | `claude-code` | `plan-execute-review` | `codebase-locator` & `codebase-analyzer` subagents, `/research`, `/plan`, `/implement`, `thoughts/` compaction layout | [Browse `files/`](setups/dex-horthy-context-engineering/files) |
| [**Official Codex CLI Production Setup**](setups/openai-codex-official-setup/breakdown.md) | OpenAI Codex Team | `codex` | `single-agent-loop` | `.codex/config.toml` (4 profiles, `[agents]`, Context7/GitHub MCP), `AGENTS.override.md`, `pr-review` (`collect-diff.mjs`) & `bugfix-triage` (`capture-repro.mjs`) skills | [Browse `files/`](setups/openai-codex-official-setup/files) |
| [**4 Behavioral Guardrails + Surgical Hooks**](setups/andrej-karpathy-agent-rules/breakdown.md) | Andrej Karpathy | `claude-code`, `codex` | `single-agent-loop` | 35-line `CLAUDE.md`/`AGENTS.md`, `PreToolUse` `guard-surgical.mjs` (`exit 2`), `Stop` `check-diff-scope.mjs --hook`, strict `.codex/config.toml` | [Browse `files/`](setups/andrej-karpathy-agent-rules/files) |
| [**Anthropic Internal Teams Full Stack**](setups/anthropic-internal-teams/breakdown.md) | Anthropic Internal Teams | `claude-code` | `parallel-worktrees` | `.worktreeinclude`, `PreToolUse` `guard-infra-bash.mjs` & `Stop` `check-worktree-clean.mjs`, path-scoped `.claude/rules/`, isolated `infra-security-review` (`worktree` + `memory`), `.mcp.json` | [Browse `files/`](setups/anthropic-internal-teams/files) |

---

## Quick Start

Pick a setup from the catalog, read its `breakdown.md`, and copy `files/` into your project:

```bash
# 1. Clone harnessbook once
git clone https://github.com/unicodef1wn/harnessbook.git

# 2. Drop a setup's files into your repository
cp -R harnessbook/setups/openai-harness-engineering-codex/files/. /path/to/your-repo/
```

Or copy only the pieces you want (for example, just `scripts/lint-arch.mjs`, `.claude/agents/verify-app.md`, or `.claude/commands/optimize-metric.md`).

---

## How Each Setup Is Structured

Every folder under `setups/<slug>/` is frontend-agnostic and machine-readable:

```text
setups/<slug>/
├── meta.yaml       # Author, sources, orchestration_pattern, building_blocks, roles/steps graph, artifacts
├── breakdown.md    # Concise walkthrough, attribution notes, and trade-offs
└── files/          # Ready-to-drop configs preserving real target paths (.claude/, .codex/, docs/, scripts/)
```

### Attribution Tags (`artifacts[].origin`)
| Tag | Meaning |
|---|---|
| `verbatim` | Copied directly from the author's public repo, gist, or post |
| `excerpt` | Short referenced excerpt from a primary source |
| `reconstructed` | Faithfully transcribed from shown terminal screens, demos, or slides |
| `implementation` | Clean, runnable Claude Code / Codex implementation operationalizing the author's documented mechanism |

---

## Validation & Quality Bar

Validate all setups locally (requires Node 22+ and Ruby or Python + PyYAML):

```bash
node scripts/validate.ts
```

`scripts/validate.ts` enforces:
- JSON Schema contract ([schema/setup.schema.json](schema/setup.schema.json)) and workflow role/step graph integrity
- Existence of every declared file under `files/`
- Syntax checks for `.json`, `.mjs`/`.js` (`node --check`), `.sh` (`bash -n`), and YAML frontmatter on subagents & skills
- Context-budget sanity (root `CLAUDE.md` / `AGENTS.md` <= 150 lines)

See [BENCHMARK.md](BENCHMARK.md) for our two-level evaluation standard.

---

## Contributing

Know a concrete, primary-source workflow from a strong engineering team or talk?
- Read the Source Bar in [CONTRIBUTING.md](CONTRIBUTING.md)
- Or [submit a setup idea](.github/ISSUE_TEMPLATE/submit-setup.yml) with the primary URL and key timestamps

## License

[MIT](LICENSE)
