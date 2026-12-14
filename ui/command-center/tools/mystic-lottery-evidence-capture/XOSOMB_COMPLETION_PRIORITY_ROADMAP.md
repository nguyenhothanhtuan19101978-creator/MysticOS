# XOSOMB — Completion Priority Roadmap

**Status:** Active execution order — source and evidence checkpoint reviewed 2026-12-13  
**Reviewed repository baseline:** main at 53e8dc46ad8306e99934c0701364ec35e1a62fb8  
**Production status:** **BLOCKED — no live capture, scheduler, endpoint or research ingestion is authorized**

## 1. Purpose and decision rule

This roadmap orders the remaining work by dependency and product-completion value. It supersedes older "next step" notes only where those notes describe work that the current source has since implemented. Historical test records remain historical evidence; they are not silently promoted to a fresh PASS for the current main SHA.

Work is complete only when:
1. the required source behavior exists;
2. the relevant targeted and regression tests pass on the exact reviewed SHA;
3. the required broader feature suite and TypeScript/lint/format checks pass where specified;
4. local machine evidence is recorded accurately; and
5. the change is committed and pushed directly to main.

No branch or pull request is part of this workflow. Do not run GitHub Actions CI. Preserve all local, untracked and backup files. Never migrate or modify a real evidence/coordinator database as part of synthetic implementation tests.

## 2. Current verified source position

The following coordinator integration is present in the source fetched from main at the reviewed baseline:

| Boundary | Current source behavior | Acceptance interpretation |
|---|---|---|
| Worker capture | lottery-worker.capture plus capture.worker.direct | Implemented in source; run exact-SHA regression |
| Direct checkpoint drain | recoverPendingCheckpointArchives() uses checkpoint.recovery | Implemented in source; verify direct and nested invocation |
| Runtime capture | lottery-worker.runtime-capture plus capture.worker.runtime; generation released after Worker settles | Implemented in source; runtime targeted suite has 42/42 PASS at code checkpoint 7a082b30 |
| XOSOMB execution | xosomb.capture plus capture.xosomb.direct | Implemented in source; current local acceptance must be recorded on the active checkout |
| SQLite recovery restore | recovery.restore covers preflight, audit/archive restore, exact-byte read-back and trust verification | Implemented in source; targeted recovery evidence recorded |
| Recovery drill | recovery.restore, archive.restore, nested archive.append | Implemented in source; targeted recovery evidence recorded |
| Manifest compatibility | Manifest v2→v3 migration adds archive.append to recovery policies; explicit migration, not constructor auto-migration | Implemented and preservation-oriented tests recorded |
| Read-only recovery diagnostic | Requires canonical coordinator dependency and opaque freeze capability; validates before and after copy/verification | Implemented; 7/7 targeted tests recorded |
| Source coverage | LotteryEvidenceCaptureQuiescenceSourceCoverage.test.ts maps participants and operation policies to production callsites | Test harness exists; execute it on the current exact SHA |

### Existing evidence — retain its scope

- Manifest v2→v3 implementation record: 43/43 coordinator/migration tests; 19/19 archive-provider nested-lease regression; 40 files / 425 feature tests; TypeScript, Prettier and targeted ESLint PASS at the recorded implementation checkpoint 2c479eb60bf5dea1527bf90fade565ad8a1e8f90.
- Recovery restore/drill: 3 files / 34 tests; Prettier, targeted ESLint and TypeScript PASS as recorded in the .37.5 implementation record.
- Read-only diagnostic freeze-capability cutover: 7/7 targeted tests; Prettier, targeted ESLint and TypeScript PASS as recorded in the .37.6 implementation record.
- Worker runtime refresh during quiescence freeze: 42/42 tests; Prettier, targeted ESLint and TypeScript PASS, followed by push of code commit 7a082b3004402420aef86148acb41f41e496747d.
- Offline transport-to-adapter E2E: 6 files / 48 tests, and XOSOMB process-crash recovery: 10/10 tests, recorded as Machine 1 evidence in the production readiness review.

**P0 disposition update (2026-12-14):** P0 application-level acceptance is closed at exact main SHA `5547718e8aa152cb7115581045b618da387aa817`. Recorded evidence: focused suite 9/9 files and 161/161 tests; feature suite 41/41 files and 477/477 tests; `tsc --project tsconfig.lottery-worker.json --noEmit`, targeted ESLint, targeted Prettier and `git diff --check` PASS. The source and local gates were unchanged at that checkpoint. Do not rerun P0 unless source changes. These results do not close P1/P2 or authorize production.

## 3. Priority order

### P0 — Close application-level integration acceptance

**Objective:** prove that every in-scope writer and multi-step operation is admitted through the canonical coordinator and that freeze/drain covers the full operation.

Execution order:

1. Synchronize the development checkout safely to current origin/main. Inspect local branch, HEAD, divergence and working tree first; preserve every local change, untracked file and backup.
2. Run focused tests for:
   - LotteryEvidenceCaptureWorker.test.ts — full capture, direct checkpoint drain, nested lease reuse, FREEZING rejection before side effects, and release on success/failure;
   - LotteryEvidenceCaptureWorkerRuntime.test.ts — startup, refresh, capture generation pinning, stop/drain races and close-failure recovery;
   - XosombCaptureExecutionWorker.test.ts and XosombCaptureExecutionAdapter.test.ts — standalone adapter rejection, parent lease reuse, authorization-before-DNS and attempt recovery;
   - LotteryEvidenceCaptureQuiescenceSourceCoverage.test.ts — all declared participant IDs, all operation policies, direct entry points and nested-policy constraints;
   - LotteryEvidenceCaptureSqliteRecovery.test.ts, LotteryEvidenceCaptureRecoveryDrill.test.ts, archive-provider and recovery-orchestrator tests — restore, replay, read-back and cleanup.
3. Resolve only failures demonstrated by the tests and source. Do not weaken fail-closed behavior, lease ownership or manifest policy to make a test pass.
4. Run the complete tools/mystic-lottery-evidence-capture feature suite and the relevant TypeScript project check on the exact resulting SHA. Run targeted ESLint, Prettier and diff checks for changed files.
5. Record command, test-file count, test count, duration, Vitest version, exact SHA and actual exit status. Do not infer PASS from source inspection or older test records.

**P0 exit criteria:**
- All 29 participant IDs and eight operation policies have source-backed callsites and correct nested scopes.
- No protected direct mutator or constructor bypasses canonical coordinator admission.
- FREEZING rejects before the first protected side effect.
- FROZEN is impossible while any protected logical operation or nested awaited work remains active.
- Worker, runtime, XOSOMB, checkpoint drain, restore, recovery drill and diagnostic regression tests pass on the exact SHA.
- Complete feature-folder suite and relevant TypeScript/lint/format gates pass and are recorded.

### P1 — Implement Windows process and delegated-writer fencing

**Objective:** extend application-level coordination to the actual Windows process boundary.

The current .36 document is a **design**, not an implemented supervisor. It does not prove that every process capable of writing to protected stores has been fenced.

