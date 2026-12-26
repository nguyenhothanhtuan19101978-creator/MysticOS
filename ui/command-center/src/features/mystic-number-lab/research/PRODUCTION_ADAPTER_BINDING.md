# Mystic Number Lab — Production Adapter Binding

Baseline: `main` after archive launcher layout commit `739e7ef59f3ef4382810ef3f72a0585eb3d79459`.

Status: implementation-readiness design; no production adapter or statistical policy is declared approved by this document.

## Purpose

Map the existing P3/P4 research modules to the five roles required by
`ResearchPipelineAdapters`. The runtime and persistence path already require
all five roles, a complete adapter manifest, dataset-bound deterministic
provenance and durable snapshots. A regional P3 adapter implementation is now
committed, but local verification, an independently reviewed HMM parameter
registry, the P4 adapters and an application-owned run workflow remain open.

## P5.9.1 — Research Workbench preflight trust boundary

The Research Workbench must not treat caller-supplied booleans or a callback prop
as production authorization. `ResearchPreflight` is only a pure aggregation
of verification outcomes; it does not inspect the underlying dataset, registry,
implementation or approver identity.

The current contracts do not establish all required authority:

- `P4ValidationPreregistration.approvedAt` validates a canonical timestamp,
  but does not authenticate who approved the protocol or bind a signed approval.
- `P4SourceBoundExecutorAttestation` is explicitly declarative. The registry
  can classify a callback as source-bound, but this does not prove its deployed
  implementation or runtime control flow.
- `RegionalP3HMMParameterSet.parameterSetHash` verifies parameter integrity,
  not independent review or approval of the selected parameters.
- A complete adapter manifest binds identifiers and hashes, but it is not by
  itself an application-owned execution composition.

Accordingly, the mounted Workbench accepts no preflight facts or production
run callback from its caller. It displays the unconfigured seven-gate report
and keeps Run disabled. Do not reintroduce a boolean override or enable Run
from a test fixture.

A future unlock requires an application-owned verifier/composition that checks
the actual consensus batch and catalogue evidence, approved HMM registry and
review provenance, authenticated P4 protocol approval, reviewed source-bound
P4 implementations, all five adapter identities and deterministic provenance,
and the exact runtime/adapter composition that will execute the run. The same
verified objects must be passed to execution; a UI readiness flag alone is
never execution authority.

## Adapter role map

| Required role              | Existing building blocks                                                                                                                                                           | Missing production decision / integration                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| -------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `buildContext`             | `createGenericStructuralResearchContext`, `createRegionalStructuralResearchContext`, research eligibility validators, `createConsensusResearchDataset`, `buildConsensusTierSeries` | A typed bridge from the exact consensus batch and an explicitly supplied, versioned lottery/issuer/region/station/tier scope into eligibility records. Do not infer scope, draw ordering, issuer identity, station identity or observation semantics from incomplete metadata.                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `runP3Measurements`        | Shannon entropy, co-occurrence graph, CSI v1, TIR v0 contract, categorical HMM forward/backward and Viterbi, categorical multi-channel SSA (MSSA), P3 measurement validator        | Bind every measurement to one declared `(stationId, tierId)` stream and exact window; preserve leading zeroes. MSSA uses a 100-channel one-hot alphabet, deterministic Hankel embedding, eigendecomposition of the trajectory Gram matrix and diagonal-averaged reconstruction; sequences shorter than 8 observations are omitted. MSSA remains descriptive-only and has no forecast or dedicated P4 validation. HMM currently accepts caller-supplied parameters and the P3 contract explicitly labels them `externally-specified`; there is no fitting/initialization policy or approved parameter registry. P3 TIR must remain `not_scored`; null-standardized TIR belongs to validation, not descriptive P3. |
| `runNullValidation`        | IID permutation, circular shift, block permutation, empirical null test and Holm/BH multiplicity correction                                                                        | Predeclare the statistic, null model, assumptions, surrogate count, alternative, test family, correction method and alpha. IID exchangeability and dependent-sequence nulls are not interchangeable. Existing samplers execute XorShift32; provenance must report that actual algorithm rather than label it Mulberry32/SFC32.                                                                                                                                                                                                                                                                                                                                                                                   |
| `runWalkForwardValidation` | Generic expanding/rolling chronological evaluator                                                                                                                                  | Define the prediction target, forecast horizon, fitting procedure, scoring rule, initial training size, test window, step size and pass/fail criterion. The generic callback engine does not choose these scientific semantics.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `runConformalValidation`   | Split conformal calibration, prediction sets/intervals and empirical coverage diagnostics                                                                                          | Define candidate universe, nonconformity score, calibration/evaluation partition, alpha and exchangeability stance. Time-series dependence must not be presented with a formal marginal coverage claim unless its assumptions are justified.                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |

## Non-negotiable boundaries

1. A test fixture, synthetic consensus draw, hard-coded probability matrix or
   placeholder statistic is never a production adapter or production run.
2. The consensus dataset hash must come from
   `createConsensusResearchDataset` and cover the complete consensus batch,
   including quarantined records, provenance and summary. Any pending/disputed
   draw keeps the orchestrator fail-closed.
3. Tier observations remain categorical two-character tokens. No numeric
   coercion, tier concatenation or station concatenation is allowed.
4. Each adapter role must have a unique, versioned implementation identity,
   actual SHA-256 implementation digest, source revision and configuration
   descriptor. The deterministic provenance PRNG/seed record must describe
   the generator actually executed by that adapter.
5. Every stage artifact must identify dataset hash, research scope, window,
   method/version, assumptions, limitations and deterministic provenance.
6. A null test may fail; walk-forward may fail; conformal calibration may be
   insufficient. These are valid partial/failed research outcomes, not reasons
   to weaken gates or manufacture a completed run.
7. No auto-run UI, scheduler, archive deletion or retention release is included
   in adapter implementation.

## Recommended implementation order

### P5.8.4 — Method configuration and context bridge

Create typed, immutable, versioned configuration for the intended research
scope and method choices. Build and test the consensus-to-eligibility context
bridge first. It must preserve the exact consensus draw identity, date,
station, tier and source provenance, and reject fields that cannot be mapped
without inference.

