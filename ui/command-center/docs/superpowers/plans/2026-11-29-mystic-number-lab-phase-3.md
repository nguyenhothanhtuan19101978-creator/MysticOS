# Mystic Number Lab — Phase 3 Implementation Plan

Date: 2026-11-29  
Status: Founder-approved revised planning; implementation not started  
Design: `docs/superpowers/specs/2026-11-29-mystic-number-lab-phase-3-design.md`  
Predecessor: `docs/superpowers/plans/2026-11-29-mystic-number-lab-phase-2.md`

## Goal

Implement a reproducible structural-research layer for categorical lottery observations, alongside the separately scoped original P3 inferential branch:

1. Information Structure — multiscale symbolic entropy.
2. Network Structure — same-draw co-occurrence and temporal transition graph construction/metrics.
3. Nonlinear Dynamics — carefully bounded, exploratory delay embedding only where the feature representation and sample support it.
4. Retained inference — exact one-sample binomial and Beta–Binomial methods for one predeclared draw-level event under explicit IID assumptions.
5. Typed reports that preserve provenance and distinguish descriptive measurements from P4-tested evidence.

P3 does not implement the P4 falsification arena. It does not claim that a measured structure predicts future results, proves unfairness or creates a betting edge.

## Repository and delivery constraints

- Work directly on `main`; do not create a branch or PR.
- Use existing TypeScript, Vitest, ESLint and Vite. No new runtime dependency.
- Preserve unrelated working-tree changes and untracked files. Never blanket-stage, clean or destructive-reset.
- Do not change UI, App composition, Scheduler, production routes, providers, persistence, Excel Center, Founder Auth or unrelated features.
- Reuse P2 contracts, validators, dataset identity and research services. Do not duplicate P2 calculations.
- Keep generic `DrawRecord` and regional `RegionalLotteryDraw` entry points, identity types and reports distinct.
- Only records with `status === "validated"` may enter P3; reject pending/rejected/malformed supplied records rather than silently filtering.
- One validated draw is one observation for draw-level inference. Regional result rows within one draw are not independent trials.
- Preserve exact regional digit strings, including leading zeroes. Never interpret 00–99 labels as continuous numeric coordinates.
- Missing calendar dates are not failed draws. Never synthesize missing observations.
- All estimators, encodings, windows, null assumptions and algorithms must be explicit and versioned.
- Record only verification actually run with observed exit status.

## Planned file layout

All source and tests remain under `src/features/mystic-number-lab/research/`. Adjust names only after inspecting existing exports and avoiding duplicate concepts.

- `SpecialFunctions.ts` / `SpecialFunctions.test.ts` — tested log-gamma, log-beta, regularized incomplete beta and inverse beta quantile primitives required by retained inference.
- `SymbolicEntropy.ts` / `SymbolicEntropy.test.ts` — Shannon, block and conditional entropy plus bounded multiscale symbolic profiles.
- `CooccurrenceGraph.ts` / `CooccurrenceGraph.test.ts` — same-draw undirected weighted graph construction and explicitly defined graph metrics.
- `TemporalTransitionGraph.ts` / `TemporalTransitionGraph.test.ts` — directed transitions between adjacent eligible draw observations.
- `DelayEmbedding.ts` / `DelayEmbedding.test.ts` — delay-vector construction for predeclared numerical feature series only; no scalar embedding of categorical labels.
- `BinomialInference.ts` / `BinomialInference.test.ts` — generic/regional draw-level event extraction, exact binomial test and Clopper–Pearson interval.
- `BayesianBinomial.ts` / `BayesianBinomial.test.ts` — Beta–Binomial posterior summaries, threshold probability and explicit prior sensitivity.
- `StructuralResearchReport.ts` / `StructuralResearchReport.test.ts` — typed structural measurement report contracts.
- `InferentialResearchReport.ts` / `InferentialResearchReport.test.ts` — separate generic/regional inferential report contracts.
- Update `research/index.ts` only after each public API is implemented and tested.

Community detection (Louvain/Leiden) is conditional, not a guaranteed deliverable. Implement it only if an auditable deterministic implementation can be delivered without adding an unsuitable runtime dependency. Otherwise explicitly defer it and ship tested graph construction/basic metrics first. Do not create placeholders.

