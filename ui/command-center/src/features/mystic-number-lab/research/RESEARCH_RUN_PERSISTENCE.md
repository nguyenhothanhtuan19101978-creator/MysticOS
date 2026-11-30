# Mystic Number Lab — durable run persistence

## Browser persistence adapter

`IndexedDbExperimentPersistence` implements the append-only snapshot store.
`IndexedDbExperimentRunStore` implements the run lifecycle store. Both use the
same versioned IndexedDB database and default database name:

- Database: `mysticos-mystic-number-lab-research` (schema version 2)
- Run object store: `experiment-runs`
- Snapshot object store: `experiment-snapshots`
- Run-history index: `byCreatedAtAndRunId` (newest-first cursor pagination)
- Snapshot index: `byRunId`

Create both adapters with the same database options and pass them to the
coordinator:

```ts
const snapshots = new IndexedDbExperimentPersistence();
const runs = new IndexedDbExperimentRunStore();
const coordinator = new ResearchPipelineRunCoordinator(runs, snapshots);

// On application teardown:
runs.close();
snapshots.close();
```

The IndexedDB run claim is serialized by a read/write transaction. A run ID is
bound to a canonical request fingerprint. An active lease blocks a competing
worker; an expired lease can be reclaimed. Lifecycle updates, lease renewal,
and snapshot appends validate the run ID, lease token, and unexpired lease.
Snapshot append checks the run lease and writes the snapshot in one transaction
spanning both object stores, so a worker that lost its lease cannot append after
a takeover. Snapshot IDs are append-only: an identical retry under a valid
current lease is a no-op, while a different payload under the same ID is rejected.

When a worker restarts after a process interruption, the coordinator resumes
an expired `running` record using its original `startedAt`. It replays stages
and accepts already-committed snapshots only when their content hashes match.
A completed, partial, or failed run is terminal. A deliberate retry after a
terminal failure must use a new `runId`; it does not rewrite the prior run or
its evidence.

Final run persistence checks that every artifact reference resolves to a
snapshot belonging to the same run with the same content hash. The run record
and those references are committed in one IndexedDB read/write transaction.

## Durability boundary

This adapter is durable across tabs, page reloads, and browser restarts for the
same browser profile and origin. It is **not** cross-device synchronization,
server-side backup, or a substitute for a transactional server database.
Browser storage can be cleared or evicted by the user or browser. A production
multi-device deployment still needs a server-backed `ExperimentRunStore` and
snapshot store with equivalent atomic claim, lease fencing, immutable append,
and artifact-reference checks.

The adapter is exported but is not automatically wired into application boot
or a production execution UI. Callers must explicitly construct the stores
and coordinator.

## Browser verification

Run from `ui/command-center`:

```powershell
npm run test:mystic-number-lab:durable-browser
```

The Playwright harness uses a persistent Chromium profile and verifies
competing IndexedDB connection lease exclusion, idempotent snapshot append,
changed-payload rejection, stale-worker snapshot fencing after lease takeover,
terminal replay, and recovery after interruption both before and after a
snapshot commit. It closes and relaunches Chromium to verify persisted run and
snapshot recovery. Runtime-specific checks cover lazy reads before execution,
bounded history paging, use-after-close rejection, corrupted request-fingerprint
rejection, and successful schema upgrade after existing runtime connections
receive `versionchange`. This command is a local browser verification only; it
does not run through GitHub Actions.

## Local verification record

Verified on the Windows development machine (Node.js 24 / npm 11, Vitest
4.1.10) after the durable fencing and browser-harness fixes:

- Vitest: 4 files passed, 36 tests passed:
  - `ResearchPipelineRunCoordinator.test.ts` — 8
  - `ConditionalMonteCarloRollout.test.ts` — 10
  - `ResearchPipelineRunService.test.ts` — 5
  - `ExperimentRunContracts.test.ts` — 13
- Production build: TypeScript project build and Vite production build
  completed successfully (1,195 modules transformed). Vite emitted a
  non-fatal chunk-size advisory for bundles larger than 500 kB.
- Durable browser harness: `MYSTIC_NUMBER_LAB_DURABLE_RUN_BROWSER=PASS`.

The browser run reported successful competing-worker exclusion
(`busy`), request-hash conflict detection (`conflict`), identical snapshot
idempotency, changed-payload rejection, stale-worker snapshot/renewal/state
write rejection, expired-lease rejection, missing-fence rejection, and
mismatched-run rejection. Restart recovery restored the completed run and
verified its snapshot hash. Recovery checks also reacquired leases after
interruption both after a snapshot commit (one snapshot retained) and before
a snapshot commit (zero snapshots present).

These are local verification results supplied from the development machine;
they are not GitHub Actions results. Re-run the commands after subsequent
changes before treating this record as current for a later revision.

## Explicit execution runtime and run history (P5.8 foundation)

`MysticNumberLabResearchRuntime` is the feature-owned execution entry point.
It composes the IndexedDB run store, snapshot store, and
`ResearchPipelineRunCoordinator` without opening the database at module import
or runtime construction time.

```ts
import {
  createMysticNumberLabResearchRuntime
} from "./research";

const research = createMysticNumberLabResearchRuntime();

// Supply a validated queued run, consensus-validated dataset and the
// versioned P3/P4 adapters from the owning application workflow.
// runInput.configuration must include pipelineVersion, adapters (the five
// adapter-role provenance records), and adapterManifestHash. The hash is
// SHA-256 of the canonical adapters array.
const execution = await research.execute(runInput, dataset, adapters);

// Durable run history and evidence retrieval:
const history = await research.listRuns();
const run = await research.getRun(runInput.runId);
const snapshots = await research.listSnapshots(runInput.runId);

// On permanent owner teardown:
research.close();
```

The runtime exposes `execute`, `getRun`, `listRuns`, and `listSnapshots`.
`listRuns({ limit, offset })` uses the compound IndexedDB index to read a
newest-first page (default 50, maximum 500); only records in that page have
their canonical request fingerprint recomputed and verified. This avoids
hashing the entire history on every render. The schema-v2 upgrade adds the
run-history index.

The runtime is explicitly owned by its caller; it is not a global singleton.
`close()` is idempotent but fails fast while an execution is active and leaves
the runtime open; wait for the execution promise to settle, then call `close()`
again. It never cuts off an active run. If a tab receives IndexedDB
`versionchange`, its connection closes so another tab can migrate. If an
upgrade is `blocked`, the open attempt rejects; if it later completes, the
late-arriving connection is immediately closed. Multiple runtime instances
and tabs share the same origin/database; transactional claims and lease
fencing, not singleton ownership, provide cross-tab exclusion.

The runtime is not automatically started from application bootstrap and
does not create or execute research runs by itself. P5-R1 adds an explicit,
read-only run-history and archive-export surface mounted in
`SpatialTempleShellSurface`. While mounted, that feature owns one runtime
instance, reads at most the 50 newest runs, and closes the runtime when its
pending read/export operations have settled and the feature is unmounted.
Only `completed`, `partial`, and `failed` runs can be exported.

This surface is not a production execution workflow: it does not construct
consensus-validated datasets, supply the five versioned P3/P4 adapters, start
runs, or schedule work. Those remain responsibilities of a future approved
workflow. Archive save acceptance is not independent read-back, and the
original run/snapshot records are never deleted or released by this surface.
This keeps application boot free of IndexedDB side effects and preserves
`retain-forever` as the default retention policy.

## Production pipeline and adapter provenance (P5.8.2)

Production `runtime.execute()` requires the run configuration to include:

- `pipelineVersion`: explicit orchestration contract/version.
- `adapters`: exactly one provenance record for each adapter role:
  `buildContext`, `runP3Measurements`, `runNullValidation`,
  `runWalkForwardValidation`, and `runConformalValidation`.