### P5.8.5 — P3 adapter registry

Bind the already-implemented descriptive algorithms behind a production
`P3MeasurementAdapter`. Require an explicitly registered categorical HMM
parameter set for every included station/tier stream; until one is supplied,
fail closed rather than train with undocumented defaults. Keep TIR unscored at
P3. Produce the exact P3 bundle accepted by
`validateP3MeasurementAdapterBundle`.

### P5.8.6 — P4 validation adapters

Implement null, walk-forward and conformal adapters only after their method
configuration is explicit and preregistered. Each adapter must return
provenance-bearing evidence and an inspectable artifact; each must have tests
for both passing and non-passing outcomes.

### P5.8.7 — Production registry and end-to-end run

Register the five implementations with source-derived implementation hashes
and role-specific deterministic provenance. Add an integration test that
constructs a dataset from a real, already-approved consensus batch, executes
the production registry through `MysticNumberLabResearchRuntime`, and verifies
the terminal artifact/snapshot bijection and hashes. Only then consider an
explicit user-initiated run workflow.

## Exit criteria for the first slice

P5.8.4 is complete only when:

- scope/method configuration is immutable, versioned and validated;
- consensus-to-context mapping is deterministic and rejects ambiguous or
  missing identity/ordering metadata;
- generic and regional scopes are tested independently;
- no draw, tier, issuer or station is inferred or fabricated;
- targeted Vitest and production build pass on Máy 2 and the user supplies the
  actual output.

This document does not claim any of those implementation or verification
criteria have passed.

## P5.8.4 implementation checkpoint — consensus regional context bridge

Implementation is now present in `ConsensusRegionalResearchContext.ts` and
exported from the research barrel. The bridge requires the issuer catalogue,
station catalogue and immutable source-evidence records; it validates catalogue
evidence integrity, resolves the exact issuer and station on each selected draw
date, and binds a hash of those catalogue/evidence inputs into its return value.

The bridge requires all of the following as explicit inputs:

- a `ResearchPipelineDataset` created by the consensus dataset builder;
- a validated, versioned `RegionalLotteryDefinition`;
- a versioned configuration naming `datasetVersion`, station, tier IDs,
  method identity, observation unit, research stage and eligible-draw window;
- the exact supported observation projection
  `consensus-two-digit-tier-results-v1`.

Before producing a context, it recomputes the complete dataset digest, checks
summary reconciliation and rejects any pending/disputed draw, validates the
regional definition and effective dates, verifies per-draw consensus hashes
and source agreement metadata, verifies each selected tier's projected
result count and two-digit categorical values, and rejects duplicate or
ambiguous station chronology. It returns the regional context, a frozen
canonical configuration, configuration/definition/context hashes, and
per-draw consensus evidence references.

Important contract limitation: `ConsensusDrawRecord` does not contain
lottery type, issuer, issuance, region, definition version, original source
record IDs, per-source raw hashes, or import timestamps. The bridge therefore
does not manufacture `RegionalLotteryDraw` objects or invent these missing
fields. Lottery/issuer/issuance/region/definition identity comes only from the
explicit validated definition; station and tier selection come only from the
explicit configuration. The context is tied to the complete consensus batch
hash even though its analysis scope selects one station and explicit tiers.
The observation values remain the consensus gate's two-digit projection;
original full prize strings are not reconstructed.

Current implementation status: code, focused test file and research barrel
export are committed. The tests cover station/issuer scope filtering, two-digit
projection cardinality, exact dataset hash, clean-consensus gating, duplicate
date rejection, active station resolution, catalogue evidence mismatch, and
effective-date/window failures. **Máy 2 targeted tests and production build are pending**.
Do not claim P5.8.4 complete until local verification succeeds and any issues
are resolved. This bridge is not yet wired into a production five-adapter
registry or an application-owned run workflow.

Scope note: this first bridge is intentionally regional because
`CrossSourceConsensusGate` emits station-scoped two-digit tier records. Generic
numeric `DrawRecord` research continues to use
`validateGenericResearchEligibility` and
`createGenericStructuralResearchContext`; a generic consensus bridge requires
a separate generic consensus contract and is not inferred from tier data.

## P5.8.5 implementation checkpoint — regional P3 adapter

The first production-binding slice is now committed on `main`:

- The P3 bundle represents CSI as a collection of typed station/tier measurements,
  each carrying its own provenance. The validator requires exactly one CSI
  result and one HMM result for every selected station/tier sequence.
- Regional validation narrows the supplied full-dataset tier-series collection
  to the station and tier IDs in the explicit regional context. HMM observation
  counts are checked against the selected draw window, not the unwindowed series.
- `createRegionalP3ProductionAdapter` binds empirical Shannon entropy,
  same-draw co-occurrence graph and CSI v1 independently for each selected tier.
  Entropy uses the fixed categorical alphabet `00..99`; graph nodes are the
  observed symbols in that tier's selected window.
- Before measurement, the adapter independently recomputes the complete
  consensus dataset digest, rejects quarantined/pending/disputed batches, and
  verifies selected station chronology and consensus hashes. It then verifies
  each selected tier sequence against the original consensus draw records; it
  does not trust caller-mutated observation values merely because dataset
  ID/hash fields match.
- HMM parameter sets are explicit external registry entries keyed by
  station/tier. Their exact initial, transition and emission matrices are
  SHA-256 checked before inference and decoding. The registry takes immutable
  copies of those matrices, and the exact matrices are retained in the P3
  measurement artifact for reproducibility. Missing or mismatched parameters
  fail closed; no training or default matrix is generated.
- TIR is emitted through the existing evaluator with no standardized lenses,
  and the adapter asserts the resulting state remains `not_scored`.

This slice is implementation work, not an approved production experiment:
no real reviewed HMM parameter registry has been supplied, no production
consensus dataset has been executed, and no local Máquina 2 test/build result
has yet been reported for these commits. The adapter is regional only; a
generic numeric-draw adapter is a separate integration and must not reinterpret
two-digit regional categories as generic numeric observations.

## P5.8.6 implementation checkpoint — P4 validation preregistration contract

