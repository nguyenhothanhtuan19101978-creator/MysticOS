# P5.DO.3c.28 — Recovery Acceptance & Operational Safety Gate

Date: 2026-12-06
Branch: `main`
Baseline commit reviewed: `4bfee5c1f207a659e4ecb236f1aa814979fb0505`
Parent design: `P5_DO_3c_27_INDEPENDENT_RECOVERY_ANCHOR_DESIGN.md`
Status: **IN PROGRESS — LOCAL SYNTHETIC ACCEPTANCE / OPERATIONAL SAFETY GATE; PRODUCTION BLOCKED**

## 1. Objective and decision boundary

Define the acceptance evidence and operator response required for the XOSOMB recovery activation control plane before any operational use is considered.

This milestone preserves the previously agreed Recovery Acceptance & Operational Safety Gate scope and continues the linear milestone sequence after P5.DO.3c.27. It does not renumber, replace, or rewrite earlier milestones.

The gate covers:

- Acceptance of the existing recovery orchestrator, activation pointer, provider-owned target-pair registry/resolver, and opt-in Worker runtime as one local synthetic control plane.
- Explicit operator handling for `ambiguous-commit`, `committed-but-unresolvable`, CAS conflict, restore abandonment, and startup `recovery-required`.
- A fail-closed operational procedure that preserves source and candidate evidence and never performs blind rollback, pointer replacement, or automatic deletion.
- A reproducible Machine 2 verification record and a clear separation between locally verified behavior and external/production claims.

**This is not production approval.** It does not authorize production activation, live capture, scheduler/endpoint wiring, research ingestion, cloud account or destination creation, external transfer, billing, production-key use, or changes to signing-key custody.

## 2. Baseline and evidence provenance

The reviewed `main` baseline is commit:

`4bfee5c1f207a659e4ecb236f1aa814979fb0505`

The baseline was read from `main`; no source implementation files were changed for this milestone. The commit title is `test(xosomb): stabilize pre-commit crash recovery test`; it must not be represented as the commit that introduced the entire recovery implementation.

Machine 2 evidence supplied for this baseline:

| Verification | Reported result | Scope |
|---|---:|---|
| Complete `tools/mystic-lottery-evidence-capture` Vitest folder | 35 files / 313 tests passed | Local module regression |
| Focused recovery cluster | 4 files / 53 tests passed | Orchestrator, activation store, Worker runtime, activation gate |
| `tsc -p tsconfig.lottery-worker.json --noEmit` | Passed; no diagnostics | Lottery worker TypeScript project |
| Git status | `main...origin/main`; HEAD and origin/main both `4bfee5c1...` | Tracked tree clean; one untracked Machine 2 backup preserved |

These are operator-supplied Machine 2 results, not a fresh execution by this document update. The untracked file `LotteryEvidenceCaptureWorker.test.ts.machine2-backup` is a local Machine 2 backup and is not part of this repository commit. Preserve it; do not stage, modify, or delete it.

## 3. Verified local control-plane behavior

The source review confirms the following implementation boundaries on the baseline:

1. **Preflight:** the orchestrator canonicalizes and verifies the supplied recovery snapshot and signed anchor before allocating a target pair. It validates the current activation pointer and rejects malformed state.
2. **Fresh pair:** the factory issues a new pair identity and distinct audit/archive store IDs. The orchestrator checks factory provenance, readiness, identity shape, and empty audit/outbox/archive state.
3. **Restore and read-back:** restore is performed only into the fresh pair. The orchestrator re-exports both stores, rebuilds the canonical snapshot, requires exact serialized-byte equality, and verifies signed trust again.
4. **Registry before promotion:** the exact factory-issued pair is registered before the activation pointer can be promoted. The resolver maps both store IDs together through provider-owned local registry state; the pointer does not supply an arbitrary filesystem path.
5. **CAS and exact read-back:** promotion uses generation compare-and-swap. A lost response is accepted only when a read-back exactly matches the intended pointer. The activation path does not issue a second CAS as a blind retry.
6. **Post-promotion resolution:** candidate handles are closed before fresh resolution. The orchestrator verifies the pointer, exact pair identity, current snapshot trust, and (for the promotion request) exact requested snapshot bytes.
7. **Startup gate:** `resolveCurrent()` rejects missing/malformed/untrusted/unresolvable pointer state. It does not fall back to an older target pair.
8. **Opt-in Worker runtime:** the runtime is explicitly constructed; existing Worker construction is not silently redirected. Startup resolves the authoritative pointer before creating a Worker. Refresh is caller-driven, not scheduled. Generation leases prevent closing a pair while captures are in flight.
9. **Drain safety:** the default drain timeout is 5000 ms. A timeout reports pending drain and does not force-close a busy pair. A retired pair is closed only after its final lease releases.

