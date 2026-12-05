# Mystic Number Lab

Statistics-first research foundation for multiple lottery types and regions.

## Phase 1 status
- Versioned TypeScript domain contracts are defined in `contracts/`.
- Pure runtime validators are defined in `validation/`.
- Dataset identity computes a canonical SHA-256 fingerprint, sorts draw records chronologically and preserves the number order within each draw.
- MN-01..MN-15 metadata is defined in `skills/` and adapts to MysticOS AgentSkill metadata.
- Skill descriptors are documentation-only and deliberately map to `SUSPENDED` until executable implementations exist.
- No production UI, data provider, persistence, scheduler or API is connected.

## Regional lottery foundation
- Regional result contracts cover the North, Central and South regions.
- Definitions are scoped by issuer, issuance/series, version and inclusive effective dates; each carries source-record provenance and a content hash.
- Definitions explicitly describe prize tiers, exact digit length, result cardinality, region and station policy.
- Draws preserve published prize values as digit strings; leading zeroes are significant and must not be discarded.
- Multi-station draws require a station identity.
- Regional definition validation checks issuer and issuance identifiers, effective-date validity/range, HTTPS source links, source-record evidence, schema, region, station policy, prize-tier uniqueness, digit lengths and result cardinalities.
- Regional draw validation checks exact lottery, issuer, issuance, region and definition-version identity; it also enforces the definition's effective date range, prize-tier cardinality, unique result identifiers and ordinals, source provenance and import timestamps.
- `registry/RegionalLotteryDefinitionRegistry.ts` validates registry entries, rejects overlapping effective periods for the same issuer/issuance/region identity, and resolves exactly one definition for a requested draw date.
- Two-digit projections are derived from original prize values without mutating source draws.
- This foundation does not yet encode official production schedules or prize-tier catalogues. Those must be researched and reviewed against authoritative sources before ingestion is enabled.

## Lottery source evidence
- `LotterySourceEvidenceRecord` models a captured source snapshot independently from the lottery definition that cites it.
- Each snapshot records publisher identity, authority class, source URL, exact-byte SHA-256, retrieval timestamp, optional publication timestamp, optional effective dates, media type and language.
- Retrieval timestamps require an explicit timezone; content hashes use `sha256:` plus 64 lowercase hexadecimal characters.
- `validateLotterySourceEvidence` rejects invalid metadata, non-HTTPS links, malformed hashes, timezone-naive timestamps and invalid effective-date ranges.
- `registry/LotterySourceEvidenceRegistry.ts` rejects duplicate immutable snapshot identities and resolves an exact source snapshot, optionally requiring an exact content hash.
- Evidence records are immutable snapshots: a changed source document must be captured as a new sourceRecordId rather than overwriting prior evidence.
- Authority classes distinguish regulators, official issuers, official regional councils and secondary sources. Secondary sources must never silently substitute for official evidence.
- The current registry is pure in-memory TypeScript. It does not fetch, archive, hash, or persist external documents; those responsibilities belong to a future controlled ingestion service.

## Validation
A lottery definition is explicit and versioned by lottery type, issuer, issuance/series and region. Registry resolution uses the draw's local date and rejects missing, invalid or overlapping definitions. Existing generic draw validation requires an exact definition match, zoned ISO timestamps, exact draw cardinality, safe integer values, in-range numbers, duplicate-policy compliance and source provenance. Regional draw validation uses digit strings to preserve the exact published result. Validation returns structured issue codes and does not mutate source records.

Research requests must resolve to exactly one definition, identify a dataset version, include methods and use a date range that does not extend beyond `analysisAsOf`.

## Statistical integrity
Frequency is descriptive, not predictive evidence. Reports must state assumptions, sample sizes, baselines, uncertainty and limitations. Use chronological validation, prevent leakage and correct multiple comparisons. `no_edge_detected` and `inconclusive` remain valid outcomes.

## Backend boundary
The feature is currently transport-neutral TypeScript. Backend selection remains deferred until representative workloads are benchmarked and deployment/security requirements are reviewed. Do not add a production route or Python service as part of this foundation.

