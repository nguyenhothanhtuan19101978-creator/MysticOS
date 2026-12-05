# Mystic Number Lab — Phase 4 Implementation Plan

Date: 2026-11-29
Status: Founder-authorized implementation
Predecessor: Phase 3 research contracts, CSI v1, TIR v0 and HEE v1
Architecture boundary: `docs/superpowers/specs/2026-11-29-mysticos-multi-source-data-acquisition-design.md`

## Goal

Implement a reproducible falsification and statistical-validation layer over predeclared P3 measurements. P4 must distinguish descriptive structure, statistical unusualness under a declared null, and out-of-sample replication. No result is a prediction, fairness verdict or betting signal.

## Delivery strategy

- Work directly on `main`; use test-first increments and existing TypeScript/Vitest/ESLint/Vite only.
- Parallelize independent pure modules, but integrate through versioned evidence contracts.
- Reuse P3 dataset identity, eligibility, CSI, TIR and HEE contracts. Do not rewrite P3 estimators or duplicate validation.
- Keep generic and regional domains distinct; preserve exact regional digit strings and draw-level observation semantics.
- Only validated, scope-compatible, provenance-sufficient observations enter confirmatory tests. Pending or materially conflicted source evidence blocks confirmation.
- Keep MSDA source-quality diagnostics separate from statistical null testing.
- Do not add UI, persistence, Scheduler, production routes, connectors, Python services or new runtime dependencies.

## Workstreams and dependency order

### P4.0 — Statistical test primitives (first implementation slice)

1. Empirical null-test evaluation from caller-supplied surrogate statistics:
   - predeclared upper/lower/two-sided direction;
   - finite-sample corrected empirical p-values;
   - valid surrogate count, exceedance counts, minimum attainable resolution;
   - Monte Carlo standard error/uncertainty;
   - explicit null model ID/version, statistic ID/version and provenance.
2. Multiplicity correction utilities:
   - Holm family-wise correction;
   - Benjamini–Hochberg false-discovery-rate adjustment;
   - stable ordering, ties, validation and family membership metadata.
3. Tests against hand-computed reference examples, boundary cases and deterministic ordering.

Exit: numerical outputs and conventions independently hand-verified; no null generator is implied by receiving surrogate statistics.

### P4.1 — Null/surrogate generation

- Define typed, versioned null-model descriptors with hypothesis, exchangeability assumptions, preserved properties, disrupted properties, conditioning variables, seed and algorithm version.
- Implement only defensible methods with tests:
  - categorical iid permutation only under explicit exchangeability;
  - block permutation/circular shift only with explicit assumptions;
  - draw-symbol bipartite margin-preserving randomization for co-occurrence only after mixing diagnostics;
  - transition-aware surrogates only when the preserved/disrupted transition structure is precisely specified.
- Do not use unrestricted shuffle as a universal null. If a sampler cannot demonstrate valid constraints and adequate mixing, mark it unsupported/deferred.
- Preserve each attempt, seed, chain diagnostics, valid sample count and rejection/failure reason.

Exit: sampler constraints, mixing/convergence and reproducibility are demonstrated; otherwise no p-value is emitted.

### P4.2 — CSI and TIR calibration

- Generate matched null distributions for each component and for CSI/TIR themselves using identical dataset scope, windows, eligibility and estimator versions.
- Report observed value, null center/spread, empirical p-value, effect size, Monte Carlo uncertainty and simulation resolution.
- Evaluate component dependence/covariance and evidence overlap; do not assume entropy, graph and dynamics lenses are independent.
- Test predeclared weight sensitivity; compare composite against components and suitable baselines.
- Zero/invalid null scale, insufficient samples or incompatible provenance => unscorable/blocked, never epsilon or zero imputation.

Exit: calibration is explicitly conditional on the declared null and does not overclaim general anomaly detection.

### P4.3 — Trial registry and multiplicity

- Register every attempted hypothesis, statistic, symbol, scale, window, graph metric, feature, CSI/TIR configuration and exploratory branch in a complete trial family.
- Apply declared Holm/BH correction only to the correctly defined family; preserve raw and adjusted p-values.
- Exploratory results cannot be retroactively relabeled confirmatory.
- Record negative, failed, blocked and inconclusive attempts append-only through HEE-compatible evidence.

Exit: no selective deletion or unreported multiplicity.

### P4.4 — Chronological walk-forward and stability

- Predeclare rolling/expanding training and test boundaries, minimum history, refit policy, evaluation origin and stopping rule.
- Fit all transformations, feature selection, normalization, thresholds and parameter tuning on training data only.
- Freeze configuration before each untouched future segment; prohibit lookahead and leakage.
- Report per-fold effect, uncertainty, failure rate, sensitivity and stability; compare with matched baselines on identical windows.
- Do not promote on a single passing fold or in-sample fit.