## Tasks (test-first)

### Task 0 — Contract, source and fixture audit

- Re-read P2 contracts, validators, dataset identity, descriptive statistics, interval/streak services, deterministic simulation, research reports and tests.
- Confirm the actual shape and semantics of generic and regional draw records, station/tier selection, draw chronology and source provenance.
- Define fixtures for:
  - generic validated draw sequences with stable order and exact event definitions;
  - regional one-station/tier sequences with multiple result rows and a leading-zero symbol such as `"07"`;
  - draw-level symbol sets containing repeated values and multiple co-occurring values;
  - temporal sequences with explicit chronology and calendar gaps;
  - categorical sequences with deliberately small alphabets for known entropy values;
  - numerical feature series for delay embedding, including missing segments and insufficient-length cases.
- Include negative fixtures for pending/rejected records, mixed definitions, identity mismatch, duplicate draw IDs, ambiguous chronology, missing station, unknown tier, invalid symbols and empty samples.
- Specify denominator, alphabet, event and missingness semantics before implementation.
- Exit: no ambiguity remains about one draw as observation, graph edge meaning, entropy estimator, feature encoding or report provenance.

### Task 1 — Shared structural contracts and validation

- Add minimal typed contracts for measurement scope, symbol encoding, observation ordering, window boundaries, method identity/version, validation policy and completeness limitations.
- Keep generic and regional scopes distinct; do not use a union that erases domain identity.
- Ensure exact symbol strings and selected station/tier metadata survive unchanged.
- Require an explicit ordered eligible sequence for temporal methods; reject duplicate/ambiguous ordering.
- Preserve missing-date metadata without inventing draws.
- Report dataset identity/hash together with validation-policy version and eligible counts; dataset hash alone does not encode validation status.
- Tests: immutability, scope mismatch, identity mismatch, exact leading zeroes, missingness and rejected statuses.

### Task 2 — Information Structure: symbolic entropy

- Implement empirical Shannon entropy for an explicitly declared finite alphabet and observation unit.
- Implement block entropy for a caller-selected bounded block length `k`; define overlapping/non-overlapping blocks and boundary handling.
- Implement conditional entropy `H(X_t | X_{t-1}, ..., X_{t-k})` for a caller-selected bounded history length.
- Implement a multiscale profile over a finite, explicit set of windows/scales measured primarily in eligible draw observations.
- Define unseen-symbol handling, alphabet source, window inclusion, minimum sample requirements and exact denominators.
- Return raw counts, estimator/method versions, scale/window metadata and limitations; do not emit a universal "white-noise entropy" target.
- Do not label a raw entropy decrease a compression anomaly or apply a hand-picked 2-sigma regime threshold in P3.
- If finite-sample bias correction is included, give it a separate method ID and independent reference tests. Otherwise disclose uncorrected-estimator bias, especially for large `k`.
- Tests: known distributions, deterministic sequences, uniform categorical sequences, block/conditional hand calculations, boundaries, unseen symbols, small samples, window boundaries, invalid `k`, finite outputs and immutability.
- Exit: independent reference examples pass and the output is explicitly descriptive, not a significance test.

### Task 3 — Network Structure: same-draw co-occurrence graph

- Construct a draw–symbol incidence representation from distinct symbols present in each validated draw.
- Construct an undirected weighted co-occurrence graph: one edge per distinct symbol pair per draw; edge weight counts eligible draws containing that pair.
- Exclude self-loops in the initial binary co-occurrence graph. Repeated instances of one symbol in one draw do not duplicate co-presence.
- Define isolated-node inclusion, node universe, edge-weight denominator and selected station/tier scope.
- Implement only metrics with explicit mathematical conventions and tests, initially degree/strength, connected components and a carefully defined weighted/unweighted clustering or betweenness metric as feasible.
- For betweenness, define edge distance conversion (e.g. inverse positive weight), disconnected handling and normalization. Do not call centrality causal influence.
- Tests: hand-computed small graphs, repeated symbol in one draw, duplicate matching regional rows, isolated nodes, no-edge graph, disconnected graph, weight ties, scope mismatch and deterministic output.
- Exit: graph and metric values match independent hand calculations.