- Each adapter record includes `adapterVersion`, an SHA-256
  `implementationHash`, and `sourceRevision`.
- `adapterManifestHash`: SHA-256 of the canonical serialized adapter
  provenance array.

The manifest hash is recomputed before execution. The pipeline version,
manifest hash, adapter records, method versions, dataset identity, application
Git SHA, and dependency-lock hash are all inside the immutable run request
identity. Reusing a `runId` with changed adapter provenance therefore produces
an idempotency conflict rather than replaying output from an older algorithm.
Legacy run-contract fixtures may omit the new optional metadata; the production
runtime rejects such incomplete requests before opening IndexedDB.

For long run histories, use bounded pages:

```ts
const firstPage = await research.listRuns({ limit: 50, offset: 0 });
const nextPage = await research.listRuns({ limit: 50, offset: 50 });
```

## Correct local verification commands

Run from `ui/command-center` in PowerShell. Keep each Vitest command on one
line so shell continuation characters cannot corrupt file paths:

```powershell
npm ls vitest
.\node_modules\.bin\vitest.cmd run src/features/mystic-number-lab/research/MysticNumberLabResearchRuntime.test.ts src/features/mystic-number-lab/research/ResearchPipelineRunCoordinator.test.ts src/features/mystic-number-lab/research/ResearchPipelineRunService.test.ts src/features/mystic-number-lab/research/ExperimentRunContracts.test.ts
npm run build
npm run test:mystic-number-lab:durable-browser
```

## Verification status after P5.8.2 hardening

The earlier local verification record above predates the schema-v2 history
index, runtime close guard, adapter provenance requirement, and expanded
runtime/browser tests. Those changes are committed on `main`, but they have
not yet been locally executed in the current revision. Re-run the corrected
commands below and provide the output before marking this hardening pass
verified. Do not treat the earlier P5.8.1 logs as verification of these changes.

### Máy 2 verification update

On 2026-11-30, the user ran the P5.8.2 targeted suite: **4 test files,
32 tests passed**. The production TypeScript/Vite build also completed
successfully (1,195 modules transformed); Vite emitted its non-fatal
large-chunk warning.

The durable browser harness initially failed in its restart/corruption fixture.
The fixture spread a completed run and explicitly assigned `startedAt` and
`completedAt` to `undefined`; canonical record validation correctly rejects
undefined object properties. The fixture now omits those optional timestamp
keys using object destructuring before changing the status to `queued`
(commit `86b77a5c02b15a5f27c9cbbaa5c411ce17e7de11`). The browser harness
must be rerun against this fix. P5.8.2 remains **pending browser verification**;
the failed harness run was caused by the test fixture and was corrected before
this successful verification.

The user reran the browser harness on Máy 2 after pulling the fixture fix.
Result: **MYSTIC_NUMBER_LAB_DURABLE_RUN_BROWSER=PASS**. The output confirmed:
terminal run replayed as `completed`; competing worker returned `busy`;
changed request fingerprint returned `conflict`; identical snapshot append
was idempotent; changed snapshot ID reuse was rejected; stale worker snapshot,
lease renewal, and state writes were rejected; expired lease, missing fence,
and mismatched run ID were rejected; and one artifact remained linked.

After closing and reopening the persistent Chromium profile, the completed
run and snapshot were restored and hash-verified. Run history returned three
records with a one-record first page; lazy reads before execute succeeded;
closed runtime APIs rejected access; corrupted request fingerprints were
rejected; schema version upgrade succeeded after `versionchange`; and both
pre-snapshot and post-snapshot interrupted runs were recoverable. The
post-snapshot recovery retained one snapshot; the pre-snapshot recovery
retained zero snapshots as expected.

Together with the user's preceding Máy 2 results (4 Vitest files / 32 tests
passed and production TypeScript/Vite build succeeded with 1,195 modules),
**P5.8.2 hardening is locally verified**. The Vite large-chunk notice remains
a non-fatal bundle-size warning. No GitHub Actions were run.


## Consensus dataset boundary (P5.8.3)

`createConsensusResearchDataset(datasetId, consensusBatch)` is the first
production-boundary increment between `CrossSourceConsensusGate` and the
research orchestrator. It accepts only the completed consensus batch object;
it does not fetch sources, infer missing draws, repair quarantines, or promote
pending/disputed records.

The builder validates that summary counts reconcile with the validated and
quarantined records, checks the consensus hash format on every validated draw,
and rejects duplicate composite draw identities (`drawId`, `stationId`,
`drawDate`). It computes a SHA-256 content identity over the complete batch,
including validated records, quarantined records, source provenance and summary.
The returned dataset is a detached, recursively frozen snapshot. A change to
any consensus evidence changes the dataset hash.

The orchestrator remains the execution gate: a dataset with any pending or
disputed draws is blocked. This builder does not yet constitute the five
production adapters and does not wire a source-ingestion lifecycle or
application runtime. Those remain separate integration steps; no fabricated
draw data or test adapter is promoted to production.

## Deterministic adapter provenance foundation (P5.8.3)

`DeterministicResearch.ts` introduces the shared primitives for production
adapter identity and replay protection:

- `DeterministicSeedSpec` binds a root experiment seed to a role-specific
  stream key, derived uint32 seed, named PRNG algorithm and optional sample
  count. FNV-1a is used only for deterministic seed derivation, not as a
  cryptographic integrity primitive.
- Mulberry32 and SFC32 are provided as reproducible simulation PRNGs. Each
  role and each null surrogate can receive an independently derived stream;
  no mutable PRNG instance is shared across adapters.
- Canonical research hashing sorts object keys, omits undefined object
  properties, rejects undefined array entries, non-finite numbers, cycles and
  non-plain objects, then computes SHA-256.
- `computeAdapterVersionHash` binds adapter ID, algorithm ID/version,
  implementation hash, configuration hash and seed specification.
- `computePipelineRequestHash` binds pipeline version, consensus dataset
  hash and role-keyed adapter version hashes.
- `createAdapterProvenance` validates required digests and the seed derivation,
  then returns detached, recursively frozen provenance.

The `createDeterministicPrng` factory also validates its runtime algorithm identifier. Unknown values are rejected rather than implicitly selecting SFC32; this prevents a malformed provenance label from silently executing a different PRNG. A focused regression test covers both an unsupported identifier and a missing seed specification. This guard is committed, with Máy 2 verification pending; first run caught a harness scope error (the probe referenced the outer databaseName instead of page.evaluate input), fixed in commit `1257e3da`..

At the time these primitives were first introduced, they were not yet
connected to run identity. The subsequent P5.8.3 deterministic pipeline
provenance integration is documented below: the runtime now verifies the
role-keyed pipeline hash, the coordinator includes it in replay identity, and
stage snapshots retain the matching adapter provenance. Production HMM/Null
Model adapter implementations remain separate work. No timestamp or lease
token is included in the adapter version hash descriptor or pipeline request
hash input.

## Máy 2 verification update — deterministic dataset foundation

The user supplied local Máy 2 output after the deterministic provenance and
consensus dataset commits:

- `DeterministicResearch.test.ts`: 9 tests passed.
- `ConsensusResearchDataset.test.ts`: 5 tests passed.
- Targeted suite: **2 files passed, 14 tests passed**.
- `npm run build`: TypeScript project build and Vite production build
  completed successfully; 1,195 modules transformed and Vite reported
  `built in 1.20s`.
- Vite emitted a non-fatal chunk-size advisory for bundles above 500 kB.
  PowerShell displayed a `NativeCommandError` wrapper because the warning
  was written to stderr; the Vite success line confirms that this build
  completed. This is not a test or compilation failure.