These are local code and synthetic-test properties. The target-pair registry and SQLite activation pointer are local mutable state. They are not an externally administered monotonic authority, independent custody, WORM storage, or proof of power-loss durability.

## 4. Operator safety invariants

These invariants are mandatory for every recovery incident:

- **Freeze admission first.** Stop admitting new capture work through the relevant operational control. Do not start or refresh a Worker while the authoritative pointer or target pair is ambiguous or untrusted.
- **Never guess the active generation.** The authoritative pointer is the only activation selector. Do not choose a pair by directory timestamp, newest filename, highest local sequence, or operator intuition.
- **Never roll back the pointer to make startup pass.** Do not lower generation, restore an older pointer row, edit SQLite directly, or promote a competing candidate during investigation.
- **Never retry an ambiguous write blindly.** Do not repeat `recover()`, generate a new activation ID, or submit another CAS until the previous outcome has been reconciled and a separate forward-recovery action is explicitly approved.
- **Preserve both sides.** Keep the previously active pair, candidate pair, registry database, activation database, logs, and relevant backup copies intact. No automatic deletion, overwrite, rename, quarantine, or cleanup is authorized by this milestone.
- **Do not weaken trust.** Never bypass canonical-byte checks, anchor verification, historical key status, signature verification, registry identity, or filesystem path/symlink checks.
- **No fallback.** Missing, malformed, unavailable, or untrusted authoritative state means `recovery-required`; it does not authorize use of a prior pair.
- **Record before repair.** Capture UTC timestamps, exact pointer tuple, error text, baseline commit, test/runbook version, pair IDs, and relevant SHA-256 digests before any separately authorized repair.
- **Keep synthetic and production claims separate.** A local registry, SQLite WAL test, in-memory anchor fake, or synthetic restore drill does not prove cloud independence, WORM, host power-loss durability, or production RPO/RTO.

## 5. Recovery outcome handling matrix