### Task 4 — Network Structure: temporal transition graph

- Build a directed weighted graph over adjacent eligible draw observations in the explicit supplied chronology.
- Before coding, choose and document one transition rule. Preferred initial rule: all cross-pairs from the distinct symbol set in draw `t` to the distinct symbol set in the next eligible draw, with edge weight and normalization that disclose the cross-product construction.
- Do not interpret each cross-pair as an independent observation. Report number of adjacent draw pairs and per-pair contribution semantics.
- Do not bridge invalid/missing records or ambiguous chronology. Calendar gaps remain metadata and do not create synthetic transitions.
- Tests: known two-/three-draw sequences, repeated values, empty symbol sets, chronology ties, calendar gaps, station/tier isolation, edge weights and deterministic output.
- Exit: a reviewer can reconstruct every edge from the declared draw sequence.

### Task 5 — Community detection decision gate

- First evaluate whether a deterministic, auditable Louvain or Leiden implementation can be used within current dependency constraints.
- If implemented, version algorithm and objective, specify resolution, seed/tie handling, stopping rule, disconnected-node behavior and deterministic restart policy.
- Test known small graphs, repeatability, resolution sensitivity and community connectivity where the chosen algorithm promises it.
- Treat Louvain and Leiden as distinct algorithms; never silently substitute one for the other.
- Report modularity/objective and algorithm metadata. Community IDs are arbitrary labels.
- If reliable implementation is not feasible, document the deferral and export no placeholder API.
- Exit: implemented algorithm is reproducible and its limitations are explicit, or deferral is documented.

### Task 6 — Nonlinear Dynamics: bounded delay embedding

- Accept only a predeclared numerical feature series with a documented semantic definition. Do not accept raw categorical labels or cast `00`–`99` to scalar distances.
- Construct `y_t = (x_t, x_{t-τ}, ..., x_{t-(m-1)τ})` for explicit positive integer delay `τ` and dimension `m`.
- Define feature scaling, missingness/contiguous-segment handling, minimum sample count and maximum output size.
- Do not automatically search `τ`/`m` for the most attractive historical geometry.
- Implement descriptive embedding construction only; do not claim a strange attractor, deterministic chaos, nonlinear dependence or prediction.
- If no defensible feature representation or adequate sample exists, fail closed with a typed unsupported/insufficient-data result.
- Tests: exact hand-built vectors, segment boundaries, missing observations, invalid `τ,m`, insufficient length, categorical-input rejection, finite values, output bounds and immutability.
- Exit: deterministic feature-to-vector mapping is fully specified; geometric inference remains deferred to P4.

### Task 7 — Numerical special-function kernel for retained inference

- Write independent reference-value tests before implementation for log-gamma/log-beta, regularized incomplete beta and inverse beta quantile.
- Include boundary identities, symmetry, monotonicity, extreme-but-supported parameters, convergence failure and finite output.
- Document algorithm, stopping tolerance, maximum iterations and supported domain in source comments.
- Use deterministic algorithms only; reject invalid domains and non-convergence explicitly.
- Do not silently use a normal approximation or return NaN/Infinity.
- Exit: all primitive tests meet documented absolute/relative tolerances against independent reference values. If not, defer affected inferential methods.

### Task 8 — Retained draw-level Bernoulli inference

- Add explicit generic and regional event-extraction entry points.
- Generic: one validated `DrawRecord` is one trial; event definition is explicit.
- Regional: one validated `RegionalLotteryDraw` for one selected station is one trial; exact selected digit string occurs in at least one row of explicitly selected tiers.
- Require explicit station and non-empty tier scope where applicable.
- Reject supplied nonvalidated records, mixed scope, duplicate draw IDs and ambiguous chronology.
- Require stable hypothesis ID, pre-registration/reference ID, explicit null probability, alternative, alpha and caller IID/independence acknowledgement with rationale.
- Implement the declared exact binomial tails: inclusive upper/lower tails and two-sided twice the smaller inclusive tail, capped at 1.
- Implement central equal-tailed Clopper–Pearson intervals and effect `pHat - p0`.
- Retain explicit Beta prior/posterior summaries, posterior moments, central credible interval, optional explicit parameter-threshold probability and caller-supplied prior sensitivity.
- Tests: exact reference p-values/intervals, all-success/all-failure, boundary null probabilities, alternative direction, conjugate identities, known quantiles, leading zeroes, duplicate regional rows, invalid inputs and numerical limits.
- This branch is not a validation method for entropy/graph/embedding discoveries and is unsuitable when IID assumptions are not defensible.