This verifies the deterministic provenance primitives and consensus dataset
builder at the reported revision. It does not verify production HMM/Null Model
adapters, coordinator integration of `computePipelineRequestHash`, per-stage
provenance snapshots, or byte-identical runtime snapshots. No GitHub Actions
were run.

## Production adapter reference review — P5.8.3

The supplied adapter reference is a useful structural design for immutable
adapter provenance, role-specific deterministic streams, finite-value
sanitization, HMM multi-start fitting, and Monte Carlo summary output. It is
not a drop-in implementation for the current repository contracts. The
following integration differences must be resolved explicitly:

1. The repository's `ResearchPipelineDataset` contains
   `datasetId`, `contentHash`, and the complete
   `ConsensusBatchResult`; it does not expose
   `consensusStatus` or a numeric `series`. Consensus eligibility is
   currently established by the orchestrator's fail-closed check over
   validated/quarantined counts. The verified dataset digest is the
   builder's `contentHash`, not a separately named `datasetConsensusHash`.
2. Each validated draw contains a map of tier IDs to categorical two-digit
   result strings. It does not declare which tier/result projection is the
   scientific observation series for a Gaussian HMM or a numeric test
   statistic. An adapter must not silently flatten or coerce all tiers into
   one series. The target tier, ordering, aggregation and numeric/categorical
   observation semantics need an explicit method configuration.
3. The existing Gaussian HMM fit API requires caller-supplied initial
   probabilities, transition matrix, means and variances. It has no RNG
   parameter or built-in initializer. Multi-restart fitting can be built
   around it, but the deterministic initialization method (including state
   ordering, variance floors and transition priors) must be specified and
   versioned by the adapter.
4. Existing null-model samplers operate on categorical strings and internally
   use their own XorShift32 stream derived from a seed string. They do not
   accept a Mulberry32 callback or numeric series. A new adapter must either
   deliberately version and use those existing sampler algorithms, or add
   separately named Mulberry32-backed samplers. It must not label one PRNG
   algorithm while executing another.
5. The reference's example implementationHash values are descriptive strings,
   not SHA-256 digests accepted by the repository's
   `createAdapterProvenance`. Production implementation hashes must be
   actual `sha256:<64 hex>` values derived from a stable, explicit
   implementation descriptor or module/version manifest.
6. The reference's two-sided empirical tail rule and zero-standard-deviation
   z-score fallback are statistical choices, not neutral sanitization.
   The selected test statistic, tail definition, quantile interpolation,
   and zero-variance handling must be documented and tested before
   interpreting validation evidence.

Accordingly, the next adapter implementation must begin with explicit,
typed observation projection and method configuration. No synthetic
`series`, silent numeric conversion, fake implementation hash, or injected
test engine may be represented as a production adapter. The supplied code is
treated as a design reference, not as verified repository code.

## Tier-isolated chronological observation streams — P5.8.3

The observation projection decision is now explicit: use the validated result
sequence in chronological draw order, without combining different tiers.

`buildConsensusTierSeries(dataset)` creates one categorical stream for each
`(stationId, tierId)` pair:

- Validated draws are ordered by ISO `drawDate` ascending.
- Within a draw, each tier's result array is preserved in its existing order;
  values remain two-character strings, including leading zeroes.
- Each observation retains `drawId`, `drawDate`, global sequence index and
  within-draw position so an output can be traced back to consensus evidence.
- Different tiers and different stations are never concatenated.
- A batch containing any pending/disputed draw is rejected before series
  construction; the dataset SHA-256 identity is required.
- If the source contract contains multiple draws for the same station on the
  same date, the builder rejects the series because date-only precision cannot
  establish their intra-day order. It does not invent an order from draw IDs.
- Every validated draw must expose the same tier IDs and valid two-digit
  categorical values.

Important method boundary: the output is categorical. The existing
`fitGaussianHMM` accepts finite numeric observations and Gaussian emissions;
converting strings such as `"07"` to numbers would impose an ordinal/metric
interpretation not established by the consensus schema. Therefore this
series builder does not silently coerce observations for Gaussian HMM. A
categorical HMM or a separately justified, versioned numeric encoding is
required before HMM production fitting. Existing Null Model categorical
samplers can consume the tier-specific `values` array, subject to an explicit
exchangeability/dependence declaration and honest recording of their actual
XorShift32 algorithm.

The builder and its tests are implementation code but have not yet been run
locally at the time of this documentation update. The previous 14-test /
production-build verification applies to the earlier deterministic provenance
and consensus dataset commits only.
## Categorical HMM for tier-isolated streams — P5.8.3

The method decision is confirmed: HMM observations are categorical two-character
symbols (00 through 99), and each model invocation receives exactly one
(stationId, tierId) stream from buildConsensusTierSeries. Tiers and
stations must never be concatenated. Leading zeroes remain part of the symbol
identity; there is no numeric coercion and no Gaussian emission assumption.

CategoricalHMM.ts currently provides versioned forward-backward inference
and Viterbi decoding:

- The initial-state vector has one probability per hidden state.
- The transition matrix is row-stochastic, with rows as previous states and
  columns as next states.
- The emission matrix has one row per hidden state and exactly 100 columns,
  ordered by symbol index 00 through 99.
- All distributions are validated as finite, non-negative and normalized.
- Filtered and smoothed state probabilities and sequence log-likelihood are
  returned by forward-backward inference.
- Viterbi ties resolve to the lower state index, making decoding deterministic.
- The algorithm is explicitly versioned as
  categorical-hmm-forward-viterbi-v1.

This is an inference/decoding foundation, not a trained production adapter.
It deliberately requires caller-supplied initial, transition and emission
probabilities. It does not invent a hidden-state count, prior, initialization,
or Baum-Welch fitting policy. Deterministic multi-start fitting, smoothing
priors, state-label alignment, adapter provenance and runtime snapshot
integration remain separate work and must be specified and tested before
model fitting is represented as production-ready.

The date-validation regression reported on Máy 2 was also corrected: the
real-calendar ISO date validator is now invoked for every draw, and its
four-digit-year/two-digit-month/two-digit-day expression is correctly escaped.
The impossible date 2026-02-30 should now be rejected before ordering.

### Local verification required after this revision

From ui/command-center in PowerShell:

```powershell
npm ls vitest
.\node_modules\.bin\vitest.cmd run src/features/mystic-number-lab/research/ConsensusTierSeries.test.ts src/features/mystic-number-lab/research/CategoricalHMM.test.ts
npm run build
```

The earlier Máy 2 log showed one failing tier-date test and a TypeScript unused
function error. The correction and new Categorical HMM code are committed,
but this revision is pending local verification until the commands above
complete successfully on Máy 2. No GitHub Actions were run.

## Máy 2 verification update — tier series and categorical HMM

On 2026-11-30, the user supplied the following local output from Máy 2 after updating the date-validation fix and categorical HMM implementation:

- Vitest 4.1.10: `ConsensusTierSeries.test.ts` — 6 tests passed; `CategoricalHMM.test.ts` — 4 tests passed.
- Targeted suite: **2 test files passed, 10 tests passed**.
- `npm run build`: TypeScript project build completed and Vite production build completed successfully; **1,195 modules transformed** and Vite reported `built in 969ms`.
- Vite emitted the non-fatal chunk-size advisory for bundles larger than 500 kB. PowerShell surfaced the stderr warning through its `NativeCommandError` wrapper, but the Vite success line confirms that the production build completed.