Implementation sequence:
1. Inventory the service process, child processes, brokers, scheduled tasks, external services and every delegated writer with access to protected database/object paths.
2. Implement a supervisor-owned process-incarnation identity (host/boot identity, process creation time, supervisor instance identity and launch generation); PID alone is not authoritative.
3. Implement a controlled process-launch boundary and supervisor-owned Job Object with breakaway prohibited, launch serialization and complete in-flight launch drain.
4. Close writer admission before termination; account for handles, child processes and delegated execution paths.
5. Produce signed, supervisor-originated termination/fencing evidence bound to the exact coordinator freeze, owner, leases, manifest digest and process scope.
6. Add Windows integration tests for launch races, child creation, shutdown, process-handle identity, incomplete containment and fail-closed outcomes.

**P1 exit criteria:** a witnessed Windows integration test proves that the old process incarnation and every inventoried delegated writer cannot continue writing before any freeze-owner takeover or admission recovery is accepted. A PID absence, timeout, SCM status or Job Object process count alone is not proof.

Do not install a service, terminate processes, alter ACLs/firewall rules or configure production Job Objects without a separately authorized deployment step.

### P2 — Complete offline end-to-end and durability acceptance

**Objective:** demonstrate the complete synthetic/offline product flow and its recovery behavior without contacting a live publisher.

Required end-to-end chain:

authorization fixture → HTTPS transport → exact response bytes/hash → immutable object → attempt ledger → append-only audit → signed checkpoint/archive → independent-anchor contract → coordinated backup → restore → exact-byte and cryptographic verification

Required fault scenarios:
- DNS answer mix, redirect authorization, TLS identity mismatch, timeout and response-size limit;
- duplicate attempt, competing lease, stale-token fencing and idempotent audit replay;
- process termination before and after audit commit;
- checkpoint publication ambiguity, archive replay and acknowledged-row rollback detection;
- backup/restore of object root, attempt ledger and audit/archive state as one coordinated recovery set;
- missing object, orphaned object, corrupt database, broken chain and invalid anchor all fail closed.

**NTFS durability remains a separate explicit limitation:** the immutable store reports directory-entry sync as not provided and host/power-loss durability as not proven. File-content sync and process-crash tests are not power-loss evidence. Retain the reviewed implementation; do not add an unverified Win32 directory-flush workaround. Close this gate only with deployment-volume validation and explicit residual-risk acceptance.

**P2 exit criteria:** complete offline E2E and adversarial suite pass on the exact SHA; coordinated restore is independently verified; NTFS residual risk is documented and accepted by the authorized owner.

### P3 — Production composition and operational readiness

Only begin production wiring after P0 and the required P1/P2 evidence are accepted.

- Build a separately reviewed, fail-closed production composition root.
- Wire the approved XOSOMB transport, shared address validator, persistent ledger, immutable object store, audit sink, archive and recovery dependencies.
- Keep endpoints, UI actions and scheduler disabled until authorization and deployment approval.
- Establish least-privilege service identities, database/object/key/archive ACLs, egress policy, secrets/key custody, retention, disk-capacity controls, backup/restore, monitoring, alerting, incident response and operator runbooks.
- Validate DNS, TLS, CA trust, firewall/egress and filesystem semantics in the actual deployment environment.

**P3 exit criteria:** deployment-specific configuration and recovery drills pass; operational ownership and rollback/disable procedure are documented; production composition has a reviewed activation gate.

### P4 — Close external governance gates before any live capture

| Gate | Required closure evidence | Current disposition |
|---|---|---|
| B1 — Publisher permission | Original written permission/license/terms, verified publisher identity, scope, effective dates, paths, methods, rate limits and retention restrictions | **Open — no live capture authorization** |
| B2 — Production composition | Reviewed service composition and explicit fail-closed activation controls | **Open — no production service/route/scheduler** |
| B3 — Process-crash recovery | Same persistent ledger, audit and object root recover across the tested process-crash windows | **Verified within synthetic test boundary** |
| B4 — NTFS durability | Deployment-volume restart/recovery evidence and explicit acceptance of the directory-entry/power-loss limitation | **Open** |
| B5 — Independent archive/key custody | Approved provider/account, separate administration, retention lock, IAM, off-host replication, key custody, trusted-key process, export and restore evidence | **Open — no cloud account/provider selected** |
| B6 — Deployment operations | Environment conformance, ACLs, capacity, backup/restore, monitoring, alerts, incident response and witnessed drills | **Open** |

The archive requirements baseline still has TBD retention, residency, RPO/RTO, budget, volume and operational-owner decisions. Do not create a cloud account, resource, key or billable service by implication. Obtain owner decisions and approval before provider selection or resource creation.

**P4 exit criteria:** every B1–B6 gate has its required evidence and authorized approval. Only then may a separately reviewed production activation decision be made.

## 4. Release definitions

| Milestone | Meaning | Permitted outcome |
|---|---|---|
| **A — Offline engineering complete** | P0 and P2 pass; P1 fencing status and residual limitations are explicitly reported | Synthetic/offline engineering acceptance; no live capture |
| **B — Production readiness** | P0–P4 requirements and B1–B6 evidence are accepted | Eligible for a separate production activation decision |
| **DONE — Production operation** | Activation is explicitly approved and deployment/recovery/monitoring evidence is recorded | Live operation within the approved publisher and retention scope |

Do not use "complete", "production-ready" or "live" interchangeably. A passing unit suite is not publisher permission, OS-level fencing or deployment approval.

## 5. Immediate next action

P0 is closed at the recorded exact SHA. Resume with **P1 Machine 1 read-only inventory** when the operator is physically at M1; reconcile both hosts before any further deployment mutation. Keep production blocked.

No new feature expansion is prioritized ahead of these completion gates.


## 6. P1 dual-host evidence checkpoint — 2026-12-14

Repository review baseline: `5547718e8aa152cb7115581045b618da387aa817`.

### Machine 2 — partial deployment preparation only
- Operator-approved target Run-As: `BUSADMIN\\pc`. This is the current interactive identity, not a dedicated service identity. Manual writes by the same account cannot be distinguished from scheduled-task writes by NTFS ACL; treat this as a documented isolation deviation.
- Volume `T:` is NTFS, label `MysticOS`, health `Healthy`.
- Operator-approved Data Root: `T:\\MysticOS\\Data\\LotteryEvidenceCapture`.
- Directories created: `coordinator`, `ledger`, `audit`, `archive`, `recovery`, `objects`.
- All six directories verified with protected DACL: SYSTEM FullControl, BUILTIN\\Administrators FullControl, BUSADMIN\\pc Modify,Synchronize; no inherited ACEs. Owner remains BUSADMIN\\pc.
- All six directories verified empty. No SQLite DB, WAL, SHM, journal, or object artifacts were created.
- Task `MysticOs-Xosomb-Capture-M2` not found; scoped matching process inventory returned none. This is not proof that all delegated writers are absent.
- P1-B DACL setup for these six directories: **PASS**. M2 task principal, runtime, writer inventory, and OS-level fencing: **NOT VERIFIED**.

### Machine 1 — PENDING
Machine 1 is not currently accessible to the operator. Its host identity, volume, Data Root, task state/Run-As, ACL, and process/delegated-writer inventory must be collected directly on M1. Do not create or enable the M1 task based on assumptions.

