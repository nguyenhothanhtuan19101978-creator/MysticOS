# Mystic Number Lab — Phase 3 Design

Date: 2026-11-29  
Status: Founder-approved revised research design with CSI/HEE core architecture; implementation not started  
Parent design: `docs/superpowers/specs/2026-11-26-mystic-number-lab-advanced-design.md`  
Predecessor: Phase 2 descriptive and probability-baseline services  
Revision: Structural Anomaly & Dynamical Systems Research architecture

## 1. Purpose and scientific boundary

Phase 3 establishes a reproducible research layer for measuring information structure, within-draw co-occurrence, temporal transitions and exploratory dynamical structure. It retains the separately scoped frequentist and Bayesian inference methods from the original P3 design.

The research objective is not to guess a winning number. It is to ask whether a precisely defined dataset exhibits a measurable structure that differs from an explicitly specified reference process, and to report uncertainty and limitations without claiming predictive value.

Three statements must remain distinct:

1. **Observed structure:** a metric, graph property or embedding statistic has a measured value.
2. **Statistical anomaly:** the value is unusual under a suitable, predeclared null model and a valid test.
3. **Replicable/predictive structure:** the finding survives prospective, out-of-sample validation and replication.

P3 primarily defines and measures structure. P4 is the falsification and validation arena for permutation/surrogate testing, walk-forward evaluation, multiplicity control and stability. A visual cluster, entropy drop, low-dimensional embedding or unadjusted p-value is not by itself evidence of a predictive edge, mechanism defect, unfairness or improved odds.

Implementation remains pure TypeScript, deterministic where possible, transport-neutral and testable with the existing Vitest toolchain. No runtime dependency is added.

## 2. Confirmed repository foundation

Reuse rather than reimplement:

- `DescriptiveStatistics.ts`: generic draw-presence/occurrence counts and regional result-row counts, with distinct denominators.
- `OccurrenceIntervals.ts` and `OccurrenceStreaks.ts`: draw-level occurrence semantics, chronology and station/tier isolation.
- `ProbabilityBaseline.ts`: explicit versioned probability assumptions; uniform 00–99 is never implicit.
- `ExpectedFrequency.ts`: expected count for a one-trial probability and declared observation unit.
- `DeterministicSimulation.ts`: explicit seeded categorical simulation; simulation is not inferential evidence.
- `DatasetIdentity.ts`, `projectTwoDigitResults.ts`, and `DescriptiveResearchReport.ts`: dataset provenance, exact digit projections and domain-specific research envelopes.
- Existing generic and regional validators: structural validity and definition identity. They permit structurally valid pending/rejected records, so each P3 entry point enforces eligibility itself.

Generic `DrawRecord` and regional `RegionalLotteryDraw` remain separate domains. Regional prize values remain exact digit strings, including leading zeroes. The existing dataset hash does not encode validation status; each P3 report must therefore declare validation-policy version, eligibility policy and eligible counts in addition to dataset identity/hash.

## 3. Domain and observation semantics

### 3.1 Eligibility

Every record supplied to a P3 analysis must pass the existing domain validator, have `status === "validated"`, match the selected lottery/region/definition and (regional) issuer/issuance, and belong to the explicit station/tier scope. P3 fails closed on any supplied pending/rejected or malformed record; it does not silently filter records.

The caller constructs the exact eligible analysis dataset and reports source coverage/completeness limitations. A missing calendar date is not an absent draw and must not be synthesized as a failure or zero-valued observation.

### 3.2 Generic and regional domains

- Generic and regional APIs, identity types, event encodings and report scopes remain distinct.
- A regional analysis requiring station scope must name one station. No cross-station pooling is implicit.
- Regional selected tiers must be explicit where the method uses tier-level results.
- Preserve exact digit strings such as `"07"`; never parse labels into numbers when doing so would erase identity or leading zeroes.

### 3.3 Draw-level event and result-row semantics

For the original Bernoulli inference branch, one validated draw is one trial. For a regional event, matching rows/tiers in the same draw collapse to one event-presence success. They are not independent trials.

For graph construction, a draw is a hyperedge-like observation containing a set of distinct values present in the draw. Repeated copies of the same value within one draw do not create duplicate nodes or inflate binary co-presence. If multiplicity is scientifically relevant, it requires a separately named and versioned weighted-count model; it is not silently mixed into the binary graph.

For temporal graphs, an edge links values/features from one eligible draw observation to the next eligible draw observation in the explicitly ordered supplied sequence. Calendar gaps are retained as metadata; they do not imply unobserved intervening draws.

## 4. P3 research architecture

Three independent measurement modules share provenance, validation and report conventions. They must not be collapsed into one opaque anomaly score.

### 4.1 Information Structure — Multiscale Symbolic Entropy