`P4ValidationPreregistration.ts` now defines a versioned, dataset/context-bound P4 protocol contract. It requires explicit null-model identities, versions, seeds, replicate counts and assumption declarations; a fixed multiplicity family and correction rule; walk-forward target, forecast horizon, scoring rule, chronological schedule and pass threshold; and conformal candidate universe, nonconformity score, alpha, disjoint calibration/evaluation partitions and an explicit exchangeability stance.

`createP4ValidationPreregistration` validates the complete input, creates a detached canonical copy, computes a SHA-256 configuration hash and deeply freezes the returned record. No statistical defaults are supplied and no P4 stage is executed by this contract. Supported null-model identities are limited to the existing IID permutation, circular shift, block permutation and stationary bootstrap samplers; each dependent sampler requires an explicit rationale.

The companion test file uses test-only protocol fixtures and checks hash/freeze behavior, missing or unsupported null-model declarations, multiplicity family integrity, invalid alpha, conformal partition overlap, invalid walk-forward schedule, timestamps and dataset/window bounds. These fixtures are not production protocols or evidence of scientific approval.

At the contract-only checkpoint, the three execution adapters had not yet been implemented. They are now present in the subsequent P5.8.6 checkpoint below. The preregistration still does not choose a production statistic, null model, target, score, candidate universe, HMM parameter or approval authority. No production run, registry activation, automatic execution or P4 validation claim is enabled by these implementation slices.

## P5.8.6 implementation checkpoint — P4 execution adapters

`P4ValidationAdapters.ts` adds three opt-in execution adapters:

- `executeP4NullValidation`: runs one preregistered null sampler and one declared statistic, evaluates the observed and surrogate series, applies the preregistered multiplicity correction, and retains sampler assumptions and limitations.
- `executeP4WalkForwardValidation`: checks target/scoring-rule identities and versions, supplies the preregistered forecast horizon to both callbacks, evaluates chronological folds, aggregates them using the preregistered mean/median/worst-fold rule, and compares the aggregate with the declared threshold.
- `executeP4ConformalValidation`: checks candidate-universe and nonconformity-score identities, slices the disjoint calibration/evaluation ranges, calibrates only on the former, evaluates candidate sets on the latter, and reports empirical coverage without upgrading the preregistered exchangeability claim.

Each adapter verifies that the preregistration payload still matches its configuration hash and emits a stage-specific artifact carrying the preregistration, dataset and context identities plus SHA-256 hashes of the adapter input and result. Results are detached and deeply frozen before being returned.

**Deliberate limits of this slice:** null validation currently accepts a singleton test family only; a multi-test family adapter is not yet implemented and preregistration rejects such a family. Only the currently implemented sampler version `1.0.0` is executable. Walk-forward target and scoring logic, and conformal candidate/nonconformity scoring, must be supplied as explicitly versioned adapters; this layer does not invent them. Conformal observations must carry their actual candidate identity. The adapters do not create or approve a production preregistration, register themselves in a production pipeline, persist run snapshots, or trigger automatic execution.

Tests use synthetic fixtures solely to verify adapter mechanics. They are not production data, approved statistical protocols, or evidence of research performance.

## P5.8.9 implementation checkpoint — runtime-level P4 registry binding

`MysticNumberLabResearchRuntimeOptions` now accepts a first-class
`p4ValidationRegistry`. The runtime forwards that exact registry instance to
the run coordinator, so callers do not need to reach into the lower-level
coordinator options to activate the P4 manifest gate. If both runtime and
coordinator options provide registries, they must be the same object; a
conflicting pair is rejected at construction rather than silently choosing
one. The runtime rejects a partial registry: production binding requires exactly
one descriptor for each of the null, walk-forward and conformal stages.

The runtime test adds a three-stage P4 registry and deliberately supplies a
different source revision in the run's adapter manifest. The expected behavior
is fail-closed before the IndexedDB run store is opened. This checks the
runtime-to-coordinator wiring and source-revision comparison without creating
a synthetic research run or writing snapshots.

**Scope boundary:** `P4ValidationAdapterRegistry` remains an immutable
provenance/manifest registry, not a callable implementation container. The
actual null, walk-forward and conformal stage functions are still supplied
through the caller's `ResearchPipelineAdapters`; this change does not invent
production statistics, target/scoring rules, conformal candidate semantics,
or approved preregistration. The existing run service captures the returned
P4 evidence in the run's append-only stage snapshots. A real production run
still requires reviewed adapter implementations, approved method configuration,
real consensus data and an explicit runtime invocation.

Máy 2 focused tests and production build are pending for this checkpoint.

## P5.8.10 implementation checkpoint — executable P4 dispatch and artifact lifecycle

`P4ValidationAdapterRegistry` now binds each immutable descriptor to one typed
stage executor through `registerExecutor`. The executor is keyed by the same
adapter ID, version and stage triple as its descriptor. Registering a second
executor for that identity is rejected; resolving a descriptor without an
executable handler fails closed.

`ResearchPipelineRunCoordinator` verifies the run's adapter manifest first,
then resolves exactly one executable handler for each P4 stage and replaces
the caller-supplied P4 callbacks with those registry-bound handlers. A
metadata-only registry cannot claim a run. The P4 executor's result must be a
schema-versioned artifact for the exact stage, with SHA-256 input/result and
preregistration identities; the artifact's dataset hash must equal the
claimed run dataset hash, and its result hash is independently recomputed
before the stage is accepted.

The existing `ResearchPipelineRunService` remains the single lifecycle writer:
it records the P3 measurement and each P4 evidence result as a run-scoped
append-only snapshot, verifies the persisted snapshot after append, and adds
the corresponding artifact reference to the run. The coordinator verifies
terminal artifact/snapshot one-to-one correspondence and recomputes payload
hashes on terminal replay. No parallel persistence path or mutable snapshot
update was introduced.

Tests now cover executable handler binding, immutable handler identity,
metadata-only registry rejection before run claim, dispatch through all three
registered P4 handlers, stage-specific artifact capture, and continued use
of the append-only snapshot lifecycle. Test artifacts are synthetic protocol
fixtures only; they do not represent production research results.