## Issuer and station catalogue
- `LotteryIssuerCatalogueEntry` models a legal issuer identity, supported regions and inclusive effective dates.
- `LotteryStationCatalogueEntry` models a station under an exact issuer and region, with the Vietnam timezone and inclusive effective dates.
- Every issuer and station entry must cite one or more immutable source evidence snapshots by source ID, record ID and SHA-256 content hash.
- Validators reject malformed identities, unsupported regions, duplicate evidence references, missing evidence, invalid date ranges and unsupported station timezones.
- Registries reject overlapping effective versions for the same issuer identity or station/issuer/region identity, while allowing adjacent effective periods.
- Resolvers require exact issuer/station identity and draw date; they do not infer issuer or station names from region or weekday.
- Catalogue fixtures in tests are synthetic examples only, not real-world issuer/station assertions. Production catalogue records must be populated only after official source evidence has been captured and reviewed.
- `validateLotteryIssuerStationEvidenceIntegrity` validates issuer/station catalogues against the source evidence registry: every reference must resolve by exact source ID and snapshot ID, its SHA-256 must match exactly, and secondary sources are rejected as sole catalogue evidence.
- The integrity check is pure and in-memory. It verifies registry references and declared authority class; it does not independently authenticate publishers, fetch or re-hash source bytes, discover official issuers, or ingest schedules. Those remain responsibilities of a future controlled ingestion and review process.

## Controlled evidence capture requests
- `LotteryEvidenceCaptureRequest` is a versioned, reviewable request to capture a named HTTPS source for a specific issuer, station or regional definition.
- Requests record publisher identity, declared authority class, requester, offset-aware request time, purpose and expected media types.
- Validation rejects malformed identities, unsupported authority/target classes, credential-bearing or non-HTTPS URLs, invalid timestamps, empty purposes and malformed or duplicate media types.
- A capture request is not evidence: it does not fetch a document, authenticate a publisher, compute a content hash, or add a snapshot to the evidence registry. A future controlled capture worker must preserve exact bytes, calculate SHA-256, record retrieval metadata and route the snapshot for independent review before catalogue use.

## Evidence capture manifest foundation
- `LotteryEvidenceCaptureManifest` defines an immutable receipt for a successful source capture attempt, including request linkage, immutable snapshot identity, requested/final URLs, ordered redirects, capture time, HTTP status, media type, exact byte length, SHA-256, optional HTTP validators, worker version and capture-policy version.
- The manifest validator rejects non-HTTPS URLs, embedded credentials, redirect chains longer than five hops, inconsistent final URLs, non-2xx responses, malformed hashes, invalid byte lengths and timezone-naive timestamps.
- Every new manifest is fixed to `pending_review`; a capture receipt is not approval to use the source as official evidence. `declaredAuthority` remains an unverified claim until publisher identity and authority are independently reviewed.
- This is a metadata contract and pure validator only. It does not perform HTTP requests, DNS resolution, private-address/SSRF checks, redirect enforcement, byte capture, digest recomputation, immutable storage or publisher authentication. Those controls must be implemented in a server-side worker before production ingestion is enabled.
- The manifest validator checks metadata consistency, not whether the supplied SHA-256 matches the original response bytes. The worker must compute the digest directly from the exact bytes it stores, and an independent verification step must recompute it before evidence is accepted.
- `validateLotteryEvidenceCapturePair` binds each successful manifest to its exact validated request: request/source/publisher/declared-authority/requested-URL identities must match, and the returned media type must have been explicitly allowed by the request.


## Controlled evidence capture worker — first server-side slice
- A Node.js worker orchestration core now lives in `tools/mystic-lottery-evidence-capture/`.
- It validates the request, calls an injected transport with explicit byte/redirect/timeout limits, recomputes SHA-256 from the exact returned bytes, validates the request/manifest pair, writes through an injected immutable-store interface and appends an audit event.
- Synthetic unit tests use in-memory fakes; they do not access external websites or claim any publisher is authentic.
- The worker is not yet a runnable service: no live HTTP transport, DNS/IP pinning implementation, production object store, durable audit sink, route, scheduler or UI is connected. Those must be completed and security-tested before live capture is enabled.
- Captured manifests remain `pending_review`. A stored object is not approved evidence and must not populate issuer/station catalogues until independent publisher and source review is complete.

## Current P5 research runtime status