**Question:** how dispersed, repetitive or history-dependent is the symbolic outcome sequence at predeclared observation scales?

The data are categorical symbols, not continuous amplitudes. Do not feed labels `00`–`99` directly into continuous Sample Entropy/MSE as if numeric distance between labels had physical meaning.

Initial P3 measurements:

- **Shannon entropy:** empirical marginal uncertainty over an explicitly defined symbol alphabet and observation unit.
- **Block entropy:** empirical entropy of length-`k` symbol blocks for explicitly selected `k`.
- **Conditional entropy:** empirical uncertainty of the next symbol conditional on a predeclared finite history, such as `H(X_t | X_{t-1}, ..., X_{t-k})`.
- **Multiscale symbolic profile:** the above measurements over a finite, predeclared set of scales/windows. Scales are expressed primarily in eligible draw observations, not arbitrary calendar-day labels. Calendar windows are allowed only when the draw schedule and data coverage make their meaning explicit.

The implementation must specify alphabet construction, treatment of symbols not observed in the estimation window, block overlap, history length, window boundaries and minimum sample requirements. It must report raw counts and denominators alongside entropy values.

Finite-sample bias is material, especially for block and conditional entropy as the number of possible words grows exponentially with `k`. P3 must not label a raw entropy decrease as a compression anomaly or compare it with a universal white-noise constant. Any bias correction must be named/versioned and reference-tested; otherwise report the uncorrected estimator with a clear limitation and defer inferential interpretation.

A white-noise categorical process does not have a scale-invariant entropy profile under every coarse-graining scheme. Therefore the null expectation must be generated from the exact declared categorical sampling model and the same estimator, window, alphabet, missingness and sample size—not from the assumption that entropy is constant at all scales.

P3 outputs a descriptive profile and uncertainty/estimator metadata. Formal anomaly significance, calibrated thresholds (including any proposed `2 sigma` rule), and regime classification require P4 null calibration and out-of-sample validation. The label "white noise" is prohibited unless the tested null process and diagnostics justify that precise statement; otherwise use neutral terms such as `consistent_with_declared_null` or `structure_measurement_unclassified`.

### 4.2 Network Structure — Co-occurrence and Temporal Transition Graphs

**Question:** do values co-occur within the same draw, or transition between adjacent eligible draws, in a way that differs from an appropriate reference process?

Two graph families are separate and have separate method IDs, schemas and null models.

#### A. Same-draw co-occurrence graph

- Nodes represent exact symbols in a declared alphabet (for a selected regional two-digit domain, this may be the explicitly declared 00–99 alphabet).
- Each draw is represented as a set of distinct symbols present within its explicit station/tier scope.
- An undirected edge joins two distinct symbols if they co-occur in at least one draw.
- Edge weight is the number of eligible draws in which the pair co-occurs. The denominator and draw-level multiplicity rule are reported.
- Self-loops are excluded from the binary co-occurrence graph. Repeated occurrences within one draw do not multiply an edge weight.

Candidate metrics include node degree/strength, weighted clustering, connected components, betweenness centrality and community partitions. Each metric must define normalization, disconnected-graph handling, weight/distance conversion and tie behavior. Betweenness must not interpret a high score as causal influence.

#### B. Temporal transition graph

- Nodes represent exact symbols or explicitly defined per-draw states.
- A directed weighted edge records a transition from a symbol/state in one eligible draw to a symbol/state in the next eligible draw in the declared sequence.
- The implementation must define whether a draw contributes all cross-products between its symbol set and the next draw's symbol set, or a different predeclared transition rule. The first supported rule, if chosen, must report its combinatorial weighting and must not be described as one independent transition per edge.
- No transition is invented across missing records or ambiguous chronology. The selected sequence and any calendar gaps are reported.

#### Community detection and reproducibility

Louvain and Leiden are candidate community algorithms, not evidence by themselves. If implemented, each algorithm must have a named/versioned implementation, explicit resolution parameter, deterministic seed/tie policy, objective function and convergence limit. Report modularity/objective value and stability across the declared deterministic restarts or seeds. Community labels are arbitrary identifiers, not semantic number groups.

Prefer Leiden as a candidate when connectivity guarantees are required; retain Louvain only as a separately identified comparator if its behavior is tested. Do not silently switch algorithms. If a reliable, auditable implementation cannot be supplied without an unsuitable dependency or excessive scope, P3 should ship graph construction and basic metrics first and defer community detection.

A high betweenness score, modularity maximum or visually dense cluster is not automatically anomalous. Graph metrics are descriptive in P3; comparison with degree-/margin-preserving null graphs and statistical claims belong to P4.

#### Graph null-model requirements