| Observed disposition | Meaning | Required operator action | Prohibited action |
|---|---|---|---|
| `rejected-before-write` | Validation, allocation, registration, or promotion was rejected before a confirmed pointer commit. Inspect the reported `stage`; the result is not an activation. | Preserve the reported error and current pointer. Confirm the current pointer through a read-only read and resolve the currently active pair before any separately approved retry. | Do not assume the candidate became active. Do not bypass the failed stage. |
| `restore-abandoned` | A fresh candidate failed emptiness/preflight or restore/read-back/trust verification. The candidate is marked abandoned; both DBs must be treated as unusable. | Preserve both candidate files and diagnostics for investigation. A future retry must allocate a completely fresh pair after the cause is understood. | Do not reuse either database, activate the pair, or delete it automatically. |
| `cas-conflict` | The expected generation was stale or another writer won. This request did not replace the current pointer. | Read the authoritative pointer, resolve and verify its pair, and record the competing generation. Keep the losing candidate closed and unselected. | Do not force the CAS, lower generation, or replay the same candidate against a guessed generation. |
| `ambiguous-commit` | CAS outcome could not be proven by exact read-back. The pointer may or may not contain this candidate. | **Freeze capture admission.** Preserve the candidate pair and registry. Perform read-only pointer observation and full resolver/trust verification as described in §6. Keep the incident open until the outcome is unambiguous. | Do not call `recover()` again, issue a second CAS, change activation ID, delete candidate files, or roll back the pointer. |
| `committed-but-unresolvable` | A pointer commit is known or the existing activation ID points to a pair that cannot be freshly resolved/verified. | **Freeze Worker startup and capture admission.** Preserve the committed pointer and both source/candidate pairs. Investigate registry mapping, pair files, SQLite health, exact IDs, anchor/trust material, and resolver diagnostics. Only read-only re-resolution is allowed under this gate. | Do not roll back to the previous generation, rewrite registry rows, substitute another pair, or mark the system healthy from pointer presence alone. |
| `active-and-verified` | The committed pointer resolves to the expected pair and the current local state passes canonical and signed-trust verification. | Record the full verification evidence. This is a local synthetic acceptance result only; it does not authorize production use. | Do not infer independent custody, WORM, measured RPO/RTO, or production readiness. |
| `already-active` | An identical activation ID and seed digest already identify the active pair, and that pair resolved and verified. | Treat as idempotent observation; record the existing generation and pair. | Do not allocate another pair or increment generation for the identical request. |
| Startup `recovery-required` | Pointer read/shape, registry resolution, pair verification, or trust verification failed. | Block Worker startup and capture admission. Preserve all state. Diagnose the reason; no automatic fallback exists. | Do not open an older pair or directly patch the pointer/registry. |
| Runtime `drain-pending` / close failure | A retired generation still has leases or a close operation failed. | Keep the handles and files intact. Allow in-flight work to release leases; retry the documented stop/close operation and record the result. | Do not force-close a busy pair, kill a process to bypass lease safety, or delete its files. |

## 6. Specific runbook — `ambiguous-commit`

An ambiguous result is an incident state, not a retry signal.

1. **Freeze admission.** Stop new capture requests at the caller/operator boundary. Do not call runtime `start()` or `refresh()` as a way to test whether the candidate is active.
2. **Preserve evidence.** Record the UTC incident time, exact error, activation ID, candidate pair identity, audit/archive store IDs, directory identity, current baseline commit, and any available application/SQLite logs. Preserve the old active pair, candidate pair, registry, and activation-store files.
3. **Do not repeat the mutation.** Do not re-run `recover()`, call CAS manually, mint another activation ID, or try a new generation. The original promotion path already made its one exact read-back attempt; a new mutation can obscure the original outcome.
4. **Read the pointer without writing.** Through an approved diagnostic path, read the current pointer and record the complete tuple: `generation`, `activationId`, `payloadDigest`, `auditStoreId`, and `archiveStoreId`. If the pointer cannot be read, remain in `ambiguous-commit`.
5. **Compare exact identity.**
   - If the tuple exactly matches the intended candidate, resolve that exact pair through the provider-owned resolver and verify its current canonical state and signed anchor. Only a successful fresh resolution can establish the local `active-and-verified` condition.
   - If the pointer still identifies the prior generation, the candidate is not authoritative. Preserve it as an unselected candidate and investigate why the commit did not occur or could not be observed.
   - If the pointer identifies a different generation/candidate, treat it as a competing activation. Preserve all pairs and escalate; do not choose a winner by timestamp or overwrite the pointer.
   - If pointer read-back, resolver, or trust verification remains unavailable or fails, keep the incident unresolved and capture the exact failure.
6. **Close the incident only with evidence.** The closure record must include the exact observed pointer, fresh resolver result, pair identity, canonical digest, anchor/key verification result, and the operator who performed the read-only check. If the evidence does not establish one verified authoritative pair, the outcome remains blocked.
7. **Plan any next mutation separately.** A forward recovery or new activation requires a separate reviewed action after the original state is understood. This milestone does not authorize that mutation.

## 7. Specific runbook — `committed-but-unresolvable`

This disposition is more severe than a simple CAS conflict: the activation pointer is committed, but the exact pair cannot be safely reopened and verified.