### P1 disposition
P1 remains **BLOCKED**. The M2 directory/ACL preparation is not Windows process fencing. Remaining evidence includes M1 inventory, complete writer/broker/handle inventory on both hosts, an approved service identity and launch boundary, supervisor-owned Job Object with breakaway prohibited, process-incarnation proof, signed termination/fencing evidence, and Windows integration tests. Production remains **BLOCKED**; no task, service, scheduler, route, or live capture was activated.



### Machine 2 — follow-up read-only writer/remote-access inventory (2026-12-14)

This is operator-supplied evidence collected on M2 after the initial directory/DACL checkpoint. It supplements, but does not replace, the earlier checkpoint.

**Data Root and directory state**
- Exact root: `T:\\MysticOS\\Data\\LotteryEvidenceCapture`; exists as a directory, owner `BUSADMIN\\PC`.
- Root DACL has three explicit, non-inherited allow entries: SYSTEM FullControl, BUILTIN\\Administrators FullControl, and BUSADMIN\\PC Modify + Synchronize.
- All six child directories (`coordinator`, `ledger`, `audit`, `archive`, `recovery`, `objects`) exist, are empty at inspection time, have owner `BUSADMIN\\PC`, and have the same three explicit non-inherited DACL entries.
- A recursive Data Root recheck returned no entries. This is a point-in-time observation, not a guarantee against subsequent writes.

**Process, task, service and session observations**
- Scoped process searches found no process name/path matching MysticOS, Lottery, XOSOMB or the Data Root. The remote/Linux filter continued to identify `UltraViewer_Service.exe` (PID 5612) and `wslservice.exe` (PID 6188); No-IP service process was `ducservice.exe` (PID 8124). No process path was returned for these three processes by the non-elevated process query.
- No scheduled-task action matched the scoped MysticOS/Lottery/XOSOMB/Data Root/runtime filters. This does not establish that every enabled task or indirect task action is harmless.
- `UltraViewService` and `WSLService` were Running, Automatic, LocalSystem. The UltraViewer executable signature status was Valid, signer DUC FABULOUS CO.,LTD. Signature validity identifies the signer; it does not prove absence of remote access or writer capability.
- No WSL distribution was listed as running.
- Six most recent sampled LogonType 2 sessions mapped to `BUSADMIN\\PC`. No LogonType 3 or 10 sessions appeared in the queried CIM snapshot. This is not a complete logon history and does not rule out remote control through an interactive session.
- `quser.exe` was unavailable; the checked System32 `query.exe` was not found. No conclusion about current terminal sessions is drawn from those command failures.