The null model must preserve the features required by the question. For same-draw co-occurrence, a candidate bipartite draw–symbol randomization should preserve each draw's number of distinct symbols and each symbol's observed draw frequency when those margins are the intended conditioning constraints. For transition graphs, a candidate surrogate must preserve relevant symbol frequencies and draw-level cardinalities while disrupting the temporal pairing being tested. These are candidate designs, not universal defaults: each P4 hypothesis must state what is held fixed and what is randomized.

Unrestricted edge shuffling that destroys draw sizes or symbol frequencies is not an acceptable default comparison. P4 must document whether its randomization chain mixes adequately and whether the chosen null actually represents the scientific null hypothesis.

### 4.3 Nonlinear Dynamics — Delay Embedding / Takens Exploration

**Question:** do predeclared features of the observed sequence exhibit repeatable geometric structure beyond what suitable stochastic surrogates produce?

Takens-style delay embedding is exploratory in P3. It does not establish a strange attractor merely because a scatter plot appears clustered or bounded.

Categorical labels such as `00`–`99` have no natural Euclidean metric. They must never be embedded as scalar integers and interpreted geometrically without a separately justified encoding. Candidate inputs are predeclared feature series or vectors with defined semantics, such as one-hot symbol indicators, per-draw summary features or graph-derived features. High-dimensional one-hot representations and short datasets may be unsuitable; the implementation must fail closed or defer when sample size and geometry do not support the method.

For a scalar feature series, a delay vector may be defined as:
`y_t = (x_t, x_{t-τ}, ..., x_{t-(m-1)τ})`.
The delay `τ`, embedding dimension `m`, feature scaling, missing-observation policy and eligible contiguous segments must be explicit and versioned. Do not bridge missing draw observations as if they were adjacent.

P3 may implement bounded embedding construction and descriptive geometric summaries only if there is a clear, testable feature contract. Candidate diagnostics include false-nearest-neighbor sensitivity, recurrence summaries or geometric dispersion, but each needs a defined estimator and limitations. No automatic search over `τ` and `m` may select the most attractive historical shape.

P4 must compare observed diagnostics with suitable surrogate sequences that preserve the relevant marginal distribution and, depending on the null, selected linear/autocorrelation properties while disrupting the nonlinear structure under test. The surrogate method must match the null hypothesis; there is no universal surrogate. Sensitivity to `τ`, `m`, feature choice and window must be reported. A low-dimensional embedding is not proof of deterministic chaos or predictive structure.

If no defensible feature representation or adequate sample exists, report the method as `deferred_insufficient_representation_or_data`; do not manufacture a phase portrait from arbitrary numeric labels.

## 5. Retained inferential branch

The original P3 inferential methods remain a distinct branch and are not used as a shortcut to validate entropy/graph/embedding discoveries.

### 5.1 Exact one-sample binomial inference

For one predeclared binary event per validated draw, retain the exact one-sample binomial test with explicit null probability, alternative (`two-sided`, `greater`, `less`) and alpha; report raw unadjusted p-value, effect `pHat - p0` and central equal-tailed Clopper–Pearson interval.

The two-sided convention remains twice the smaller inclusive null tail, capped at one. This convention is versioned and reference-tested. The caller must explicitly attest to IID Bernoulli assumptions and give a rationale. This branch is unsuitable when the event sequence exhibits dependence or changing probabilities; structural measurements do not automatically repair that mismatch.

### 5.2 Beta–Binomial Bayesian inference

Retain explicit Beta(a,b) prior, Beta(a+x,b+n-x) posterior, posterior mean/variance, central equal-tailed credible interval, optional explicit `P(p > threshold | data)`, and caller-supplied prior sensitivity. Prior source/rationale is mandatory. A parameter-threshold probability is not a probability of a particular future lottery result.

### 5.3 Numerical kernel

No new runtime dependency. Any log-gamma/log-beta, regularized incomplete beta, inverse beta quantile and binomial-tail implementation must have documented supported domains, convergence limits and tolerances, independent reference-value tests and fail-closed behavior. No silent normal approximation, NaN or Infinity. Defer a method if numerical reliability cannot be demonstrated.

## 6. P3/P4 boundary and three-stage survival protocol

### P3 — Hypothesis and measurement

- Define one primary measurement/hypothesis, scope, feature encoding, window/scale, estimator, parameters and method version before inspecting evaluation outcomes.
- Record the null model intended for P4, its conditioning constraints and the statistic to be tested.
- Produce descriptive measurements, raw counts, uncertainty where defined, provenance, assumptions and limitations.
- Keep exploratory analyses explicitly labeled; they cannot be retroactively called confirmatory.
- Do not make a regime decision from a hand-picked threshold or a raw `2 sigma` heuristic.

### P4 — Falsification, null testing and walk-forward