- P5.8.2 durable browser run persistence and runtime lifecycle hardening is locally verified on Máy 2. The verification record, exact browser assertions and remaining integration boundary are documented in `research/RESEARCH_RUN_PERSISTENCE.md`.
- P5 persisted run identity verification is also verified on Máy 2 (2026-11-30): focused coordinator/service/runtime tests passed 32/32, production build succeeded, and the durable browser harness passed both corrupted-fingerprint and corrupted-identity rejection checks. Full evidence is recorded in `research/RESEARCH_RUN_PERSISTENCE.md`.
- The runtime composes durable IndexedDB run/snapshot stores, the run coordinator and the P3/P4 orchestration contract. It is explicitly created and closed by its owner; it is not automatically started at application boot.
- Production execution requires a consensus-bearing dataset, concrete P3/P4 adapters, a pipeline version and a complete, content-hashed adapter provenance manifest.
- The current repository exposes the adapter interface and algorithm modules, but the production adapter implementations/registry and an owning application workflow have not yet been established. Test adapters are fixtures only and must not be promoted as production implementations.
- Do not enable automatic execution or invent adapters, dataset records, issuer catalogues or UI routes. The next implementation slice must map existing research algorithms to the five adapter roles, define deterministic inputs/outputs and provenance, and verify that the dataset is derived from the approved consensus gate before connecting an application owner.
- The role-by-role implementation map, blockers, acceptance criteria and staged order are documented in [`research/PRODUCTION_ADAPTER_BINDING.md`](./research/PRODUCTION_ADAPTER_BINDING.md).
- P5.8.4 implementation in progress: `createConsensusRegionalResearchContext` binds the complete hashed consensus batch to an explicit regional definition, issuer/station catalogues with immutable source-evidence references, station/tier set, method, observation projection and eligible-draw window. It resolves issuer/station identity on each draw date, verifies a clean consensus batch, per-draw source provenance, projected tier cardinalities, chronological uniqueness and dataset digest; it returns immutable context/configuration/definition/catalogue/evidence hashes. It does not rebuild missing issuer/source fields or create `RegionalLotteryDraw` records. This bridge is regional-only because the consensus gate emits station/tier observations; generic numeric research remains on the existing generic eligibility path. Máy 2 verification is pending.

### P5.8.3 implementation progress

- Observation projection decision: build independent chronological categorical streams for each `(stationId, tierId)`, preserving the consensus gate's within-draw order and leading zeroes; never merge tiers or stations. Implemented by `research/ConsensusTierSeries.ts`. Ambiguous multiple draws for one station/date fail closed. Existing Gaussian HMM remains incompatible with raw categorical tokens until a categorical HMM or explicitly justified numeric encoding is selected.


- Máy 2 verification update: deterministic provenance + consensus dataset targeted tests passed (2 files / 14 tests); TypeScript/Vite production build succeeded with 1,195 modules and a non-fatal >500 kB chunk warning. Detailed evidence and adapter-reference compatibility review are recorded in `research/RESEARCH_RUN_PERSISTENCE.md`.
- Reviewed the supplied HMM/Null Model adapter design. It is not yet safe to copy directly: current consensus datasets expose tier-keyed categorical results rather than a numeric `series`, HMM fit requires explicit initial parameters, and existing null samplers use XorShift32 internally rather than the proposed Mulberry32 callback. Production adapters must make the observation projection, initialization and actual PRNG algorithm explicit and versioned.


- Added `createConsensusResearchDataset` as the deterministic, immutable boundary from a completed `CrossSourceConsensusGate` batch into the research pipeline dataset contract.
- The builder hashes the complete consensus batch (including quarantined records and source provenance), checks summary reconciliation and composite draw identity uniqueness, and preserves the orchestrator's fail-closed handling of pending/disputed draws.
- Added focused unit coverage and exported the builder from the research barrel.

