# Mystic Number Lab — Phase 2 Implementation Plan

Date: 2026-11-29  
Status: Founder-authorized planning; implementation not started  
Parent design: `docs/superpowers/specs/2026-11-26-mystic-number-lab-advanced-design.md`  
Predecessor: Phase 1 contracts, validation, skill metadata and dataset identity

## Goal

Add deterministic, pure TypeScript descriptive-statistics and probability-baseline services over validated historical lottery data. Results must be reproducible, scope-safe, provenance-aware, numerically guarded and explicit about assumptions.

This plan does not claim that historical frequencies, gaps, streaks or simulations predict future independent draws or improve winning odds.

## Repository and delivery constraints

- Work directly on `main`; do not create a branch or PR.
- Use existing TypeScript, Vitest, ESLint and Vite. No new runtime dependency in P2.
- Preserve unrelated working-tree changes and untracked files. Never blanket-stage, clean or destructive-reset.
- Do not change global AgentSkill semantics, App composition, UI, Scheduler, production routes, providers, persistence, Excel Center or Founder Auth.
- Reuse `research/DatasetIdentity.ts` and `research/projectTwoDigitResults.ts`; do not duplicate their responsibilities.
- Only validated records may enter analytical services. Services must still verify required scope and reject mixed definitions/issuers/issuances/stations/tiers where the requested method requires isolation.
- Preserve leading zeroes and exact published digit strings. Do not mutate or silently normalize source data.
- Record method identifiers/versions, dataset identity/hash, observation unit, scope, assumptions, sample size and limitations in result contracts.
- Record only verification actually run with observed exit status.

## Current foundations to reuse

- `contracts/MysticNumberLabContracts.ts`: generic LotteryDefinition, DrawRecord, ResearchRequest and Finding contracts.
- `contracts/RegionalLotteryContracts.ts`: RegionalLotteryDefinition, RegionalLotteryDraw, prize-tier and two-digit projection contracts.
- `research/DatasetIdentity.ts`: reproducible generic dataset fingerprint.
- `research/projectTwoDigitResults.ts`: last-two-digit projection preserving leading zeroes.
- Existing validation and registries: regional definition, draw, source evidence, issuer station and capture manifest validation.

The two domain shapes are not interchangeable. P2 must expose explicit adapters or separate entry points rather than coercing regional draw data into the generic DrawRecord shape.

## Statistical and data-integrity rules

1. **Scope first:** every analysis declares one lottery type, region, definition version and dataset version. Regional analysis additionally declares issuer and issuance; station and tier scope must be explicit when applicable.
2. **Observation unit:** distinguish draw-level presence, prize-result occurrence and digit-position observations. Never silently mix their denominators.
3. **Draw eligibility:** accept only `status === "validated"`; reject pending/rejected records and malformed projections.
4. **Chronology:** interval and streak calculations require a deterministic chronological order and an explicit policy for same-date/multiple-station draws. Preserve original input order; sort a copy only when the method contract says so.
5. **No false independence:** prize results from the same draw are not presumed independent. A model requiring independence must state it and must not silently apply it to within-draw results.
6. **No inferred mechanics:** do not infer replacement/no-replacement, equiprobability, draw size or sample space from observed values. Probability calculations require an explicit, validated model.
7. **Two-digit baseline:** a uniform 00–99 baseline is permitted only when the caller explicitly selects the model and accepts its equiprobability assumptions. It is not a universal assumption about every lottery process.
8. **Numerical safety:** validate safe integer counts and finite probabilities; guard multiplication/accumulation overflow; reject invalid domains rather than clamp or silently round.
9. **Reproducibility:** deterministic functions have no implicit clock, random source, network or mutable global state. Simulation requires an explicit seed and a named/versioned PRNG and sampling algorithm.
10. **Interpretation:** descriptive metrics are historical summaries, not predictive evidence. P2 does not calculate p-values, confidence intervals, Bayesian posteriors or edge claims; those belong to later approved phases.

## Planned file layout

All files are under `src/features/mystic-number-lab/research/`.

- `ResearchScope.ts` — explicit scope and observation-unit contracts, only if existing contracts cannot express them.
- `DescriptiveStatistics.ts` / `DescriptiveStatistics.test.ts` — frequency counts and empirical distribution.
- `OccurrenceIntervals.ts` / `OccurrenceIntervals.test.ts` — chronological gaps and last-observed position.
- `OccurrenceStreaks.ts` / `OccurrenceStreaks.test.ts` — consecutive presence/absence runs.
- `ProbabilityBaseline.ts` / `ProbabilityBaseline.test.ts` — explicit probability-model contracts and validated baseline calculations.
- `ExpectedFrequency.ts` / `ExpectedFrequency.test.ts` — expectation from trial count and baseline probability.
- `DeterministicSimulation.ts` / `DeterministicSimulation.test.ts` — seeded simulation with a documented PRNG/sampling version, only after its algorithm is specified and tested.
- `DescriptiveResearchReport.ts` / `DescriptiveResearchReport.test.ts` — reproducibility metadata and caveats.
- Update `research/index.ts` only to export completed, tested public APIs.

Do not create empty placeholders. If a concern can be expressed cleanly with existing contracts, prefer reuse over adding another type.

## Tasks (test-first)

### Task 0 — Scope and fixture audit

- Read current regional and generic contracts, validators, registries and existing projection/dataset identity tests.
- Define fixtures for at least: generic number draws, regional prize results including leading-zero values, multiple stations, mixed issuer/issuance, non-chronological input, invalid statuses and empty datasets.
- Write down observation-unit semantics and same-date chronology policy before implementation.
- Confirm no existing P2 service already provides a planned metric.
- Exit: a short design note in tests or this plan resolves all ambiguous denominators and scope rules.