- Choose a randomization/surrogate procedure that matches the hypothesis and its exchangeability/conditioning assumptions.
- Possible procedures include unrestricted permutation only when exchangeability is defensible, block permutation for suitable local dependence structures, circular shifts for a suitable stationary sequence, bipartite margin-preserving randomization for co-occurrence, and feature-appropriate surrogate generation for nonlinear dynamics. These procedures are not interchangeable.
- For an upper-tail statistic with `B` valid surrogates, use the finite-simulation empirical p-value `(1 + count(T_b >= T_obs)) / (B + 1)`; define the tail/direction before running the test. Report `B`, Monte Carlo uncertainty and the minimum attainable p-value. 1,000 surrogates gives minimum resolution about 0.001, not guaranteed power or adequate resolution for every threshold.
- Correct multiplicity across all tried values, windows, scales, graph metrics, embeddings, features and hypotheses. Preserve a trial registry so failed and exploratory attempts are not hidden. A correction method must match the dependence and inferential goal.
- Run chronological walk-forward evaluation using only information available at each origin. Keep feature construction, thresholds and parameter selection inside the training segment; never tune against the held-out future.
- Compare against baselines and null models on identical windows and sample sizes.

### P4 — Stability and replication

- Freeze parameters before the evaluation period; do not retune at every window.
- Evaluate on future untouched segments and predeclared window shifts.
- Report effect direction/magnitude, uncertainty, failure rate and sensitivity to reasonable predeclared perturbations.
- Require independent temporal replication before elevating a discovery to a stable finding.
- Record negative and inconclusive results as first-class outcomes.

### Randomization validity warning

Permutation tests rely on exchangeability or a justified conditional randomization scheme. Arbitrarily shuffling a time series destroys serial structure and can answer the wrong question. The null model must state exactly which properties are preserved and which are broken. A result is invalid if the randomization scheme does not generate data under the declared null.

## 7. Common report and provenance contracts

Add typed research report contracts separate from P2 descriptive and original P3 inferential reports where appropriate. Do not create one untyped catch-all envelope.

Every structural measurement report must include:

- schema version, domain and exact generic/regional dataset identity, version and content hash;
- explicit station/tier/symbol scope and source coverage/completeness declaration;
- validation-policy version, eligibility rule and eligible observation counts;
- module ID/version, estimator/algorithm ID/version, parameters and feature/symbol encoding;
- observation unit, ordered window boundaries, missingness and denominator semantics;
- raw counts and measured statistics, plus uncertainty/estimator metadata where supported;
- P4 null-model proposal/ID and conditioning constraints, or explicit `not-tested-in-P3`;
- assumptions, limitations, convergence status and neutral interpretation;
- explicit research stage: `descriptive_measurement`, `exploratory`, `confirmatory_pending_p4`, or `validated_out_of_sample` (the final value may only be assigned by P4 evidence).

The original inferential report continues to include hypothesis/pre-registration IDs, null model, alternative, alpha, raw unadjusted p-value, effect size, interval, prior/posterior metadata, numerical metadata and `multiplicityStatus: "not-adjusted"`.

Do not retrofit P2 report semantics or change existing dataset identity formats incidentally. Dataset hash alone does not prove validation status or source completeness.

## 8. Diagnostics and interpretation rules

Diagnostics may establish input readiness, representation validity, sample sufficiency against a predeclared rule, numerical convergence and reproducibility. They cannot prove source completeness, independence, fairness, stationarity, deterministic chaos or future predictability.

Prohibited interpretations include "hot", "cold", "due", "guaranteed", "predictive edge", "exploitable" or "improved odds" unless a separately approved research program provides valid prospective evidence—and even then claims must be narrowly worded. A regime filter may only be described as a measurement-based classification after its P4 threshold and false-positive behavior have been validated.

## 9. Explicit exclusions

- UI, charts, dashboards, App composition or user-facing workflows.
- Scheduler, daily pipeline, autonomous agents or orchestration.
- API routes, provider ingestion, live scraping, Python service or persistence.
- Excel Center, Founder Auth or unrelated feature changes.
- P4 significance claims for structural metrics, permutation/surrogate execution, multiple-testing correction, walk-forward validation, leakage/overfitting controls and stability certification.
- Automatic exploratory scans, automatic parameter tuning or selection of favorable historical windows.
- Unjustified cross-station, cross-tier or cross-issuer pooling.
- Prediction, number ranking, betting advice or claims of improved odds.

## 10. Acceptance principles

P3 is acceptable only when:

- every measurement has an explicit domain, observation unit, encoding, denominator, window and method version;
- generic and regional paths remain distinct and exact regional digit strings are preserved;
- only validated records enter calculations and ambiguous chronology/missing observations are handled explicitly;
- symbolic entropy estimators document finite-sample limitations and do not assume scale-invariant white-noise entropy;
- same-draw co-occurrence and temporal transition graphs are separate, reproducible constructions;
- graph metrics define their normalization and graph conventions; community algorithms are deterministic/versioned or deferred;
- delay embedding never treats categorical labels as Euclidean scalars and is clearly exploratory;
- retained binomial/Beta–Binomial methods preserve their explicit assumptions and numerical reference tests;
- structural reports distinguish descriptive measurements from P4-tested evidence;
- no unsupported anomaly, chaos, fairness or prediction claim is emitted;
- focused tests, feature lint and production build pass with observed exit code 0 for implementation work;
- no prohibited UI, Scheduler, API/provider, persistence, Python runtime, Excel Center, Founder Auth or unrelated changes occur.

The implementation plan may split or defer a module if its estimator, null assumptions, representation or numerical behavior cannot be validated. A smaller defensible implementation is preferable to a broad but scientifically weak one.


## 12. Core cross-phase architecture — CSI and HEE

Founder-approved architecture extension (2026-11-29). The **Composite Structural Index (CSI)** and **Hypothesis Evolution Engine (HEE)** are first-class, core Mystic Number Lab capabilities across P3–P6. They are not optional utilities or dashboard-only features. This section governs the earlier phase-boundary descriptions where they overlap.

### 12.1 Composite Structural Index (CSI)

**Purpose:** produce a traceable, composite measurement of structural tension from independently defined information-theoretic and graph-topological measurements. CSI is a measurement/index, not a probability, forecast, causal explanation, fairness verdict or betting signal.

- **CSI v1 core lenses:** (1) symbolic information structure, sourced from predeclared Shannon/block/conditional entropy measurements; and (2) network topology, sourced from predeclared same-draw co-occurrence and/or temporal-transition graph measurements. The exact included metrics, graph family, direction of interpretation and aggregation rule must be versioned. Delay-embedding/nonlinear-dynamics measurements remain a separately reported exploratory lens in the initial version; they may enter a later CSI version only after an explicit design revision and validation. They must not be silently mixed into CSI v1.
- Preserve the component vector and provenance alongside every composite value. Never discard the entropy and graph components behind one score.
- A CSI specification must declare: component method IDs/versions; input dataset identity and scope; windows/scales; transformations and directionality; normalization reference; weights; missing-component policy; aggregation formula; parameter/version ID; and limitations.
- P3 may define the typed contract, calculate eligible component measurements and expose a clearly labeled **descriptive/provisional CSI** only when its formula, weights and transformations were predeclared. P3 must not call it a calibrated anomaly score or choose weights by maximizing historical separation.
- P4 calibrates component scales against hypothesis-matched null/surrogate distributions, evaluates component dependence and double-counting, tests sensitivity to weights and aggregation, and validates the composite on untouched chronological windows. Null-standardized components may be used only when the corresponding null generator is valid and its Monte Carlo uncertainty is reported.
- Do not assume entropy and graph metrics are independent. A composite must disclose covariance/dependence, prevent duplicated evidence from being counted twice, and compare the composite against its components and suitable baselines. If a defensible normalization/aggregation cannot be established, report the component vector and defer the composite rather than fabricate a scalar.
- No universal weights, thresholds, "2 sigma" cutoffs or regime labels are hard-coded. All thresholds are hypothesis-specific, preregistered and calibrated in P4.
- A missing or unsupported lens is explicit (not_available/deferred); it is never silently imputed or treated as zero.

### 12.2 Hypothesis Evolution Engine (HEE)

**Purpose:** manage the auditable lifecycle of research hypotheses and candidate formulas, including failed and inconclusive attempts. HEE is a controlled evidence workflow, not an autonomous formula optimizer and not a prediction engine.

- Every candidate has a stable hypothesis ID and immutable/versioned specification: rationale, primary statistic, CSI/component inputs, domain/scope, dataset identity, windows, parameters, direction, null model, stopping rule, multiplicity family, acceptance/falsification criteria and preregistration timestamp/version.
- Candidate lifecycle: proposed → measurement_ready → null_tested → walk_forward_tested → replicated → promoted; terminal/side outcomes include rejected, inconclusive, blocked and superseded. Transitions require evidence references and explicit gate criteria. Skipped stages are prohibited.
- HEE may calculate eligibility/status from registered evidence, but **must not automatically promote** a candidate solely because it has a low p-value, high CSI, favorable historical fit or a passing single window. Promotion requires all predeclared P4 gates, untouched temporal evidence, multiplicity handling, stability and independent replication; final promotion is an explicit human-approved decision.
- Failed, negative, blocked and inconclusive attempts remain in the ledger. No deletion or selective omission of unfavorable trials from the evidence history.
- Candidate selection and validation data must be separated. Exploratory discovery data cannot be reused as independent confirmatory evidence. Walk-forward transformations and tuning occur only inside each training segment.
- HEE scoring is evidence-based and transparent: report gate-by-gate status, effect direction/magnitude, uncertainty, null-model validity, adjusted multiplicity status, walk-forward stability, replication and unresolved limitations. Do not collapse this into an opaque "formula quality" score.
- HEE does not assert that a surviving formula predicts future lottery outcomes or improves odds. no_edge_detected, inconclusive, rejected and blocked are valid outcomes.