1. Freeze Worker startup and capture admission. Do not infer health from the existence or generation of the pointer.
2. Preserve the committed pointer, target-pair registry, candidate directory, both SQLite files, previous active pair, and logs. Do not delete either pair.
3. Verify the exact pointer tuple and compare both store IDs as a pair. A matching audit ID alone or archive ID alone is insufficient.
4. Inspect the provider-owned registry mapping and candidate directory identity read-only. Confirm that the mapping has not been remapped, the path remains under the configured provider root, and the database files are regular files rather than symlinks.
5. Check that both SQLite stores can be opened read-only/through the resolver, that audit chain and archive chain verification pass, and that the full current snapshot passes the signed anchor and trusted-key policy.
6. If the original cause is corrected without changing pointer, registry identity, database bytes, or trust policy, perform a separately logged read-only re-resolution. A successful resolution can close the local incident; it does not grant production approval.
7. If the pair cannot be recovered or its identity/trust cannot be established, remain blocked and prepare a separately reviewed forward-recovery plan. Never make the previous generation active by editing the pointer.

Registry database corruption, missing files, identity collision, symlink/path violation, invalid signature, unknown/revoked key, and pointer substitution are all fail-closed conditions. Do not repair them by silently rebuilding or resetting the registry.

## 8. Specific runbook — startup and Worker drain

### Startup gate

- Start only through the explicit pointer-based runtime after `resolveCurrent()` returns `active-and-verified`.
- Any `recovery-required` result blocks Worker construction and capture.
- A pointer that exists but references an unknown, mismatched, untrusted, or unavailable pair is not a usable pointer.
- Never select the previous pair as a fallback.

### Refresh and retirement

- Refresh is manual/caller-driven; no timer or scheduler is introduced by this runtime.
- Verify the new authoritative generation before admitting work on it.
- Existing operations hold generation leases. Retired pair handles remain open until leases drain.
- The default drain timeout is 5000 ms. `drain-pending` means the pair is still open and must remain intact.
- A close failure is surfaced; preserve the pair and retry close/reconciliation without deleting files.
- On shutdown, do not force-close a pair with outstanding leases. Record pending generations and wait for lease release.

These rules apply to the opt-in synthetic runtime contract. No production service currently receives authorization from this document to construct or activate it.

## 9. Acceptance checklist and current disposition

| Gate | Acceptance evidence | Current status |
|---|---|---|
| G1 — ordered recovery path | Source review confirms verify-before-allocation, fresh pair, exact restore read-back, registry-before-CAS, exact pointer read-back, and fresh post-commit resolution | **PASS — code review** |
| G2 — failure-state coverage | Orchestrator tests cover restore abandonment, CAS conflict, ambiguous response, post-commit read-back/resolution failure, forged/cross-paired identities, startup fail-closed, and idempotent retry | **PASS — Machine 2 test evidence supplied** |
| G3 — Worker lifecycle safety | Runtime tests cover authoritative startup, manual refresh, generation leases, drain timeout, no fallback, close failure, concurrent refresh, and stop with busy leases | **PASS — Machine 2 test evidence supplied** |
| G4 — regression and type safety | Full folder 35/313, focused cluster 4/53, and worker TypeScript project check | **PASS — Machine 2 result supplied for baseline** |
| G5 — operator incident procedure | Outcome matrix/runbooks; owner-confirmed single-operator policy; read-only diagnostic positive-path, fail-closed, non-mutation and candidate-path symlink/junction tests pass focused and full module suites | **POLICY ACCEPTED — TEST REGRESSION PASS; TYPECHECK RECORD PENDING** |
| G6 — independent anchor authority | Externally administered monotonic anchor with separate credentials/admin boundary and verified historical trust policy | **OPEN — local fake/journal are not independent** |
| G7 — independent archive custody / WORM | Provider-specific retention, administration, immutable custody, replication and restore evidence | **OPEN — not established** |
| G8 — measured recovery objectives | Complete witnessed restore drill with timestamps, checkpoint range, exact digests, signature output and measured elapsed time | **OPEN — not measured** |
| G9 — production service and operational controls | Approved deployment composition, access control, monitoring, backup, owner recovery and operational sign-off | **BLOCKED — not authorized or validated** |