Exit: chronological leakage tests and synthetic fixtures prove that future data cannot affect training transformations or parameters.

### P4.5 — HEE gate integration and evidence audit

- Extend P3 HEE through null-tested and walk-forward-tested only when matching evidence contracts and all preregistered gates are present.
- Require multiplicity status, untouched temporal evidence, stability and independent replication before promotion eligibility.
- Promotion remains a separate explicit human-approved decision; no automatic optimization/promotion.
- Append all negative, inconclusive, blocked and rejected outcomes to the falsification ledger.

Exit: lifecycle transitions reject missing, mismatched, duplicate, stale or insufficient evidence.

### P4.6 — MSDA source-quality diagnostics (separate from statistical tests)

- Add source coverage, freshness, completeness, source-dependence and field-conflict diagnostics as dataset-quality metadata.
- Distinguish independent primary evidence from mirrors, syndication and unknown lineage.
- Material unresolved conflicts or insufficient provenance block confirmatory testing.
- Source agreement is not statistical evidence; source quality never substitutes for null/surrogate testing.

Exit: quality diagnostics are deterministic, provenance-linked and cannot silently promote candidate records to validated.

## Global acceptance gates

- Every statistic, null, sampler, correction, fold policy and method has an explicit ID/version and assumptions.
- Surrogate p-values use finite-simulation correction; report B, resolution and Monte Carlo uncertainty.
- Null generators preserve/disrupt exactly the declared properties and pass sampler diagnostics.
- Multiplicity covers all attempted tests in the declared family, including exploratory attempts.
- Walk-forward is chronological, leakage-safe and frozen before holdout evaluation.
- CSI v1 remains entropy + graph only; TIR remains a separate three-lens research statistic.
- Generic/regional scopes and identities never mix; leading zeroes remain strings.
- Source-quality checks remain distinct from statistical falsification.
- HEE never autonomously promotes; final promotion requires explicit human approval after preregistered gates and independent replication.
- Failed, negative, inconclusive and blocked results remain auditable.
- Focused tests, Research suite, ESLint and production build pass; report exact observed commands and results.

## Explicitly out of scope

No UI/dashboard, persistence/experiment registry, live connectors/crawling, Scheduler, production API, Python service, automatic daily runs, number ranking, betting advice, prediction claim or fairness verdict. These require later phase-specific approval.

## Immediate execution order

1. Implement and verify P4.0 empirical null-test primitives and multiplicity correction, test-first.
2. Implement null-model descriptors and only then one sampler at a time.
3. Calibrate CSI/TIR with matched nulls.
4. Add trial-family accounting and correction integration.
5. Add leakage-safe walk-forward evaluation.
6. Integrate evidence with HEE and source-quality diagnostics.
7. Run full Research tests, lint, build and clean-tree verification.

## Forward-compatible forecast evaluation requirements

This section records requirements for a future forecast-specific evaluation track. It does not reopen or retroactively redefine completed P4 work, and it does not claim that the current P4 walk-forward adapter already evaluates probability forecasts.

- Define the forecast target/event, candidate universe, horizon, forecast origin, as-of cutoff and eligible information set before evaluation.
- Evaluate all candidate models and the mandatory baseline on exactly matched chronological origins and targets. The baseline is a forecast-producing model, distinct from the existing runNullValidation statistical surrogate/null-test stage.
- Record full predictive distributions and score them with proper scoring rules: multiclass log-loss and Brier score where the event representation makes those scores appropriate. Specify zero-probability handling before evaluation; do not silently clip probabilities after observing outcomes.
- Report calibration with reliability bins/curves or suitable categorical calibration diagnostics, including bin counts and uncertainty. Calibration must be assessed on data not used to fit the model or its calibrator.
- Compare paired per-origin losses against the baseline. Diebold–Mariano, permutation or block-bootstrap inference is conditional on justified assumptions about serial dependence, overlap, sample size and the test family; report effect size and uncertainty, not only p-values.
- Include every attempted model, feature family, target, region, hyperparameter search and expert configuration in the declared multiplicity/search accounting. Apply the preregistered correction and preserve failed/negative experiments.
- Treat each region, station, prize tier and target definition as a distinct scope unless a pooling model is explicitly specified and validated. Do not infer a common probability universe across scopes.
- Conformal prediction is an optional set-valued layer with explicit nonconformity score, calibration/evaluation partition, alpha, empirical coverage and set size. Do not state distribution-free coverage guarantees for dependent/drifting sequences unless the method's assumptions justify them.
- Ensemble weights and meta-learners must be fitted only from aligned out-of-sample component predictions in a chronological meta-training layer. The final holdout is not used for model selection, weighting, calibration or threshold choice.

No model is predictive merely because it passes structural null tests or detects historical anomaly. The future forecast track must demonstrate reproducible improvement over the baseline on untouched chronological evaluation data, or record no_edge_detected / inconclusive.