Máy 2 focused tests and production build are pending. No production adapter
manifest, approved P4 preregistration or real consensus research run is
declared by this implementation checkpoint.

## P5.8.11 implementation checkpoint — P4 research-context provenance binding

The coordinator now computes the canonical SHA-256 identity of the exact
research context passed to each registered P4 executor and requires the
artifact's preregistration `contextHash` to match it. This is checked in
addition to the existing dataset identity, stage identity, hash-format and
result-payload digest checks. A syntactically valid but unrelated context hash
is rejected before the corresponding P4 evidence snapshot is captured.

The registered-executor integration fixture now derives its context hash
from the actual test research context. A negative coordinator test supplies
a different well-formed SHA-256 context hash while retaining otherwise valid
stage evidence; the run fails and only the preceding P3 snapshot remains.
Fixtures are synthetic protocol tests, not production research data.

Máy 2 focused tests and production build are pending. This change does not
approve preregistration or activate a production research run.

## P5.8.12 implementation checkpoint — canonical P4 input evidence binding

P4 validation artifacts now retain a detached, deeply frozen copy of the canonical input payload alongside its inputHash. The hash is computed from that exact retained payload. The run coordinator independently recomputes the input digest before accepting stage evidence and requires the retained input's dataset and research-context identities to match the exact values passed to the registered executor.

The append-only P4 snapshot payload now includes both the canonical input and its digest. persistP4ValidationArtifact independently verifies the input digest before writing, in addition to its existing result digest check. Coordinator tests reject an executor that mutates the retained input without updating its digest; the failure occurs before the affected P4 stage snapshot is captured. Existing stage, dataset, context, preregistration and result integrity checks remain in place.

The input envelope is the adapter's declared canonical input payload; it does not independently prove that an arbitrary external callback honestly derived every observation from the source dataset. Production approval still requires reviewed adapters that construct their input from approved dataset/context projections and explicit preregistration. Tests use synthetic fixtures only.

Máy 2 focused tests and production build are pending. No production run is activated by this checkpoint.

## P5.8.13 implementation checkpoint — canonical P4 tier-position source binding

P4 registered-executor dispatch now derives a canonical source projection from
the active regional consensus dataset and research context before accepting
stage evidence. The projection uses the explicit regional station and tier
scope and creates one independent chronological categorical sequence for
each `(stationId, tierId, withinDrawPosition)`. Each observation retains its
sequence index, draw ID, draw date and original two-character value. Leading
zeroes are preserved; tiers, positions and stations are never concatenated.

The projection is included in each registered P4 artifact's canonical
`input` as `sourceProjection`, with `sourceProjectionHash`. The coordinator
recomputes the expected projection from the dataset/context passed to that
executor and independently verifies both the retained projection and its
digest before accepting the P4 artifact. A self-consistent but altered
projection is rejected before that stage's snapshot is written.

The projection fails closed for non-regional contexts, dataset/context
identity mismatch, unclean consensus batches, invalid chronology, invalid
per-draw consensus hashes, mismatched tier sets/result cardinality, duplicate
or ambiguous same-station same-date draws, malformed tier values, and
inconsistent result-position cardinality across eligible draws. A missing
position is not silently omitted or shifted into another position's stream.
The projection slices each eligible station/tier-position stream to the exact
context window and renumbers sequence indexes from zero within that selected
window. The artifact also retains the original global draw-window boundaries,
so P4 preregistration must use the selected-window observation count and may
not reach outside the declared context window.

**Evidence boundary:** this binds the artifact's retained canonical source
projection to the exact dataset/context supplied to the registered executor.
It does not, by itself, prove that arbitrary third-party executor code used
that projection rather than a different in-memory array when calculating its
result. Production executor review must verify that stage observations are
constructed directly from the selected projection sequence and that any
transformation is deterministic, versioned and retained in the artifact.
No production adapter, approved preregistration or real research run is
created by this checkpoint. Test data remains synthetic and test-only.
Targeted Máy 2 Vitest and production build verification are pending.

## P5.8.14 implementation checkpoint — canonical P4 source-sequence consumption

Registered P4 executor callbacks now receive the coordinator-derived canonical
source projection as their final argument. This gives the executor the exact
tier-position sequences derived from the active dataset and context, rather than
requiring it to independently reconstruct a source array.

Every accepted P4 artifact must declare one selected
(stationId, tierId, withinDrawPosition) sequence and retain observations that
match that sequence exactly under a stage-specific canonical mapping:

- null validation: the original categorical values;
- walk-forward validation: { observedAt: drawDate, value };
- conformal validation: { actualCandidateId: value }.

The artifact also retains the mapping identifier and SHA-256 digest of the
source-derived observation array. The coordinator independently rebuilds the
expected observations from the selected sequence and rejects missing selection
metadata, unknown mappings, altered/reordered/extended observations, or a
mismatched observation digest before the stage snapshot is persisted. The
existing projection, projection hash, canonical input hash, dataset/context
identity and result hash checks remain in force.

This closes the previous gap where an artifact could retain the correct source
projection while its analysis observations came from an unrelated array.
It verifies retained observation values and ordering against one exact
projection sequence. It does not prove that arbitrary executor code used those
retained observations in every internal calculation; source-code review and
deterministic, versioned adapter implementations remain necessary.
Sequence selection is explicit in the artifact but is not yet bound to an
approved preregistration. The stage-specific mapping contract is intentionally
narrow and does not infer additional features or reconstruct original prize
strings.

Coordinator tests use synthetic fixtures to cover exact sequence mappings and
reject self-consistent but source-mismatched observations. They are protocol
fixtures only, not production data or evidence of research performance.
Máy 2 targeted Vitest and production build verification are pending. No
production adapter, approved preregistration or real research run is created
by this checkpoint.

## P5.8.15 implementation checkpoint — preregistered source-sequence selection binding

P4 preregistration schema v1 now requires an explicit source-sequence selection:
station ID, tier ID and within-draw result position. The selection is included
in the canonical preregistration payload and therefore covered by its
configuration hash and deep freeze. Missing identifiers or an invalid position
fail closed; no source sequence is selected by default.