This local evidence verifies the tier-series date/order validation and the categorical HMM inference/decoding foundation at the reported revision. It does not verify trained HMM fitting, production HMM/Null Model adapters, coordinator integration of deterministic pipeline hashes, per-stage provenance snapshots, or full runtime integration. No GitHub Actions were run.


## Categorical HMM V2 — structural-zero correctness

A correctness review found that Viterbi's previous probability floor converted exact zero transition/emission probabilities into tiny positive probabilities. That could allow a path that the supplied model explicitly assigns probability zero. The Viterbi implementation now maps zero directly to negative infinity in log space and rejects an observation sequence when every hidden-state path is impossible. Forward-backward already rejects a zero-probability observation prefix when its normalization scale is zero.

The algorithm identifier is bumped to `categorical-hmm-forward-viterbi-v2` because path semantics changed. A regression test covers a two-symbol sequence whose only apparent route would require a zero-probability transition.

The user verified this follow-up revision on Máy 2 on 2026-11-30:

- Vitest 4.1.10: `CategoricalHMM.test.ts` — 5 tests passed, including the structural-zero regression; `ConsensusTierSeries.test.ts` — 6 tests passed.
- Targeted suite: **2 test files passed, 11 tests passed**.
- `npm run build`: TypeScript project build and Vite production build completed successfully; Vite reported `built in 943ms` after transforming 1,195 modules.
- Vite emitted a non-fatal chunk-size advisory for bundles larger than 500 kB. PowerShell surfaced the stderr warning through its `NativeCommandError` wrapper; the Vite success line confirms the build completed.

This verifies the V2 structural-zero correction, tier-series foundation and production build at the reported revision. It does not verify parameter estimation, priors, Baum-Welch training, production HMM/Null Model adapters or full runtime integration. No GitHub Actions were run.

## Máy 2 verification update — strict PRNG validation and focused P5.8.3 suite

On 2026-11-30, the user supplied the following local output from Máy 2 at the strict PRNG validation revision:

- `npm ls vitest`: Vitest 4.1.10 is installed.
- `DeterministicResearch.test.ts`: 10 tests passed, including rejection of an unsupported PRNG identifier and a missing seed specification.
- `CategoricalHMM.test.ts`: 5 tests passed, including the structural-zero path regression.
- `ConsensusTierSeries.test.ts`: 6 tests passed.
- Targeted suite: **3 test files passed, 21 tests passed**.
- `npm run build`: TypeScript project build and Vite production build completed successfully; **1,195 modules transformed** and Vite reported `built in 953ms`.
- Vite emitted a non-fatal chunk-size advisory for bundles larger than 500 kB. PowerShell surfaced the stderr warning through its `NativeCommandError` wrapper; the explicit Vite success line confirms the build completed.

This verifies the deterministic provenance helper guard, categorical HMM V2 inference/decoding foundation, tier-isolated categorical series and production build at the reported revision. It does not verify trained HMM parameter estimation, production HMM/Null Model adapters, coordinator integration of `computePipelineRequestHash`, per-stage provenance snapshots or full application-owned runtime integration. No GitHub Actions were run.

## Deterministic pipeline provenance integration — P5.8.3

The deterministic provenance helpers are now connected to the run lifecycle rather than remaining standalone primitives.

- `ExperimentRunConfiguration.deterministicProvenance` stores the consensus dataset hash, immutable per-adapter provenance records and the role-keyed `pipelineRequestHash`.
- `createDeterministicPipelineProvenance` validates each adapter record, derives its adapter-version hash, rejects duplicate roles and computes the pipeline request hash from pipeline version, consensus dataset identity and sorted role-keyed adapter hashes.
- `verifyDeterministicPipelineProvenance` recomputes the adapter and pipeline hashes. A stored request hash is never accepted without recomputation. The builder rejects duplicate adapter IDs, duplicate roles, reused role-stream keys and derived-seed collisions within one pipeline.
- The production `MysticNumberLabResearchRuntime` requires both the existing five-entry adapter manifest and deterministic provenance. It checks the five exact pipeline roles (`buildContext`, `runP3Measurements`, `runNullValidation`, `runWalkForwardValidation`, `runConformalValidation`), requires each adapter ID to equal its role ID, cross-checks implementation hashes against the legacy adapter manifest, and verifies that every record references the dataset supplied to the run before calling the coordinator.
- The coordinator verifies deterministic provenance again at its boundary. Its reservation fingerprint includes the verified `pipelineRequestHash` explicitly together with the complete canonical queued run record. Therefore a changed dataset, pipeline version, algorithm/version, implementation/config hash, root seed, role stream, PRNG or sample count changes replay identity and causes a reused `runId` to conflict. Legacy coordinator callers without deterministic provenance retain the prior canonical queued-record fingerprint.
- Each captured P3/P4 stage snapshot now includes the pipeline request hash and the exact adapter provenance record for that stage role. The `buildContext` adapter remains represented in the immutable run-level provenance envelope; it does not produce a separate artifact snapshot because it has no stage output artifact.
- Contract validation checks the provenance envelope's shape, SHA-256 fields, unique adapter/role identities, PRNG identifier, seed bounds, and dataset binding. Both runtime and coordinator boundaries perform cryptographic recomputation; the coordinator also cross-checks implementation hashes whenever the adapter manifest is present.

This integration does not implement production adapters, choose HMM hidden-state count or priors, initialize categorical HMM parameters, or select a Baum-Welch/training policy. It also does not claim that the adapter implementation/configuration hashes supplied by a caller are automatically derived from executable source; the production adapter registry must provide trustworthy stable digests and configuration descriptors.

### Verification required on Máy 2

The integration and its new tests are committed on `main`, but have not yet been run locally. Run the targeted suite and production build below; do not infer success from the GitHub commit:

```powershell
npm ls vitest
.\node_modules\.bin\vitest.cmd run src/features/mystic-number-lab/research/DeterministicResearch.test.ts src/features/mystic-number-lab/research/ExperimentRunContracts.test.ts src/features/mystic-number-lab/research/ResearchPipelineRunCoordinator.test.ts src/features/mystic-number-lab/research/ResearchPipelineRunService.test.ts src/features/mystic-number-lab/research/MysticNumberLabResearchRuntime.test.ts
npm run build
```

No GitHub Actions were run.
## Canonical categorical HMM state ordering and snapshot projection — P5.8.3

The new `CategoricalHMMCanonicalization.ts` defines the versioned snapshot contract `categorical-hmm-state-canonicalization-v1`. It is deliberately separate from `CategoricalHMM.ts` inference and any future fitting routine.

Canonicalization details:

1. Validate the HMM dimensions and normalized probability rows. Build descriptor keys from fixed-point emission probabilities, Shannon entropy, and initial-state probability. Expected-symbol value is used only when the caller supplies an explicit finite `symbolValues` mapping; categorical tokens 00–99 are not implicitly interpreted as numeric measurements.
2. For states tied on the descriptor keys, enumerate the remaining permutations and choose the lexicographically smallest complete permuted transition/inference representation. This includes the transition matrix, optional filtered/posterior sequences and optional Viterbi path. The deterministic search is bounded at 1,000,000 candidates and throws rather than using an input-index fallback if the budget is exceeded.
3. Apply `sigma[newState] = oldState` to the initial vector, both transition-matrix axes and emission rows; apply it to every filtered/posterior row; map old Viterbi labels through `inverseSigma`. Emission-symbol columns and observation order remain unchanged.
4. Quantize only the detached snapshot representation using largest-remainder allocation over 10^10 integer units. Each probability vector/row sums to exactly 10^10 units before conversion back to decimal numbers. The fitting/inference inputs are not rounded or mutated.