### Task 9 — Structural and inferential report envelopes

- Add structural reports separate from P2 descriptive reports and from P3 inferential reports.
- Structural report includes schema/domain, dataset identity/hash, explicit scope, validation-policy version, eligibility and completeness, module/method IDs and versions, feature/symbol encoding, parameters, observation unit, window boundaries, missingness, raw counts, metrics, estimator limitations, P4 null-model proposal/conditioning constraints and research stage.
- Mark P3 structural measurements as `descriptive_measurement` or `exploratory`; do not mark them P4 validated.
- Include `not-tested-in-P3` when no null test was run.
- Inferential report retains hypothesis/pre-registration IDs, null model, alternative, alpha, raw unadjusted p-value, effect size, interval, prior/posterior metadata, numerical metadata and `multiplicityStatus: "not-adjusted"`.
- Keep generic and regional report types distinct. Preserve exact regional digit strings.
- Export only completed, tested APIs through `research/index.ts`.
- Tests: valid generic/regional reports, identity/scope mismatch, missing metadata, inconsistent counts, unsupported method/version, omitted assumptions/limitations and neutral conclusion language.

### Task 10 — Verification and handoff

- Run focused Mystic Number Lab Vitest tests.
- Run ESLint on `src/features/mystic-number-lab`.
- Run `npm run build`.
- Run `git diff --check`; inspect the complete diff and verify only intended P3 research files and approved documentation changed.
- Record exact commands, exit codes, test counts, numerical tolerances, build warnings, implemented/deferred modules and known limitations in the continuity handoff.
- Stage only intended P3 paths and documentation after the local owner confirms the working tree and intended paths; never use `git add -A`.
- Commit directly to `main` only after the local owner confirms the working tree and intended paths.

## P4 — Falsification and validation plan (not part of P3 implementation)

P4 must be separately scoped and approved. Its design should include:

- A pre-registered hypothesis family, primary statistic, direction, windows, scales, graph metrics, feature encoding and parameters.
- A null model matched to the question. Unrestricted permutation is allowed only under defensible exchangeability. Consider block permutation, circular shifts, margin-preserving bipartite draw–symbol randomization, transition-preserving or transition-disrupting surrogates, and feature-appropriate nonlinear surrogate methods only when their assumptions match the null.
- For co-occurrence graphs, state which draw cardinalities and symbol frequencies are preserved. For temporal graphs, state which marginal and temporal properties are preserved/disrupted. For delay embedding, state the surrogate's preserved linear/autocorrelation properties and target nonlinear structure.
- Validate randomization-chain mixing/convergence where applicable. A null generator that does not sample the declared null invalidates the test.
- For `B` valid surrogates and a predeclared upper-tail statistic, calculate `(1 + count(T_b >= T_obs)) / (B + 1)`; define other tails before execution. Report B, Monte Carlo uncertainty and minimum p-value resolution. 1,000 surrogates yields only about 0.001 minimum resolution.
- Correct multiplicity across all tested symbols, windows, scales, metrics, embeddings, features and hypotheses; preserve a trial registry including negative/exploratory attempts.
- Run chronological walk-forward evaluation without future leakage. Fit transformations, thresholds and parameter choices using training data only.
- Freeze parameters for untouched future segments, report stability/sensitivity and require replication before promoting a discovery.
- Treat inconclusive and failed results as first-class outcomes.

P4 randomization procedures are not interchangeable. Arbitrarily shuffling a time series can destroy serial structure and test the wrong hypothesis.

## Acceptance criteria