- Added deterministic provenance primitives: role/sub-surrogate seed derivation, Mulberry32/SFC32 PRNGs, canonical SHA-256 hashing, adapter-version hashes, pipeline request hashes and immutable `AdapterProvenance`; the PRNG factory rejects unknown algorithm identifiers rather than silently falling back to SFC32. A deterministic pipeline provenance envelope now binds the five adapter roles to the consensus dataset and pipeline version. The production runtime recomputes and verifies this envelope before execution; the coordinator includes its `pipelineRequestHash` in the run reservation fingerprint; each stage snapshot carries the matching role-specific adapter provenance and pipeline hash. This is provenance wiring, not implementation of the five production adapters.
- This is an integration foundation, not completion of the five production adapters. Production adapter mapping, P4 evidence configuration and an application-owned lifecycle remain unimplemented and must be based on verified domain inputs rather than defaults or synthetic fixtures.
## Tier-isolated categorical HMM — P5.8.3
- Confirmed observation semantics: one chronological sequence per station and prize tier; never merge tiers or stations.
- Two-digit results are categorical symbols 00–99. Leading zeroes are preserved and values are never coerced to numeric measurements.
- `research/CategoricalHMM.ts` provides versioned forward-backward inference and deterministic Viterbi decoding using explicit caller-supplied initial, transition and 100-symbol emission distributions. V2 preserves exact zero probabilities as impossible transitions/emissions; Viterbi rejects sequences with no valid hidden-state path.
- Hidden-state count, initialization, priors and Baum-Welch training policy are intentionally not guessed. The current code is an inference/decoding foundation, not a fitted production adapter.
- Máy 2 verification (2026-11-30): `ConsensusTierSeries.test.ts` and `CategoricalHMM.test.ts` passed (2 files / 10 tests); `npm run build` completed TypeScript and Vite production builds (1,195 modules). Vite reported a non-fatal >500 kB chunk-size advisory. Detailed local evidence is recorded in `research/RESEARCH_RUN_PERSISTENCE.md`.
- Follow-up correctness fix: Viterbi no longer replaces zero probabilities with a tiny positive floor; impossible state paths are rejected. Algorithm version is now `categorical-hmm-forward-viterbi-v2`. The added regression test is pending Máy 2 verification.

- Máy 2 verification update (2026-11-30): after strict deterministic PRNG factory validation, the targeted suite passed **3 files / 21 tests** (DeterministicResearch 10, CategoricalHMM 5, ConsensusTierSeries 6). `npm run build` completed TypeScript and Vite production builds successfully (1,195 modules; Vite reported `built in 953ms`). The >500 kB chunk advisory is non-fatal. This verifies these three focused foundations and the production build, not production adapter fitting or full runtime integration.

- Deterministic pipeline provenance integration (P5.8.3) is implemented on `main`: the run contract stores a dataset-bound, role-keyed provenance envelope; the runtime requires and recomputes it for all five adapter roles; the coordinator binds the verified pipeline request hash into replay identity; and stage snapshots preserve their adapter-specific provenance. Focused Máy 2 verification is pending for this integration revision.
## Canonical categorical HMM snapshot representation — P5.8.3

- Added `research/CategoricalHMMCanonicalization.ts` with the versioned contract `categorical-hmm-state-canonicalization-v1`. It creates a detached canonical snapshot representation and does not mutate the raw inference/fitting parameters.
- Hidden-state ordering uses fixed-point descriptor keys. Expected-symbol ordering is opt-in through an explicit `symbolValues` mapping; the default treats symbols 00–99 as categorical labels and does not assume numeric/ordinal meaning. Entropy, quantized emission rows and initial probability form subsequent descriptor keys.
- States tied on those descriptors are resolved by enumerating their tied permutations and selecting the lexicographically smallest complete transition/inference representation. The search has a fixed one-million-candidate budget and fails closed if exceeded; it never silently falls back to input state indexes. This bounded exact tie search is intended for small residual tie groups, not arbitrary large symmetric HMMs.
- The selected permutation is applied consistently to the initial vector, both axes of the transition matrix, emission rows, every filtered/posterior time row, and Viterbi state labels using the inverse permutation. Observation-symbol columns are never permuted.
- Snapshot distributions use largest-remainder fixed-point quantization at 10 decimal places, preserving an exact integer-unit sum of 10^10 for every probability vector/row. Raw inference parameters are not rounded. The returned `sigma` and `inverseSigma` are diagnostic index maps and MUST NOT be included in the hashed model payload; symmetric models can have multiple equivalent maps while their canonical payload is identical.
- This is a snapshot canonicalization contract, not an EM/Baum–Welch fitter. It cannot make genuinely different fitted parameters, different likelihood optima or nondeterministic reductions identical. The fitting/reduction algorithm and numeric environment still need deterministic specifications.
- Focused permutation-invariance, structural-tie, categorical-symbol, quantization and validation tests have been added. The quantization regression reconstructs integer units and asserts their exact sum; it also verifies that canonical parameter vectors and nested matrices are deeply frozen. **Máy 2 verification: 8 test files / 65 tests passed; `npm run build` completed successfully (TypeScript + Vite, 1195 modules, 961 ms).** Vite emitted the existing non-fatal warning for chunks larger than 500 kB. No GitHub Actions were run.