Important hash boundary: hash the canonicalization version plus canonical parameters and canonical inference outputs. Do not hash the diagnostic `sigma` or `inverseSigma` arrays: for a fully symmetric model there can be more than one equivalent index map even though the canonical payload is identical. This contract canonicalizes permutation-equivalent supplied models; it does not promise identical hashes for genuinely different EM solutions or nondeterministic floating-point reductions. The one-million-candidate bound is an explicit fail-closed limitation for large unresolved tie groups.

Focused tests cover permutation-invariant SHA-256 payloads, transition-structure tie resolution, opt-in ordinal symbol semantics, normalized fixed-point rows and invalid inputs. The quantization regression verifies exact 10^10 integer-unit totals and deep immutability of canonical parameters. **Máy 2 verification: 8 test files / 65 tests passed; `npm run build` completed successfully (TypeScript + Vite, 1195 modules, 961 ms).** Vite emitted the existing non-fatal warning for chunks larger than 500 kB. No GitHub Actions were run.


## P5 categorical-HMM snapshot hash integration

At P3 capture, the run service applies a detached canonical projection to `payload.measurements.hmm` **before** computing the immutable snapshot `contentHash`, but only when `algorithm` exactly equals `categorical-hmm-forward-viterbi-v2`. The declared HMM snapshot must include `parameters`; optional `filteredProbabilities`, `posteriorProbabilities`, and Viterbi `statePath` are permuted and quantized consistently. The canonicalization version is part of the hashed payload. Diagnostic `sigma` and `inverseSigma` are never persisted or hashed. Other metadata on the HMM result is retained.

Legacy/opaque HMM values without that exact algorithm discriminator remain represented as before and are outside the permutation-invariance guarantee. If an adapter declares the categorical algorithm but supplies invalid or missing parameters, the service fails closed before appending the P3 snapshot. CSI/TIR and all P4 snapshots are unchanged. An integration test exercises the actual service capture/hash boundary **with deterministic provenance enabled**, using two state-permuted HMM representations and verifying equal stage hashes, preserved metadata, excluded diagnostic permutations, and malformed-input rejection. The provenance envelope is merged onto the canonicalized payload rather than rebuilding from the uncanonicalized adapter payload. **Máy 2 verification: 4 focused test files / 30 tests passed; `npm run build` completed successfully (TypeScript + Vite, 1195 modules, 1.02 s).** Vite emitted the existing non-fatal warning for chunks larger than 500 kB. No GitHub Actions were run.

## P5 canonical snapshot stability and durable recovery

The service-level regression checks three hash properties with deterministic provenance enabled: identical HMM results across separate service executions produce the same P3 `contentHash`; a meaningful emission-probability change produces a different hash; and a retained HMM metadata change also produces a different hash. This guards against both unstable hashing and accidental omission of non-diagnostic metadata.

The durable browser harness now writes a canonical categorical-HMM P3 payload through `IndexedDbExperimentPersistence`, closes and recreates the browser context, reloads the snapshot, recomputes its payload hash, and checks the canonicalization version and retained metadata after recovery. This exercises the actual IndexedDB serialization/recovery boundary rather than only the in-memory store. **Máy 2 verification: PASS (2026-11-30).** Focused Vitest suites passed 23/23 tests (Coordinator 14, Service 9). `npm run build` completed TypeScript and Vite successfully (1,195 modules, 969 ms); the >500 kB chunk advisory was non-fatal. `npm run test:mystic-number-lab:durable-browser` reported `MYSTIC_NUMBER_LAB_DURABLE_RUN_BROWSER=PASS`, and `concurrentInitialClaims` was exactly `["acquired", "busy"]` across two independent IndexedDB connections. Restart recovery, canonical HMM restoration, and snapshot hash verification also passed. No GitHub Actions were run. Run the focused service/canonicalization tests, `npm run build`, and `npm run test:mystic-number-lab:durable-browser`.

**Harness correction:** the first browser run failed in `page.evaluate` with `ReferenceError: __name is not defined`. This was caused by a named helper transformed by `tsx`/esbuild and then serialized into the browser callback without its helper runtime. The durable harness now constructs the emission matrix inline inside the evaluated callback, avoiding the external helper reference. The 31 focused Vitest tests and production build passed on the preceding revision; the browser harness must be rerun against this correction before durable recovery is marked verified.

**Máy 2 durable browser verification: PASS.** The `MYSTIC_NUMBER_LAB_DURABLE_RUN_BROWSER=PASS` harness completed with terminal status `completed`. After browser-context restart, IndexedDB restored the canonical categorical-HMM P3 snapshot; `canonicalHmmRestored` and `snapshotHashVerified` were both `true`. The same run confirmed competing-worker exclusion, request-hash conflict handling, identical snapshot idempotency, changed/stale snapshot rejection, lease fencing and expiry, missing-fence and run-ID mismatch rejection, history pagination/recovery, lazy snapshot reads, closed-runtime rejection, corrupt-fingerprint rejection, versionchange upgrade, and lease recovery both after and before snapshot capture. This verifies the durable recovery path on the tested Máy 2 browser/runtime.

## P5 resume and worker-takeover snapshot integrity

The coordinator resume regression now verifies that a stage snapshot committed before interruption is reused without mutation: the stored record remains exactly equal to the original committed snapshot, the resumed execution returns the same content hash, and the run artifact references that same hash. A complementary failure-path regression lets a replacement worker recompute a different P3 payload under the same run ID; the run must fail closed, must not return a newly accepted snapshot, and must leave the original immutable record untouched. This guards against treating a changed adapter result as an idempotent replay merely because the snapshot ID matches. The existing expired-lease and fencing tests remain in place. **Máy 2 verification: PASS (2026-11-30).** The expanded coordinator/service suites passed 21/21 tests (12 coordinator, 9 service); the TypeScript/Vite production build succeeded (1,195 modules, 1.28 s). Vite emitted only the non-fatal >500 kB chunk advisory. No GitHub Actions were run.

A stale-computation race test now holds worker A inside the P3 adapter past lease expiry, allows worker B to reclaim the run and complete it, then releases worker A. Worker A's subsequent pre-snapshot lease renewal must be rejected; its failure-state write must also be fenced. Assertions require the durable run record to remain exactly the replacement worker's completed record and the four committed snapshots to remain unchanged. This directly tests late computation completion after takeover, not merely a stale store call made manually. **Máy 2 verification: PASS (2026-11-30).** The coordinator test passed as part of the 12-test suite; the 9-test run-service suite also passed. `npm run build` completed TypeScript and Vite production builds successfully (1,195 modules, 1.28 s). The durable browser harness reported `MYSTIC_NUMBER_LAB_DURABLE_RUN_BROWSER=PASS`, including stale-worker snapshot rejection, stale renewal/state-write rejection, canonical HMM restoration and snapshot hash verification. The chunk-size advisory is non-fatal. No GitHub Actions were run.


## P5 terminal replay artifact integrity

A terminal run replay is no longer returned solely because the run store says the run is completed, partial, or failed. Before returning it, the coordinator reconciles the immutable run artifact references with the snapshot store:

- Snapshot count must equal artifact-reference count.
- Every snapshot must belong to the requested run, and snapshot IDs must be unique.
- Each artifact ID and content hash must match its corresponding immutable snapshot.
- Each snapshot payload SHA-256 is recomputed before the terminal result is returned.

This is intentionally a terminal-replay check. A nonterminal interrupted run may legitimately have a snapshot committed immediately before interruption but not yet attached to its run record; that recovery path remains supported. Added regressions simulate a missing artifact snapshot and a payload altered after retrieval. Both must fail closed. **Máy 2 verification: PASS (2026-11-30).** `ResearchPipelineRunCoordinator.test.ts` and `ResearchPipelineRunService.test.ts` passed 23/23 tests (14 + 9). `npm run build` completed TypeScript and Vite successfully (1,195 modules, 938 ms); the >500 kB chunk advisory was non-fatal. `npm run test:mystic-number-lab:durable-browser` reported `MYSTIC_NUMBER_LAB_DURABLE_RUN_BROWSER=PASS`, including restart recovery, canonical HMM restoration, and snapshot hash verification. No GitHub Actions were run.


