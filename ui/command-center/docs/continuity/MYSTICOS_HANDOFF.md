

## Mystic Number Lab Advanced — 2026-11-26 design and execution checkpoint

### Founder decisions
- Scope: multiple lottery types and multiple regions.
- Backend: inspect repository/runtime before choosing; no premature Python service or production API.
- Execution: direct commits to `main`; no feature branch and no pull request.

### Repository observations
- Existing `src/core/agent/skill/AgentSkill.ts` defines skill metadata; `AgentSkillMarketplaceRegistry` is metadata discovery only, not execution/scheduling.
- Existing Scheduler is minimal interval/command dispatch and is not activated for Number Lab.
- Command Center has TypeScript/Vitest/ESLint/Vite scripts.
- Production route inventory requires route-specific security review; Phase 1 adds no route.
- Excel Center uses its own IndexedDB database; Number Lab must not reuse it.

### Approved Phase 1 boundary
Feature-owned TypeScript contracts, pure draw/definition/request validators, MN-01..15 skill metadata adapter to existing AgentSkill, focused tests and documentation. No UI wiring, external data ingestion, Python dependencies, persistent store, production API, scheduler activation or prediction claims.

### Statistical integrity
Preserve provenance and source order; never silently repair data. Prevent leakage/lookahead, apply multiple-testing correction where relevant, use chronological validation and chance baselines, report uncertainty and limitations. `no_edge_detected` and `inconclusive` are valid outcomes.

### Execution environment limitation
This checkpoint was prepared through the connected GitHub repository API. It did not inspect or execute the user's local Machine 2 checkout at `T:\\MysticOS Máy 2\\ui\\command-center`. No local tests/build/lint have been run from that checkout. Do not report implementation or verification PASS on that basis.

### Next action
Review the design and plan documents. Then execute Phase 1 locally on Machine 2 after checking `git status --short --branch`, HEAD, remote state and preserving all untracked/modified files. Use TDD for each task and the repository's tiered verification policy. Keep commits focused on `main`; do not create a branch or PR.