### 12.3 Responsibilities across P3–P6

| Phase | CSI responsibility | HEE responsibility | Deliverable boundary |
|---|---|---|---|
| **P3 — Measurement Lab** | Define/version CSI schema, component vector, predeclared transformations/weights and provisional descriptive calculation; retain entropy, graph and nonlinear measurements separately. | Define hypothesis/candidate contracts, preregistration metadata, lifecycle states, evidence-reference types and append-only falsification-ledger semantics. Register proposed hypotheses; no promotion. | Pure TypeScript measurement/contracts/tests/reports. No inferential validation, persistence, UI or autonomous execution. |
| **P4 — Statistical Validation** | Build matched null distributions for components and composite; assess calibration, dependence/double-counting, weight sensitivity, uncertainty and out-of-sample stability. | Execute null/surrogate tests, multiplicity correction, chronological walk-forward, falsification and replication gates; emit auditable evidence and gate status. Human approval required for promotion. | Statistical validation and evidence contracts. P4 requires its own implementation approval; no automatic claim of prediction. |
| **P5 — Experiment Registry & Drift Radar** | Store immutable CSI specification/version, component snapshots, calibrated references, windowed CSI history and drift/stability diagnostics. | Persist hypothesis versions, experiment runs, seeds, null-model versions, Git commit, preregistration, all outcomes and lifecycle transitions; track stability decay and status changes. | Separate research registry/storage design and drift monitoring, with explicit retention/access controls; separate approval before persistence/orchestration. |
| **P6 — Evidence Command Center** | Present CSI trend, component decomposition, real-vs-null distributions, uncertainty and calibration status. | Present candidate lifecycle, falsification ledger, gate evidence, replication and drift alerts; show blocked/inconclusive/rejected states prominently and neutrally. | Evidence-focused UI and safe daily pipeline only after separate UI/operational approval; no hot/cold framing, number ranking or misleading predictive claims. |

### 12.4 Cross-phase acceptance rules

- CSI and HEE must each have stable IDs, explicit schema/method versions, deterministic behavior where applicable and focused tests.
- Every CSI value must be reproducible from its stored component measurements and exact configuration.
- Every HEE transition must be traceable to immutable evidence and a named gate; no transition may be inferred from a single metric.
- Null-model validity, multiple-testing control, data leakage, uncertainty, temporal stability and independent replication are mandatory before any candidate can reach replicated.
- The CSI/HEE contracts must keep generic and regional domains separate and preserve exact symbol strings such as "07".
- No implementation, persistence, scheduler, provider/API or UI scope is implied by this design amendment. Each phase's implementation is subject to its own explicit approval.
## 8. MSDA integration — shared multi-source acquisition

Mystic Number Lab consumes a shared MysticOS capability named **MysticOS Multi-Source Data Acquisition (MSDA)**. Its detailed architecture is defined in `docs/superpowers/specs/2026-11-29-mysticos-multi-source-data-acquisition-design.md`.

P3 reuses the existing `LotterySourceEvidenceRecord`, capture request/manifest, evidence validators and registries. These are evidence primitives, not a live ingestion pipeline: the capture manifest remains `pending_review`; its declared authority is not publisher authentication; and the current validators do not fetch or persist bytes, verify a digest against a vault, enforce runtime SSRF/DNS/IP policy or parse result payloads.

P3 may define and consume evidence-linked dataset/report metadata, but it does not activate network connectors, crawling, persistent raw storage, Scheduler jobs, production routes or UI. Any captured or parsed candidate remains ineligible until the applicable review and domain validation policy explicitly permits `validated`.

Across P3–P6, preserve exact raw evidence, source lineage/dependency groups, parser version and source-location pointers; keep conflicts explicit; distinguish independent corroboration from mirrors/republication; and never synthesize missing draws. MSDA source-quality checks remain distinct from CSI measurement, P4 statistical falsification and HEE lifecycle gates.

Phase ownership is specified in the MSDA design: P3 contracts/consumption boundary; P4 source-quality and conflict diagnostics alongside but separate from statistical testing; P5 approved connector/storage/registry/orchestration operations; P6 approved evidence and source-health views. P5/P6 runtime work requires separate approval.

 
## 9. Topological-Information Resonance (TIR v0) — independent research track