**Explicitly unverified / permission-limited**
- `Get-SmbConnection` returned Access denied; active SMB connections remain unverified. Local SMB shares observed were `IPC# XOSOMB — Completion Priority Roadmap

**Status:** Active execution order — source and evidence checkpoint reviewed 2026-12-13  
**Reviewed repository baseline:** main at 53e8dc46ad8306e99934c0701364ec35e1a62fb8  
**Production status:** **BLOCKED — no live capture, scheduler, endpoint or research ingestion is authorized**

## 1. Purpose and decision rule

This roadmap orders the remaining work by dependency and product-completion value. It supersedes older "next step" notes only where those notes describe work that the current source has since implemented. Historical test records remain historical evidence; they are not silently promoted to a fresh PASS for the current main SHA.

Work is complete only when:
1. the required source behavior exists;
2. the relevant targeted and regression tests pass on the exact reviewed SHA;
3. the required broader feature suite and TypeScript/lint/format checks pass where specified;
4. local machine evidence is recorded accurately; and
5. the change is committed and pushed directly to main.

No branch or pull request is part of this workflow. Do not run GitHub Actions CI. Preserve all local, untracked and backup files. Never migrate or modify a real evidence/coordinator database as part of synthetic implementation tests.

## 2. Current verified source position

The following coordinator integration is present in the source fetched from main at the reviewed baseline:

| Boundary | Current source behavior | Acceptance interpretation |
|---|---|---|
| Worker capture | lottery-worker.capture plus capture.worker.direct | Implemented in source; run exact-SHA regression |
| Direct checkpoint drain | recoverPendingCheckpointArchives() uses checkpoint.recovery | Implemented in source; verify direct and nested invocation |
| Runtime capture | lottery-worker.runtime-capture plus capture.worker.runtime; generation released after Worker settles | Implemented in source; runtime targeted suite has 42/42 PASS at code checkpoint 7a082b30 |
| XOSOMB execution | xosomb.capture plus capture.xosomb.direct | Implemented in source; current local acceptance must be recorded on the active checkout |
| SQLite recovery restore | recovery.restore covers preflight, audit/archive restore, exact-byte read-back and trust verification | Implemented in source; targeted recovery evidence recorded |
| Recovery drill | recovery.restore, archive.restore, nested archive.append | Implemented in source; targeted recovery evidence recorded |
| Manifest compatibility | Manifest v2→v3 migration adds archive.append to recovery policies; explicit migration, not constructor auto-migration | Implemented and preservation-oriented tests recorded |
| Read-only recovery diagnostic | Requires canonical coordinator dependency and opaque freeze capability; validates before and after copy/verification | Implemented; 7/7 targeted tests recorded |
| Source coverage | LotteryEvidenceCaptureQuiescenceSourceCoverage.test.ts maps participants and operation policies to production callsites | Test harness exists; execute it on the current exact SHA |

### Existing evidence — retain its scope

- Manifest v2→v3 implementation record: 43/43 coordinator/migration tests; 19/19 archive-provider nested-lease regression; 40 files / 425 feature tests; TypeScript, Prettier and targeted ESLint PASS at the recorded implementation checkpoint 2c479eb60bf5dea1527bf90fade565ad8a1e8f90.
- Recovery restore/drill: 3 files / 34 tests; Prettier, targeted ESLint and TypeScript PASS as recorded in the .37.5 implementation record.
- Read-only diagnostic freeze-capability cutover: 7/7 targeted tests; Prettier, targeted ESLint and TypeScript PASS as recorded in the .37.6 implementation record.
- Worker runtime refresh during quiescence freeze: 42/42 tests; Prettier, targeted ESLint and TypeScript PASS, followed by push of code commit 7a082b3004402420aef86148acb41f41e496747d.
- Offline transport-to-adapter E2E: 6 files / 48 tests, and XOSOMB process-crash recovery: 10/10 tests, recorded as Machine 1 evidence in the production readiness review.

**P0 disposition update (2026-12-14):** P0 application-level acceptance is closed at exact main SHA `5547718e8aa152cb7115581045b618da387aa817`. Recorded evidence: focused suite 9/9 files and 161/161 tests; feature suite 41/41 files and 477/477 tests; `tsc --project tsconfig.lottery-worker.json --noEmit`, targeted ESLint, targeted Prettier and `git diff --check` PASS. The source and local gates were unchanged at that checkpoint. Do not rerun P0 unless source changes. These results do not close P1/P2 or authorize production.

## 3. Priority order

### P0 — Close application-level integration acceptance

**Objective:** prove that every in-scope writer and multi-step operation is admitted through the canonical coordinator and that freeze/drain covers the full operation.

Execution order:

1. Synchronize the development checkout safely to current origin/main. Inspect local branch, HEAD, divergence and working tree first; preserve every local change, untracked file and backup.
2. Run focused tests for:
   - LotteryEvidenceCaptureWorker.test.ts — full capture, direct checkpoint drain, nested lease reuse, FREEZING rejection before side effects, and release on success/failure;
   - LotteryEvidenceCaptureWorkerRuntime.test.ts — startup, refresh, capture generation pinning, stop/drain races and close-failure recovery;
   - XosombCaptureExecutionWorker.test.ts and XosombCaptureExecutionAdapter.test.ts — standalone adapter rejection, parent lease reuse, authorization-before-DNS and attempt recovery;
   - LotteryEvidenceCaptureQuiescenceSourceCoverage.test.ts — all declared participant IDs, all operation policies, direct entry points and nested-policy constraints;
   - LotteryEvidenceCaptureSqliteRecovery.test.ts, LotteryEvidenceCaptureRecoveryDrill.test.ts, archive-provider and recovery-orchestrator tests — restore, replay, read-back and cleanup.
3. Resolve only failures demonstrated by the tests and source. Do not weaken fail-closed behavior, lease ownership or manifest policy to make a test pass.
4. Run the complete tools/mystic-lottery-evidence-capture feature suite and the relevant TypeScript project check on the exact resulting SHA. Run targeted ESLint, Prettier and diff checks for changed files.
5. Record command, test-file count, test count, duration, Vitest version, exact SHA and actual exit status. Do not infer PASS from source inspection or older test records.

**P0 exit criteria:**
- All 29 participant IDs and eight operation policies have source-backed callsites and correct nested scopes.
- No protected direct mutator or constructor bypasses canonical coordinator admission.
- FREEZING rejects before the first protected side effect.
- FROZEN is impossible while any protected logical operation or nested awaited work remains active.
- Worker, runtime, XOSOMB, checkpoint drain, restore, recovery drill and diagnostic regression tests pass on the exact SHA.
- Complete feature-folder suite and relevant TypeScript/lint/format gates pass and are recorded.

### P1 — Implement Windows process and delegated-writer fencing

**Objective:** extend application-level coordination to the actual Windows process boundary.

The current .36 document is a **design**, not an implemented supervisor. It does not prove that every process capable of writing to protected stores has been fenced.

Implementation sequence:
1. Inventory the service process, child processes, brokers, scheduled tasks, external services and every delegated writer with access to protected database/object paths.
2. Implement a supervisor-owned process-incarnation identity (host/boot identity, process creation time, supervisor instance identity and launch generation); PID alone is not authoritative.
3. Implement a controlled process-launch boundary and supervisor-owned Job Object with breakaway prohibited, launch serialization and complete in-flight launch drain.
4. Close writer admission before termination; account for handles, child processes and delegated execution paths.
5. Produce signed, supervisor-originated termination/fencing evidence bound to the exact coordinator freeze, owner, leases, manifest digest and process scope.
6. Add Windows integration tests for launch races, child creation, shutdown, process-handle identity, incomplete containment and fail-closed outcomes.

**P1 exit criteria:** a witnessed Windows integration test proves that the old process incarnation and every inventoried delegated writer cannot continue writing before any freeze-owner takeover or admission recovery is accepted. A PID absence, timeout, SCM status or Job Object process count alone is not proof.

Do not install a service, terminate processes, alter ACLs/firewall rules or configure production Job Objects without a separately authorized deployment step.

### P2 — Complete offline end-to-end and durability acceptance

**Objective:** demonstrate the complete synthetic/offline product flow and its recovery behavior without contacting a live publisher.

Required end-to-end chain:

authorization fixture → HTTPS transport → exact response bytes/hash → immutable object → attempt ledger → append-only audit → signed checkpoint/archive → independent-anchor contract → coordinated backup → restore → exact-byte and cryptographic verification

Required fault scenarios:
- DNS answer mix, redirect authorization, TLS identity mismatch, timeout and response-size limit;
- duplicate attempt, competing lease, stale-token fencing and idempotent audit replay;
- process termination before and after audit commit;
- checkpoint publication ambiguity, archive replay and acknowledged-row rollback detection;
- backup/restore of object root, attempt ledger and audit/archive state as one coordinated recovery set;
- missing object, orphaned object, corrupt database, broken chain and invalid anchor all fail closed.

**NTFS durability remains a separate explicit limitation:** the immutable store reports directory-entry sync as not provided and host/power-loss durability as not proven. File-content sync and process-crash tests are not power-loss evidence. Retain the reviewed implementation; do not add an unverified Win32 directory-flush workaround. Close this gate only with deployment-volume validation and explicit residual-risk acceptance.

**P2 exit criteria:** complete offline E2E and adversarial suite pass on the exact SHA; coordinated restore is independently verified; NTFS residual risk is documented and accepted by the authorized owner.

### P3 — Production composition and operational readiness

Only begin production wiring after P0 and the required P1/P2 evidence are accepted.

- Build a separately reviewed, fail-closed production composition root.
- Wire the approved XOSOMB transport, shared address validator, persistent ledger, immutable object store, audit sink, archive and recovery dependencies.
- Keep endpoints, UI actions and scheduler disabled until authorization and deployment approval.
- Establish least-privilege service identities, database/object/key/archive ACLs, egress policy, secrets/key custody, retention, disk-capacity controls, backup/restore, monitoring, alerting, incident response and operator runbooks.
- Validate DNS, TLS, CA trust, firewall/egress and filesystem semantics in the actual deployment environment.

**P3 exit criteria:** deployment-specific configuration and recovery drills pass; operational ownership and rollback/disable procedure are documented; production composition has a reviewed activation gate.

### P4 — Close external governance gates before any live capture

| Gate | Required closure evidence | Current disposition |
|---|---|---|
| B1 — Publisher permission | Original written permission/license/terms, verified publisher identity, scope, effective dates, paths, methods, rate limits and retention restrictions | **Open — no live capture authorization** |
| B2 — Production composition | Reviewed service composition and explicit fail-closed activation controls | **Open — no production service/route/scheduler** |
| B3 — Process-crash recovery | Same persistent ledger, audit and object root recover across the tested process-crash windows | **Verified within synthetic test boundary** |
| B4 — NTFS durability | Deployment-volume restart/recovery evidence and explicit acceptance of the directory-entry/power-loss limitation | **Open** |
| B5 — Independent archive/key custody | Approved provider/account, separate administration, retention lock, IAM, off-host replication, key custody, trusted-key process, export and restore evidence | **Open — no cloud account/provider selected** |
| B6 — Deployment operations | Environment conformance, ACLs, capacity, backup/restore, monitoring, alerts, incident response and witnessed drills | **Open** |

The archive requirements baseline still has TBD retention, residency, RPO/RTO, budget, volume and operational-owner decisions. Do not create a cloud account, resource, key or billable service by implication. Obtain owner decisions and approval before provider selection or resource creation.

**P4 exit criteria:** every B1–B6 gate has its required evidence and authorized approval. Only then may a separately reviewed production activation decision be made.

## 4. Release definitions

| Milestone | Meaning | Permitted outcome |
|---|---|---|
| **A — Offline engineering complete** | P0 and P2 pass; P1 fencing status and residual limitations are explicitly reported | Synthetic/offline engineering acceptance; no live capture |
| **B — Production readiness** | P0–P4 requirements and B1–B6 evidence are accepted | Eligible for a separate production activation decision |
| **DONE — Production operation** | Activation is explicitly approved and deployment/recovery/monitoring evidence is recorded | Live operation within the approved publisher and retention scope |

Do not use "complete", "production-ready" or "live" interchangeably. A passing unit suite is not publisher permission, OS-level fencing or deployment approval.

## 5. Immediate next action

P0 is closed at the recorded exact SHA. Resume with **P1 Machine 1 read-only inventory** when the operator is physically at M1; reconcile both hosts before any further deployment mutation. Keep production blocked.

No new feature expansion is prioritized ahead of these completion gates.


## 6. P1 dual-host evidence checkpoint — 2026-12-14

Repository review baseline: `5547718e8aa152cb7115581045b618da387aa817`.

### Machine 2 — partial deployment preparation only
- Operator-approved target Run-As: `BUSADMIN\\pc`. This is the current interactive identity, not a dedicated service identity. Manual writes by the same account cannot be distinguished from scheduled-task writes by NTFS ACL; treat this as a documented isolation deviation.
- Volume `T:` is NTFS, label `MysticOS`, health `Healthy`.
- Operator-approved Data Root: `T:\\MysticOS\\Data\\LotteryEvidenceCapture`.
- Directories created: `coordinator`, `ledger`, `audit`, `archive`, `recovery`, `objects`.
- All six directories verified with protected DACL: SYSTEM FullControl, BUILTIN\\Administrators FullControl, BUSADMIN\\pc Modify,Synchronize; no inherited ACEs. Owner remains BUSADMIN\\pc.
- All six directories verified empty. No SQLite DB, WAL, SHM, journal, or object artifacts were created.
- Task `MysticOs-Xosomb-Capture-M2` not found; scoped matching process inventory returned none. This is not proof that all delegated writers are absent.
- P1-B DACL setup for these six directories: **PASS**. M2 task principal, runtime, writer inventory, and OS-level fencing: **NOT VERIFIED**.

### Machine 1 — PENDING
Machine 1 is not currently accessible to the operator. Its host identity, volume, Data Root, task state/Run-As, ACL, and process/delegated-writer inventory must be collected directly on M1. Do not create or enable the M1 task based on assumptions.

### P1 disposition
P1 remains **BLOCKED**. The M2 directory/ACL preparation is not Windows process fencing. Remaining evidence includes M1 inventory, complete writer/broker/handle inventory on both hosts, an approved service identity and launch boundary, supervisor-owned Job Object with breakaway prohibited, process-incarnation proof, signed termination/fencing evidence, and Windows integration tests. Production remains **BLOCKED**; no task, service, scheduler, route, or live capture was activated.

 and `Users`; neither was the Data Root.
- Sysinternals `handle.exe` was not found in PATH. `openfiles` reported that local open-file tracking is not enabled and its query returned Access denied. No open-handle inventory was obtained; tracking was not enabled.
- Security Event Log access returned unauthorized operation; `auditpol /get /subcategory:"Logon"` returned error 0x00000522 (required privilege not held). No Security log or audit-policy conclusion is drawn.
- `Get-Process -IncludeUserName` could not run without elevated rights. Process owner identity for the candidate services remains unverified.
- UltraViewer remote-session history and all broker/RPC/delegated-writer paths remain unverified.

**M2 disposition:** Data Root/DACL and six-empty-directory preparation are **VERIFIED at inspection time**. Scoped process/task searches found no direct MysticOS/Data Root reference. Complete writer inventory, open handles, SMB connections, remote operator activity and OS-level fencing are **NOT VERIFIED**. This is preliminary M2 inventory only; it does not close P1, establish complete writer exclusion, or authorize service/task/database activation. Do not elevate privileges, enable open-file tracking/auditing, install tools, stop services, change ACLs or modify production storage under this evidence checkpoint.

**Next action:** collect the corresponding read-only host, volume, Data Root/DACL, task/Run-As, service/process, handle, SMB and remote-access evidence directly on Machine 1 when the operator is physically at M1; then reconcile both hosts. Do not create or enable an M1 task based on assumptions.

## 7. M2 storage durability evidence checkpoint — 2026-12-14

Read-only operator evidence for Machine 2:

- Host is a desktop PC with no internal battery; operator confirms no external UPS is used. Battery report was generated, but no battery device was enumerated. This is consistent with the operator's desktop/no-battery statement.
- Volume T: is NTFS 3.1, 4 KiB allocation units, HealthStatus Healthy, and was reported NOT Dirty. The underlying disk is KIOXIA KXG60ZNV256G NVMe, firmware AGHA4101, Microsoft stornvme driver 10.0.26100.9818; disk and physical-disk status were Healthy/Online.
- Windows Storage Advanced Property for the exact PhysicalDisk reported IsDeviceCacheEnabled=True and IsPowerProtected=False.
- Storage reliability counters reported temperature 29°C and wear 0; power-on hours and read/write error counters were unavailable. These values do not establish power-loss protection.
- No nvme.exe or smartctl.exe was installed during discovery. No NVMe Identify Controller data, firmware-specific PLP declaration, VWC/Flush capability evidence, or witnessed power-loss test was obtained.
- SQLite source review records WAL with synchronous=FULL for the reviewed stores. This is application/VFS-level commit protection, not proof that the device honors flushes through sudden power loss.
- The immutable filesystem store syncs file content and publishes with a same-directory hard link; directory-entry sync is not provided and host/power-loss durability remains not proven. Process-crash tests do not close this gap.

**Disposition:** M2 power-loss durability is OPEN / NOT VERIFIED. This checkpoint records evidence only; it is not owner risk acceptance, does not waive B4, and does not authorize production use. Do not initialize production SQLite stores, enable capture/scheduler/service/routes, alter device cache policy, or perform power interruption tests under this checkpoint. Revisit only with an explicit owner decision and deployment-specific evidence. Production remains BLOCKED.

## 8. Machine 1 host identity confirmation — 2026-12-14

Operator confirmed that the current workstation is Machine 1. Read-only PowerShell host-identity output:

- Computer name: `ADMIN`.
- Interactive identity: `ADMIN\\Admin`.
- Domain/workgroup: `WORKGROUP`.
- Manufacturer/model: Hewlett-Packard / HP EliteBook 8470p.

**Scope and disposition:** this confirms the operator's M1 designation and records host identity only. No M1 volume, Data Root, directory contents, DACL/owner, scheduled-task state/Run-As, service/process, open-handle, SMB, remote-session or delegated-writer evidence has yet been collected. Those items remain **PENDING / NOT VERIFIED**. This host-identity check made no system changes and does not establish process fencing or writer exclusion. P1 remains **BLOCKED** and production remains **BLOCKED**; do not create/enable a task, service, database, scheduler, route or live capture.

## 9. Machine 1 volume and Data Root inventory — 2026-12-14

Operator-supplied read-only PowerShell output collected on the confirmed Machine 1 host (ADMIN, HP EliteBook 8470p):

**Volume inventory**
- C: — NTFS; HealthStatus Healthy; OperationalStatus OK; size 59,631,464,448 bytes; remaining 1,907,912,704 bytes.
- D: (label New Volume) — NTFS; HealthStatus Healthy; OperationalStatus OK; size 60,399,022,080 bytes; remaining 24,047,824,896 bytes.
- F: — no filesystem or label reported; HealthStatus Healthy; OperationalStatus Unknown; size and remaining capacity both 0 bytes. This output does not establish a usable data volume.
- No T: volume appears in the Get-Volume output.

**Data Root**
- Expected path: T:\\MysticOS\\Data\\LotteryEvidenceCapture.
- Test-Path -PathType Container returned False (ROOT_EXISTS=False). No directory metadata or child listing was available because the path does not exist.

**Disposition and scope**
- M1 does not currently expose the expected T: data volume in this inventory, and the expected Data Root is absent. Do not create the volume/path, substitute C: or D:, initialize storage, or change mount points under this evidence checkpoint.
- M1 ACL/owner, directory contents, task/Run-As, process/service, open-handle, SMB, remote-session and delegated-writer inventories remain NOT VERIFIED. This result is limited to the volume inventory and expected Data Root existence check.
- P1 remains BLOCKED. No M1 writer storage readiness or process fencing is established. Production remains BLOCKED; no task, service, database, scheduler, route or live capture is authorized.

## 10. Machine 1 physical disk and partition inventory — 2026-12-14

Operator-supplied read-only PowerShell output from Machine 1:

- `Get-Disk` reported one disk: Disk 0, `Reeinno XL120GB M1S3`, BusType SATA, OperationalStatus Online, IsOffline False, IsReadOnly False, MBR, size 120,034,123,776 bytes.
- `Get-Partition` reported two partitions on Disk 0: partition 1 assigned `C:` (59,631,468,544 bytes) and partition 2 assigned `D:` (60,399,026,176 bytes). Their access paths were respectively `C:\\` and `D:\\` plus volume GUID paths.
- No partition in the returned inventory has drive letter `T:` or access path `T:\\`.
- `Test-Path` returned `T_DRIVE_EXISTS=False` and `EXPECTED_ROOT_EXISTS=False` for `T:\\MysticOS\\Data\\LotteryEvidenceCapture`.

**Disposition and scope**
- This confirms that the inspected M1 disk/partition inventory exposes only the C: and D: partitions; the expected T: data volume/mount point is not present in this inventory. It does not establish whether another physical disk could be attached later or whether any external storage exists outside the inspected snapshot.
- Do not initialize, repartition, format, assign drive letters, create mount points, or substitute D: for T: under this checkpoint. The intended M1 storage target and any approved provisioning procedure must be explicitly resolved before mutation.
- M1 ACL/owner, Data Root contents, scheduled-task principal/state, service/process, open-handle, SMB, remote-session and delegated-writer inventories remain NOT VERIFIED. No process fencing is established.
- P1 remains BLOCKED. Production remains BLOCKED; no task, service, database, scheduler, route or live capture is authorized.

## 11. Machine 1 Google Drive mount and OneDrive process evidence — 2026-12-14

Operator-supplied read-only PowerShell output from Machine 1 (ADMIN):

**G: logical disk and physical-disk association**
- `Win32_LogicalDisk` reports G: as DriveType 3, volume label `Google Drive`, FAT32, capacity 16,106,127,360 bytes and free space 1,871,413,248 bytes.
- `Win32_DiskDrive` reports only Disk 0, model `Reeinno XL120GB M1S3`, interface IDE, size 120,031,511,040 bytes. No second physical disk was returned.
- G: is accessible and contains `Other computers`, `My Drive`, `.shortcut-targets-by-id`, `$RECYCLE.BIN` and `.Encrypted`. Its label and directory structure, together with the observed GoogleDriveFS process, are consistent with a Google Drive mounted filesystem; the inventory does not identify a separate physical partition backing G:.
- This is not an approved NTFS evidence volume or Data Root. Do not write to G:, use it as the evidence root, or infer local durability/isolation from its reported capacity.

**OneDrive process snapshot**
- `OneDrive.exe`: PID 10908, parent PID 7896, created 2026-12-14 16:03:26, executable `C:\\Users\\Admin\\AppData\\Local\\Microsoft\\OneDrive\\OneDrive.exe`.
- `OneDrive.Sync.Service.exe`: PID 10376, parent PID 10984, created 2026-12-14 16:06:20, executable `C:\\Users\\Admin\\AppData\\Local\\Microsoft\\OneDrive\\26.218.1108.0006\\OneDrive.Sync.Service.exe`.
- Both processes are present in the supplied process snapshot. The parent process for PID 10376 (PID 10984) was not identified by this output. Their actual access to any future protected Data Root, sync scope, open handles and delegated-write capability remain unverified.

**Disposition and scope**
- G: is not a candidate replacement for the missing T: volume. D: remains unapproved as Data Root pending an explicit storage architecture decision and separate ACL isolation evidence.
- Google DriveFS and OneDrive are delegated-writer candidates requiring scoped sync-root, process ancestry, access and handle investigation; their presence alone does not prove access to the protected evidence path.
- This checkpoint is read-only and does not establish complete writer exclusion, process fencing, or storage readiness. P1 remains **BLOCKED**; production remains **BLOCKED**. No process was terminated, no sync client was stopped, and no volume, directory, ACL, task, service, database, scheduler, route or live capture was changed or authorized.


## 12. Machine 1 sync-process ancestry and OneDrive account-key inspection — 2026-12-14

Operator-supplied read-only PowerShell output from Machine 1 (ADMIN):

- `OneDrive.exe` PID 10908, parent PID 7896 (`explorer.exe`), created 2026-12-14 16:03:26, launched with `/background`.
- `OneDrive.Sync.Service.exe` PID 10376, parent PID 10984. PID 10984 was not present in the contemporaneous process snapshot, so its identity and the service process ancestry remain unresolved. The executable is under the per-user OneDrive versioned installation directory and was launched with `/silentConfig`.
- Google DriveFS main process PID 11236, parent PID 7896 (`explorer.exe`), created 2026-12-14 16:03:31, launched with `--startup_mode`. Child process PID 11436, parent PID 11236, created 16:03:33, is the GoogleDriveFS crash-handler process.
- Registry account keys `Business1`, `FileCoAuth` and `Personal` exist under `HKCU:\\Software\\Microsoft\\OneDrive\\Accounts`; the queried `UserFolder`, `DisplayName` and `TenantId` values were blank for all three keys. This query therefore did not identify a OneDrive sync root.

**Disposition and scope**
- The observed OneDrive and Google Drive processes are sync/delegation candidates, but their actual configured sync roots, protected-path access, open handles and ability to write into any future evidence Data Root are not established.
- The OneDrive sync-service parent PID remains unidentified. Blank queried account values do not prove OneDrive has no sync roots or no delegated activity.
- No sync process was stopped, no registry/configuration value was changed, and no volume, directory, ACL, task, service or application state was modified.
- P1 remains **BLOCKED**; writer exclusion and OS-level process fencing are not established. Production remains **BLOCKED**.


## 13. Machine 1 OneDrive parent-PID follow-up — 2026-12-14

Operator-supplied read-only PowerShell output from Machine 1 (ADMIN):

- A direct query for current PID 10984 returned no process record.
- The OneDrive snapshot still listed `OneDrive.Sync.Service.exe` PID 10376 with recorded parent PID 10984 and creation time 2026-12-14 16:06:20. PID 10984 was absent from the current process snapshot; its former identity and exit time are not established by this query. The child record's stored parent PID does not establish that the parent is still running.
- `OneDrive.exe` PID 10908 remained present, parent PID 7896.
- `FileCoAuth.exe` PID 2536 was present, parent PID 884, created 2026-12-14 16:56:14, under the OneDrive versioned installation directory. Parent PID 884 was not identified in this output.
- The PID 10984 child-process query returned only PID 10376 (`OneDrive.Sync.Service.exe`).

**Disposition and scope**
- OneDrive has at least the observed sync-service and FileCoAuth processes in this snapshot. The ancestry of PID 10376 and PID 2536 is incomplete; PID 10984 and PID 884 were not resolved to process identities.
- This does not identify OneDrive sync roots, establish access to the intended evidence path, or prove that these processes can or cannot write to a future Data Root. Handle and delegated-write scope remain unverified.
- No process was terminated and no sync, registry, storage, ACL, task or service configuration was changed. P1 and production remain **BLOCKED**.


## 14. Machine 1 FileCoAuth parent-process identification — 2026-12-14

Operator-supplied read-only PowerShell output from Machine 1 (ADMIN):

- Current PID 884 was identified as `svchost.exe`, parent PID 660, creation time 2026-12-14 16:02:45. ExecutablePath and CommandLine were blank in the returned CIM record.
- `FileCoAuth.exe` PID 2536, parent PID 884, creation time 2026-12-14 16:56:14, is therefore a child of the observed `svchost.exe` process. The process snapshot does not identify which Windows service(s) are hosted by PID 884.
- `OneDrive.exe` PID 10908 remains parented by `explorer.exe` PID 7896.
- `OneDrive.Sync.Service.exe` PID 10376 retains recorded parent PID 10984, which was absent from the preceding current-process query; its ancestry remains unresolved.

**Disposition and scope**
- The FileCoAuth parent process identity is known only to the `svchost.exe` process level. The hosting service and its relationship to OneDrive/Office coauthoring remain unverified.
- No sync root, protected Data Root access, open-handle inventory or delegated-write capability is established by this process tree.
- No process or service was stopped or reconfigured. No registry, storage, ACL, task or application state was changed. P1 and production remain **BLOCKED**.


## 15. Machine 1 FileCoAuth service-host and signature verification — 2026-12-14

Operator-supplied read-only PowerShell output from Machine 1 (ADMIN):

- PID 884 (`svchost.exe -k DcomLaunch -p`) hosts five running services: `BrokerInfrastructure`, `DcomLaunch`, `PlugPlay`, `Power` and `SystemEventsBroker`. All five report `LocalSystem`; four are configured Automatic and `PlugPlay` Manual.
- PID 660 is `services.exe`, parent PID 588, created 2026-12-14 16:02:45. Its CIM `ExecutablePath` and `CommandLine` fields were blank.
- The local `FileCoAuth.exe` Authenticode signature reports `Valid`, with signer `CN=Microsoft Corporation, O=Microsoft Corporation, L=Redmond, S=Washington, C=US`.

**Disposition and scope**
- The evidence identifies the parent as a shared Windows DCOM-launch service host, not a OneDrive-specific service host. The five hosted services are not individually attributable as the creator/owner of `FileCoAuth.exe` from this snapshot.
- The valid Microsoft signature supports binary publisher authenticity; it does not establish the process's current activity, sync scope, Data Root access, open handles or delegated-write capability.
- No process or service was stopped or reconfigured. No registry, storage, ACL, task or application state was changed. P1 and production remain **BLOCKED**.


## 16. Machine 1 FileCoAuth process-owner inspection — 2026-12-14

Operator-supplied read-only PowerShell output from Machine 1 (ADMIN):

- PID 2536 is `FileCoAuth.exe`, parent PID 884, created 2026-12-14 16:56:14, at `C:\Users\Admin\AppData\Local\Microsoft\OneDrive\26.218.1108.0006\FileCoAuth.exe`.
- `Win32_Process.GetOwner` returned success (`ReturnValue=0`) and owner `ADMIN\Admin`.
- `Get-Process -IncludeUserName` did not return process metadata because the PowerShell session was not elevated. No handle count was obtained from that command.
- The supplied output contains no result from the Handle utility availability/inventory section and no final process-presence result; Handle availability and open-handle inventory therefore remain unknown.

**Disposition and scope**
- Process owner is identified as the interactive local account `ADMIN\Admin`; this does not establish the full effective token, privileges, integrity level, file handles or access to any prospective evidence Data Root.
- No handle was closed, and no process or service was stopped or reconfigured. P1 and production remain **BLOCKED**.


## 17. Machine 1 elevated FileCoAuth process metadata — 2026-12-14

Operator-supplied PowerShell output from an elevated session on Machine 1 (ADMIN):

- PID 2536 (`FileCoAuth.exe`) reports user `ADMIN\Admin`, handle count 409, and start time 2026-12-14 16:56:14.
- A subsequent process-presence query still found PID 2536 with handle count 409.
- `handle.exe` was not found in the command search path (`HANDLE_EXE_NOT_FOUND`); no per-handle enumeration was performed.

**Disposition and scope**
- Elevated process metadata confirms the process identity and current reported handle count only. The 409 handles are not mapped to files, directories, sections or other kernel objects; no conclusion about access to the prospective evidence Data Root is possible.
- No tool was installed, no handle was closed, and no process or service was stopped or reconfigured. P1 and production remain **BLOCKED**.


## 18. Machine 1 OneDrive FileCoAuth registry configuration — 2026-12-14

Operator-supplied read-only registry inspection from Machine 1 (ADMIN):

- `HKCU:\Software\Microsoft\OneDrive` exists and reports client version `26.218.1108.0006`, its current version path, `ClientEverSignedIn=1`, `AutoStartEnabled=1`, and `FileCoAuthRunMarker=1`.
- The same key contains FileCoAuth-related feature/telemetry ramp values and Office/ODC integration identifiers. These are configuration/telemetry indicators, not proof of active file synchronization or access to a particular path.
- `HKCU:\Software\Microsoft\OneDrive\Accounts` exists. Its subkeys are `Business1`, `FileCoAuth` and `Personal`. The operator output does not provide account subkey values, account root paths, or a mapping from the FileCoAuth process to a synchronized directory.
- `HKCU:\Software\Microsoft\OneDrive\FileCoAuth` and `HKLM:\SOFTWARE\Microsoft\OneDrive` were not found at the queried locations.

**Disposition and scope**
- Registry evidence confirms OneDrive client integration and a FileCoAuth-related account subkey, but does not establish a configured sync root, active delegated write path, file handle targets, or access to the prospective evidence Data Root.
- Identifier-like registry values and account metadata are intentionally not reproduced in this audit record.
- No registry value was changed. No process or service was stopped or reconfigured. P1 and production remain **BLOCKED**.

## 19. Machine 1 OneDrive sync-root follow-up — 2026-12-14

Operator-supplied read-only PowerShell output from Machine 1 (ADMIN), collected in an elevated session:

- The OneDrive account subkeys `Business1`, `FileCoAuth` and `Personal` were present under `HKCU:\\Software\\Microsoft\\OneDrive\\Accounts`, but each returned blank `UserFolder`, `DisplayName` and `ServiceEndpointUri` values. No account sync root was identified from these queried registry fields.
- The directory `C:\\Users\\Admin\\OneDrive` exists. The checked sibling paths `OneDrive - Personal` and `OneDrive - Business` do not exist. Directory existence alone does not prove that OneDrive is actively syncing the directory.
- `FileCoAuth.exe` PID 2536 remained present with reported handle count 409 at the final process-presence query.

**Disposition and scope**
- The default OneDrive directory is a candidate path for further read-only sync-status inspection, not a confirmed active sync root. No mapping from FileCoAuth to that directory, no file/directory handle targets, and no access to the prospective evidence Data Root have been established.
- Registry account-root values remain unresolved; blank values do not prove absence of other sync configuration or delegated activity. The 409-handle count is aggregate metadata, not a per-handle inventory.
- The preceding retry of the path-check loop initially failed with a PowerShell parser error; the corrected loop subsequently completed and produced the observations above.
- No process or service was stopped, no handle was closed, no tool was installed, and no registry, storage, ACL, task or application configuration was changed. M1 Data Root remains absent/unapproved. P1 and production remain **BLOCKED**.

## 20. Machine 1 OneDrive scope closure and command-center deployment doctor — 2026-12-14

**OneDrive scope decision (operator-directed):**
- The operator ended the OneDrive investigation and waived the proposed recursive inspection step. No further OneDrive registry, directory, handle, process, sync or reparse-point checks are authorized or required for the current command-center setup task.
- The operator identifies `C:\\Users\\Admin\\OneDrive` as an empty default Windows directory dating from 2025, with no configured account, and declares it unrelated to the selected M1 workspace/Data Root. This is recorded as the operator's scope determination; the waived inspection was not performed and no new independent filesystem verification is claimed.
- Earlier OneDrive process/registry observations in Sections 11–19 remain historical observations only. They are not treated as evidence that OneDrive has access to the selected workspace/Data Root, nor as a blocker for the command-center local development setup.
- No OneDrive process, account, registry value, directory, reparse point or sync configuration was changed.

**M1 workspace and local deployment doctor (operator-supplied PowerShell output):**
- Selected checkout: `D:\\MysticOs-Máy 1\\ui\\command-center`.
- The operator identifies `D:\\MysticOs-Máy 1` as the M1 Data Root/workspace location. The command-center checkout is nested beneath it. This record does not assert that the LotteryEvidenceCapture subdirectory layout, ACL isolation or P1 writer fencing has been validated.
- Runtime: Node.js `v24.18.0`; npm `11.16.0`. Both match the package's declared engine ranges and `packageManager: npm@11.16.0`.
- `node_modules` is present.
- `npm run mysticos:doctor` completed with **5 PASS, 5 WARN, 0 FAIL**. The doctor is read-only.
- Warnings: local Caddyfile absent; `caddy.exe` not found on PATH; no listener on TCP ports 5173, 5174 or 5176. These are setup/readiness warnings, not test failures.
- No application listener was started, no Caddyfile or environment file was created, and no service, firewall, ACL, task, process or production configuration was changed.

**Disposition:**
- M1 command-center toolchain and installed dependency directory satisfy the doctor's checked prerequisites.
- Local HTTPS reverse-proxy setup is incomplete; service ports are currently idle. The doctor result does not establish that the application has been started or that a full build/test gate has passed.
- Continue with targeted local development configuration using the existing repository scripts. Avoid repeating already completed toolchain/doctor checks unless relevant files or environment change.
- P1 process/delegated-writer fencing and production authorization remain **BLOCKED**; this local development checkpoint does not change either status.


## 21. Machine 1 Founder Auth handoff — resume on Machine 2 — 2026-12-14

**Operator-confirmed machine and continuity decision:**
- The operator clarified that the active workstation for this conversation is **Machine 1 (M1)**. The previously suggested `T:\MysticOs Máy 2\...` PowerShell inspection command was therefore not run as an M2 inspection and must not be treated as M2 evidence.
- The operator states that Founder was previously set up on **Machine 2 (M2)** and explicitly directs: save/update the documentation and continue the work on M2.
- The next continuation point is M2's existing checkout, previously recorded in the continuity handoff as `T:\MysticOs Máy 2\ui\command-center`. This is a historical operator-reported path; current M2 checkout state, branch/HEAD, working tree, and local Auth data paths must be verified on M2 before any operation.
- Do not create a new Founder credential or identity, rerun either provisioning wizard, copy credentials/keys to M1, or overwrite/repair existing Auth files as part of this handoff.

**M1 observations retained as M1-only evidence:**
- In `D:\MysticOs-Máy 1\ui\command-center`, the operator's local path check reported `.env.mysticos-auth.ps1` present; Founder credential file `data\auth-local\founder-credential\founder.json` absent; identity registry `data\auth-local\founder-registry\identity.sqlite` absent; the Founder credential, registry, sessions and nonces directories present; and `data\auth-local\caddy\Caddyfile` present.
- The M1 Caddyfile was checked using the same normalization semantics as the Auth orchestrator: trim each line, discard blank lines, then compare the exact six-line HTTPS loopback profile. Result: `AUTH_CADDY_PROFILE_MATCH=True`.
- `caddy.exe validate --config .\data\auth-local\caddy\Caddyfile --adapter caddyfile` returned `Valid configuration` and exit code 0. Caddy emitted a formatting warning only; no `caddy fmt --overwrite` was run.
- Caddy was not started. No application listener was started. The M1 Auth credential and identity registry remain absent at the checked default paths; this does not establish whether the existing Founder records are present on M2.
- Do not repeat M1 Doctor, Node/npm version checks, or the completed M1 Caddy validation absent a relevant change.

**M2 continuation procedure and safety boundary:**
1. On M2, first verify the actual checkout, branch, HEAD/origin divergence and working tree. Preserve all modified, untracked and backup files; do not reset, clean, stash or overwrite local work.
2. Inspect only the established M2 local Auth configuration and the metadata/existence of its Founder credential and identity registry. Do not print credential JSON, verifier, signing keys, step-up keys, session tokens or other secret values.
3. If the expected M2 records exist, run only the documented read-only validation path after verifying its exact prerequisites and local config. Do not provision replacements.
4. Determine any M1/M2 continuity or data-copy requirement only after the M2 source records, integrity, ACLs and key dependencies are verified. No transfer is authorized by this handoff.
5. Do not start Caddy, Founder Auth, Vite or other services merely to inspect the existing records. Do not change ACLs, firewall, scheduled tasks or production configuration.

**Disposition:**
- Resume on M2 to recover and validate the already-established Founder Auth state.
- M1 local development configuration remains separate and incomplete for Founder Auth because its checked credential and registry files are absent.
- P1 process/delegated-writer fencing and production authorization remain **BLOCKED**. This documentation handoff does not alter those gates.