## P5 concurrent first-claim race

Extended the durable browser harness with two independent IndexedDB run-store connections issuing `claim` concurrently for the same new run ID and canonical request hash. The transaction-level invariant is exactly one `acquired` result and one `busy` result. This specifically exercises simultaneous initial reservation across connections, beyond the existing sequential competing-worker test. **Local Máy 2 verification pending** for the durable browser harness and production build. No GitHub Actions were run.


## P5 concurrent expired-lease takeover

The durable browser harness seeds a run with a short lease, advances the logical clock beyond expiry, and submits simultaneous takeover claims from two independent IndexedDB connections. The expected result is exactly one `acquired` and one `busy`. It then verifies that the expired original owner cannot renew after takeover, while the winning replacement can renew successfully. This covers the takeover race and stale-owner fencing at the durable transaction boundary. **Máy 2 verification: PASS (2026-11-30).** Focused Vitest suites passed 23/23 tests (Coordinator 14, Service 9). `npm run build` completed TypeScript and Vite successfully (1,195 modules, 982 ms); the >500 kB chunk advisory was non-fatal. `npm run test:mystic-number-lab:durable-browser` reported `MYSTIC_NUMBER_LAB_DURABLE_RUN_BROWSER=PASS`. The concurrent expired-lease race returned exactly `["acquired", "busy"]`; the expired original owner was rejected on renewal (`staleTakeoverRenewRejected: true`), and the winning replacement successfully renewed. Concurrent first claims also returned `["acquired", "busy"]`. Existing fencing, snapshot integrity, restart recovery, canonical HMM restoration, and snapshot hash verification all remained PASS. No GitHub Actions were run. No GitHub Actions were run.
## P5 lease expiry boundary and clock-regression fencing

Lease expiry is exclusive: a lease is valid only while now < leaseExpiresAt. At the exact boundary (now === leaseExpiresAt), the owner may no longer renew, save run state, or append a snapshot, and a competing claimant may take over. The in-memory and IndexedDB stores now use the same strict UTC ISO timestamp parser for lease operations.

Each newly written durable run stores lastObservedAt, a per-run high-water mark for accepted lease-operation timestamps. Claims, renewals, state saves, and fenced snapshot appends reject timestamps earlier than that mark; successful operations advance it atomically with the lease/run/snapshot write. A busy claim also advances the mark when it observes a later timestamp, preventing a worker with a lagging clock from subsequently writing using an earlier time. The in-memory reference store follows the same rule.

This is a store-observed clock-regression guard, not a substitute for a trusted shared clock. It detects a clock moving backwards relative to the latest timestamp already observed and committed for that run. It cannot detect an unobserved clock offset or drift before another operation establishes a later watermark; deployments requiring strict cross-host time guarantees still need a trusted time authority or a lease service with server-side time.

Compatibility is fail-closed for pre-watermark IndexedDB rows: a legacy active lease remains busy until its recorded expiry, after which a claimant can take it over and initialize the watermark. Legacy lease owners cannot renew, save, or append while the watermark is absent; they must allow expiry and recover under a new fenced lease.

The durable browser harness covers exact-boundary renewal rejection and takeover, backwards-time rejection across independent IndexedDB connections, canonical timestamp validation, successful forward-time renewal, and rejection of a backwards-time snapshot append. **Máy 2 verification: PASS (2026-11-30).** `npm ls vitest` reported `vitest@4.1.10`; focused Coordinator and Service suites passed 25/25 tests (16 + 9). `npm run build` completed TypeScript and Vite successfully (1,195 modules, 1.07 s); the >500 kB chunk advisory was non-fatal. `npm run test:mystic-number-lab:durable-browser` reported `MYSTIC_NUMBER_LAB_DURABLE_RUN_BROWSER=PASS`. Exact-expiry renewal was rejected and takeover acquired; backwards-time renew/claim/snapshot append were rejected; non-canonical timestamps were rejected; forward-time renewal succeeded. Existing concurrent claim/takeover races, fencing, artifact integrity, process restart, canonical HMM restoration, and snapshot hash verification also remained PASS. Process restart restored seven run-history records. No GitHub Actions were run.


## P5 atomic snapshot append rollback and crash consistency

The durable browser harness now injects a synchronous failure after IndexedDB has queued both the immutable snapshot insertion and the run's `lastObservedAt` watermark update, but before the transaction is allowed to commit. The test verifies all three properties: the injected failure is observed; the snapshot remains absent and the stored watermark remains at its prior committed value; and a retry using the same timestamp succeeds and commits the snapshot. This exercises IndexedDB transaction atomicity at the snapshot-plus-lease-fence boundary. It is a deterministic transaction-abort simulation, not a literal browser-process power-loss test. Browser shutdown/restart recovery remains covered separately by the existing persistent-context harness.

**Máy 2 verification (2026-11-30): PASS.** The final durable browser run reported `MYSTIC_NUMBER_LAB_DURABLE_RUN_BROWSER=PASS` and all four atomicity fields were `true`: `appendTransactionAbortObserved`, `rollbackSnapshotAbsent`, `rollbackWatermarkUnchanged`, and `appendRetryCommitted`. The run also passed the concurrent claim/takeover races (one acquired, one busy), stale-owner fencing, exact lease-expiry boundary, clock-regression guards, request-hash conflict, identical/changed snapshot handling, and process restart. Restart evidence: `runHistoryCount=8`, completed run restored, one snapshot restored, canonical HMM restored, snapshot hash verified, corrupted fingerprint rejected, schema versionchange succeeded, and both interrupted-run recovery paths acquired their leases. Focused coordinator/service Vitest suites were previously confirmed 25/25 and the production build completed successfully on the preceding revision. The final rerun verifies the browser harness after resolving its `__name` serialization issue by installing the esbuild-compatible helper in both browser contexts. This is deterministic IndexedDB transaction-abort simulation, not literal browser-process or OS power-loss testing. No GitHub Actions were run.


## P5 persisted run identity verification

The IndexedDB claim boundary now checks the persisted immutable queued identity against the incoming queued request when the stored request hash matches. It performs this check before the busy and terminal fast paths. This closes a gap where a structurally valid but modified persisted run identity could otherwise be returned by `claim()` without passing through the fingerprint recomputation performed by `getRun()` and `listRuns()`. A mismatch aborts the read/write transaction and fails closed. The durable browser harness creates a claimed run, changes its stored dataset region while leaving the request hash untouched, then confirms a subsequent claim using the original request is rejected. This is a targeted corruption regression; it does not replace cryptographic request-hash verification on history reads.

**Máy 2 verification (2026-11-30): PASS.** `npm ls vitest` reported `vitest@4.1.10`; the focused Coordinator, Service and Runtime suites passed 32/32 tests (16 + 9 + 7). `npm run build` completed TypeScript and Vite successfully (1,195 modules, 1.01 s); the >500 kB chunk advisory was non-fatal. `npm run test:mystic-number-lab:durable-browser` reported `MYSTIC_NUMBER_LAB_DURABLE_RUN_BROWSER=PASS`. The process-restart report explicitly confirmed both `corruptFingerprintRejected: true` and `corruptIdentityRejected: true`. The latter is a distinct regression: the persisted dataset region is modified while the reserved request hash is preserved, and the next matching claim is rejected. Concurrent first claims and expired takeovers each produced exactly one `acquired` and one `busy`; stale-owner fencing, exact-expiry and clock-regression checks, atomic append rollback/retry, snapshot integrity, restart recovery, canonical HMM restoration, snapshot hash verification, schema versionchange and both interrupted-run recovery paths also passed. No GitHub Actions were run.