### Recovery objective handling

The previously owner-approved synthetic acceptance targets remain:

- **RPO = 0 minutes after daily capture-session completion:** the session may be called complete only after the final checkpoint is locked, the designated replica accepts exact bytes, and read-back verification succeeds.
- **RTO ≤ 60 minutes:** from recovery activation through restoration of the complete expected checkpoint chain and successful verification of all checkpoint/archive-link signatures.

These are targets, not achieved measurements. A passing local unit test, in-memory anchor fake, same-machine SQLite restore, or deterministic test clock does not establish either target in a real operational drill. A future witnessed drill must record UTC start/end, source and destination, checkpoint range, expected anchor head, exact manifest digests, signature results, missing-data count, and total elapsed time. Both objectives must pass in the same drill before they can be marked achieved for that tested environment.

## 10. Required Machine 2 verification procedure

Run from `ui/command-center` on Machine 2. Preserve the user's daily dependency diagnostic:

```powershell
npm ls vitest
```

Expected installed version: `vitest@4.1.10`.

Run TypeScript verification:

```powershell
node .\node_modules\typescript\bin\tsc -p .\tsconfig.lottery-worker.json --noEmit
```

Run the focused recovery cluster:

```powershell
.\node_modules\.bin\vitest.cmd run tools/mystic-lottery-evidence-capture/LotteryEvidenceCaptureRecoveryOrchestrator.test.ts tools/mystic-lottery-evidence-capture/SqliteLotteryEvidenceCaptureRecoveryActivationStore.test.ts tools/mystic-lottery-evidence-capture/LotteryEvidenceCaptureWorkerRuntime.test.ts tools/mystic-lottery-evidence-capture/LotteryEvidenceCaptureRecoveryActivation.test.ts
```

Run the complete module suite:

```powershell
.\node_modules\.bin\vitest.cmd run tools/mystic-lottery-evidence-capture
```

In this PowerShell environment, use the direct `vitest.cmd` path; `npx vitest` and `npm exec -- vitest` have previously failed to locate the executable despite the local package being installed.

Record the exact command, UTC time, branch, HEAD SHA, test-file count, test count, skipped count, duration, and TypeScript exit result. Do not copy an earlier result into a new run record without executing it.

## 11. Evidence record template

For every future acceptance or incident drill, retain a record with:

- Milestone and procedure revision:
- UTC start/end and operator:
- Repository branch and exact HEAD SHA:
- Environment/host and Node/Vitest versions:
- Synthetic fixture identifier (never production evidence):
- Source snapshot digest and signed-anchor identity:
- Expected anchor sequence/head and observed sequence/head:
- Expected activation pointer tuple:
- Observed activation pointer tuple:
- Candidate pair identity and audit/archive store IDs:
- Restore source/destination identifiers:
- Exact-byte read-back result:
- Audit-chain, archive-chain, checkpoint and anchor signature results:
- RPO observation (captured items missing after completion):
- RTO elapsed time:
- Worker generation/lease/drain/close result:
- Errors, deviations, unresolved findings and preserved artifact hashes:
- Final disposition and independent witness/reviewer:

Never include passwords, OAuth tokens, recovery codes, MFA seeds, private keys, production evidence, or other secrets in this record or the repository.

## 12. Explicit non-actions and exit criteria

This milestone performs no code-path activation and no production operation. It does not create or modify cloud resources, accounts, repositories, releases, folders, credentials, keys, IAM policies, billing, retention locks, replication, schedulers, routes, or endpoints. It does not transfer any bytes externally and does not alter the local backup file noted in §2.

P5.DO.3c.28 may be considered **locally documented and regression-supported** when G1–G5 are reviewed and accepted by the owner/operator. It must remain **production BLOCKED** until G6–G9 have independent, environment-specific evidence and explicit approval. A later milestone must separately authorize any external destination, synthetic transfer, production key handling, service wiring, or live capture.

