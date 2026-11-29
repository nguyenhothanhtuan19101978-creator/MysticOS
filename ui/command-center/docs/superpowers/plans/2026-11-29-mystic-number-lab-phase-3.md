# Mystic Number Lab — Phase 3 Implementation Plan

Date: 2026-11-29  
Status: Founder-authorized planning; implementation not started  
Design: `docs/superpowers/specs/2026-11-29-mystic-number-lab-phase-3-design.md`  
Predecessor: `docs/superpowers/plans/2026-11-29-mystic-number-lab-phase-2.md`

## Goal

Implement a small, auditable inferential-statistics layer for one predeclared Bernoulli event per validated draw, including an exact one-sample binomial test, Clopper–Pearson interval, Beta–Binomial posterior summaries and typed inferential reports.

The output describes uncertainty conditional on explicit models and data. It does not predict winning numbers or establish a betting edge.

## Repository and delivery constraints

- Work directly on `main`; do not create a branch or PR.
- Use existing TypeScript, Vitest, ESLint and Vite. No new runtime dependency.
- Preserve unrelated working-tree changes and untracked files. Never blanket-stage, clean or destructive-reset.
- Do not change UI, App composition, Scheduler, production routes, providers, persistence, Excel Center, Founder Auth or unrelated features.
- Reuse P2 contracts, validators, dataset identity and research services. Do not duplicate P2 calculations.
- Keep generic `DrawRecord` and regional `RegionalLotteryDraw` entry points and identity types distinct.
- Only validated records may enter inference. P3 entry points reject a supplied pending/rejected record rather than silently filtering it.
- One draw is one Bernoulli trial. Multiple regional result rows/tiers within one draw are collapsed to one event-presence outcome; they are never independent trials.
- Preserve exact regional digit strings, including leading zeroes.
- Record only verification actually run with observed exit status.

## Planned file layout

All source and tests remain under `src/features/mystic-number-lab/research/`.

- `SpecialFunctions.ts` / `SpecialFunctions.test.ts` — tested log-gamma, log-beta, regularized incomplete beta and inverse beta quantile primitives.
- `BinomialInference.ts` / `BinomialInference.test.ts` — generic and regional draw-level event extraction, exact binomial test and Clopper–Pearson interval.
- `BayesianBinomial.ts` / `BayesianBinomial.test.ts` — Beta–Binomial posterior summaries, threshold probability and explicit prior sensitivity.
- `InferentialResearchReport.ts` / `InferentialResearchReport.test.ts` — separate generic/regional report contracts and validated constructors.
- Update `research/index.ts` only after each public API is implemented and tested.

If the special-function kernel cannot meet reference accuracy and convergence requirements, stop and narrow/defer affected methods. Do not create empty placeholders or substitute an unreviewed approximation.

## Tasks (test-first)

### Task 0 — Contract and fixture audit

- Re-read P2 contracts, validators, dataset identity, frequency/interval/streak services and their tests.
- Define a generic fixture with validated draws, a predeclared numeric event, chronology and source provenance.
- Define a regional fixture with multiple result rows and tiers, an exact leading-zero value (for example `"07"`), one station, issuer/issuance identity and source provenance.
- Include negative fixtures for pending/rejected records, mixed definitions, issuer/issuance/region mismatch, duplicate draw IDs, duplicate/ambiguous chronology, missing station, unknown tier, invalid digit string and empty sample.
- Specify that multiple matching regional rows in one draw yield one success and one trial.
- Specify the caller's explicit IID/independence acknowledgement and the completeness limitation.
- Confirm whether existing validation APIs can be reused without changing their semantics.
- Exit: tests or this plan state exact denominators, event semantics, hypothesis conventions and supported boundaries before implementation.

### Task 1 — Numerical special-function kernel

- Write reference-value tests before implementation for log-gamma/log-beta, regularized incomplete beta and inverse beta quantile.
- Include boundary identities, symmetry, monotonicity, extreme-but-supported parameters, convergence failure and finite output.
- Document the chosen approximation/continued-fraction algorithm, stopping tolerance, maximum iterations and supported input domain in source comments.
- Use deterministic algorithms only; no clock, network, random source or mutable global state.
- Reject invalid domains and non-convergence explicitly.
- Do not silently use a normal approximation or return NaN/Infinity.
- Exit: all primitive tests meet documented absolute/relative tolerances against independent reference values.

### Task 2 — Draw-level Bernoulli event extraction

- Add explicit generic and regional entry points.
- Generic: one validated `DrawRecord` is one trial; the declared event is whether the specified value/event occurs in that draw.
- Regional: one validated `RegionalLotteryDraw` for one selected station is one trial; the event is whether the exact selected digit string occurs in at least one row of the explicitly selected tiers.
- Require explicit station scope for multi-station definitions and explicit non-empty tier scope for regional data.
- Reject any supplied record not status validated, invalid record, mixed scope, duplicate draw ID, ambiguous generic same-instant order or ambiguous regional same-station same-date order.
- Do not infer missing draws from calendar gaps. Do not count rows as independent trials.
- Return immutable summary metadata: domain, event definition, observation unit, trial count, success count and failure count.
- Tests: all-success/all-failure, mixed sample, duplicate regional matching rows, exact leading zeroes, scope mismatch, nonvalidated records, chronology ambiguity, immutability and empty input.

### Task 3 — Exact binomial test and confidence interval