P4 validation artifacts retain that exact preregistered selection in their
preregistration identity block. The run coordinator compares it with the
selection used to construct the stage observations and independently confirms
that the selected sequence exists in the active dataset/context projection.
An executor cannot switch tier or result position while keeping the same
preregistration identity, even if it recomputes the artifact input and
observation hashes.

The current contract intentionally uses one explicit source sequence shared by
the three P4 stages. A protocol requiring different sequences per stage needs a
future schema version with three separately approved selections. Synthetic
fixtures only verify the contract; they are not approved production protocols
or real research data. Máy 2 targeted tests and production build are pending.

## P5.8.16 implementation checkpoint — canonical P4 source-sequence execution contract

`P4SourceSequenceExecution.ts` now provides a single stage-specific mapping
function and an immutable execution envelope for one explicit preregistered
`(stationId, tierId, withinDrawPosition)` selection. The envelope carries the
selected source-sequence digest, mapped-observation digest, mapping identity,
and an execution-contract digest. It also exposes the complete
`sourceProjectionConsumption` receipt so adapters can retain the exact receipt
without reconstructing its fields.

The registered P4 executor contract now receives a coordinator-owned
`createSourceSequenceExecution(selection)` factory in addition to the
canonical source projection. The factory closes over the projection rebuilt
from the active dataset and research context; it cannot be redirected to a
caller-supplied projection. Null, walk-forward and conformal stages use fixed,
versioned mappings respectively:

- `categorical-values-v1`: original categorical values, preserving leading zeroes;
- `dated-categorical-values-v1`: chronological `{ observedAt, value }` records;
- `actual-candidate-ids-v1`: `{ actualCandidateId }` records.

The coordinator recomputes the expected execution envelope after reading the
artifact's preregistered selection. It rejects artifacts whose retained
observations, selected source-sequence digest, mapping identity, observation
digest or execution-contract digest differ from the canonical factory output.
The prior dataset/context, projection, preregistration-selection, input-hash,
result-hash and append-only snapshot checks remain in force.

The new unit tests cover all three mappings, frozen outputs, exact sequence
selection, invalid station/position selection and malformed chronological
ordering. Coordinator fixtures now retain the complete execution receipt rather
than hand-authoring its digest fields.

**Evidence boundary:** the factory makes the canonical input construction
available as a typed, coordinator-owned capability and the coordinator verifies
the retained receipt and observations. A malicious executor can still ignore
the factory and falsely claim a receipt; ordinary TypeScript callbacks cannot
provide a cryptographic proof of their internal control flow. Therefore this
checkpoint narrows the adapter contract and makes its declared consumption
auditable, but it does not replace source-code review, implementation-hash
pinning, deterministic transformation review or independent adapter testing.
No production adapter, approved preregistration, production dataset or real
research run is created by this change. All fixtures remain synthetic and
test-only. Máy 2 targeted tests and production build are pending.

## P5.8.17 implementation checkpoint — source-sequence-bound P4 adapter entrypoints

`P4ValidationAdapters.ts` now exposes a source-sequence-bound entrypoint for
each P4 stage:

- `executeP4NullValidationFromSourceSequence` accepts only a null-validation
  execution envelope and derives the categorical observations directly from
  its immutable `observations` field.
- `executeP4WalkForwardValidationFromSourceSequence` accepts only the dated
  walk-forward envelope and derives chronological observations directly from
  that envelope.
- `executeP4ConformalValidationFromSourceSequence` accepts only the conformal
  envelope and derives actual candidate IDs directly from its observations.

These entrypoints do not accept a second caller-supplied observations array.
They reject a stage/mapping mismatch or malformed mapped observations before
calling the existing statistical adapter. Each resulting artifact retains the
exact `sourceProjectionConsumption` receipt alongside the observations, and
the artifact input hash is recomputed over that combined payload. This provides
a supported, testable adapter path in which the observations actually passed
to the statistical routines are the ones carried by the coordinator-created
execution envelope.

The adapter tests now exercise all three entrypoints using synthetic,
test-only canonical projections. They compare the exact observations retained
in each artifact with the immutable execution envelope and verify that the
consumption receipt is retained unchanged.

**Evidence boundary:** these entrypoints are the trusted integration path, but
the registry still permits custom executor callbacks. A custom executor can
continue to bypass these entrypoints, so production registry activation must
bind reviewed implementations that call the stage-appropriate entrypoint.
This is stronger executable evidence than a self-declared receipt alone, but
it is not a cryptographic attestation of arbitrary callback control flow.
Implementation hashes, source review and independent adapter tests remain
required. No production adapter, approved preregistration, production dataset
or real research run is created by this checkpoint. All fixtures remain
synthetic and test-only. Máy 2 targeted tests and production build are pending.

## P5.8.18 implementation checkpoint — source-bound production registry gate

`P4ValidationAdapterRegistry` now separates ordinary executor registration
from the explicit `registerSourceBoundExecutor` production path. The registry
tracks this status against the immutable adapter identity/version/stage key;
ordinary `registerExecutor` callbacks remain usable for non-production
coordinator tests and integrations, but they are not eligible for production
runtime activation.

`MysticNumberLabResearchRuntime` now fails closed unless its registry has
exactly one executable source-bound registration for each null,
walk-forward and conformal stage. A complete metadata manifest or a regular
executor registration is insufficient. The gate runs during runtime
construction, before IndexedDB-backed stores are opened.

Registry tests cover ordinary versus source-bound registration, immutable
identity behavior and production eligibility. Runtime tests cover rejection
of a complete registry whose executors were registered through the ordinary
path, and retain the source-revision drift check using source-bound test
executors.

**Evidence boundary:** the source-bound flag is an explicit registration
classification, not cryptographic proof of callback internals. A caller can
mislabel a callback by choosing the source-bound API. Production approval still
requires source review, implementation-hash pinning against the deployed
artifact, deterministic transformation review and independent adapter tests.
No production adapter, approved preregistration, production dataset or real
research run is created by this checkpoint. All test fixtures remain
synthetic and test-only. Máy 2 focused tests and production build verification
are pending.

## P5.8.19 implementation checkpoint — source-bound executor attestation and implementation identity binding