### Status and architectural placement

TIR v0 is an approved, named research track for testing whether information, network and dynamical measurements show jointly elevated standardized deviations under a declared reference process. It is **not part of CSI v1** and is not evidence of a real anomaly until the P4 validation gates are passed.

- CSI v1 remains limited to its predeclared symbolic-entropy and graph-topology components, with explicit component provenance and configuration.
- Delay Embedding remains a separate exploratory measurement. TIR may consume a delay-embedding diagnostic as a third lens, but this does not add Delay Embedding to CSI v1.
- TIR is a separate composite research statistic with its own schema/method version, null-model specification, eligibility conditions and validation history. It must not be conflated with CSI or silently used as a CSI weight/threshold.
- P3 scope is limited to pure TypeScript contracts, typed inputs/outputs, deterministic validation and descriptive plumbing. No calibrated threshold, anomaly classification, significance claim or production alert is authorized by this design.
- P4 owns empirical null calibration, dependence analysis, multiplicity, threshold sensitivity, walk-forward evaluation and replication. P4 implementation requires its own approval.

### Three measurement lenses

A TIR v0 candidate may combine three predeclared, same-window measurements:

1. **Information lens:** a versioned symbolic-entropy statistic, with direction defined so a positive standardized score means lower entropy/more concentration than the declared null expectation.
2. **Network lens:** one fixed, versioned graph statistic (for example, a precisely defined clustering coefficient or modularity measure), with direction defined so positive means stronger predeclared cohesion than the null expectation. These graph statistics are not interchangeable.
3. **Dynamics lens:** a versioned delay-embedding dispersion/volume statistic over a justified numerical feature representation, with direction defined so positive means greater concentration than the declared null expectation. Arbitrary categorical labels such as 00–99 must not be treated as Euclidean scalar coordinates.

All three inputs must refer to the same dataset identity, eligibility policy, scope, observation window and compatible evaluation origin. Their method IDs/versions, transformations, sample counts, feature encodings and null-model IDs/versions must be retained. Missing or invalid lenses block the composite; no zero-fill, imputation or partial three-lens score is allowed.

### Candidate standardization and gated aggregation

For each lens, a candidate standardized score may be represented as Z_i = (direction-adjusted observed statistic - null mean) / null standard deviation. The direction convention must be explicit and versioned. A zero, non-finite or inadequately estimated null standard deviation makes that lens unscorable; it must not be silently replaced with zero or an arbitrary epsilon.

A gated geometric aggregation may be studied: TIR = (Z_info × Z_net × Z_dyn)^(1/3) only when every lens exceeds a predeclared positive gate; otherwise the candidate score is zero/not activated according to the versioned contract.

This formula is a research candidate, not a validated statistic. The gate value (including the illustrative 0.5 in the initial proposal) is not a universal threshold and must not be selected by inspecting evaluation outcomes. P4 must evaluate calibration, finite-null uncertainty, score behavior under dependence, sensitivity to gate choices and alternatives to the geometric aggregation. The three lenses are not assumed independent; multiplying their Z-scores does not itself establish stronger evidence.

### Output semantics and interpretation limits

- dominantLens means only the largest direction-adjusted lens score under the declared configuration. It does not identify a cause or causal driver.
- A single-lens extreme flag (the initial proposal calls this penalizedNoise) is a descriptive diagnostic only. It does not prove the excursion is noise, and the implementation must not label it as a verified noise classification.
- Until P4 validation, use neutral states such as descriptive_only, not_scored, candidate_resonance and inconclusive; do not emit a validated Structural Resonance Event classification.
- TIR is not a probability, forecast, fairness assessment, mechanism diagnosis or betting signal.
- Preserve failed, unavailable, inconclusive and negative results as evidence; never suppress them because the gated score is zero.

### P3 contract requirements

Define versioned pure TypeScript contracts for lens identity and direction, standardized-score provenance, same-window/dataset compatibility, gate/aggregation configuration, unavailable-lens reasons, descriptive output and limitations. Validate finite values and explicit configuration; reject mismatched dataset/window/scope/method provenance and invalid null-scale metadata. Do not implement null generation, calibration, automatic threshold fitting or inferential claims in P3.

## 10. Forward-compatible probability prediction architecture

### 10.1 Separation from structural research

The prediction track is a distinct, hypothesis-driven extension of the descriptive and inferential research foundation. CSI v1, TIR v0, HMM measurements, entropy, graph topology and HEE lifecycle evidence are not forecasts and must not be converted directly into number rankings or probabilities. They may contribute predeclared features or expert signals only through separately versioned adapters whose incremental value is tested out of sample.