## P5 snapshot-hash integration

The P3 measurement capture canonicalizes `measurements.hmm` **before** `hashExperimentSnapshotPayload` when the HMM snapshot explicitly declares `algorithm: "categorical-hmm-forward-viterbi-v2"`. That versioned adapter snapshot must provide `parameters` and may provide `filteredProbabilities`, `posteriorProbabilities`, and `statePath`. The canonicalization version is included in the hashed HMM payload; diagnostic `sigma` and `inverseSigma` are omitted. Opaque/legacy HMM values without the exact algorithm discriminator are preserved unchanged and are not covered by the permutation-invariance guarantee. A declared categorical-HMM snapshot with missing or invalid parameters fails closed before the P3 snapshot is appended. CSI/TIR values and P4 stage payloads are not transformed.

An integration regression compares two state-permuted categorical-HMM outputs through the real P3 snapshot service **with deterministic provenance enabled**, matching the production run path, and requires identical `contentHash` values. It also checks metadata preservation, exclusion of diagnostic permutations, and fail-closed behavior for malformed declared HMM snapshots. The provenance envelope is merged onto the already-canonicalized payload so it cannot overwrite the canonical HMM projection. **Máy 2 verification: 4 focused test files / 30 tests passed; `npm run build` completed successfully (TypeScript + Vite, 1195 modules, 1.02 s).** Vite emitted the existing non-fatal warning for chunks larger than 500 kB. No GitHub Actions were run.

## P5 canonical snapshot stability checks

The service-level hash regression now covers repeatability for identical HMM output, sensitivity to a meaningful emission-probability change, and sensitivity to retained HMM metadata changes. The durable browser harness stores a canonical categorical-HMM P3 payload in IndexedDB, closes and reopens the browser context, and verifies the recovered payload's canonicalization version, retained metadata, and recomputed content hash. **Máy 2 verification: PASS (2026-11-30).** `ResearchPipelineRunCoordinator.test.ts` and `ResearchPipelineRunService.test.ts` passed 23/23 tests (14 + 9). `npm run build` completed TypeScript and Vite successfully (1,195 modules, 938 ms); the >500 kB chunk advisory was non-fatal. `npm run test:mystic-number-lab:durable-browser` reported `MYSTIC_NUMBER_LAB_DURABLE_RUN_BROWSER=PASS`, including restart recovery, canonical HMM restoration, and snapshot hash verification. No GitHub Actions were run. Run the focused service/canonicalization tests, `npm run build`, and `npm run test:mystic-number-lab:durable-browser`.

The first browser-harness attempt reached Playwright evaluation but failed because the `tsx`-transformed callback referenced an esbuild `__name` helper unavailable in the page context. The harness now builds the emission rows inline inside the browser callback, removing that external helper dependency. **Durable browser verification: PASS on Máy 2.** `MYSTIC_NUMBER_LAB_DURABLE_RUN_BROWSER=PASS`; terminal status `completed`; IndexedDB process restart restored the canonical HMM snapshot (`canonicalHmmRestored: true`) and verified its payload hash (`snapshotHashVerified: true`). Lease fencing, stale-worker rejection, corruption detection, schema upgrade, history recovery, and pre-/post-snapshot lease recovery checks also passed.

## P5 resume and worker-takeover integrity

Coordinator regressions now pin the immutable P3 snapshot across an expired-lease recovery: the recovered run must reuse the exact committed snapshot payload and content hash, and its artifact reference must retain that hash. A second regression deliberately changes the recomputed P3 output after takeover and requires the run to fail closed while the original committed snapshot remains byte-for-byte unchanged. These tests cover resume idempotency and changed-output rejection at the coordinator/service boundary. **Máy 2 verification: PASS** in the subsequent 12-test coordinator run.

A further coordinator race regression pauses the original worker inside P3 computation until its lease expires, lets a replacement worker take over and complete all stages, then releases the stale computation. The stale worker must fail its lease-fenced pre-snapshot renewal and cannot append snapshots or overwrite the completed run record. **Máy 2 verification: PASS (2026-11-30).** The coordinator and service suites passed 21/21 tests (12 + 9); the TypeScript/Vite production build succeeded (1,195 modules, 1.28 s); and the durable browser harness passed, including lease fencing and canonical HMM restoration/hash verification. The >500 kB chunk advisory was non-fatal. No GitHub Actions were run.