- Accept only the draw-level summary and explicit hypothesis metadata; do not accept arbitrary counts without event/scope provenance.
- Require stable hypothesis ID, pre-registration/reference ID, null probability (p_0), alternative, alpha and explicit IID/independence acknowledgement with rationale.
- Implement the declared exact one-sample binomial test:
  - `greater`: inclusive upper tail;
  - `less`: inclusive lower tail;
  - `two-sided`: twice the smaller inclusive tail, capped at 1.
- Implement the central equal-tailed Clopper–Pearson interval at confidence level (1-alpha).
- Report raw unadjusted p-value, `pHat`, `pHat - p0`, interval, test convention and multiplicity status `not-adjusted`.
- Tests: reference p-values for small n, boundaries p0=0/1, x=0/n, symmetric cases, alpha boundaries, tail direction, exact confidence interval references, numerical stability and invalid inputs.
- No automatic scan over values or hypotheses. No multiple-testing correction in P3.

### Task 4 — Beta–Binomial Bayesian inference

- Require the same draw-level event summary and explicit prior parameters (a>0), (b>0), prior identity and rationale.
- Compute posterior parameters (a+x) and (b+n-x), posterior mean and variance, and a central equal-tailed credible interval at an explicit credibility level.
- If requested, compute (P(p>tmid data)) for an explicit threshold (tin[0,1]); label it as a probability about the model parameter.
- Add prior-sensitivity support for a finite, caller-supplied list of named prior pairs; evaluate each independently against the same fixed dataset.
- Do not fit priors from observed data, select a preferred prior or generate future-number recommendations.
- Tests: conjugate update identities, zero/all successes, posterior moments, known quantiles, threshold boundaries, multiple-prior sensitivity, invalid priors, immutability and numerical boundaries.

### Task 5 — Inferential diagnostics and report envelope

- Add a separate inferential report contract; do not change the P2 descriptive envelope.
- Keep generic and regional dataset identity/scope separate.
- Include hypothesis/pre-registration IDs, event definition, dataset version/hash, method/model versions, validation policy version, observation unit, trial/success/failure counts, null model, alternative, alpha, raw p-value, effect size, confidence interval, prior/posterior metadata when applicable, assumptions, limitations and numerical convergence metadata.
- Include explicit `multiplicityStatus: "not-adjusted"` and a warning that P3 performs no multiple-testing correction.
- Use neutral conclusions such as `null_not_rejected`, `null_rejected_unadjusted` and `inconclusive_under_declared_model`; do not use predictive-edge language.
- Tests: valid generic/regional reports, identity/scope mismatch, metadata omissions, inconsistent counts, unsupported method/version, missing assumptions/limitations and preservation of exact digit strings.
- Export only completed, tested APIs through `research/index.ts`.

### Task 6 — Verification and handoff

- Run focused Mystic Number Lab Vitest tests.
- Run ESLint on `src/features/mystic-number-lab`.
- Run `npm run build`.
- Run `git diff --check`; inspect the complete diff and verify only intended P3 files and documentation changed.
- Record exact commands, exit codes, test counts, numerical tolerances, build warnings and deferred methods in the continuity handoff.
- Stage only intended P3 paths and documentation after local owner confirms the working tree and intended paths; never use `git add -A`.
- Commit directly to `main` only after the local owner confirms the working tree and intended paths.

## Acceptance criteria

- [ ] One validated draw equals one Bernoulli trial; regional result rows are never treated as independent trials.
- [ ] Generic and regional scope/identity remain distinct and exact.
- [ ] Pending/rejected records and malformed or mixed-scope datasets are rejected.
- [ ] Regional station/tier selection is explicit; leading-zero values remain strings.
- [ ] IID/independence, event definition, null model and hypothesis are explicit caller inputs.
- [ ] Exact binomial tail convention and Clopper–Pearson interval are documented and reference-tested.
- [ ] Beta–Binomial prior/posterior calculations and credible intervals are reference-tested.
- [ ] Numerical primitives have documented domains, tolerances, iteration limits and fail-closed convergence behavior.
- [ ] Raw p-values are labeled unadjusted; no multiple-testing or exploratory scan is performed.
- [ ] Results include dataset provenance, method/model versions, sample sizes, assumptions and limitations.
- [ ] Inputs remain immutable and all outputs are finite and within mathematical bounds.
- [ ] Focused tests, feature lint and production build pass with observed exit code 0.
- [ ] No UI, Scheduler, API/provider, persistence, Python runtime, Excel Center, Founder Auth or unrelated changes.

## Explicitly deferred

- Multiple-testing correction, scan/selection-aware inference, walk-forward validation, leakage and overfitting controls (P4).
- Serial-dependence/stationarity testing and drift diagnostics (P4/P5).
- Dirichlet-multinomial, hierarchical, clustered, multilevel and time-varying models.
- Cross-station, cross-tier or cross-issuer pooling.
- Storage, experiment registry, orchestration, UI and daily pipeline (P5/P6).
- API/provider ingestion, live source capture, Python service and production routes.
- Prediction, ranking, betting advice or claims of improved odds.

## Implementation gate

This document and the Phase 3 design are planning artifacts only. No P3 source implementation is authorized by their creation. Before implementation, the owner must synchronize Machine 2, inspect `git status --short --branch`, HEAD and remotes, preserve all local/untracked work, and confirm the intended implementation scope. If numerical reference tests expose accuracy or convergence gaps, revise the design or defer the affected method before proceeding.