- [ ] P2 contracts/services are reused without changing their semantics.
- [ ] Generic and regional identity/scope remain distinct; exact leading-zero strings are preserved.
- [ ] Only validated records enter P3; pending/rejected/malformed inputs fail closed.
- [ ] One draw is one observation for Bernoulli inference; regional rows are not independent trials.
- [ ] Symbolic entropy specifies alphabet, estimator, block/history length, scale, window, denominator and finite-sample limitations.
- [ ] No scale-invariant white-noise entropy assumption or uncalibrated 2-sigma regime rule is used.
- [ ] Same-draw co-occurrence and temporal transition graphs are separate, deterministic and hand-reference-tested.
- [ ] Graph metrics define normalization, weights, disconnected behavior and edge semantics.
- [ ] Community detection is reproducible/versioned or explicitly deferred.
- [ ] Delay embedding rejects arbitrary categorical scalar encoding and remains exploratory.
- [ ] Retained binomial/Beta–Binomial inference preserves explicit IID assumptions and numerical reference tests.
- [ ] Structural reports distinguish descriptive/exploratory measurements from P4-tested evidence.
- [ ] No unsupported anomaly, chaos, fairness or prediction claim is emitted.
- [ ] Focused tests, feature lint and production build pass with observed exit code 0.
- [ ] No UI, Scheduler, API/provider, persistence, Python runtime, Excel Center, Founder Auth or unrelated changes.

## Explicitly deferred

- Permutation/surrogate significance testing and empirical null calibration (P4).
- Walk-forward, leakage/overfitting controls, stability certification and replication (P4).
- Multiple-testing correction and exploratory scan/selection-aware inference (P4).
- Automated regime classification or 2-sigma anomaly threshold (requires P4 calibration).
- Community detection if no suitable deterministic implementation is available in P3.
- Advanced recurrence analysis, Lyapunov exponents, fractal dimensions, attractor reconstruction claims and chaos classification.
- Hierarchical, clustered, multilevel, time-varying or cross-station pooled models.
- Storage, experiment registry, orchestration, UI and daily pipeline.
- API/provider ingestion, live source capture, Python service and production routes.
- Prediction, ranking, betting advice or claims of improved odds.

## Implementation gate

This document and the revised Phase 3 design are planning artifacts only. No P3 source implementation is authorized by their creation. Before implementation, the owner must synchronize Machine 2, inspect `git status --short --branch`, HEAD and remotes, preserve all local/untracked work, and explicitly confirm the implementation scope. The implementation may be split into smaller approved increments. If estimator validity, null-model assumptions, representation, numerical accuracy or convergence cannot be established, defer the affected method rather than shipping a weak approximation.


## Core cross-phase deliverables — CSI and HEE (Founder-approved 2026-11-29)

CSI and HEE are first-class deliverables, not optional add-ons. Their contracts and measurement foundations are implemented within P3; their statistical validation belongs to P4; registry/drift operations belong to P5; evidence presentation belongs to P6. This plan section supplements the P3 tasks below without authorizing P4–P6 implementation.

### P3 work items to add to the task sequence

**CSI — Composite Structural Index v1**
- Add typed, versioned CSI specification and result contracts. Keep generic and regional domain types distinct.
- CSI v1 combines only predeclared symbolic-entropy and graph-topology components. Keep delay-embedding outputs separate and exploratory until a later version is explicitly designed and validated.
- Specify component method IDs/versions, scope, window/scale, transformations, directionality, normalization reference, weights, aggregation formula, missing-component policy and limitations.
- Preserve full component vector and provenance. Every composite must be reproducible from those inputs and configuration.
- Implement a provisional descriptive CSI only if the aggregation and weights are fixed before inspecting evaluation outcomes. Do not optimize weights on historical separation, hard-code thresholds or describe P3 CSI as calibrated anomaly evidence.
- If normalization, dependence handling or missing-component semantics are not defensible, return component measurements and a typed deferred/unavailable CSI result; never substitute zero or invent a scalar.
- Tests: deterministic reproducibility, version/config mismatch, scope and identity mismatch, missing component, exact component preservation, invalid weights/normalization, finite output and no silent imputation.