A forecast is a conditional distribution for a precisely defined future event, not a claim that historical patterns persist. The default scientific stance is that fair, independent draws provide no exploitable historical edge. no_edge_detected, inconclusive, blocked and rejected are valid outcomes.

### 10.2 Canonical forecast output

Introduce a future versioned PredictionOutputContract (proposed; not an existing repository contract) with, at minimum:

- explicit lottery definition, region, issuer/issuance, station and target/event semantics as applicable;
- a finite, explicitly declared candidate universe, preserving categorical labels and leading zeroes;
- one finite probability per candidate, each in [0,1], with total probability mass equal to 1 within a documented tolerance;
- forecast origin / information cutoff, target draw identity or horizon, and the exact input dataset identity/content hash;
- model, adapter, method, configuration and implementation versions/hashes;
- training-window and feature provenance, deterministic seed and PRNG identity when randomness is used;
- calibration metadata, uncertainty/limitations, and an explicit status.

A 100-element vector for "00"–"99" is valid only when that exact sample space and event definition are explicitly justified by the selected lottery definition. Do not assume every prize tier or lottery has the same universe or equiprobability. Candidate IDs remain strings.

A conformal prediction set is a set-valued coverage object, not a per-candidate confidence interval. Keep candidate probabilities, conformal set, empirical calibration diagnostics and any parameter uncertainty intervals as distinct fields with distinct interpretations.

### 10.3 Independent adapter roles and baseline

Every model consumes the same immutable, as-of-bounded, scope-compatible history and emits the same canonical distribution contract. Candidate roles include:

- NullModelProductionAdapter: a mandatory benchmark adapter. A uniform distribution is allowed only when equiprobability is justified by the explicit outcome mechanism; otherwise use an explicitly named and versioned reference model. A smoothed empirical-frequency baseline may be evaluated as a separate benchmark, fitted only on the training window.
- Statistical adapters: categorical HMM / regime models and survival or hazard models with a precisely defined event and risk set.
- Feature/ML adapters: lagged categorical features, rolling statistics and calendar covariates, with all preprocessing and feature selection fitted inside each training fold.
- Structural expert adapters: CSI, TIR, Kinh-Dịch-derived or other exploratory signals, each treated as a falsifiable feature/expert hypothesis rather than presumed predictive information.

The existing runNullValidation role in ResearchPipelineAdapters is a statistical null-validation stage; it is not the same thing as a forecast-producing Null Model adapter. Similarly, the existing P3 measurement and P4 validation adapter contracts are not a completed probability-prediction adapter API.

### 10.4 Leakage-safe evaluation and model comparison

Forecast evaluation must use chronological rolling or expanding walk-forward origins. At each origin, the model may use only records available at or before that origin. Scaling, encoding, feature selection, hyperparameter tuning, probability smoothing, calibration and model selection must be fitted using training/calibration data only; the next evaluation outcome remains untouched until scoring.

Compare every candidate on identical origins and targets against the mandatory baseline. Use proper scoring rules such as multiclass log-loss and Brier score, plus calibration diagnostics and event-appropriate metrics. Report fold-level and aggregate sample counts, effect sizes, uncertainty, missing/failed folds and sensitivity. Paired forecast loss comparisons may use Diebold–Mariano or an appropriate permutation/bootstrap procedure only when their assumptions and dependence treatment are justified. Account for the complete model/hypothesis search family using the declared multiplicity policy. A nominal p-value alone is not a promotion gate.

### 10.5 Ensemble and conformal boundary

Stacking or Bayesian model averaging is permitted only after component adapters produce reproducible, genuinely out-of-sample predictions on aligned origins. Meta-learner fitting must use a separate chronological meta-training layer; never fit weights on the final holdout. Weight changes, refits and calibration updates are versioned experiment artifacts.

Conformal prediction requires a declared nonconformity score, calibration partition, alpha, candidate universe and coverage diagnostic. Standard exchangeability guarantees must not be claimed for dependent or drifting time series without a defensible method and assumptions. Report empirical coverage and set size on untouched chronological evaluation data; if assumptions are unsupported, label the result empirical/experimental rather than guaranteed.

### 10.6 Evidence and promotion

Persist each forecast, target, input cutoff, model/adapter manifest, seed, per-origin score and calibration artifact through the existing immutable experiment evidence path when the future prediction workflow is separately approved. Preserve negative and inconclusive results. A model may be described as outperforming a baseline only for the declared dataset scope, target, horizon, period and evaluation protocol supported by evidence; this is not a guarantee of future lottery outcomes.

This section is an architectural target only. It does not authorize implementation, production adapters, automatic runs, betting recommendations, UI exposure or deployment.
