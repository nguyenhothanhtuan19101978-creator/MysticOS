# Mystic Number Lab Advanced — Phase 1 Implementation Plan

> **For agentic workers:** Implement task-by-task on `main`. Use TDD: write a failing test, run it and confirm the expected failure, implement the minimum, then rerun focused tests.

**Goal:** Establish a safe, testable multi-lottery/multi-region domain foundation without adding a production API or prematurely selecting a backend.

**Architecture:** Feature-owned TypeScript contracts, pure validation and MN skill metadata adapters reusing existing AgentSkill. UI, persistence, scheduler activation, external providers and Python services are out of scope.

**Tech Stack:** Existing TypeScript, Vitest, ESLint and Vite; no new runtime dependency.

**Spec:** `docs/superpowers/specs/2026-11-26-mystic-number-lab-advanced-design.md`

## Global Constraints
- Work directly on `main`; do not create a branch or PR.
- Never blanket-stage, clean, destructive-reset or overwrite unrelated work.
- No production API/proxy/route changes.
- No Python/statistical dependency additions in Phase 1.
- Do not reuse Excel Center IndexedDB stores.
- Do not change global AgentSkill semantics or treat metadata registry as execution.
- Preserve source order/provenance; validation never mutates or repairs.
- Only report verification actually run with observed exit status.

## Review Focus
- Cross-region record validated against wrong definition: reject identity mismatch.
- Offset-free or invalid timestamps: reject.
- Duplicate values: honor definition's allowDuplicates policy.
- Malformed/missing provenance: fail closed with stable issue codes.
- Validation accidentally normalizes source: assert immutability and original order.

### Task 1 — Contracts
Files: create `src/features/mystic-number-lab/contracts/{LotteryDefinition,DrawRecord,ResearchRequest,ResearchResult,index}.ts`; test `contracts/contracts.test.ts`.
Interfaces: LotteryDefinition, DrawRecord, ResearchRequest, AgentTask, AgentResult, Finding, DailyResearchReport as defined in spec.
- [ ] Write contract shape/literal-union tests.
- [ ] Run focused test; confirm expected failure.
- [ ] Add minimal exported interfaces/types.
- [ ] Run focused tests and TypeScript build.

### Task 2 — Lottery and draw validation
Files: create `validation/ValidationIssue.ts`, `validateLotteryDefinition.ts`, `validateDrawRecord.ts`, `validation/index.ts`; tests for each.
Interfaces: `validateLotteryDefinition(value: unknown): ValidationResult<LotteryDefinition>`; `validateDrawRecord(value: unknown, definition: LotteryDefinition): ValidationResult<DrawRecord>`.
- [ ] Test definition ID/version, positive count, safe integer range, policy and optional IANA timezone.
- [ ] Test identity, explicit-offset timestamp, exact count, safe integers, range, duplicates and provenance/hash.
- [ ] Test cross-region, malformed/empty input and source immutability/order.
- [ ] Observe RED before implementation; implement pure validators; verify GREEN.

### Task 3 — Research request validation
Files: create `validation/validateResearchRequest.ts`; test `validateResearchRequest.test.ts`.
Interface: `validateResearchRequest(value: unknown, definitions: readonly LotteryDefinition[]): ValidationResult<ResearchRequest>`.
- [ ] Test unknown scope/version, absent dataset version, invalid mode/date range and empty methods.
- [ ] Observe RED; implement exact compatible-definition resolution; verify GREEN and build.

### Task 4 — Skill catalog adapter
Files: create `skills/mysticNumberSkills.ts`; test `skills/mysticNumberSkills.test.ts`; read-only reference `src/core/agent/skill/AgentSkill.ts`.
Interfaces: immutable MN-01..MN-15 manifest; `toAgentSkillMetadata(skill, providerAgentId, createdAt)`.
- [ ] Test unique IDs, versions, providers, capability/governance metadata and P0/P1 classification.
- [ ] Observe RED; implement adapter without global registry mutation; verify mapping and immutability.

### Task 5 — Documentation and handoff
Files: create feature README; update continuity handoff.
- [ ] Document validation, scope, skill mapping and explicit phase exclusions.
- [ ] Run affected ESLint, focused Vitest, `npm run build`, and `git diff --check`.
- [ ] Inspect full diff; stage only intended paths.
- [ ] Record exact outputs, commit and unresolved gaps in handoff.
- [ ] Commit directly to main and verify resulting head.

## T3 verification
Run `npm test`, `npm run lint`, `npm run build`, `npm run verify`, `npm run architecture:scan` when local environment/resources allow. If unavailable or memory-limited, record exact outcome; targeted PASS is not full-system PASS.