**HEE — Hypothesis Evolution Engine foundations**
- Add typed hypothesis/candidate specification, preregistration metadata, evidence references, lifecycle state and append-only falsification-ledger contracts.
- Lifecycle: proposed → measurement_ready → null_tested → walk_forward_tested → replicated → promoted; side/terminal states: rejected, inconclusive, blocked, superseded.
- Require stable hypothesis ID/version, rationale, primary statistic/direction, CSI/component inputs, exact dataset/scope/windows, parameters, null-model proposal, stopping rule, multiplicity family and predeclared acceptance/falsification criteria.
- Define transition guards and evidence requirements. No skipped gates; negative, failed and inconclusive attempts remain recorded.
- P3 may register proposed hypotheses and attach descriptive measurement evidence only. It cannot mark null-tested, walk-forward-tested, replicated or promoted.
- Do not implement autonomous candidate optimization or automatic promotion. Human approval is mandatory for promotion after all P4 gates and independent replication.
- Tests: valid/invalid lifecycle transitions, missing evidence, immutable versioning, duplicate IDs, domain/scope mismatch, append-only ledger behavior and prohibited automatic promotion.

**P3 report integration**
- Link CSI specification/results and HEE hypothesis/evidence references from structural reports without collapsing the underlying measurements into one opaque conclusion.
- Clearly distinguish descriptive/provisional CSI from P4-calibrated evidence.
- Keep all P3 additions within pure TypeScript contracts/services/tests/reports. No persistence, UI, Scheduler, provider/API or daily pipeline.

### P4 — Statistical Validation (separate approval required)
- Calibrate entropy and graph components against hypothesis-matched null/surrogate distributions; validate null-generator assumptions and Monte Carlo uncertainty.
- Evaluate component dependence/covariance, duplicated evidence, normalization, aggregation and predeclared CSI weight sensitivity. Compare CSI against each component and suitable baselines.
- Generate null distributions for CSI itself; report empirical p-values, simulation count, Monte Carlo uncertainty and minimum attainable resolution.
- Apply multiplicity correction across every attempted hypothesis, symbol, scale, window, graph metric, feature and CSI configuration; retain the complete trial history.
- Execute chronological walk-forward with transformations/tuning inside training segments, frozen evaluation parameters, untouched temporal holdouts and independent replication.
- HEE records gate-by-gate outcomes and evidence references. Promotion eligibility requires all preregistered gates; final promotion is human-approved. A high CSI or low p-value alone never passes a candidate.
- Negative, inconclusive, blocked and rejected outcomes remain first-class ledger entries.

### P5 — Experiment Registry & Drift Radar (separate approval required)
- Persist immutable CSI specification/version, component snapshots, calibration/null reference versions, windowed CSI values and drift/stability diagnostics.
- Persist HEE hypothesis versions, preregistration, experiment runs, dataset identity/hash, scope, parameters/windows, null-model version, seed, algorithm versions, Git commit, all outcomes and lifecycle transitions.
- Track CSI component drift, composite drift, stability decay and hypothesis status changes across walk-forward slices.
- Define access control, retention, auditability and research-data isolation before enabling persistence.

### P6 — Evidence Command Center (separate UI/operations approval required)
- Show CSI trajectory and component decomposition alongside real-versus-null distributions, uncertainty, calibration and version status.
- Show HEE lifecycle, preregistration, falsification ledger, gate evidence, replication and drift alerts.
- Make rejected, blocked and inconclusive states visible; do not frame values as hot/cold numbers, rankings or guaranteed signals.
- Any daily pipeline must be safe, observable and validation-first; no live automation is implied by this plan.

### Cross-phase non-negotiable gates
- CSI is a structural measurement/index, never a probability or prediction.
- HEE is an evidence-governance engine, never an autonomous optimizer.
- No candidate promotion from in-sample fit, high CSI, unadjusted p-value or a single passing window.
- Preserve exact symbols such as "07", generic/regional separation, source provenance and validated-record eligibility.
- P4, P5 and P6 each require their own explicit implementation authorization. The current approval updates planning documents only; it does not authorize source implementation.
## MSDA integration — cross-phase acquisition boundary

Architecture reference: `docs/superpowers/specs/2026-11-29-mysticos-multi-source-data-acquisition-design.md`.

This is a shared platform architecture, not permission to expand P3 into a crawler or ingestion service.