The source-bound production registration API now requires a structured
attestation in addition to the executor callback. The attestation pins the
adapter ID, version, stage, implementation SHA-256 and a stage-specific
source-sequence entrypoint identifier. The registry validates the attestation
against the immutable descriptor before binding the executor; malformed,
mismatched or incorrect-stage attestations fail before the callback is
registered.

The required entrypoint identifiers are fixed per stage:

- null validation: `p4-null-from-source-sequence-v1`
- walk-forward validation: `p4-walk-forward-from-source-sequence-v1`
- conformal validation: `p4-conformal-from-source-sequence-v1`

The registry retains the normalized attestation for inspection. Tests cover
correct identity pinning and reject implementation-hash and entrypoint
mismatches. Runtime fixtures now provide the attestation when registering
source-bound executors.

**Evidence boundary:** this is an identity-consistency and configuration
attestation, not a cryptographic proof that the callback's runtime behavior
matches the claimed implementation. The attestation helper constructs a
declarative record from the supplied descriptor; it does not hash the deployed
JavaScript function or verify a signed build artifact. Production still
requires independently computed artifact hashes, reviewed source-to-build
mapping, code review, deterministic adapter tests and controlled release
approval. No production adapter, approved preregistration, production dataset
or real research run is enabled. All test fixtures remain synthetic and
test-only. Máy 2 focused tests and production build verification are pending.

## P5.8.20 — Build artifact integrity checkpoint

The command-center production build now emits `release-metadata/mysticos-build-integrity.json` containing the source revision and SHA-256 digest/byte length for each emitted JavaScript and CSS asset. The build command runs a post-build verifier that checks the manifest schema, rejects an unresolved source revision, re-hashes the actual files on disk, checks byte lengths, rejects duplicate entries, and requires complete coverage of every regular file in dist/. A focused test fixture suite covers matching assets, tampering, missing files, uncovered files and duplicate manifest entries.

This establishes local build-output integrity checking against a generated manifest, not a signed attestation or trusted external provenance. The manifest itself is not signed, hashes are not independently anchored, and no deployed runtime verification or production P4 execution is enabled. Local Máy 2 tests and build verification remain pending until executed and reported.

## P5.8.21 — build provenance attestation

The command-center build now creates
`release-metadata/mysticos-build-provenance.json` only after the build-integrity verifier
has passed. The provenance record binds the resolved Git source revision,
Node.js version, operating-system platform, architecture, declared build
command, SHA-256 digest of the exact build-integrity manifest bytes, and the
number of assets covered by that manifest.

A second verifier checks the provenance schema, source-revision agreement with
the checked-out Git revision, required environment fields, declared build
command, integrity-manifest digest, and asset-count agreement. The build
pipeline runs in this order: TypeScript build, Vite build, artifact integrity
verification, provenance generation, provenance verification. Any failed
step fails the npm build command.

Focused tests cover valid binding, modified manifest bytes, source-revision
drift, manifest disagreement, unresolved revisions and unsupported build
metadata. These tests validate the provenance contract; they do not replace
the preceding on-disk asset integrity verifier.

**Evidence boundary:** this is a local, unsigned provenance record. It is not
a cryptographic signature, trusted timestamp, independent CI attestation or
proof that the declared environment is uncompromised. The provenance file
does not hash itself and is not intended to. Production research adapters,
approved preregistration, production datasets and real research execution
remain outside this checkpoint. Máy 2 verification is pending.

## P5.8.22 — independent build provenance verification

A second verifier now validates the provenance record without importing or
calling the provenance-generation module or the first provenance verifier.
It independently checks the provenance schema, checked-out Git revision,
build-environment metadata, declared build command, exact integrity-manifest
byte digest and asset count.

The independent verifier also revalidates every listed emitted JavaScript and
CSS asset directly from disk: it rejects malformed or duplicate entries,
unsafe paths, missing/non-byte asset reads, byte-length mismatches,
SHA-256 mismatches and any emitted JS/CSS file omitted from the manifest. This repeats the artifact checks through a separate
implementation rather than treating the first verifier's PASS output as
trusted input. The production build now runs this verifier after the original
provenance verifier.

Focused tests cover a valid record, source-revision drift, changed manifest
bytes, manifest metadata disagreement, tampered asset bytes, duplicate
entries, unsafe paths, unlisted emitted assets, unsupported build commands and
malformed environment metadata.

**Evidence boundary:** both verifiers still execute on the same local machine
and consume locally generated files and the local Git checkout. Independent
implementation reduces common-code coupling but does not create an external
trust anchor, signature, trusted timestamp, reproducible-build guarantee or
proof that the host is uncompromised. No production adapter, approved
preregistration, production dataset or real research run is enabled. All
verification fixtures are synthetic and test-only. Máy 2 focused tests and
production build verification are pending.

## P5.8.23 — provenance tamper-resistance and trust-boundary hardening

The independent provenance verifier now requires an exact field set for the
provenance record and its nested build-environment and integrity-manifest
reference objects. Unexpected or missing fields fail closed rather than being
silently accepted as additional claims.

A separate trust-anchor policy checks that the provenance file is non-empty,
valid UTF-8 JSON in the exact canonical format emitted by the generator, and
computes its SHA-256 digest. If no external digest is supplied, the build
reports **UNANCHORED** explicitly: this is a local consistency result, not an
authenticity claim. If
`MYSTICOS_EXPECTED_PROVENANCE_SHA256=sha256:<64 lowercase hex>` is supplied,
the verifier requires an exact digest match. Setting
`MYSTICOS_REQUIRE_TRUSTED_PROVENANCE=1` makes absence of that external pin a
hard failure. The expected digest must be obtained and protected through a
separate trusted release channel; storing it beside the build artifacts does
not create an independent trust anchor.

The trust-policy tests cover unanchored mode, strict-mode missing-pin failure,
matching external pins, post-generation tampering, malformed pins,
non-canonical JSON and empty bytes. Independent-verifier tests also reject
unexpected provenance fields.