### Task 1 — Descriptive frequency and distribution

- Implement frequency summaries with explicit universe/domain and observation unit.
- Distinguish count of draws containing a value from total occurrence count.
- Preserve zero-frequency values when a finite domain is explicitly supplied.
- Return deterministic ordering (numeric order for numeric domains; documented lexical order for digit strings).
- Tests: hand-calculated fixtures, duplicates policy, leading zeroes, empty input, invalid values/status, scope mismatch, input immutability and deterministic output.

### Task 2 — Occurrence intervals

- Define interval units precisely (draw index versus elapsed calendar days); do not mix them.
- Calculate observed intervals only from an explicit ordered observation sequence.
- State whether the current trailing gap is included and how never-observed values are represented.
- For multiple stations/same-date records, require an explicit ordering key or reject ambiguous input.
- Tests: first/last occurrence, one occurrence, no occurrence, consecutive occurrence, same-date station ambiguity, chronological ordering and immutability.

### Task 3 — Occurrence streaks

- Define a trial as one eligible draw-level observation unless the caller explicitly chooses another supported unit.
- Compute presence and absence runs without crossing scope boundaries or silently treating missing data as absence.
- Tests: all-present, all-absent, alternating, leading/trailing runs, gaps/missing observations, duplicate prize results and scope isolation.

### Task 4 — Probability baseline

- Introduce explicit, versioned probability-model inputs; do not infer them from history.
- First supported model may be a uniform categorical sample space with a declared outcome count and independent-trial assumption. Any without-replacement model must explicitly define population size and draw count.
- Validate model parameters and output finite probabilities in [0, 1].
- For the 00–99 projection, expose uniform 1/100 per value only under an explicitly selected 100-outcome uniform model.
- Tests: exact simple cases, boundaries, invalid sample spaces, replacement semantics, non-independent/unsupported requests and numeric safety.

### Task 5 — Expected frequency

- Compute `E[X] = n × p` only when the trial definition and baseline probability are compatible.
- Include trial count, probability, expected value, observation unit and model version in output.
- Reject non-finite inputs and overflow; do not round unless a separately named display formatter is later added.
- Tests: hand calculations, p=0, p=1, fractional expectations, invalid inputs and overflow.

### Task 6 — Deterministic simulation (conditional)

- Proceed only after PRNG and sampling algorithm are explicitly selected, documented and versioned.
- Require caller-supplied seed and iteration count; no ambient `Math.random()`.
- Return seed, algorithm/version, model version and iteration count.
- Tests: same seed gives byte-for-byte equivalent results, different seeds exercise deterministic differences, bounds, zero/invalid iterations, and no mutation.
- If a statistically appropriate PRNG cannot be implemented and reviewed without adding a dependency, defer this task rather than shipping a weak generator.

### Task 7 — Research result envelope and exports

- Compose only completed metrics into a typed result envelope.
- Include dataset identity/hash, scope, method IDs/versions, sample sizes, observation unit, assumptions and limitations.
- Do not use `evidence_found` or imply predictive edge from descriptive metrics.
- Export through `research/index.ts` after tests pass.

### Task 8 — Verification and handoff

- Run focused Mystic Number Lab Vitest tests.
- Run ESLint on `src/features/mystic-number-lab`.
- Run `npm run build`.
- Run `git diff --check`; inspect complete diff and ensure unrelated work is untouched.
- Update continuity handoff with exact commands, exit codes, test counts, build warnings, changed files and unresolved/deferred work.
- Stage only intended P2 paths and documentation; never use `git add -A`.
- Commit directly to `main` only after the local owner confirms the working tree and intended paths.

## Acceptance criteria

- [ ] Every metric has explicit mathematical definition, denominator and observation unit.
- [ ] Frequency distinguishes draw-presence from occurrence count.
- [ ] Distribution includes zero-count domain members only when domain is explicit.
- [ ] Intervals and streaks are deterministic and chronology/same-date policy is explicit.
- [ ] Mixed definitions, issuers, issuances, stations or tiers are rejected unless the method explicitly supports aggregation.
- [ ] Only validated records are analyzed.
- [ ] Probability calculations require explicit assumptions and a supported model.
- [ ] Uniform 00–99 baseline is never applied implicitly.
- [ ] Expected frequency is tied to a declared trial count and probability model.
- [ ] Simulation, if delivered, is seeded, versioned and reproducible; otherwise explicitly deferred.
- [ ] Inputs are immutable; leading zeroes and provenance are preserved.
- [ ] Numeric boundary/overflow tests pass.
- [ ] Results contain dataset and method reproducibility metadata and limitations.
- [ ] Focused tests, feature lint and production build pass with observed exit code 0.
- [ ] No UI, Scheduler, API, provider, persistence, Python runtime or unrelated feature changes.

## Explicitly deferred

- Inferential statistics, p-values, confidence intervals, Bayesian analysis and diagnostics (P3).
- Walk-forward validation, multiple-testing correction, leakage and overfitting controls (P4).
- Storage, experiment registry, drift detection and orchestration (P5).
- UI and daily pipeline (P6, after separate integration/security review).
- Betting or number-selection recommendations and claims of improved odds.

## Environment synchronization gate

At plan creation, GitHub `main` is `398928bde166dfaf1cdf78b7c28bfad6f6f5d0c1`; the last reported Machine 2 HEAD was `465c683d6748b117b3ea01acdb3ac2c3bd07b4bc`. GitHub is 10 commits ahead and 0 behind that checkpoint. The owner must fast-forward/synchronize Machine 2 and re-check the working tree before implementing P2. Preserve the existing modified `scripts/continuity-bootstrap.ps1` and all untracked/local data; do not overwrite or clean them.