## P5 terminal artifact-history integrity

Terminal replay now verifies the persisted run record against its immutable snapshot history before returning a cached completed/partial/failed result. The coordinator requires a one-to-one count between artifact references and snapshots, rejects duplicate or cross-run snapshots, matches every artifact ID and content hash, and recomputes each snapshot payload SHA-256. A missing snapshot, mismatched reference, or corrupted payload fails closed rather than returning a seemingly valid terminal run. This check applies to terminal replay; interrupted nonterminal runs retain the ability to recover a snapshot committed just before a worker failure. **Máy 2 verification: PASS (2026-11-30).** Focused Vitest suites passed 23/23 tests (Coordinator 14, Service 9). `npm run build` completed TypeScript and Vite successfully (1,195 modules, 969 ms); the >500 kB chunk advisory was non-fatal. `npm run test:mystic-number-lab:durable-browser` reported `MYSTIC_NUMBER_LAB_DURABLE_RUN_BROWSER=PASS`, and `concurrentInitialClaims` was exactly `["acquired", "busy"]` across two independent IndexedDB connections. Restart recovery, canonical HMM restoration, and snapshot hash verification also passed. No GitHub Actions were run.


## P5 concurrent initial durable claim race

The browser persistence harness now opens two independent `IndexedDbExperimentRunStore` connections and races their first `claim` calls for the same previously unseen `runId` and request fingerprint. The invariant is exactly one `acquired` lease and one `busy` result; two acquisitions or two initial records are a failure. This exercises the cross-connection IndexedDB transaction boundary rather than sequential contention. **Local Máy 2 verification pending; first harness run exposed a scope bug fixed in `1257e3da`.**


### Concurrent expired-lease takeover

The durable browser harness now seeds an expired lease, then races two independent IndexedDB connections to take it over. Exactly one replacement must acquire the lease and the other must receive `busy`. The former owner is then required to fail lease renewal, while the winning replacement must successfully renew its new lease. This verifies single-winner takeover and immediate fencing of the previous owner across independent connections. **Máy 2 verification: PASS (2026-11-30).** Focused Vitest suites passed 23/23 tests (Coordinator 14, Service 9). `npm run build` completed TypeScript and Vite successfully (1,195 modules, 982 ms); the >500 kB chunk advisory was non-fatal. `npm run test:mystic-number-lab:durable-browser` reported `MYSTIC_NUMBER_LAB_DURABLE_RUN_BROWSER=PASS`. The concurrent expired-lease race returned exactly `["acquired", "busy"]`; the expired original owner was rejected on renewal (`staleTakeoverRenewRejected: true`), and the winning replacement successfully renewed. Concurrent first claims also returned `["acquired", "busy"]`. Existing fencing, snapshot integrity, restart recovery, canonical HMM restoration, and snapshot hash verification all remained PASS. No GitHub Actions were run. No GitHub Actions were run.


- P5 artifact payload integrity at run-save boundary: `IndexedDbExperimentRunStore.save()` now verifies each persisted artifact payload hash and rereads/compares the verified record within the write transaction before committing the run transition. Browser harness regression corrupts payload but preserves hash metadata; expected `corruptArtifactPayloadRejected: true` and the run remains `running`. **Máy 2 verification: PASS (2026-11-30).** Durable browser harness confirmed `corruptArtifactPayloadRejected=true`; focused 33-test suites and production build passed on the preceding code revision. Details: `research/RESEARCH_RUN_PERSISTENCE.md`. No GitHub Actions were run.

- P5 idempotent snapshot replay integrity: append preflight now verifies an existing snapshot's payload hash before the write transaction and rechecks the record against the verified copy before advancing the lease watermark. Corruption or check/use changes fail closed; the browser harness expects `idempotentAppendCorruptionRejected: true`. **Máy 2 verification: PASS (2026-11-30).** Durable browser harness confirmed `idempotentAppendCorruptionRejected=true`; focused 33-test suites and production build passed on the preceding code revision. Details: `research/RESEARCH_RUN_PERSISTENCE.md`. No GitHub Actions were run.