### P3 plan adjustments

- Task 0 audit must include the existing source evidence, capture request/manifest contracts, validators, evidence registries and issuer/station evidence integrity path.
- Task 1 shared contracts must preserve source evidence references, source coverage/completeness limitations and versioned validation-policy context where available. Do not duplicate existing v1 source/capture contracts.
- Structural and inferential reports must distinguish dataset identity from source snapshot identity and carry evidence/provenance references where available.
- A capture manifest with `reviewStatus: "pending_review"` is not an eligible research observation. Existing source-authority metadata is declared authority, not authenticated publisher identity.
- P3 must not implement live connectors, web crawling, raw-evidence persistence, background workers, Scheduler jobs, production API routes or acquisition UI.
- Continue P3 test-first from the current ResearchEligibility checkpoint. Keep generic and regional eligibility paths distinct and fail closed.

### Cross-phase work allocation

- **P3:** contracts and safe consumption boundary; provenance/evidence references; no live acquisition.
- **P4:** source coverage/freshness/conflict diagnostics and source-dependence analysis as dataset-quality metadata. These do not replace matched null/surrogate testing, multiplicity correction or walk-forward validation.
- **P5:** only after separate approval, Source/Connector Registries, approved adapters, immutable evidence storage, parser pipeline, identity resolution, conflict adjudication, dataset assembly, durable audit and controlled scheduling. Each production boundary requires security review.
- **P6:** only after separate approval, source health, freshness, coverage, conflict/review queues and end-to-end evidence drill-through UI. Keep operational quality separate from CSI/HEE findings.

Do not count mirrored/republished URLs as independent sources. Do not majority-vote conflicting copies. Preserve every snapshot/candidate, exact bytes/hash, parser version and source location; unresolved material conflicts block confirmatory dataset publication. Missing calendar dates are metadata, never synthesized draws.

This MSDA architecture update does not authorize P4, P5 or P6 implementation, nor P3 live acquisition, persistence, Scheduler, API or UI work.

 
## TIR v0 — independent research-track addition

TIR (Topological-Information Resonance) is approved as a separate research track, not a CSI v1 component. CSI v1 remains the predeclared entropy + graph composite; Delay Embedding remains independent. TIR may later test joint behavior across information, network and dynamical lenses without changing CSI v1.

### P3 plan addition

Add a test-first contract task after shared structural research contracts and before report integration:

1. Define versioned lens IDs/method versions, direction conventions, dataset identity/scope/window compatibility and standardized-score provenance.
2. Define typed gate/aggregation configuration, including explicit gate value/version and limitations; do not treat the illustrative 0.5 gate as a default scientific threshold.
3. Define fail-closed states for missing lenses, non-finite values, zero/invalid null scale, incompatible provenance and insufficient metadata. No imputation or partial three-lens score.
4. Define descriptive-only output semantics, dominant-lens meaning and single-lens excursion flags without calling them causal explanations or verified noise classifications.
5. Add focused tests for compatibility, invalid numbers, missing lenses, zero null standard deviation, direction handling, metadata preservation and immutable inputs.
6. Do not implement null generation, empirical calibration, threshold optimization, significance testing or validated resonance classification in P3.

The initial geometric gate is a candidate formula only: all three direction-adjusted Z-scores must pass a predeclared positive gate before geometric aggregation. P3 records the configuration and contract; it does not validate the formula or select a gate from historical results.

### P4 validation requirements (future phase; separate approval)

- Validate each lens against a hypothesis-matched null and compatible windows/sample sizes.
- Measure cross-lens dependence and duplicated information; compare TIR against individual lenses and simpler baselines.
- Evaluate null calibration, Monte Carlo uncertainty, gate sensitivity, aggregation alternatives and multiplicity across attempted configurations/windows/features.
- Freeze configuration before chronological walk-forward and untouched temporal evaluation; require independent replication before any validated resonance claim.
- Keep unavailable, negative, inconclusive and failed outcomes in the evidence ledger.

TIR does not alter CSI v1, HEE promotion gates, MSDA boundaries or the existing P3/P4 phase boundary. No P4 implementation is authorized by this planning addition.
