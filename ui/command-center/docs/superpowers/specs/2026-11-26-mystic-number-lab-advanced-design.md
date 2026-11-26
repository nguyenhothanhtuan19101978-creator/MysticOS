# Mystic Number Lab Advanced — Design

Date: 2026-11-26  
Status: Founder-authorized, direct implementation on main  
Scope: multiple lottery types and regions; statistics-first; backend decision deferred pending repository/runtime assessment.

## Intent and principles
Create a reproducible research capability that validates historical draw data, performs statistical analysis, tests findings out of sample, and reports uncertainty. Lottery draws remain random; descriptive frequency, hot/cold labels, streaks or apparent cycles do not establish a future-draw advantage. "no_edge_detected" and "inconclusive" are valid conclusions.

## Goals
- Versioned lottery definitions scoped by lottery type and region.
- Provenance-preserving draw records and pure validation.
- Stable contracts for research requests, agent tasks/results, findings and reports.
- Reuse existing MysticOS AgentSkill metadata; do not create a competing registry.
- Deterministic, testable domain services separated from UI, persistence and transport.
- Reproducibility metadata: dataset identity/hash, method/skill version, code version and optional seed.
- Fail-closed data, leakage, validation and audit gates.

## Non-goals for Phase 1
No scraping/provider integration, production API, proxy changes, scheduler activation, betting recommendations, guaranteed prediction, Python runtime, large numerical dependencies, automatic daily execution, or UI launch. No mutation of Founder decisions or unrelated modules.

## Approaches
1. **TypeScript domain foundation first (selected):** aligns with React/TypeScript/Vite/Vitest, can be tested locally and keeps static SPA deployment unchanged. Backend-neutral interfaces leave room for future services.
2. Separate Python service: useful for advanced SciPy/Statsmodels/PyMC workloads, but requires packaging, lifecycle, authentication, deployment and approved ingress not yet established.
3. Immediate production API: rejected because the production route inventory requires route-specific security and deployment approval.

## Repository facts and constraints
- Command Center is TypeScript/React/Vite with Vitest; package scripts include test, lint and build.
- Existing `AgentSkill` defines metadata; `AgentSkillMarketplaceRegistry` is an in-memory discovery registry and explicitly excludes execution and scheduling.
- Existing Scheduler is minimal interval/command dispatch, not a safe research orchestrator.
- Excel Center owns its own IndexedDB database; Number Lab must own separate persistence and migrations if/when added.
- Production route inventory distinguishes static SPA, internal services and dev-only Vite middleware. This phase adds no route.
- Root AGENTS and development protocol require preserving untracked work, narrow staging, tiered verification and evidence-backed handoff.

## Domain architecture
Feature root: `src/features/mystic-number-lab/`.
- `contracts/`: pure versioned types.
- `validation/`: pure validators returning stable issue codes; never repair/mutate inputs.
- `skills/`: MN catalog and adapter to existing AgentSkill metadata.
- Future `research/`, `storage/`, `components/` are introduced in later approved phases.
Phase 1 creates contracts, validation, skill metadata, tests and docs only. Do not wire App, spatial composition root, Scheduler or production routing.

## Contracts
### LotteryDefinition
`lotteryTypeId`, `regionId`, `version`, `displayName`, `numberCount`, `minNumber`, `maxNumber`, `allowDuplicates`, `orderMatters`, optional draw schedule and IANA timezone. Rule sets must be explicitly versioned per lottery/region; never infer a rule set from values.

### DrawRecord
`drawId`, `lotteryTypeId`, `regionId`, `definitionVersion`, `drawAt` (ISO timestamp with explicit offset or Z), ordered `numbers`, `source`, `sourceRecordId`, `importedAt`, `sourceHash`, status pending/validated/rejected. Validate definition identity, timestamp, exact count, safe integers, range, duplicate policy and provenance. Preserve original order and source data.

### ResearchRequest
`requestId`, explicit lottery/region/definition version, `analysisAsOf`, `datasetVersion`, date range, mode (descriptive/inferential/Bayesian/simulation/validation/full_daily), method IDs, validation policy and optional deterministic seed. Never silently mix regions, formats or rule versions.

### AgentTask / AgentResult
Task identifies run/task/agent/skill IDs, input artifact IDs, objective and constraints. Result status is completed/partial/failed/blocked, with typed findings, warnings, artifact IDs, method versions and reproducibility metadata. Agent prose alone is not numeric evidence.

### Finding / DailyResearchReport
Finding includes claim, metric, value, baseline, optional p/adjusted-p/confidence interval, evidence level and limitations. Report contains data quality, analysis groups, validation outcomes and conclusion evidence_found/no_edge_detected/inconclusive/invalid_data. Evidence_found is limited to the declared method and holdout design, not a future guarantee. A p-value is not the probability a number appears.

## Statistical integrity
Pre-register hypotheses/baselines; use chronological holdouts or walk-forward evaluation; prevent lookahead/leakage; correct multiple testing; report sample size, effect size and uncertainty; compare with chance/random baseline; track experiment and method versions. Accept null/no-edge outcomes.

## Hybrid skills
Reuse workflow skills for design, plans, TDD and verification (not runtime dependencies). Adapt selected external methods for walk-forward, leakage, overfitting, drift and sensitivity only after license/security review. Author MN-01..MN-15 metadata and instructions. Skill documents guide agents; deterministic code performs calculations.

## Security and persistence
No production route or secrets in browser code. Future storage must use a dedicated Number Lab DB and explicit migrations. Future service requires caller identity, authorization, size/rate/time limits, logging, health checks and approved ingress. Map MN metadata to AgentSkill via adapter; do not modify global AgentSkill semantics. Do not activate Scheduler.

## Phase 1 acceptance
1. Multiple lottery/region definitions supported.
2. Draw validator rejects identity mismatch, invalid timestamps, wrong count, unsafe/non-integer/out-of-range values, forbidden duplicates and missing provenance.
3. Pure, stable, structured validation; source data/order unchanged.
4. Request validation rejects unknown definition, missing dataset version, invalid mode/range/methods.
5. MN-01..15 metadata maps to AgentSkill without duplicate registry or execution assumptions.
6. Vitest covers valid, invalid, boundary, cross-region and immutability cases.
7. Local focused tests, lint and TypeScript build pass before code is reported verified.
8. No API, scheduler, Python dependency or unrelated feature changes.

## Delivery phases
P0 reconnaissance/design; P1 contracts, pure validation, skill metadata and tests; P2 descriptive/probability services; P3 inference/Bayesian/diagnostics; P4 walk-forward/multiple-testing/leakage/overfit; P5 storage/experiment registry/drift/orchestration; P6 UI and daily pipeline after separate integration/security review.

## Builder decisions
Exact TypeScript syntax and file decomposition may follow local conventions. Backend remains undecided until a measured workload and runtime/deployment review. Review external licenses, maintenance, dependency footprint and security before adoption.