## P5 artifact payload integrity at run-save boundary

The durable IndexedDB run-store `save()` boundary now verifies the actual persisted snapshot payload SHA-256 before it accepts a run transition that references artifacts. Metadata agreement alone (snapshot ID, run ID and stored content hash matching the artifact reference) is insufficient if a payload is tampered while retaining its hash field. Snapshot preflight reads and cryptographically verifies payloads outside the read/write transaction; the write transaction then rereads each record and compares it to the verified copy before committing the run update, preventing a check/use gap for concurrent record changes. If verification or comparison fails, the run update transaction aborts and the prior run state remains unchanged.

The durable browser harness adds an isolated regression that appends a valid artifact, changes only its persisted payload while retaining the original contentHash, and attempts to save the completed run. Expected output: `corruptArtifactPayloadRejected: true`; the run must remain `running`. **Máy 2 verification: PASS (2026-11-30).** The durable browser harness confirmed `corruptArtifactPayloadRejected: true`; the run remained in `running` state after the tampered payload was rejected. Focused Coordinator/Service/Runtime Vitest suites passed 33/33 tests and the TypeScript/Vite production build completed on the immediately preceding code revision. Later commits changed only browser-harness fixtures/assertions. No GitHub Actions were run.

## P5 idempotent snapshot replay integrity

The durable snapshot `append()` idempotency path now verifies the existing stored snapshot payload hash in a read-only preflight before entering the write transaction. It retains the verified detached record and compares the live IndexedDB record inside the transaction before advancing the lease timestamp watermark. Corrupted existing payloads, same-ID changed content, or a record changed/disappeared between preflight and transaction fail closed; verification failures do not advance the watermark. The browser harness adds an isolated corruption regression: after an existing snapshot is modified while its hash field is preserved, an identical retry must be rejected with a hash-mismatch error and the run must remain running. Expected result: `idempotentAppendCorruptionRejected: true`. **Máy 2 verification: PASS (2026-11-30).** The durable browser harness confirmed this rejection. Focused Coordinator/Service/Runtime Vitest suites passed 33/33 tests and the production build completed on the immediately preceding code revision; subsequent commits were harness-only corrections. No GitHub Actions were run.

Terminal replay verification now enforces a strict one-to-one correspondence between artifact references and persisted snapshots: each artifact ID must be unique, every reference must resolve to a snapshot with matching run ID/hash and a valid payload hash, and no unreferenced snapshot may remain. This closes the equal-count edge case where duplicated artifact references could mask an orphan snapshot. A coordinator test corrupts the terminal replay by duplicating one artifact reference while retaining the full snapshot set and expects rejection. **Máy 2 verification: PASS (2026-11-30).** Focused Coordinator/Service/Runtime Vitest suites passed 33/33 tests and the TypeScript/Vite production build completed on the immediately preceding code revision; the durable browser harness subsequently passed after harness-only fixes. No GitHub Actions were run.

## P5 terminal run-history snapshot integrity

Durable terminal run reads now enforce artifact/snapshot one-to-one integrity on both `getRun()` and paginated `listRuns()`. Each terminal record's snapshot set is loaded by run ID, each snapshot payload hash is verified, every artifact reference must resolve with a matching content hash, and no orphan snapshot may remain. This prevents run-history readers from presenting a terminal record as valid when coordinator replay would reject the same record. The browser regression creates a terminal run with an unreferenced snapshot and asserts that both `getRun()` and `listRuns()` fail closed (`orphanGetRejected`, `orphanHistoryRejected`). **Máy 2 verification: PASS (2026-11-30).** The final durable browser run reported `MYSTIC_NUMBER_LAB_DURABLE_RUN_BROWSER=PASS`, with both fields `true`. The process-restart report also confirmed `runHistoryCount=8`, `terminalStatus=completed`, corrupted fingerprint and identity rejection, snapshot hash verification, canonical HMM restoration, concurrent initial claims and expired takeovers each resolving to exactly one `acquired` and one `busy`, lease/clock guards, transaction abort and retry, and schema versionchange success. Focused Coordinator/Service/Runtime Vitest suites passed 33/33 tests and the TypeScript/Vite production build completed on the immediately preceding code revision; the later commits corrected only browser-harness fixture scope and assertions. No GitHub Actions were run.

## P5 append acknowledgement/readback failure recovery

`ResearchPipelineRunService.capture()` now registers the expected artifact reference as soon as the immutable snapshot record has been constructed, before calling `append()` or performing the post-append readback. This covers the ambiguous-commit case: IndexedDB may commit an append while the caller loses the acknowledgement, or a later readback may fail. If the service then attempts to publish a failed terminal run, the durable `save()` boundary verifies every referenced snapshot payload and identity before committing. A matching committed snapshot permits a consistent terminal record; a missing, mismatched, or corrupted snapshot causes the terminal update to fail closed, leaving the persisted run nonterminal and eligible for lease-based recovery rather than publishing a terminal run with an orphan snapshot.

A focused service regression simulates `append()` committing to the backing store and then throwing a lost-acknowledgement error, followed by a failed readback. It asserts that the failed run update still carries the artifact ID and content hash matching the committed snapshot. **Máy 2 verification pending** for the focused Coordinator/Service/Runtime Vitest suites, TypeScript/Vite production build, and durable-browser harness. No GitHub Actions were run.


## P5 append-only artifact ordering and latest Máy 2 checkpoint — 2026-11-30

### Append-only artifact ordering

The in-memory reference store and durable IndexedDB run store now enforce positional append-only history. Every previously persisted artifact must remain byte-equivalent at its original array index; adding new artifacts is allowed only after the existing prefix. Reordering `[A, B]` to `[B, A]`, even if both references remain present, is rejected with:
`Persisted experiment artifacts are append-only and must retain their original order.`

- `ExperimentRunStore.validateTransition()` enforces the invariant in the in-memory store.
- `IndexedDbExperimentPersistence.validateTransition()` enforces the same invariant at the durable write boundary.
- The coordinator unit regression rejects reordering followed by an append.
- The durable browser harness includes an isolated IndexedDB regression intended to expose `artifactOrderReorderingRejected: true`.

### Máy 2 verification — 2026-11-30

Owner-provided output from `T:\MysticOs Máy 2\ui\command-center`:

- Vitest 4.1.10.
- Coordinator, Service and Runtime focused suites: **3 files / 36 tests passed** (19 + 10 + 7). This includes the in-memory artifact-order regression.
- `npm run build`: TypeScript and Vite production build completed; 1,195 modules transformed; `built in 937ms`. The >500 kB chunk advisory is non-fatal.
- `npm run test:mystic-number-lab:durable-browser`: **FAIL**. Playwright evaluation rejected an IndexedDB snapshot append with `Run lease expired or was lost; stale worker cannot persist a snapshot.` The stack points to `IndexedDbExperimentPersistence.append()` (reported source line 482) and the harness callback, but does not identify the fixture/run stage.
- Since the harness terminated before its result summary, `artifactOrderReorderingRejected` remains **unverified** on this revision. Do not report durable browser PASS.

### Next diagnostic step

Add fixture-specific context around browser-harness append calls so a failure reports the logical stage, run ID, lease token identity (do not print secrets; a boolean/token label is sufficient), and supplied logical timestamp. Preserve the original error as the cause and do not relax lease validation. Then rerun only the durable browser command. The 36 unit tests and build need not be repeated unless production source code changes.