**Current disposition:** local recovery control-plane implementation and Machine 2 regression evidence are present; operational handling is documented here; independent anchor/custody, measured RPO/RTO, and production operations remain open. No production readiness claim is made.


## 13. G5 operational safety review — 2026-12-06

Review scope: document-only review of §§4–8 and §§11–12 against the recovery orchestrator and Worker runtime behavior already present on the reviewed baseline. No recovery operation was executed and no activation pointer, registry, SQLite file, Worker, or capture state was changed.

### Review findings

| Review control | Finding | Result |
|---|---|---|
| Stop condition | The procedures explicitly freeze capture admission and block Worker startup/refresh while pointer state is ambiguous or untrusted. | **PASS** |
| Ambiguous commit | The runbook prohibits blind retry and requires exact pointer tuple comparison followed by fresh resolver and trust verification. | **PASS** |
| Committed but unresolvable | The procedure preserves the committed pointer and both pairs; it does not authorize rollback, registry remapping, pair substitution, or direct repair. | **PASS** |
| CAS conflict | The losing candidate remains unselected; the current authoritative pointer and pair must be independently resolved. | **PASS** |
| Restore failure | Both target databases are treated as unusable; retry requires a completely fresh pair. | **PASS** |
| Startup and fallback | A missing, malformed, unknown, or untrusted pointer blocks startup; no older generation fallback is permitted. | **PASS** |
| Worker drain | Busy generations remain open; drain timeout and close failure do not authorize forced closure or deletion. | **PASS** |
| Evidence preservation | The record template captures commit, pointer, pair IDs, digests, UTC times, verification results and deviations; secrets are expressly excluded. | **PASS** |
| Operator authority | Owner confirmed the single-operator model; owner is sole authority for separately reviewed forward-recovery mutation. | **PASS — owner confirmed 2026-12-06** |
| Diagnostic execution | Dedicated module copies quiesced SQLite DB/WAL files to a temporary directory, checks the source SHM sidecar for stability without copying it, opens only the copies read-only, exports pointer/registry and verification metadata, and has non-mutation tests authored. Local execution and review are still required. | **IMPLEMENTED — LOCAL VERIFICATION PENDING** |

### G5 review decision

**Technical/document review: PASS WITH CONDITIONS.**

The documented response is consistent with the fail-closed behavior reviewed in the orchestrator and Worker runtime. No contradictory instruction authorizes a blind retry, pointer rollback, old-generation fallback, automatic deletion, or force-close of a busy pair.

G5 owner policy confirmation was received on **2026-12-06**. The owner confirmed the following decisions:

1. **Single-operator incident model accepted:** the owner is the sole authority for any separately reviewed forward-recovery mutation. No automatic retry, rollback, pointer rewrite, or competing activation is permitted.
2. **Read-only diagnostic prerequisite accepted:** before the runbook is used for a real incident, a separately reviewed diagnostic tool must export activation pointer and registry evidence without modifying SQLite state.

The policy decisions are confirmed and the read-only diagnostic module has now been authored. Its local Machine 2 test and typecheck results have not yet been supplied. Therefore, G5 policy acceptance is recorded while operational-use readiness remains conditional. Until the diagnostic module is locally tested and reviewed on the target machine, use this document as a design/runbook artifact only; it is not authorization to operate a production recovery system.

No code was changed. No new test result is claimed. G6–G9 remain open, and production readiness remains **BLOCKED**.


### Owner confirmation record — 2026-12-06

The owner explicitly confirmed both G5 conditions in the project conversation:

- Single-operator incident model: **ACCEPTED**. The owner retains sole authority over any separately reviewed forward-recovery mutation.
- Read-only diagnostic prerequisite: **ACCEPTED**. A dedicated diagnostic tool must be implemented and reviewed before this runbook is used in a real incident. It must export pointer and registry evidence without mutating SQLite or activation state.

This confirmation accepts the operating policy; it does not claim that the diagnostic tool exists, that G5 operational-use readiness is complete, or that production use is approved.