**Evidence boundary:** the default local build intentionally remains usable
without a pre-provisioned external pin and will print UNANCHORED. Canonical
serialization detects incidental byte changes but is not a signature. A
matching external digest establishes byte equality only relative to the
trusted channel that supplied that digest; it does not prove the build host,
source review, declared environment or build process is trustworthy. No
private signing key, self-issued signature, trusted timestamp or external
attestation service is introduced. Production adapters, approved
preregistration, production datasets and real research execution remain
disabled. Máy 2 tests and production build verification are pending.

## P5.8.24 — external Ed25519 release provenance attestation

A detached release-attestation contract now verifies the exact bytes of
`mysticos-build-provenance.json` against an externally trusted Ed25519 public
key. The signed message is domain-separated and binds both the SHA-256 digest
of the exact provenance bytes and the provenance source revision. The
attestation schema fixes the algorithm to Ed25519 and rejects unknown fields,
wrong key IDs, malformed/non-canonical base64 signatures, digest drift,
revision substitution and invalid key types.

The isolated release-signing utility
`scripts/create-release-provenance-attestation.mjs` accepts its Ed25519
private key, key ID and independently supplied release commit SHA only through
`MYSTICOS_RELEASE_SIGNING_PRIVATE_KEY_PEM`,
`MYSTICOS_RELEASE_SIGNING_KEY_ID` and
`MYSTICOS_EXPECTED_RELEASE_SOURCE_REVISION`. Before signing, it checks the
canonical provenance bytes, requires the provenance revision to equal the
release workflow's expected revision, and independently re-verifies the
integrity manifest and every emitted JS/CSS asset. It writes a detached
`release-output/mysticos-build-provenance-attestation.json` and refuses to overwrite an
existing attestation. The private key must remain in a separate, access-
controlled release-signing environment; it must never be committed, bundled
into the application, or stored beside the generated artifacts. That isolated
environment runs `npm run sign:release-provenance` after receiving the
complete build artifact. It then publishes the detached attestation separately
from the build output.

A verifier provisions the externally maintained
`MYSTICOS_TRUSTED_RELEASE_KEYRING_JSON` independently, places the detached
attestation beside the provenance file under `dist`, and runs
`npm run verify:release-provenance`. Setting
`MYSTICOS_REQUIRE_SIGNED_PROVENANCE=1` makes missing trusted key configuration
or a missing detached attestation fail closed. The release-signature verifier
is intentionally a separate post-signing command rather than part of
`npm run build`: a clean build deletes/recreates `dist`, so a detached
signature can only be checked after the isolated signer has produced and
delivered it.

The default local build remains independent of release signing. A missing
signature is not reported as a verified release. The Ed25519 tests use
ephemeral in-memory keypairs and synthetic provenance only; no production
private key or trusted public key is embedded in the repository.

**Evidence boundary:** this implements signature creation and verification
protocol code, not a deployed signing service, key-management system, key
rotation/revocation policy, CI identity attestation, trusted timestamp or
proof that the signer reviewed the build. Trust depends on independent
custody and distribution of the public key and protection of the private key.
The signature proves that the holder of the corresponding private key signed
the bound provenance digest and revision; it does not independently prove
the source was safe or the build process uncompromised. Production adapters,
approved preregistration, production datasets and real research execution
remain disabled. Máy 2 verification is pending.

## P5.8.25 — protected release workflow and external key lifecycle

The release verifier and signer now resolve attestation key IDs through an
externally provisioned, exact-schema Ed25519 keyring
(`MYSTICOS_TRUSTED_RELEASE_KEYRING_JSON`). Each entry has a unique key ID,
algorithm, public key, status, not-before and optional not-after timestamps.
Active keys may sign and verify. Retired keys may verify historical
attestations only until their explicit `verifyUntil` deadline and cannot sign
new releases. Revoked keys are rejected for both operations. Unknown key IDs,
duplicate IDs, malformed timestamps, invalid key types, unknown fields and
invalid status transitions fail closed. The isolated signer also proves that
the supplied private key corresponds to the active public key registered
under the requested key ID before it signs.

Key lifecycle procedure:

1. Generate a new Ed25519 key pair in an approved secret-management system;
   never generate or persist the private key in this repository or build job.
2. Add the new public key as `active` in the externally distributed keyring
   and provision the matching private key only to the protected signing
   environment.
3. Rotate by activating the replacement key and changing the previous key to
   `retired` with an explicit historical verification deadline. Only one
   active key should be designated for a release channel at a time.
4. Revoke a compromised key by changing its status to `revoked` in the
   independently distributed keyring. Verification rejects it immediately;
   releases signed by it require incident review and re-signing with a new key.
5. Retain old public keys and attestations only according to the stated
   verification and retention policy. A retired key is not equivalent to a
   revoked key.

Keyring schema (timestamps must be canonical UTC ISO strings; nullable fields
must be explicit):

```json
{
  "schemaVersion": 1,
  "keys": [
    {
      "keyId": "release-key-2026-a",
      "algorithm": "Ed25519",
      "publicKeyPem": "-----BEGIN PUBLIC KEY-----\\n...\\n-----END PUBLIC KEY-----\\n",
      "status": "active",
      "notBefore": "2026-01-01T00:00:00.000Z",
      "notAfter": null,
      "verifyUntil": null
    }
  ]
}
```

The new manual workflow
`.github/workflows/mysticos-signed-release-provenance.yml` builds an existing
protected semantic-version tag in a build job, uploads the unsigned artifact,
then checks out the exact same source revision in a separate signing job.
The signing job runs only in the GitHub Environment
`mysticos-release-signing`, receives the private key and public keyring
through environment-scoped secrets, signs and verifies the detached
attestation, and uploads a distinct signed artifact. It does not publish a
GitHub Release or deploy the application.

Repository administration is still required before this workflow can sign:
create the `mysticos-release-signing` Environment; configure required
reviewers and tag-only deployment restrictions; add
`MYSTICOS_RELEASE_SIGNING_PRIVATE_KEY_PEM` and
`MYSTICOS_TRUSTED_RELEASE_KEYRING_JSON` as Environment secrets; and set
`MYSTICOS_RELEASE_SIGNING_KEY_ID` as an Environment variable. The keyring
must be independently controlled and updated during rotation or revocation.
Do not run the workflow until these controls and the protected release tag
rules have been configured.

Focused tests:
`npm run test:release-provenance`.