No GitHub Actions were run. This browser failure must not overwrite or invalidate the earlier PASS evidence for earlier revisions; keep revision-specific evidence separate.

## Máy 1 verification update — durable run persistence and artifact ordering (2026-11-30)

The owner supplied fresh local verification output from
`D:\\MysticOs-Máy 1\\ui\\command-center` after pulling the fixture corrections
for the artifact-order browser scenario.

- Durable browser verifier:
  `MYSTIC_NUMBER_LAB_DURABLE_RUN_BROWSER=PASS`.
- The report confirmed competing initial claims and expired-lease takeovers
  each resolved to one `acquired` and one `busy`; stale takeover renewal,
  exact-expiry renewal, clock rollback, non-canonical timestamps, and stale
  worker writes were rejected as expected.
- Exact-expiry takeover and forward-clock renewal succeeded.
- Snapshot append transaction abort was observed; the rolled-back snapshot
  remained absent, the lease watermark remained unchanged, and retry committed.
- Corrupt artifact payloads, corrupted idempotent append, changed snapshot
  content, stale-worker snapshot append, missing fences, mismatched run IDs,
  and artifact reordering were rejected.
- Request-hash canonicalization, identical snapshot append, and restart
  recovery passed. The completed run was restored with ten history records;
  the first bounded page contained one record; one runtime snapshot was
  restored and its hash verified. Orphan terminal history, corrupt identity
  and fingerprint, runtime use-after-close, and schema versionchange checks
  all passed.
- Focused Vitest suites:
  `ResearchPipelineRunCoordinator.test.ts` — 19/19 passed;
  `ResearchPipelineRunService.test.ts` — 10/10 passed;
  **2 files / 29 tests passed** (Vitest 4.1.10; 7.23 seconds).
- The user did not supply a production-build result for this exact revision;
  no build or GitHub Actions result is claimed here.

This verifies the durable browser harness and the two focused Coordinator /
Service unit-test files at the reported Máy 1 revision. It does not establish
that the complete Mystic Number Lab test suite or the production build passed.
The next P5 audit is run-history pagination under concurrent inserts,
terminal-history read consistency, and the explicit snapshot-retention policy.

## P5 cursor-based run-history pagination

The durable IndexedDB persistence adapter now exposes `listRunsPage({ limit, after })`
and the browser runtime exposes the same API. The existing `listRuns({ limit, offset })`
remains available for compatibility; callers that need stable traversal should use
the cursor API.

- Pages use the existing unique compound index `byCreatedAtAndRunId` in descending
  order. The exclusive cursor is the last returned `{ createdAt, runId }` pair.
- The next page opens an IndexedDB key range strictly below that compound key,
  avoiding offset shifts when newer records are inserted between page requests.
- The reader fetches at most `limit + 1` raw rows to determine whether a next page
  exists, then fingerprints and terminal-snapshot-verifies only the returned rows.
- Limits remain bounded to 1..500. Cursor timestamps must be canonical ISO strings
  and run IDs must be non-empty.
- Equal timestamps are disambiguated by `runId`; the browser regression seeds two
  runs with the same `createdAt`, reads one per page, inserts a newer run between
  requests, and verifies the second page continues at the other tied run without
  returning the newly inserted run.
- Cursor pagination is keyset pagination, not a database-wide snapshot transaction:
  it excludes records that sort newer than the cursor, but a separately inserted
  backdated record that sorts after the cursor may appear on a later page. Run
  creation timestamps are expected to reflect creation order.

**Verification pending on Máy 1.** The browser verifier has been extended with
`cursorPaginationStable`; rerun the durable browser command after pulling the
implementation and harness changes. No production build or full test suite is
claimed for this revision.

## P5 run-history read consistency contract

Each `listRunsPage({ limit, after })` call reads its selected run rows in one
IndexedDB readonly transaction. The returned run status and immutable identity
therefore reflect the rows observed by that transaction. Fingerprint hashing
and terminal snapshot-integrity verification happen after the run-row
transaction has completed. A run may legitimately transition from `running`
to a terminal state during that verification window; the page can still return
the earlier `running` row that it read. This is a valid point-in-time page
result, not a stale-write or lease-fencing failure.

A terminal transition and its run-row update are committed by the durable
store in one read/write transaction spanning the run and snapshot stores.
Terminal reads then verify the artifact-to-snapshot bijection and each
snapshot payload hash. Since snapshots are append-only and appends require an
active running lease, a successful terminal transition cannot legitimately
race a later snapshot append for that run.

The consistency guarantee is per page, not across an entire multi-page
traversal. A later page request may observe run statuses committed after an
earlier page was read. The compound cursor stabilizes traversal against newer
insertions; it does not provide a database-wide snapshot token or freeze
historical row values across requests. Consumers that require a single
cross-page historical snapshot need a separate versioned/exported snapshot
mechanism.

This section records the contract established by code-path review. A
deterministic browser concurrency regression for the read/transition window
is still pending; do not treat this documentation change as evidence that
such a race test has passed.

## P5 snapshot retention policy foundation

`research/SnapshotRetentionPolicy.ts` defines the versioned `mnl-snapshot-retention-v1` policy. The default is `retain-forever`: automatic deletion is disabled, and original evidence is not eligible for release without both a verified archive bundle and an explicit approval bound to the exact run and archive content hash.

`createSnapshotArchive()` builds a deterministic `mystic-number-lab-run-archive-v1` bundle containing the validated run, its snapshots sorted by `(createdAt, snapshotId)`, each snapshot's verified payload hash, and an archive-level SHA-256 hash. Terminal archives must preserve the exact artifact-to-snapshot bijection. `verifySnapshotArchive()` rechecks the archive hash, every snapshot payload hash, run identity, and terminal evidence mapping. Release authorization is limited to terminal runs.

Important boundary: this increment creates and verifies an in-memory archive object and validates a release-approval record. It does **not** write to an independent archive destination, authenticate the approver, delete originals, or prove that an archive has been durably stored outside the current browser profile. The owning application must provide those controls before any future destructive release workflow. No deletion API has been added.

Quota monitoring, browser storage estimates/warnings, export destination adapters, signed/authenticated approval records, and a crash-safe two-phase archive/release protocol remain future work. Until those exist, the safe operational action is to retain the original run and snapshots indefinitely.


## P5 snapshot retention — Máy 1 verification (2026-11-30)

Owner-provided output from `D:\\MysticOs-Máy 1\\ui\\command-center` after fast-forwarding `main` to `6c5e7184def48b039ca7c6af09b86bc718c3a338`:

- `npm ls vitest` / Vitest runner output identified Vitest **4.1.10**.
- `SnapshotRetentionPolicy.test.ts`: **1 file / 4 tests passed**. The four cases covered indefinite-retention defaults and unsafe-policy rejection; content-hashed archive creation/verification; payload-corruption and terminal-evidence-omission rejection; and explicit approval bound to the verified archive and exact run.
- `npm run build`: TypeScript project build and Vite production build completed successfully; 1,195 modules transformed; Vite reported `built in 2.28s`.
- Vite emitted a non-fatal advisory for chunks larger than 500 kB. This did not prevent the build from completing.
- No full research-suite result, durable external archive write, authenticated approver, deletion operation, or GitHub Actions result is claimed by this checkpoint.

This verifies the focused retention-policy foundation and production build on Máy 1 at the stated revision. The retention implementation remains non-destructive: default retention is indefinite, automatic deletion is disabled, and the archive is currently an in-memory object. Do not add or invoke deletion until independent durable archive storage, authenticated approval, quota handling, and crash-safe archive/release are implemented and verified.