## 14. Read-only Recovery Diagnostic Tool — implementation baseline

Implementation files:

- `LotteryEvidenceCaptureReadOnlyRecoveryDiagnostic.ts`
- `LotteryEvidenceCaptureReadOnlyRecoveryDiagnostic.test.ts`

The diagnostic test suite contains a positive synthetic empty-pair fixture. It creates activation, registry, audit, and archive SQLite files; signs a synthetic genesis anchor with an ephemeral Ed25519 key; and expects the diagnostic to return `verified`, all four SQLite integrity results to be `ok`, and no errors. The test adds a synthetic source SHM sidecar, checks that its hash/size are reported, and compares source-file hashes and target-directory entries before and after execution. On 2026-12-06, Machine 2 results supplied for revision `4adfec09482b54b3b586b9062c895684ac8a194e` were: focused diagnostic 1 file / 4 tests PASS; complete module 36 files / 317 tests PASS; TypeScript `tsc --noEmit` completed with no diagnostics. This verifies the positive path and source non-mutation fixture on that revision. The candidate-directory symlink/junction rejection test was added in commit `898763db0e3825607ccc01d6e0b05f90aca00935`. Machine 2 subsequently supplied a complete module-suite result of 36 files / 318 tests PASS (57.10s); the increase from 317 to 318 is consistent with inclusion of the new path-rejection test in that suite. The focused diagnostic test was subsequently rerun on Machine 2 after fast-forward to `46c2c44d6` and passed 1 file / 5 tests (263ms test time; 1.58s total). The TypeScript command `node .\\node_modules\\typescript\\bin\\tsc -p .\\tsconfig.lottery-worker.json --noEmit` was also issued in the same verification sequence and returned no diagnostics (silent success). Concurrent cross-database mutation and a populated audit/archive-tail positive fixture remain untested.

### Populated audit/archive diagnostic fixture — Machine 2 verification, 2026-12-06

Commit `052c41c1f29af65143e630e9de7645d580e19ca3` adds a populated synthetic positive-path case to the focused diagnostic suite. The fixture includes one audit event and audit-chain entry, one Ed25519-signed checkpoint/archive record, and a trusted synthetic archive-key resolver. It asserts `verified`, one audit event, one archive entry, valid immutable seed identity even though the current payload digest advances beyond the seed digest, unchanged SHA-256 hashes for all four source SQLite files, and unchanged target-root directory entries.

Machine 2 pulled and tested exact HEAD `052c41c1f29af65143e630e9de7645d580e19ca3`:
- Vitest package: `4.1.10`.
- Focused diagnostic: 1 file / 6 tests PASS (334ms tests; 1.66s total).
- Complete module suite: 36 files / 319 tests PASS (60.12s).
- The TypeScript command was included in the requested verification sequence, but its standalone invocation/result is not visible in the supplied terminal transcript; do not record a TypeScript PASS for this revision until its silent output is explicitly confirmed.

This is synthetic local test evidence only. It does not establish concurrent multi-database quiescence, independent anchor custody, WORM, measured RPO/RTO, or production readiness.

### Safety design

The diagnostic accepts an explicit `captureAdmissionFrozen: true` attestation. It refuses to inspect source paths if this is false. The operator must first pause capture admission and all recovery mutations; the tool does not stop services or alter Worker state itself.

For each SQLite source (activation pointer, target-pair registry, audit store, archive store), the tool:

1. Requires an existing regular file and rejects a symlinked database file.
2. Copies the main database and any existing `-wal` sidecar into a private temporary directory. It checks the source `-shm` sidecar for stability but does not copy it; SQLite may rebuild only a temporary SHM index beside the temporary database copy.
3. Builds a source manifest for every present DB/WAL/SHM component, including SHA-256, size, file identity, and high-resolution modification/change times. It verifies copied DB/WAL bytes against the source hashes and rechecks the complete four-database source manifest after all copies finish; a changed, replaced, or newly appearing/disappearing source component fails closed. SHM is hashed and stability-checked but is never copied.
4. Opens only the temporary copies using Node `DatabaseSync` `readOnly: true`, enables connection-local `PRAGMA query_only = ON`, and checks that query-only is active.
5. Runs SQLite `integrity_check` on each copy and reads only the expected fixed schema/table names.
6. Removes the temporary snapshot on completion. It does not open a source database through SQLite, create or modify source DB/WAL/SHM files, issue SQL mutations, create a recovery directory, or invoke activation/registry APIs.