**Evidence boundary:** repository code and a manual two-job workflow are
implemented, but no GitHub Environment, reviewer policy, environment secret,
real key pair, protected tag rule, workflow run or signed production artifact
is provisioned or verified by this commit. GitHub Environment protection
settings and external keyring distribution remain operator-controlled trust
anchors. A successful local test does not establish release authenticity.
Production adapters, approved preregistration, production datasets and real
research execution remain disabled. Máy 2 verification is pending.

## P5.8.26 — fail-closed signed release artifact enforcement

The release verification command now treats a detached signature as only one
part of release acceptance. When an attestation is present, verification
requires an independently supplied expected source revision, resolves the
attestation key ID through the externally provisioned lifecycle keyring, and
independently revalidates the provenance record, integrity-manifest digest,
asset inventory and every emitted JavaScript/CSS asset before reporting PASS.
Unknown, expired, retired-beyond-deadline or revoked keys remain rejected by
the keyring policy. Missing attestation, missing keyring, missing expected
revision, invalid signature or asset tampering fail the strict release check.

The signed-release workflow now has a third job on a fresh runner. It downloads
the signed artifact produced by the protected signing job, checks out the
exact source revision captured by the build job, provisions the trusted
keyring through the same protected GitHub Environment, and runs the
strict verifier with `MYSTICOS_REQUIRE_SIGNED_PROVENANCE=1`. The verification
job may require its own environment approval before receiving the secret.
This second verification
occurs after artifact transfer and is independent of the signing job's local
verification. The workflow still does not publish a GitHub Release or deploy
the application.

A focused workflow-contract test checks that the independent job depends on
both build and sign, consumes the signed artifact, requires the external
keyring and expected revision, and invokes the independent asset verifier.
Run `npm run test:release-provenance` for the release-focused suite.

**Evidence boundary:** this is fail-closed release verification code and
workflow wiring. No GitHub Environment, required reviewer, secret, protected
tag rule, real key pair, external keyring, workflow run or signed release
artifact has been provisioned or exercised by this change. The workflow must
not be treated as operational until those controls are configured and a real
run succeeds. The normal local build remains unsigned and reports UNANCHORED
when no external trust pin is supplied. Production adapters, approved
preregistration, production datasets and real research execution remain
disabled. Máy 2 tests and workflow execution are pending.

## Forward-compatible probability forecast adapter architecture

This section extends the existing P3/P4 adapter map as a future design target. It does not declare a production forecasting adapter implemented or approved.

### Distinguish existing validation roles from forecast-producing models

The repository currently has:

- P3MeasurementAdapterContract.ts for descriptive CSI/TIR/HMM measurement outputs;
- ResearchPipelineAdapters in ResearchPipelineOrchestrator.ts, with runNullValidation, runWalkForwardValidation and runConformalValidation evidence stages;
- P4ValidationAdapterRegistry.ts for stage-specific validation executors;
- ExperimentRunContracts.ts for dataset, window, method, null-model, hypothesis, adapter provenance and artifact references.

These are real research/validation foundations. The current runNullValidation is a null/surrogate statistical test stage, not a probability forecast baseline. The current walk-forward and conformal roles accept evidence-producing executors; their interfaces do not by themselves establish forecast-specific log-loss/Brier scoring or valid time-series coverage. No completed ProductionAdapterContracts or common forecast-distribution adapter API is implied by these names.

### Proposed forecast adapter contract

A future PredictionOutputContract should bind:

- lottery/region/issuer/issuance/station/tier scope and explicit target/event definition;
- finite candidate-universe identity and ordered candidate IDs (string-preserving);
- one normalized probability per candidate;
- forecast origin, information cutoff, target horizon/identity and training-window boundary;
- dataset identity/content hash and exact feature provenance;
- adapter/model/method/configuration versions and implementation hash;
- seed and actual PRNG algorithm when stochastic fitting/sampling is used;
- calibration/uncertainty metadata, limitations and result status.

A distribution must reject duplicate or missing candidates, non-finite/negative probabilities, values above one, and probability mass that does not sum to one within a declared tolerance. A fixed 100-candidate vector is not universal: the candidate universe must come from the selected validated lottery/event definition. Preserve leading zeroes and categorical identity.

### Proposed adapter families and evaluation boundary

1. **Baseline:** NullModelProductionAdapter is a forecast-producing benchmark, separate from the existing null-test stage. Uniform probabilities are permitted only under an explicit equiprobability model; a versioned training-window empirical-frequency baseline is a distinct benchmark.
2. **Statistical:** HMM/regime and hazard/survival adapters must define the observed event, state/risk set, fitting procedure and forecast horizon.
3. **Feature/ML:** lag, rolling and calendar features must be derived as-of each origin. Scaling, encoding, feature selection and hyperparameter fitting occur inside that fold only.
4. **Structural experts:** CSI, TIR, Kinh Dịch and other candidate signals are optional, independently versioned experts/features. Their presence is not evidence of incremental predictive value.
5. **Ensemble/meta learner:** stacking/Bayesian averaging is downstream of aligned out-of-sample component forecasts; meta-weights must be trained chronologically without final-holdout access.
6. **Conformal layer:** requires a declared score, calibration partition, alpha and candidate universe. Time-series dependence/drift prevents automatic claims of exchangeability-based coverage.

### Forecast-specific acceptance gates

- All adapters consume the same immutable as-of-bounded input history and declare matching scope, target, horizon and evaluation origins.
- Baseline and candidate models are scored on identical untouched chronological targets.
- Log-loss, Brier score and calibration diagnostics are reported with counts, uncertainty and fold-level detail.
- Paired loss inference (Diebold–Mariano or an assumption-appropriate permutation/block-bootstrap test) accounts for serial dependence and the declared multiple-testing family.
- Model selection, calibration, tuning and ensemble fitting never use the final holdout.
- Failure to beat the baseline, inadequate calibration, unstable folds or unsupported assumptions remain explicit negative/inconclusive outcomes; no promotion is inferred from an unadjusted p-value.

These gates are a future forecast-specific design. They do not authorize an application-owned execution workflow, auto-run, Scheduler, production data source, betting UI or deployment.