- P5 terminal recovery artifact/snapshot bijection: terminal replay integrity now rejects duplicate artifact IDs and orphan snapshots, requiring a one-to-one mapping after count, identity, hash, and payload checks. Coordinator regression injects duplicate reference with unchanged snapshot set and expects rejection. **Máy 2 verification: PASS (2026-11-30).** Coordinator regression and durable browser harness passed; focused 33-test suites and production build passed on the preceding code revision. No GitHub Actions were run.

- P5 terminal run-history integrity: durable `getRun()` and paginated `listRuns()` now verify terminal artifact/snapshot bijection and payload hashes before returning records. Browser harness creates an orphan snapshot for a terminal run and expects both read paths to reject it (`orphanGetRejected`, `orphanHistoryRejected`). **Máy 2 verification: PASS (2026-11-30).** Durable browser harness confirmed `orphanGetRejected=true` and `orphanHistoryRejected=true`; focused 33-test suites and production build passed on the preceding code revision. No GitHub Actions were run.

- P5 append acknowledgement/readback failure recovery: the run service records the expected artifact reference before append/readback can fail. This ensures the durable run-save boundary either verifies the committed snapshot or rejects the terminal transition, avoiding a terminal run with an orphan snapshot and preserving interrupted-run recovery. A focused regression simulates append commit followed by lost acknowledgement and readback failure. Máy 2 verification pending. Details: `research/RESEARCH_RUN_PERSISTENCE.md`. No GitHub Actions were run.

## P5 snapshot retention foundation

- Added a versioned retention policy defaulting to indefinite evidence preservation; automatic deletion is disabled.
- Added deterministic archive bundle creation and verification with per-snapshot payload hashes, archive-level SHA-256, and terminal artifact/snapshot bijection checks.
- Release authorization requires an explicit approval bound to the exact terminal run and verified archive hash. This is a validation gate only; it does not delete records.
- Independent durable archive storage, approver authentication, quota monitoring/warnings, and crash-safe archive/release orchestration are not implemented. Original evidence must remain in place.


## P5 snapshot retention — Máy 1 verification (2026-11-30)

- Commit under verification: `6c5e7184def48b039ca7c6af09b86bc718c3a338`.
- Owner-reported focused verification on Máy 1: `SnapshotRetentionPolicy.test.ts` passed **1 file / 4 tests**.
- `npm run build` completed TypeScript and Vite production builds successfully (1,195 modules; Vite built in 2.28s).
- Vite emitted the existing non-fatal advisory for chunks larger than 500 kB.
- This verifies the retention-policy foundation and production build at the reported revision; it does not verify the full Mystic Number Lab suite, durable external archive storage, approver authentication, or any deletion/release workflow.
- No GitHub Actions were run.

## Forward-looking probability prediction architecture

The future probability-prediction track is hypothesis-driven and distinct from P3 descriptive/structural measurements. It will emit a normalized distribution over an explicitly defined candidate universe rather than treating a short ranked list as a calibrated forecast. A 00–99 vector is appropriate only for an event whose validated definition has exactly that universe.

Every forecast model must be compared on matched chronological out-of-sample origins with a mandatory, explicitly specified baseline. Uniform probability is not assumed unless equiprobability is justified. Forecast evaluation is expected to include log-loss, Brier score, calibration, paired loss comparisons with justified dependence assumptions, and complete multiple-testing accounting. Ensemble weights and conformal calibration must not use the final holdout.

Existing P3 measurement adapters and P4 null/walk-forward/conformal validation roles are not a completed forecast adapter API. In particular, runNullValidation is a statistical null/surrogate test stage, not a forecast-producing Null Model. See:
- [Phase 3 design — Section 10](../../../docs/superpowers/specs/2026-11-29-mystic-number-lab-phase-3-design.md) for the target architecture and scientific boundaries.
- [Phase 4 plan — forecast evaluation requirements](../../../docs/superpowers/plans/2026-11-29-mystic-number-lab-phase-4.md) for scoring, calibration and statistical testing.
- [Production Adapter Binding](./research/PRODUCTION_ADAPTER_BINDING.md) for the current interfaces, gaps and future adapter roles.

This is a documentation-level target only. No forecast-distribution adapter, baseline model, ensemble, conformal coverage guarantee or production prediction workflow is claimed implemented by this note. Existing lottery outcomes remain uncertain; no_edge_detected and inconclusive are valid results.