The report contains the exact pointer tuple, matching registry pair identity and immutable seed digest, source SHA-256/size entries for each present DB/WAL/SHM component (the copied DB/WAL bytes are checked against those hashes), SQLite integrity results, current snapshot digest, event/archive counts, anchor sequence, and verification errors. It deliberately excludes audit event bodies, archive payload bodies, private keys, and credentials. The stable serializer returns JSON for stdout or an operator-controlled evidence sink; the module does not write a report into the recovery database directory.

### Verification scope

The tool reconstructs the current snapshot from read-only query results and invokes the existing snapshot verifier with an anchor statement supplied by the independent anchor authority and trusted public-key resolvers supplied by the caller. It verifies the signed anchor, audit chain and anchored prefix, complete archive chain and signatures, and checkpoint/outbox bindings. It separately requires the immutable seed digest to match between pointer and registry. The current snapshot digest is reported separately and is not incorrectly compared to the seed digest, because valid append-only activity can advance the live pair after activation.

The tool does **not** connect to or fetch the independent anchor provider itself. A caller must supply the authentic anchor statement and trusted public-key resolvers. It does not prove that the local registry is independently administered, that a local copy is WORM, or that external custody exists.

The temporary-copy strategy depends on the operator's quiescence attestation. If any source DB/WAL/SHM component changes during copying or before the final cross-database manifest check, the diagnostic returns `recovery-required`. The manifest check narrows the cross-file race window but does not independently enforce a database-wide lock or prove quiescence; the operator attestation remains mandatory. It is an evidence reader, not a repair tool, and has no code path for CAS, pointer promotion, registry registration, rollback, retry, deletion, or Worker activation.

### Local verification commands

From `ui/command-center` on Machine 2:

```powershell
npm ls vitest
node .\node_modules\typescript\bin\tsc -p .\tsconfig.lottery-worker.json --noEmit
.\node_modules\.bin\vitest.cmd run tools/mystic-lottery-evidence-capture/LotteryEvidenceCaptureReadOnlyRecoveryDiagnostic.test.ts
.\node_modules\.bin\vitest.cmd run tools/mystic-lottery-evidence-capture
```

Expected Vitest package: `vitest@4.1.10`. Use the direct `vitest.cmd` executable in this PowerShell environment. Do not mark the new tool validated until the focused test, complete module suite, and TypeScript check have been run and their exact output recorded.

**Current status:** the positive synthetic `verified` path and source non-mutation assertions were verified on Machine 2 for revision `4adfec09482b54b3b586b9062c895684ac8a194e` (focused diagnostic 4/4; full module 36/36 files and 317/317 tests; TypeScript check without diagnostics). The candidate-directory symlink/junction rejection test was added in commit `898763db0e3825607ccc01d6e0b05f90aca00935`; Machine 2 then supplied a full module-suite result of 36/36 files and 318/318 tests in 57.10s, covering the updated module suite. The focused diagnostic test was subsequently rerun on Machine 2 after fast-forward to `46c2c44d6` and passed 1 file / 5 tests (263ms test time; 1.58s total). The TypeScript check was then run on the same Machine 2 verification sequence after fast-forward to `46c2c44d6` and returned no diagnostics. The populated audit/archive fixture was verified on Machine 2 at `052c41c1f29af65143e630e9de7645d580e19ca3` (focused 6/6; full module 36/36 files and 319/319 tests). The TypeScript result for this revision is not confirmed from the supplied terminal transcript. Concurrent cross-database mutation remains untested. G5 operational-use readiness remains conditional pending race/quiescence review and final review. Production remains **BLOCKED**.
