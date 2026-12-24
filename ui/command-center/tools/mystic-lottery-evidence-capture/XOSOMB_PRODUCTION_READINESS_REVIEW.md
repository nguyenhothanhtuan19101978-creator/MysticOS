# XOSOMB Production Readiness Review

Status: **NOT APPROVED FOR LIVE CAPTURE OR PRODUCTION**
Review scope: P5.DO.3c.14–3c.18, based on the implementation on `main` and Machine 1 targeted test results reported on 2026-12-03.
This review is an engineering readiness assessment. It does not approve the publisher, permission evidence, source registry activation, live capture, result validation, or research activation. The filesystem durability decision was updated on 2026-12-03 after confirmation that the production volume is Windows NTFS.

## Evidence reviewed

The review inspected the XOSOMB authorization contracts and validators, capture adapter, XOSOMB HTTPS transport, shared DNS resolver and pinned HTTPS hop, attempt ledger, filesystem immutable store, SQLite audit sink, orphan reconciler, test fixtures, and current worker/persistence documentation.

Machine 1 reported the following targeted run after P5.DO.3c.13:

- 7 test files passed.
- 117 tests passed.
- 0 failed and 0 skipped.
- Duration: 25.17 seconds.

The run covered:

- `LotteryEvidenceCaptureDnsResolver.test.ts`
- `LotteryEvidenceCaptureHttpsAdapter.test.ts`
- `LotteryEvidenceCaptureHttpsTransport.test.ts`
- `XosombLotteryEvidenceCaptureHttpsTransport.test.ts`
- `LotteryEvidenceCaptureNetworkPolicy.test.ts`
- `XosombCaptureExecutionAdapter.test.ts`
- `XosombCaptureExecutionWorker.test.ts`

This is targeted test evidence, not a full repository build, production deployment test, or live-source test.

## Controls implemented and supported by current tests

| Area                       | Review result                 | Evidence boundary                                                                                                                         |
| -------------------------- | ----------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| Authorization gate         | Implemented                   | Exact origin/path/method/media type, source registry and permission-evidence binding are validated. Fixtures are synthetic.               |
| Trusted authorization date | Implemented                   | Evaluation date derives from the runtime clock in `Asia/Ho_Chi_Minh`; caller-supplied backdating is rejected.                             |
| Redirect handling          | Implemented                   | XOSOMB transport authorizes initial and redirected URLs before DNS and enforces redirect limits.                                          |
| DNS policy                 | Implemented                   | A and AAAA are resolved independently; the complete answer set is checked and a selected address is pinned.                               |
| DNS cancellation           | Implemented                   | Per-host resolver instances receive the overall deadline AbortSignal and call `Resolver.cancel()`.                                        |
| Socket peer                | Implemented                   | Shared HTTPS hop observes `response.socket.remoteAddress` and rejects a peer that differs from the validated pin.                         |
| TLS identity               | Tested at shared-hop boundary | Original hostname is retained for SNI/certificate verification; deterministic local certificate tests replace OpenSSL-generated fixtures. |
| Response bounds            | Implemented                   | Overall deadline and streaming byte ceiling are enforced; compressed content encodings are rejected for XOSOMB.                           |
| Evidence integrity         | Implemented                   | Exact response bytes are hashed; manifest remains `pending_review`; storage key is content-addressed.                                     |
| Attempt idempotency        | Implemented                   | Stable attempt ID, request fingerprint, lease fencing, stored-state audit replay and audited retry are implemented.                       |
| Audit persistence          | Implemented                   | SQLite append-only event table, idempotency, chronological hash chain and signed Merkle checkpoint primitives exist.                      |
| Orphan inventory           | Implemented                   | Read-only comparison reports orphaned and missing object keys; it does not delete or re-hash objects.                                     |

## Blocking items before any live capture

### B1. Publisher and permission approval are absent

The code and test fixtures do not establish that XOSOMB has granted crawler/capture permission. Public accessibility is not permission. The synthetic authorization and synthetic registry entries used in tests must not be promoted into production configuration.

Required before live capture:

- Obtain and preserve the original written permission, license, or applicable publisher terms.
- Independently verify the publisher identity, scope, effective period, allowed paths, methods, media types, rate limits and retention restrictions.
- Review the actual source registry entry and access policy under the approved governance process.
- Keep the candidate source pending until that evidence and review are complete.

### B2. No production composition root or service is wired

The repository documentation states that no production route, scheduler, UI action or service composition is registered. The transport, adapter, worker, SQLite ledger, filesystem store and audit sink are reusable implementation components, not an enabled service.

Required before deployment:

- Create a separately reviewed composition root with explicit, fail-closed configuration.
- Wire the real XOSOMB HTTPS transport, the shared address validator, persistent ledger, immutable store and audit sink.
- Ensure the configured lease duration exceeds the bounded transport timeout with an operational margin.
- Keep AZ24's existing validator and worker allowlist unchanged.
- Do not expose an endpoint or scheduler until authorization and operational controls are approved.

### B3. XOSOMB-specific process-crash recovery — verified

Machine 1 verified the XOSOMB-specific child-process crash/restart tests on 2026-12-03:

- `XosombCaptureExecutionWorker.test.ts`: 1 file, 10 tests passed, 0 failed.
- Both `first-before-audit` and `first-after-audit` process termination windows passed.
- Recovery used the same SQLite ledger, SQLite audit database and filesystem object root.
- Assertions confirmed one adapter execution, one stored object, one valid audit-chain event, and final ledger status `audited`.

This closes the XOSOMB-specific **process-crash recovery** evidence gap. It does not establish host/power-loss durability or deployment filesystem behavior.

Two child-process crash windows are covered by the test:

- Terminate after the XOSOMB adapter has published the synthetic immutable object and the ledger has reached `stored`, before audit append.
- Terminate after the SQLite audit append commits but before the worker calls `markAudited`.
- Restart a fresh XOSOMB worker process against the same SQLite ledger, SQLite audit database and filesystem object root.
- Assert the recovery process does not execute the adapter or rewrite the object, reaches `audited`, and leaves exactly one valid audit-chain event.

The fixture uses synthetic offline evidence and a deterministic adapter port. It does not perform a live HTTP request or prove deployment durability. B3 is verified by the Machine 1 result recorded above; it remains limited to process-crash recovery and does not close host/power-loss durability.

### B4. Filesystem crash durability — limitation explicitly accepted; production gate remains

The confirmed production target is Windows on NTFS. By explicit operator decision (P5.DO.3c.14b.3), retain the current file-handle sync followed by same-directory hard-link publication, preserving atomic no-overwrite behavior. Do not add an unverified directory-flush workaround. The adapter reports `directoryEntrySync: not-provided` and `hostPowerLossDurability: not-proven`; NTFS selection does not change those guarantees. File-content sync and process-crash recovery do not establish that the new hard-link directory entry survives sudden host/power loss.

The detailed decision and Windows API boundary are recorded in `XOSOMB_FILESYSTEM_DURABILITY_REVIEW.md`. The SQLite attempt ledger explicitly sets `PRAGMA synchronous = FULL`; the audit sink also does so. Neither setting closes the filesystem directory-entry durability gap.

Remaining production gates:

- Explicitly document and approve this residual durability limitation in deployment risk acceptance and operator runbooks.
- Perform deployment-specific restart/recovery validation on the actual NTFS volume and storage stack; do not describe process-crash tests as power-loss tests.
- Validate coordinated backup/restore of the object root together with the SQLite ledger and audit database.
- Define operator handling for ledger references whose object keys are missing after restart.

### B5. Audit checkpoints have no independent operational archive

The code can sign and verify Ed25519 Merkle checkpoints, but it does not provision keys, publish checkpoints, retain them externally, rotate keys, or establish independent timestamping.

Required before production:

- Store private signing keys outside the database host and protect them with a defined key-management procedure.
- Export signed checkpoints to a separately controlled append-only archive or independent timestamping service.
- Define public-key trust, key rotation, retention, restore and verification procedures.
- Test recovery when the SQLite database is replaced or rolled back.

### B6. Deployment operations and environment conformance are not complete

The current local tests do not establish production DNS behavior, egress firewall policy, certificate trust configuration, disk capacity, filesystem semantics, SQLite backup/restore, monitoring or incident response.

Required before production:

- Validate DNS, TLS, egress allowlists and redirect behavior in the actual deployment environment.
- Configure service-account ACLs for database, object root, signing keys and checkpoint archive.
- Define retention, backup, restore, disk-full handling, monitoring, alerting, reconciliation cadence and operator runbooks.
- Run deployment-specific crash/durability and restore drills before enabling traffic.

## Additional integration coverage status

- **Offline XOSOMB transport-to-adapter E2E:** implemented and verified on Machine 1 (6 files / 48 tests passed). The test uses a loopback TLS server and the real shared pinned HTTPS hop; it does not contact a live source or exercise production DNS/egress.
- **Independent signed checkpoint archive:** P5.DO.3c.17a contract and canonical envelope are implemented on `main` and verified on Machine 1 (2 files / 22 tests passed, including 8 archive contract tests). No production provider, independent retention, WORM guarantee, trusted timestamp or production key custody is implemented. The 3c.17c provider-neutral assessment helper is only a technical screening boundary and cannot authorize activation. This does not close the archive assurance gate.
- **Coordinated backup/restore:** implemented and verified on Machine 1 under P5.DO.3c.16 (5 files / 37 tests passed). The quiesced local test copies the object root, attempt ledger and audit database as one recovery set, then verifies the restored attempt, audit chain, exact object bytes, full object integrity and orphan reconciliation.
- The backup/restore test is not a live snapshot, deployment-volume drill, or host/power-loss durability test. The accepted NTFS directory-entry limitation remains unchanged.

## Explicit safety invariants

- Every captured manifest remains `pending_review`.
- Successful HTTPS retrieval does not authenticate the publisher or prove that the content is a true draw result.
- No parser output is promoted to a validated domain draw by capture alone.
- No issuer, station, draw identity, dataset publication or research activation follows automatically from capture.
- The AZ24-specific source identity, validator literals and worker allowlist remain unchanged.
- No live XOSOMB request is authorized by this review.

## Decision

**Engineering components: substantially implemented. Machine 1 has verified the offline XOSOMB E2E targeted regression (6 files / 48 tests passed) and the quiesced coordinated backup/restore regression (5 files / 37 tests passed). The 3c.17a checkpoint archive contract is implemented and verified on Machine 1 (2 files / 22 tests passed).**

**Production readiness: BLOCKED.** B1 and B2 are hard governance/activation blockers. B4–B6 remain operational assurance blockers to close and verify before production. B3 process-crash recovery is verified, but does not close B4 host/power-loss durability. The offline E2E result does not change these gates. Do not enable live capture, scheduler, endpoint, or research ingestion as part of this milestone.

## 3c.17b Machine 1 verification (2026-12-03)

The adversarial archive contract and SQLite historical-checkpoint regression passed on Machine 1:

- 2 test files passed.
- 26 tests passed, 0 failed.
- Duration: 7.68s.

This remains deterministic in-memory/test-level verification. Production readiness remains BLOCKED pending independent archive provider, trust/key governance, off-host retention/replication, recovery evidence and remaining governance/operational controls.

## P5.DO.3c.17c provider selection and deployment boundary

Implemented on `main`:

- Added a provider-neutral candidate assessment helper with an explicit minimum-retention policy and evidence references for append-only controls, retention lock, off-host replication, independent IAM, immutable audit logs, export, restore drill, encryption at rest, TLS in transit, out-of-band trusted public keys and signing-key separation.
- The assessment rejects missing capabilities/evidence, invalid metadata, a provider administration domain equal to the application administration domain, and retention below policy.
- The result can indicate eligibility for formal review only. `productionActivationAllowed` is always `false`; no local assessment can approve production activation.

Not implemented / still requiring separate approval:

- No provider/vendor has been selected, and no cloud SDK, endpoint, credential, private key, trust material or network adapter has been added.
- No provider-specific WORM/retention lock, IAM separation, audit log, replication, restore/export, key custody or trusted timestamp evidence has been reviewed or tested.
- No production publisher, runtime loader, composition root, scheduler, endpoint, live capture or research ingestion has been enabled.

Machine 1 verified `LotteryEvidenceCaptureAuditCheckpointArchiveDeployment.test.ts` on 2026-12-03: **1 test file / 4 tests passed / 0 failed**, duration **3.43s**. This is local unit-test evidence for the fail-closed screening helper only. It does not validate any real provider, WORM/retention lock, independent IAM, off-host replication, restore/export, key custody or trusted timestamp. B5 remains open and production readiness remains **BLOCKED**; B1/B2 and B4/B6 are unaffected.

## P5.DO.3c.17c Machine 1 verification (2026-12-03)

- `LotteryEvidenceCaptureAuditCheckpointArchiveDeployment.test.ts`: 4 tests passed.
- Total: 1 test file, 4 tests passed, 0 failed.
- Duration: 3.43s.

The result verifies only the provider-neutral candidate screening logic. It is not evidence of an actual provider's controls or deployment behavior. Production readiness remains **BLOCKED**.

## P5.DO.3c.18 provider security review

A documentation-level long-list comparison is recorded in `XOSOMB_INDEPENDENT_ARCHIVE_PROVIDER_SECURITY_REVIEW.md` for Amazon S3 Object Lock, Azure Blob immutable storage and Google Cloud Storage Bucket Lock.

This research does not establish a configured provider or close B5. No vendor is selected. No cloud resources, keys, credentials, provider SDK, publisher or production integration have been created. Provider choice is gated on confirmed retention/residency/budget/recovery requirements, independent administration, provider-specific configuration evidence, key-custody review, and an independently executed append/retention/replication/export/restore test.

B5 remains **BLOCKED**. B1/B2 and B4/B6 remain unchanged. Production readiness remains **BLOCKED**; no live capture, scheduler, endpoint or research ingestion is authorized.

## P5.DO.3c.18a requirements baseline

Created `XOSOMB_INDEPENDENT_ARCHIVE_REQUIREMENTS_BASELINE.md` to capture operator decisions required before provider selection: existing cloud account boundary, separate archive administration, retention, residency, RPO/RTO, budget, expected volume, key custody, timestamp requirements and operational ownership.

All environment-specific values remain TBD pending operator/governance input. The baseline is documentation-only and does not close B5. No cloud resources or production integrations were created. Production readiness remains **BLOCKED**.

## P5.DO.3c.18b — provider evidence intake scaffold

Created `XOSOMB_INDEPENDENT_ARCHIVE_PROVIDER_EVIDENCE_REGISTER.md` with a common E01–E14 evidence matrix for AWS, Azure and GCP, provenance requirements, evidence status definitions and required witnessed operational tests.

No candidate-specific evidence or approved operator baseline has been supplied. All candidate controls remain TBD; no provider is scored, ranked, selected or approved. This documentation-only preparation does not close B5 or change any production gate. No cloud resource or production integration was created or enabled. Production readiness remains **BLOCKED**.

## P5.DO.3c.18b operator input — cloud tenancy status (2026-12-04)

The operator confirmed that MysticOS currently has no AWS, Azure or Google Cloud account. This is now recorded as a confirmed environment fact in the archive requirements baseline and provider evidence register. No tenant-specific provider evidence is available; all candidate controls remain TBD.

No account or billable resource is authorized or created by this update. Provider selection and account creation remain gated on approved ownership/admin separation, data residency, retention, recovery objectives, budget and operational ownership. B5 remains open. Production readiness remains **BLOCKED**.

## P5.DO.3c.18b operator ownership decision — 2026-12-04

The operator confirmed the intended future archive/cloud account ownership model: personally owned and controlled by the operator as an individual, not an organization or shared account. The personal owner is separate from MysticOS application administration. Application operators/runtime identities must receive least-privilege access and must not control account ownership, retention policy, archive IAM, independent audit evidence or signing/encryption key custody.

Before any account creation or production use, the design must document and test owner-controlled recovery and continuity safeguards for loss of access, device failure, incapacity and account suspension. Credentials, MFA factors, private keys and recovery codes must not be shared. This ownership preference does not itself prove independent administration or close B5.

No provider is selected; no cloud account or resource is created; no expenditure is authorized. B5 remains open and production readiness remains BLOCKED. B1/B2 and B4/B6 are unchanged.

## P5.DO.3c.18c — personal archive account governance and recovery design

Created `XOSOMB_PERSONAL_ARCHIVE_ACCOUNT_GOVERNANCE_AND_RECOVERY_PLAN.md` defining the sole personal-owner boundary, separation from MysticOS application administration, owner-controlled primary/backup authentication and recovery, least-privilege workload access, and continuity scenarios including device loss, contact-channel compromise, MFA loss, incapacity/death and provider suspension.

This is a governance design only. No provider-specific recovery capability has been validated, no owner recovery method has been approved or drilled, and no cloud account/resource, credential, MFA factor, recovery code, key or billable service was created. B5 remains open; production readiness remains BLOCKED. B1/B2 and B4/B6 are unchanged.

## P5.DO.3c.18d — archive retention and recovery policy baseline

Created `XOSOMB_ARCHIVE_RETENTION_AND_RECOVERY_POLICY.md` defining per-data-class retention, legal-hold and protected-expiry controls, independently recoverable copy requirements, replication monitoring, publication/archive recovery RPO/RTO, restore drills and provider exit/export.

All retention durations, legal/data-residency decisions, recovery objectives, topology and cost approvals remain TBD and untested. This documentation-only milestone creates no cloud resources, keys, credentials or runtime integration and does not close B5. Production readiness remains **BLOCKED**; B1/B2 and B4/B6 are unchanged.

## P5.DO.3c.18e — provider selection approval gate

Created `XOSOMB_ARCHIVE_PROVIDER_SELECTION_APPROVAL_GATE.md` with 20 decision fields, mandatory provider evidence, fail-closed selection rules and G0–G6 approval stages. Personal ownership and no existing cloud tenancy are confirmed; provider, residency, retention, RPO/RTO, budget, key custody, operations and provider-specific evidence remain pending.

The gate explicitly does not authorize provider selection, account creation, payment, cloud resource provisioning or production integration. B5 remains open; B1/B2, B4 and B6 remain unresolved. Production readiness remains **BLOCKED**.

## P5.DO.3c.19 — owner requirements decision

Owner direction is recorded: non-Vietnam storage regions acceptable; personal sole account ownership; provider-default encryption, TLS and private-only access mandatory; simplest major-provider option and recurring USD 0/month target; no paid upgrade or unapproved charge. The minimal profile is checkpoint/trust material only, 5 GB initial ceiling, one region, no paid replication/compute, no automatic expiry, owner-controlled export and fail-closed pause before quota overrun.

Public Free Tier review does not prove strict zero-charge operation for any candidate. Google Cloud Storage has the closest recurring allowance but requires billing and can bill overages on paid billing; AWS/Azure options reviewed are time-limited. No provider/account/resource/billing is approved. Numeric retention, volume/growth, legal hold, trusted timestamp and RPO/RTO remain TBD. B5 remains open; B1/B2, B4 and B6 remain unresolved. Production readiness remains **BLOCKED**.

## P5.DO.3c.20 — Free Tier and zero-billing feasibility

Created `XOSOMB_FREE_TIER_ZERO_BILLING_FEASIBILITY_REVIEW.md` comparing official Google Cloud Storage, AWS and Azure terms against the owner's strict USD 0/month requirement.

No candidate passes the strict zero-charge gate. Google Cloud Storage is closest to recurring free storage but requires Cloud Billing and paid-account overages are possible. AWS Free account plan and Azure free-account paths are time-limited; continued use/overages may require paid service. Public terms do not prove account-specific no-charge behavior.

Provider selection, account creation, billing activation and payment remain unauthorized. B5 remains open; B1/B2, B4 and B6 remain unresolved. Production readiness remains **BLOCKED**.

## P5.DO.3c.21 — personal cloud drive alternatives

Created `XOSOMB_PERSONAL_CLOUD_DRIVE_ALTERNATIVE_ASSESSMENT.md` comparing Google Drive, OneDrive Personal and Dropbox Basic. Consumer drives offer personal-account storage and provider-managed encryption/TLS, but are mutable, have finite version/trash recovery and do not demonstrate WORM or independent archive administration.

A personal cloud drive may be considered only as a secondary owner-controlled export copy, not as the B5 independent signed archive. No account was accessed, connected or provisioned; no file was uploaded. Provider selection remains unapproved. B5 remains open; B1/B2, B4 and B6 remain unresolved. Production readiness remains **BLOCKED**.

## P5.DO.3c.22 — existing personal Google Drive clarification

Owner confirms their personal Google Drive was used for ordinary MysticOS application data in the early project period, before GitHub was adopted. This does not prove the Drive is currently active, a complete backup, or an XOSOMB archive. Existing contents must be preserved; no repurposing, deletion, overwrite, reorganization or sync is authorized.

ChatGPT's Google Drive connector is unavailable in this environment (`DISABLED_BY_ADMIN` / `NOT_AVAILABLE`), so quota, contents, permissions and current integration could not be inspected. No account connection or file operation occurred. B5 remains open; B1/B2, B4 and B6 remain unresolved. Production readiness remains **BLOCKED**.

## P5.DO.3c.22 — bounded GitHub repository scan

Read-only searches on GitHub `main` for common Google Drive integration identifiers found only conceptual references in the legacy Plugin SDK and generic architecture blueprint. No direct Drive endpoint/library match was returned. This is not a complete audit: local ignored files, environment configuration, deployment secrets, OAuth grants, runtime traffic and owner Drive contents were not inspected. Do not conclude Drive is unused or that historical data has been migrated. A read-only Machine 1 local audit remains necessary. No Drive files were accessed or changed. B5 remains open and production readiness remains **BLOCKED**.

## P5.DO.3c.23 — free dual-provider archive design recorded (2026-12-04)

Created `XOSOMB_FREE_DUAL_PROVIDER_CHECKPOINT_ARCHIVE_DESIGN.md` to evaluate a personal GitHub Private repository with checkpoint packages in GitHub Releases as the proposed primary owner-controlled archive/index, plus a manually copied secondary package in a separate new private Google Drive folder. The design keeps all historical MysticOS Drive application-data folders untouched, prohibits use of `appDataFolder`, and requires a local verified copy, synthetic-only proof-of-concept, exact-byte/hash/signature/sequence checks and a zero-charge stop condition.

This does not establish account-specific GitHub/Drive quota, private visibility, immutable-release availability, restore capability or successful upload/download. No repository, release, Drive folder, account connection, OAuth grant, file transfer, automation or billing action was performed or authorized. GitHub and personal Drive remain owner-controlled services, not independent WORM custody; B5 remains open. This proposal does not close B1/B2, B4 or B6 and does not authorize live capture, scheduler, production publisher or research ingestion. Production readiness remains **BLOCKED**.

## P5.DO.3c.24 — synthetic dual-provider POC execution gate (2026-12-04)

Execution plan: `XOSOMB_SYNTHETIC_DUAL_PROVIDER_POC_EXECUTION_PLAN.md`. Plan-only; no external destinations or accounts were created or accessed. Repository and Drive-folder creation each require explicit owner approval, followed by zero-cost/private-access verification. The POC is synthetic-only, manually operated and fail-closed. No real checkpoint, historical MysticOS Drive data, production key, OAuth, automation, paid feature or billing is in scope. POC execution is NOT STARTED; B5 remains open and production readiness remains **BLOCKED**.

## P5.DO.3c.28 — Recovery Acceptance & Operational Safety Gate (2026-12-06)

Created `P5_DO_3c_28_RECOVERY_ACCEPTANCE_AND_OPERATIONAL_SAFETY_GATE.md` to consolidate the local recovery activation acceptance evidence and operator response for `ambiguous-commit`, `committed-but-unresolvable`, CAS conflict, restore abandonment, startup `recovery-required`, and Worker drain/close conditions.

The baseline source review and Machine 2 results supplied by the operator are recorded with provenance. The milestone defines a fail-closed runbook, evidence record template, and G1–G9 acceptance matrix. G1–G4 are supported by source review and supplied local regression/typecheck results; G5 is documented pending owner/operator review. Independent anchor authority, independently administered archive custody/WORM, witnessed measured RPO/RTO, and production operations remain open. No production activation, live capture, scheduler, endpoint, cloud resource, external transfer, billing, or key-custody change was performed or authorized. Production readiness remains **BLOCKED**.

## P5.DO.3c.28 — read-only recovery diagnostic implementation update (2026-12-06)

The owner confirmed the single-operator incident model and mandatory read-only diagnostic prerequisite. The dedicated module `LotteryEvidenceCaptureReadOnlyRecoveryDiagnostic.ts` and focused tests were added on `main`.

The module reads activation, registry, audit and archive evidence from temporary copies of the SQLite DB/WAL components; the source SHM sidecar is checked for stability but not copied, and SQLite may rebuild SHM only beside the temporary copies. SQLite is opened only on the copies in read-only mode with connection-local query-only enabled. It validates the pointer/registry pair, SQLite integrity, canonical snapshot digest and signed anchor/archive/audit relationships through the existing verifier. It requires capture admission and recovery mutations to be frozen, fails closed if source files change during copying, emits a bounded JSON report, and contains no recovery mutation or Worker activation path.

The tests currently cover refusal without the quiescence attestation, empty-pointer handling, missing registry pair handling, and preservation of source DB bytes/directory entries. **These tests are authored but have not yet been executed on Machine 2 in this update.** The focused test, full 35+ file feature suite and `tsconfig.lottery-worker.json` check remain required before G5 operational-use readiness can be accepted.

G5 policy is owner-confirmed; G5 diagnostic validation remains pending. G6 independent anchor authority, G7 independent archive custody/WORM, G8 measured RPO/RTO, and G9 production operations remain open. No production activation, live capture, scheduler, endpoint, cloud resource, external transfer, billing or key-custody change is authorized. Production readiness remains **BLOCKED**.

## P1 dual-host Machine 2 preparation checkpoint — 2026-12-14

Repository baseline reviewed: `5547718e8aa152cb7115581045b618da387aa817`.

The operator supplied read-only Machine 2 inventory showing interactive identity `BUSADMIN\\pc`, NTFS volume `T:` (label `MysticOS`, health `Healthy`), and no existing `MysticOs-Xosomb-Capture-M2` task or scoped matching process. The operator explicitly approved retaining `BUSADMIN\\pc` as the intended M2 Run-As identity and approved creating `T:\\MysticOS\\Data\\LotteryEvidenceCapture` plus its six directories: `coordinator`, `ledger`, `audit`, `archive`, `recovery`, and `objects`.

All six directories were verified with protected DACLs containing exactly SYSTEM FullControl, BUILTIN\\Administrators FullControl, and BUSADMIN\\pc Modify,Synchronize; inheritance is disabled and owner remains BUSADMIN\\pc. A subsequent read-only tree check confirmed all six directories empty, with no SQLite/WAL/SHM/journal or object artifacts. P1-B directory DACL configuration is therefore verified for this M2 root.

Limitations: BUSADMIN\\pc is also the interactive account, so ACLs do not separate manual writes from task writes. The scoped task/process search is not a complete delegated-writer inventory. No M2 scheduled task, service, database, capture, or production runtime was created or activated. Machine 1 inventory is pending the operator's return to that host. P1 and production readiness remain **BLOCKED** pending M1/M2 reconciliation, complete writer/process inventory, supervisor fencing and Windows integration evidence.

## P1/P2 — Machine 2 storage power-loss assessment (2026-12-14)

Operator-confirmed environment: M2 is a desktop PC, has no internal battery, and does not use an external UPS. Read-only Windows evidence identifies KIOXIA KXG60ZNV256G NVMe (firmware AGHA4101) on Microsoft stornvme 10.0.26100.9818; T: is NTFS 3.1, Healthy, and NOT Dirty. The exact PhysicalDisk advanced-property query returned IsDeviceCacheEnabled=True and IsPowerProtected=False. Temperature was 29°C and wear 0; power-on hours and read/write error counters were unavailable. NVMe Identify Controller and firmware-specific PLP evidence were not collected.

The application stores reviewed use WAL and synchronous=FULL; this does not prove hardware flush persistence during sudden power loss. The immutable object store provides file-content sync and same-directory hard-link publication but does not provide directory-entry sync. The repository's existing process-crash tests therefore do not prove host power-loss durability.

**B4 disposition: OPEN / NOT VERIFIED.** This is an evidence record, not an owner acceptance of residual risk. No UPS, battery, PLP, or power-loss test is present to close the gap. No cache/driver/power-policy change, database initialization, production runtime, capture, scheduler, route, external resource, or billing action was performed. Production readiness remains BLOCKED.

## P1 — Machine 1 delegated-writer inventory checkpoint (2026-12-24)

Repository branch reviewed: `main`, head `42396191f7c46e5e479a6dfe2b8817d014573ac6` before this documentation update. Evidence below is operator-supplied read-only Windows 10 Pro output from Machine 1; it is an inventory checkpoint, not a fencing test.

- Host: `ADMIN`; interactive identity: `ADMIN\\Admin`; local Administrators group membership was previously observed enabled.
- Scoped runtime process query found only two `powershell.exe` processes among the queried runtime names. Their observed parent processes were `explorer.exe` (PID 7744) and `RuntimeBroker.exe` (PID 6132), respectively; both process owners were `ADMIN\\Admin`. No Node/npm/Python/Java/.NET/Caddy/Nginx/database runtime was returned by that query.
- The scoped running-service query returned no service whose executable path matched the specified MysticOS/XOSOMB/runtime patterns. This was not a complete service inventory.
- Three running scheduled tasks were returned: `SystemSoundsService`, `NetworkStateChangeTask`, and `CacheTask`. Their queried Principal.UserId and Action Execute/Arguments fields were empty; LogonType was Group and RunLevel Limited. Their actions therefore remain unidentified by this query; do not infer that they have no action or no writer capability.
- The enabled-task action scan, limited to the specified executable/argument patterns and first 15 matches, returned only `\\Activation-Renewal` (SYSTEM, Highest), executing `%ProgramData%\\Activation-Renewal\\Activation_task.cmd Task`.
- The Activation-Renewal script was inspected read-only. SHA256: `92CBBA9CC589EB3D064422EF90A5FBC3416501B1CABBC33EF549AAD4A3E680E4`. Authenticode status was `UnknownError`. The visible script identifies itself as part of Microsoft Activation Scripts (MAS), configures KMS registry values, starts `sppsvc`, uses WMI/CIM activation paths, writes its own log, and selects/resolves external KMS servers using `ping`/`pathping`. No MysticOS/XOSOMB path reference was found by the supplied searches. This is classified as an external Windows activation task, not an identified MysticOS writer; its SYSTEM privilege and external network behavior are retained as an environment note. The script was not executed and the task was not changed.
- Storage evidence remains unchanged: C: is the system SSD; F: and G: are user-data volumes on the HDD with a user-confirmed hidden bad-sector partition on that disk. The hidden partition remains excluded. F:/G: are not approved as XOSOMB Data Root; C: has not been approved or repurposed. No Data Root is approved.
- No process/service/task was stopped or modified. No ACL, firewall, Registry, partition, disk, scheduler or production configuration was changed.

**P1 disposition: OPEN / NOT PASS.** These scoped searches do not prove a complete delegated-writer inventory; they do not identify all service actions, task COM handlers, child/broker processes, open handles, external services or processes with access to protected paths. No supervisor-owned process-incarnation boundary, Job Object containment, launch serialization/drain, signed fencing evidence or witnessed Windows fencing integration test has been demonstrated. The P1 exit criteria remain unmet.

**Next bounded investigation:** obtain a complete read-only inventory of running Windows services (service name, state, start account, PID, executable path and command line where available), then reconcile service-hosted processes and service DLL/host relationships. Keep all changes/deployment actions separately gated. Do not select or create a Data Root until the storage decision is explicitly authorized. Production readiness remains **BLOCKED**; no live capture, scheduler, endpoint or research ingestion is authorized.

## P1 — Machine 1 service/process reconciliation (2026-12-24)

Operator-supplied read-only Windows 10 Pro output reports:

- Running service inventory count: 107.
- Service PID/process reconciliation returned no mismatches; every running service PID in this query matched a process returned by the process inventory.
- The executable-path exception query (outside `C:\\Windows` and `C:\\Program Files`) returned exactly three services, all under the Windows Defender Platform directory `C:\\ProgramData\\Microsoft\\Windows Defender\\Platform\\4.18.26110.10-0\\`: `MDCoreSvc` (LocalSystem, PID 2284, `MpDefenderCoreService.exe`), `WdNisSvc` (LocalService, PID 8272, `NisSrv.exe`), and `WinDefend` (LocalSystem, PID 3872, `MsMpEng.exe`).
- The prior running-service account filter returned no non-builtin service accounts.

This reconciles service PID presence and classifies the three path exceptions by their reported service names and executable paths. The executables' digital signatures, loaded service DLLs, shared service-host mappings, child/broker processes, open handles and access to any eventual protected Data Root have not been verified. The Defender path exceptions are not evidence of MysticOS writers. No service or process was stopped, started, reconfigured or modified.

**P1 disposition remains OPEN / NOT PASS.** This evidence narrows the current service inventory but does not establish a complete delegated-writer inventory or demonstrate supervisor fencing. No Data Root is approved; production readiness remains **BLOCKED**.

**Next bounded investigation:** read-only mapping of service-hosted processes to their hosted service names and service DLL registrations, followed by signature verification of the three Defender executables. Do not change services, registry, ACLs, firewall, storage or production configuration.

## P1 — Machine 1 service-host, Service DLL and Defender signature checkpoint (2026-12-24)

Operator-supplied read-only Windows 10 Pro output reports:

- 79 running `svchost.exe` processes and 85 running services whose reported PID maps to one of those processes.
- The sample host mapping showed PID 876 hosting `BrokerInfrastructure`, `DcomLaunch`, `PlugPlay`, `Power` and `SystemEventsBroker`; PID 1020 hosting `RpcEptMapper` and `RpcSs`; and PID 436 hosting `LSM`. These are sample rows, not a complete per-host mapping in the recorded output.
- 204 service `ServiceDll` registrations were returned. The displayed sample was `AJRouter` → `C:\\Windows\\System32\\AJRouter.dll`, `AppIDSvc` → `C:\\Windows\\System32\\appidsvc.dll`, and `Appinfo` → `C:\\Windows\\System32\\appinfo.dll`. The full 204-row mapping has not been reviewed or retained in this checkpoint.
- Authenticode verification returned `Valid` for all three previously identified Windows Defender executables: `MpDefenderCoreService.exe`, `NisSrv.exe` and `MsMpEng.exe`; each reported signer subject was Microsoft Windows / Microsoft Corporation.

The signature results support the identity of those three Defender binaries at the time of inspection. They do not verify the remaining service executables or all Service DLLs. The 79/85/204 counts are inventory counts, not proof that each hosted component has been checked for access to protected paths. No service, process, registry value, ACL, firewall, storage or production setting was changed.

**P1 disposition remains OPEN / NOT PASS.** The next bounded step is to retain and review the complete service-to-host and ServiceDll mapping, then identify non-Windows/non-Microsoft service modules and their configured image paths for read-only signature/path review. This still does not replace the required delegated-writer access inventory or witnessed supervisor-fencing integration test. No Data Root is approved; production readiness remains **BLOCKED**.

## P1 — Machine 1 nonstandard service module scan (2026-12-24)

Operator-supplied read-only Windows 10 Pro output reports:

- Service DLL registrations outside `C:\\Windows` and `C:\\Program Files`: **0**.
- Service executable paths outside those standard roots: **3** — `MDCoreSvc`, `WdNisSvc` and `WinDefend`, all under the Windows Defender Platform directory recorded in the preceding checkpoint.
- All three executable signatures were previously reported as Authenticode `Valid`, signed by Microsoft Windows / Microsoft Corporation.

This narrows the service-module path exceptions found by the supplied scan to the three verified Defender executables. It does not validate every in-root service binary or DLL signature, enumerate every non-service delegated writer, or prove access denial to a future protected Data Root. No configuration or running service was changed.

**P1 disposition remains OPEN / NOT PASS.** Next bounded step: complete a read-only review of non-Microsoft service identities and binary/module metadata (including service command lines and DLL paths), then reconcile any non-service scheduled-task, broker, child-process or external-writer paths. No Data Root is approved; production readiness remains **BLOCKED**.

## P1 — Machine 1 service identity inventory checkpoint (2026-12-24)

Operator-supplied read-only Windows 10 Pro output reports:

- Total services enumerated: **288** (this query included services beyond the running-only subset used in the earlier checkpoint).
- StartName grouping: `LocalSystem` 176, `NT AUTHORITY\\LocalService` 70, `NT AUTHORITY\\NetworkService` 22, and **20 services with an empty StartName**.
- The query's `NON-BUILTIN_SERVICE_COUNT=0` excludes empty StartName values and excludes `NT SERVICE\\...` virtual service accounts by design. The separate virtual-account count was 0.

**Interpretation:** no explicit non-builtin or `NT SERVICE\\...` account was returned by these filters, but the 20 blank-account services remain unresolved and must not be classified as built-in or harmless. Their service names, state, PID and executable configuration were not included in the supplied output. This is not a complete service identity clearance. No service configuration or account was changed.

**P1 disposition remains OPEN / NOT PASS.** Next bounded step: enumerate the 20 services with empty StartName and inspect their service configuration (name, state, start mode, PID, PathName, service type and associated registry ImagePath/ServiceDll where applicable), read-only. No Data Root is approved; production readiness remains **BLOCKED**.

## P1 — Machine 1 empty-StartName per-user service review (2026-12-24)

Operator-supplied read-only Windows 10 Pro output enumerated all 20 services whose `Win32_Service.StartName` was empty. All 20 names have the per-user service-instance suffix `_6e032`; their display names identify Windows per-user services (Agent Activation Runtime, GameDVR/Broadcast, Bluetooth User Support, Capture, Clipboard, Connected Devices Platform, ConsentUX, CredentialEnrollmentManager, DeviceAssociationBroker, DevicePicker, DevicesFlow, LxssManagerUser, Messaging, OneSync, PimIndexMaintenance, PrintWorkflow, Udk, Unistore, UserData and Windows Push Notifications).

- All 20 reported executable command lines point to `C:\\Windows\\System32\\svchost.exe` or, for the stopped CredentialEnrollmentManager instance, `C:\\Windows\\System32\\CredentialEnrollmentManager.exe`.
- Four instances were running: `cbdhsvc_6e032` (PID 8784), `CDPUserSvc_6e032` (PID 3652), `OneSyncSvc_6e032` (PID 15732) and `WpnUserService_6e032` (PID 3516). The other 16 were stopped with PID 0.
- The listed instances use Manual or Auto start modes. The supplied `ServiceType=Unknown` values are retained as reported and are not interpreted as proof of an unknown executable or service implementation.
- The instance suffix and display names are consistent with Windows per-user service instances, which explains why a blank StartName appeared in this inventory. However, the output does not establish the effective security token/owner of the four running service processes, their template-service configuration, service SID settings, loaded modules, or access to any eventual protected Data Root.

This narrows the 20 blank-StartName entries to Windows per-user service instances by their names and reported image paths. It does not establish that their runtime tokens cannot write to protected paths, and it does not complete the delegated-writer inventory. No service, process, account, registry value, ACL, firewall, storage or production setting was changed.

**P1 disposition remains OPEN / NOT PASS.** Next bounded step: read-only resolve the four running instance PIDs to process owner, parent process, command line and loaded modules; then inspect the corresponding unsuffixed per-user service template configuration and service SID settings. Do not stop or reconfigure these Windows services. No Data Root is approved; production readiness remains **BLOCKED**.

## P1 — Machine 1 per-user service runtime identity checkpoint (2026-12-24)

Operator-supplied read-only Windows 10 Pro output resolved the four running per-user service instance PIDs identified in the preceding checkpoint:

- PIDs 8784 (`cbdhsvc`), 3652 (`CDPUserSvc`), 15732 (`OneSyncSvc`) and 3516 (`WpnUserService`) all reported process owner `ADMIN\\Admin`, parent `services.exe` PID 668, and image `C:\\Windows\\system32\\svchost.exe`.
- Their command lines identify the expected service host groups: `ClipboardSvcGroup` for cbdhsvc and `UnistackSvcGroup` for the other three. The command line did not include `-s OneSyncSvc` for PID 15732.
- The unsuffixed template registry query reported `ObjectName=LocalSystem` and `ServiceSidType=1` for `cbdhsvc`, `CDPUserSvc` and `WpnUserService`; their ServiceDll values were respectively `cbdhsvc.dll`, `CDPUserSvc.dll` and `WpnUserService.dll` under `C:\\Windows\\System32`.
- The `OneSyncSvc` template query returned blank `ObjectName` and `ServiceSidType`, with `APHostService.dll` as its reported ServiceDll. This template needs further read-only resolution; do not infer its effective token from the blank registry values.
- The process-owner result (`ADMIN\\Admin`) differs from the template `ObjectName=LocalSystem` values for three services. These are distinct observations (process owner vs. template registry configuration); the output alone does not resolve per-service impersonation, service SID/token details, or effective access rights.

This checkpoint narrows process ancestry, process ownership and template image/DLL metadata for the four running per-user instances. It does not establish their effective per-service access tokens or whether they can write to a future protected Data Root. No service, process, registry value, ACL, firewall, storage or production setting was changed.

**P1 disposition remains OPEN / NOT PASS.** Next bounded step: inspect the actual service instance and template configuration via read-only SCM queries (including service SID configuration and required privileges) and verify signatures of the four referenced System32 DLLs. Resolve the OneSyncSvc blank template fields without modifying them. No Data Root is approved; production readiness remains **BLOCKED**.

## P1 — Machine 1 per-user service SCM configuration checkpoint (2026-12-24)

Operator-supplied read-only `sc.exe` output distinguishes the per-user service instances from their unsuffixed templates:

- The four instances (`cbdhsvc_6e032`, `CDPUserSvc_6e032`, `OneSyncSvc_6e032`, `WpnUserService_6e032`) are reported as `USER_SHARE_PROCESS INSTANCE`, with blank instance `SERVICE_START_NAME`, `SERVICE_SID_TYPE: NONE` and no configured required-privilege list.
- Their unsuffixed templates are reported as `USER_SHARE_PROCESS TEMPLATE`. `cbdhsvc`, `CDPUserSvc` and `WpnUserService` specify LocalSystem, unrestricted service SID and SeImpersonatePrivilege; WpnUserService also lists SeCreateGlobalPrivilege. `OneSyncSvc` reports blank start name, SID type NONE and no required privileges.
- All four instance command lines use Windows `svchost.exe` under the expected ClipboardSvcGroup or UnistackSvcGroup.
- The four attempted DLL signature checks did **not** verify signatures: `Get-AuthenticodeSignature` returned FileNotFound for the supplied paths `C:\\Windows\\System32\\cbdhsvc.dll`, `CDPUserSvc.dll`, `APHostService.dll` and `WpnUserService.dll`. The prior registry-derived paths and these file-not-found results are unresolved; no signature status or publisher identity is inferred.

The instance/template SCM results explain the blank instance StartName and show that OneSyncSvc differs from the other three templates. They do not prove the effective token/impersonation behavior of the running host process or effective access to any protected path. The DLL identity/path discrepancy must be resolved before claiming module verification. No service, process, registry value, ACL, firewall, storage or production setting was changed.

**P1 disposition remains OPEN / NOT PASS.** Next bounded step: read the raw ServiceDll registry values (including their original type and unexpanded contents) for the four templates and instances, test exact path existence, and search only the relevant Windows system directories for those exact DLL filenames. Do not modify service configuration or copy/replace any binaries. No Data Root is approved; production readiness remains **BLOCKED**.

## P1 — Machine 1 ServiceDll path resolution checkpoint (2026-12-24)

Operator-supplied read-only registry/path checks resolved the four unsuffixed template `Parameters\ServiceDll` values to literal paths:

- `cbdhsvc` → `C:\Windows\System32\cbdhsvc.dll`
- `CDPUserSvc` → `C:\Windows\System32\CDPUserSvc.dll`
- `OneSyncSvc` → `C:\Windows\System32\APHostService.dll`
- `WpnUserService` → `C:\Windows\System32\WpnUserService.dll`

All four exact paths returned `Test-Path = False`. Exact-name searches in `C:\Windows\System32` and `C:\Windows\SysWOW64` returned no matching files. The four suffixed instance Parameters lookups reported `SERVICE_DLL_NOT_REGISTERED_OR_UNREADABLE`; this does not distinguish absent instance Parameters keys from access/read errors. No DLL signature was verified.

This leaves a material inconsistency between the template registry values and the files present at the expected paths. It is not evidence by itself of tampering, maliciousness, or a broken running service: the search was limited to two directories, and no component-store, servicing, file-redirection, or runtime module-load evidence was collected. Do not repair, restore, copy, register, or replace files based on this observation.

**P1 disposition remains OPEN / NOT PASS.** Further investigation, if authorized, should first establish OS build/architecture and inspect the service host's actually loaded module paths and Windows component-store ownership using read-only methods. Do not terminate or restart service hosts. No service, process, registry, ACL, firewall, storage or production setting was changed. Production readiness remains **BLOCKED**.

## P1 — Machine 1 service-host module check (2026-12-24)

Operator-supplied read-only check reports Windows 10 Pro, version 10.0.19045, build 19045, 64-bit. The four previously inventoried per-user service PIDs (8784, 3652, 15732, 3516) still resolved to processes named `svchost` during this check. Module enumeration produced no matching rows for `cbdh`, `CDP`, `APHost`, or `WpnUser`; no module-enumeration access error was shown.

This is a bounded negative observation, not proof that the services have no DLL modules or that the registry-referenced DLLs are not loaded under another module name/path. The output does not include the complete module lists, service-to-process mapping at the exact sampling instant, or loaded module paths. Thus the four missing expected ServiceDll paths remain unresolved. Do not infer tampering or repair Windows based on this check.

No service or process was stopped/restarted; no registry, ACL, firewall, storage, or production setting was changed. **P1 remains OPEN / NOT PASS; production readiness remains BLOCKED.**

## P1 — Machine 1 full service-host module enumeration checkpoint (2026-12-24)

The operator supplied the output of a read-only `Get-Process` inspection for PIDs 8784, 3652, 15732 and 3516. All four still resolved as `svchost`. For each process, `$p.Path` was blank and the subsequent `$p.Modules | Select-Object ModuleName,FileName` emitted no rows. No exception text was emitted.

This output does **not** establish that the processes have no loaded modules. It establishes only that this particular PowerShell enumeration returned no module rows and no process path. The cause (API/access behavior, process state, or another environmental limitation) is not determined. The earlier filtered module query is likewise not evidence of absence. ServiceDll path inconsistency remains unresolved.

No process/service was stopped or restarted; no registry, ACL, firewall, storage, or production setting was changed. **P1 remains OPEN / NOT PASS; production readiness remains BLOCKED.**

## P1 — Machine 1 CIM + Tasklist service-host cross-check (2026-12-24)

Operator-supplied read-only output now provides the missing process identity and loaded-module-name evidence:

- CIM resolves PID 8784 to `C:\Windows\system32\svchost.exe -k ClipboardSvcGroup -p -s cbdhsvc`; PID 3652 to `C:\Windows\system32\svchost.exe -k UnistackSvcGroup -s CDPUserSvc`; PID 15732 to `C:\Windows\system32\svchost.exe -k UnistackSvcGroup`; PID 3516 to `C:\Windows\system32\svchost.exe -k UnistackSvcGroup -s WpnUserService`. All report parent PID 668.
- Tasklist `/m` lists `cbdhsvc.dll` in PID 8784, `cdpusersvc.dll` in PID 3652, `aphostservice.dll` in PID 15732, and `wpnuserservice.dll` in PID 3516. These correspond by filename (case-insensitive) to the four template ServiceDll basenames previously read from Registry.
- This resolves the earlier ambiguity about whether the corresponding module names appear in the four service-host processes: they do. It does **not** resolve their full loaded file paths, file hashes, signatures, or component-store ownership. The earlier `Test-Path=False` findings concern the exact expected `C:\Windows\System32` paths; Tasklist `/m` reports module names only and does not prove those modules were loaded from those paths.
- Earlier PowerShell `Get-Process.Modules` enumeration returned no rows, while Tasklist now supplies module names. Record the former as an enumeration limitation, not as evidence that modules were absent.

Next evidence must be read-only and path-specific: obtain the full loaded-module paths for those exact PIDs/names using a trusted Windows-native inspection method, then verify file existence, signer and hash at the resolved paths. Do not load, unload, replace, register, or repair any module; do not restart/terminate service hosts.

No service/process/configuration changes were made. **P1 remains OPEN / NOT PASS** pending writer inventory/fencing proof; production readiness remains **BLOCKED**.

## P1 — Machine 1 full DLL path query limitation (2026-12-24)

The operator's latest read-only query reports `POWERSHELL_64BIT=False`. `Get-Process -Id <PID> -Module` failed for all four target service-host PIDs (8784, 3652, 15732, 3516) with `Cannot enumerate the modules of the "svchost" process.` No module paths were returned.

This is an explicit module-enumeration failure from a 32-bit PowerShell process on the previously confirmed 64-bit Windows 10 installation. It does not contradict Tasklist's earlier module-name inventory and does not establish that the modules are absent. The full loaded-module paths, signatures and hashes remain unverified.

Next bounded read-only step: repeat the exact four-module path query from a native 64-bit PowerShell process (launch through the `Sysnative` alias from this 32-bit process). If enumeration still fails, retain the error and do not escalate to process injection, remote-memory manipulation, service restart, or third-party driver installation.

No service/process/configuration changes were made. **P1 remains OPEN / NOT PASS**; production readiness remains **BLOCKED**.

## P1 — Machine 1 native 64-bit loaded DLL path resolution (2026-12-24)

The operator reran module enumeration in native 64-bit PowerShell (`POWERSHELL_64BIT=True`) on the confirmed 64-bit Windows 10 Pro build 19045 host. All four target service-host modules now resolve to full paths:

- PID 8784 / `cbdhsvc.dll` → `C:\Windows\System32\cbdhsvc.dll`
- PID 3652 / `cdpusersvc.dll` → `C:\Windows\System32\cdpusersvc.dll`
- PID 15732 / `aphostservice.dll` → `C:\Windows\System32\aphostservice.dll`
- PID 3516 / `wpnuserservice.dll` → `C:\Windows\System32\wpnuserservice.dll`

This resolves the previous apparent file/path discrepancy: the earlier path checks were run in a 32-bit PowerShell process, whereas the native 64-bit module query successfully reports the expected loaded paths. The earlier 32-bit `Test-Path` and module enumeration results must not be treated as authoritative evidence of file absence. The loaded path results establish module-to-path association at sampling time, but do not establish file signature validity, hash integrity, Microsoft component ownership, or effective service-token access.

Next read-only step: verify existence, Authenticode status/signer, SHA-256 and file version for these exact four paths. No service/process/configuration changes were made. **P1 remains OPEN / NOT PASS**; production readiness remains **BLOCKED**.

## P1 — Machine 1 loaded per-user service DLL signature and hash verification (2026-12-24)

Operator-supplied read-only output from native 64-bit PowerShell on Windows 10 Pro 64-bit, build 19045, verifies the four exact DLL paths previously resolved from the running service hosts:

| Service host PID | Loaded module        | Resolved path                               | File version    | Authenticode              |
| ---------------: | -------------------- | ------------------------------------------- | --------------- | ------------------------- |
|             8784 | `cbdhsvc.dll`        | `C:\\Windows\\System32\\cbdhsvc.dll`        | 10.0.19041.1    | Valid — Microsoft Windows |
|             3652 | `cdpusersvc.dll`     | `C:\\Windows\\System32\\cdpusersvc.dll`     | 10.0.19041.1    | Valid — Microsoft Windows |
|            15732 | `aphostservice.dll`  | `C:\\Windows\\System32\\aphostservice.dll`  | 10.0.19041.4355 | Valid — Microsoft Windows |
|             3516 | `wpnuserservice.dll` | `C:\\Windows\\System32\\wpnuserservice.dll` | 10.0.19041.1    | Valid — Microsoft Windows |

All four signatures report signer subject `CN=Microsoft Windows, O=Microsoft Corporation, L=Redmond, S=Washington, C=US`. Operator-reported SHA-256 values:

- `cbdhsvc.dll`: `35BFE32BEEE67C741B139296B1D6B2F703CC2660E9ADEB6C872F94EE3A51C930`
- `cdpusersvc.dll`: `6FC61EFF7D217BBC0B6A01BEA8842081AD742BD80FC0E5132E72041830171B6A`
- `aphostservice.dll`: `7DBA4F1FAE4182544F9FC0D1CF1E755A2EC76664835AD6DE9792994F435F89BF`
- `wpnuserservice.dll`: `8F571F1D23DE5D0C223338BDD341892CCBC62FDE443499AC373B6A621F58A332`

This establishes that the four files at the resolved System32 paths had valid Microsoft Windows Authenticode signatures and the recorded hashes/versions at inspection time. It resolves the earlier apparent missing-file result: the earlier existence/search checks were run from 32-bit PowerShell on 64-bit Windows and were affected by WOW64 filesystem redirection; they must not be treated as evidence that the native System32 files were absent. The native 64-bit loaded-module path check and subsequent signature/hash check are the authoritative observations in this sequence.

This is bounded evidence for these four DLLs only. It does not establish full Windows integrity, effective service-token permissions, absence of other delegated writers, or successful process fencing. No service, process, registry value, ACL, firewall, storage or production setting was changed.

**P1 disposition remains OPEN / NOT PASS.** The required delegated-writer inventory and witnessed Windows integration proof that the old process incarnation and every inventoried delegated writer cannot continue writing before freeze-owner takeover/admission recovery are still outstanding. No Data Root is approved; production readiness remains **BLOCKED**.

## P1 — Machine 1 Windows Component Store health check (2026-12-24)

Operator-supplied read-only DISM output from Machine 1 reports:

- Windows image version: `10.0.19045.7943`.
- DISM tool version: `10.0.19041.3636`.
- `DISM /Online /Cleanup-Image /CheckHealth`: completed successfully; “No component store corruption detected.”
- `DISM /Online /Cleanup-Image /ScanHealth`: completed successfully; “No component store corruption detected.”

This is positive evidence that DISM did not detect component-store corruption at inspection time. Both commands are diagnostic only; no repair operation was run. This result does not prove that every Windows file is intact, validate all service binaries, establish effective service-token permissions, enumerate all delegated writers, or demonstrate process-incarnation fencing. It is consistent with the previously recorded valid Microsoft Authenticode signatures and hashes for the four loaded per-user service DLLs, but does not independently verify those files.

No service, process, registry value, ACL, firewall, storage or production setting was changed.

**P1 disposition remains OPEN / NOT PASS.** The delegated-writer inventory and witnessed Windows integration proof that the old process incarnation and every inventoried delegated writer cannot continue writing before freeze-owner takeover/admission recovery remain outstanding. No Data Root is approved; production readiness remains **BLOCKED**.

## P1 — Machine 1 SFC verify-only attempt (2026-12-24)

Operator-supplied output reports that `sfc.exe /verifyonly` did not start its required repair service and exited with code 1: “Windows Resource Protection could not start the repair service.”

This is an **incomplete verification attempt**, not a finding that protected system files are corrupt and not a clean SFC result. No SFC scan/verification conclusion is available. The preceding DISM `CheckHealth` and `ScanHealth` results reported no component-store corruption; those results do not substitute for SFC protected-file verification.

No repair command was run and no service was started, stopped or reconfigured. No registry, ACL, firewall, storage or production setting was changed.

**P1 disposition remains OPEN / NOT PASS.** The SFC verification gap is recorded separately from the delegated-writer inventory and required witnessed process-fencing integration proof. No Data Root is approved; production readiness remains **BLOCKED**.

## P1 — Machine 1 TrustedInstaller read-only status (2026-12-24)

Operator-supplied CIM and Service Control Manager output reports:

- Service: `TrustedInstaller` / Windows Modules Installer
- State: `RUNNING`; PID `3388`
- Start mode: `DEMAND_START` / Manual
- Service account: `LocalSystem`
- Type: `WIN32_OWN_PROCESS`
- Image path: `C:\Windows\servicing\TrustedInstaller.exe`
- SCM exit codes: `0`; `QueryServiceConfig` succeeded.

This establishes that TrustedInstaller was running when inspected. It does **not** explain why the preceding `sfc.exe /verifyonly` attempt reported “Windows Resource Protection could not start the repair service”; that attempt remains incomplete. Do not infer that the service was stopped or that SFC can now succeed.

Inspection was read-only. No service, process, registry, ACL, firewall, storage or production setting was changed. P1 remains OPEN / NOT PASS; production readiness remains BLOCKED.

## P1 — Machine 1 servicing event and CBS log metadata (2026-12-24)

Operator-supplied read-only inspection returned two Service Control Manager Event ID 7040 records for Windows Modules Installer:

- 2026-12-24 17:27:17: start type changed from demand start to auto start.
- 2026-12-24 17:32:05: start type changed from auto start to demand start.

At the later inspection, CIM/SCM reported `TrustedInstaller` RUNNING with start type Manual / demand start. These records establish that its configured start type changed twice in the inspected four-hour window; the supplied event output does not identify the initiating actor or establish why either change occurred.

CBS log metadata at inspection: `C:\Windows\Logs\CBS\CBS.log`, 7,623,828 bytes, last modified 2026-12-24 17:33:00. No CBS content has yet been examined, so no SFC/servicing failure cause is established.

No configuration or service state was changed during this inspection. P1 remains OPEN / NOT PASS; production readiness remains BLOCKED.

## Machine 1 Windows verification scope decision — SFC deferred (2026-12-24)

**Operator-directed scope closure:** stop further investigation of SFC, TrustedInstaller and CBS.log. Record Windows file verification as **“SFC chưa hoàn tất / tạm hoãn”**. This is a deferred, incomplete check and is **not a MysticOS blocker**. Do not continue CBS extraction, retry SFC, or alter TrustedInstaller configuration as part of the current MysticOS work.

Retain the actual evidence without promotion:

- DISM `CheckHealth` and `ScanHealth` both completed and reported no component-store corruption.
- `sfc.exe /verifyonly` exited 1 with “Windows Resource Protection could not start the repair service”; no SFC verification conclusion.
- TrustedInstaller was observed RUNNING (PID 3388, Manual/demand start); two SCM Event ID 7040 records showed its start type changed demand→auto and then auto→demand. The initiating actor/cause was not established.
- CBS.log metadata was recorded, but its contents were not inspected.

**Disposition:** the SFC gap is explicitly deferred and does not block the next MysticOS engineering step. This does not close or weaken the separate P1 Windows process/delegated-writer fencing acceptance criteria. Continue P1 only against its own source-backed inventory and witnessed fencing evidence. No Windows service, process, registry, ACL, firewall, storage or production setting was changed.

## Machine 1 — Full ServiceDll registry inventory (2026-12-24)

Operator-supplied read-only PowerShell inventory reports:

- 225 ServiceDll registry registrations.
- 214 unique expanded DLL path strings.
- 189 rows for which `Test-Path -LiteralPath` returned false.
- 0 paths classified outside `C:\Windows` and `C:\Program Files`.
- 21 registry service names with no direct exact-name match in the current `Win32_Service` map.

Sample rows included `AarSvc` with an existing path but no exact SCM name match, and `AJRouter`, `AppIDSvc`, `Appinfo`, and `AppReadiness` with `Test-Path=false`. These are operator-reported results, not independently re-executed.

**Evidence qualification:** the 189 false `Test-Path` results are not yet proof that 189 service DLL binaries are absent. The inventory has not yet validated each raw registry value, expanded path, filesystem view, path normalization, component/feature state, or alternative resolved file location. Earlier Machine 1 work already demonstrated that a 32-bit PowerShell filesystem view can mislead System32 path checks; this new inventory must retain its own 64-bit execution context and validate path resolution before any missing-binary conclusion.

Likewise, 21 exact-name SCM misses are unresolved mappings, not automatically orphan services. Windows per-user service templates and instantiated services may use different names (including per-user suffixes); those relationships must be reconciled before classification.

No service, process, registry, ACL, firewall, storage or production setting was changed. This inventory does not establish writer ownership, delegated writer completeness, or OS-level fencing. P1 remains OPEN / NOT PASS; production remains BLOCKED.

## Machine 1 — ServiceDll path cross-check was run under 32-bit PowerShell (2026-12-24)

The operator-supplied follow-up explicitly reports `POWERSHELL_64BIT=False`. For four sample registry values under `C:\Windows\System32` (AJRouter.dll, appidsvc.dll, appinfo.dll, AppReadiness.dll), both `Test-Path` and `.NET File.Exists` returned false. AarSvc.dll returned true and was observed at `C:\Windows\System32\AarSvc.dll` (352,256 bytes).

Because the process was 32-bit on 64-bit Windows, the `System32` path may have been redirected to `SysWOW64`. Therefore, these four false results are not valid evidence that the native 64-bit System32 files are missing. The initial 189 false results and the sample cross-check remain unqualified until the inventory is rerun from a native 64-bit process or explicitly accesses the native System32 view (for example, through `Sysnative` when launched from a 32-bit process).

No files or configuration were changed. Do not classify these DLLs as missing or initiate repair based on this 32-bit result.

## Machine 1 — Native System32 ServiceDll path verification (2026-12-24)

The operator reran the five-sample path check from 32-bit PowerShell using `C:\Windows\Sysnative`, which accesses the native 64-bit System32 directory. The process remained 32-bit (`POWERSHELL_64BIT=False`), but all five files resolved successfully:

| ServiceDll       | Native path existence |        Length |
| ---------------- | --------------------: | ------------: |
| AJRouter.dll     |                  True |  26,112 bytes |
| appidsvc.dll     |                  True |  85,504 bytes |
| appinfo.dll      |                  True | 218,112 bytes |
| AppReadiness.dll |                  True | 749,568 bytes |
| AarSvc.dll       |                  True | 461,824 bytes |

This confirms that the earlier false results for the first four samples were caused by the 32-bit process's `System32` filesystem view, not missing native System32 files. The AarSvc.dll size also differs between the earlier redirected view (352,256 bytes) and native System32 (461,824 bytes), reinforcing that the two views must not be conflated.

This validates the five named paths only. It does not independently resolve all 189 earlier false results or all 225 ServiceDll registry entries, nor does it establish that these Windows services are MysticOS delegated writers. No repair or configuration changes were made.

## Machine 1 — Full ServiceDll native filesystem cross-check (2026-12-24)

The operator reran the complete registry inventory from 32-bit PowerShell while explicitly mapping native `C:\Windows\System32` paths to `C:\Windows\Sysnative`. The result reports:

- `POWERSHELL_64BIT=False`; native System32 was accessed through the WOW64 `Sysnative` alias.
- 225 ServiceDll registry entries.
- 214 unique checked path strings.
- 225/225 entries resolved to existing files.
- 0 unresolved files.

This resolves the previous 189 `Test-Path=false` observations as a filesystem-view/path-redirection artifact for this inventory: none of the 225 registry entries was missing when checked against the native filesystem view. The earlier five-file sample is consistent with this full cross-check.

The result establishes file existence for the enumerated registry paths at inspection time. It does not validate file signatures or hashes for all 225 entries, reconcile every service-name/template relationship, establish that any listed Windows service writes MysticOS protected paths, or demonstrate process-incarnation/delegated-writer fencing. The 21 previously observed exact-name SCM mapping misses remain a separate name-reconciliation question; do not classify them as orphan services from that mismatch alone.

No service, process, registry, ACL, firewall, storage or production setting was changed.

**P1 remains OPEN / NOT PASS.** Continue with actual MysticOS protected-path writer inventory and witnessed Windows process/delegated-writer fencing evidence. SFC remains deferred and is not a MysticOS blocker. Production readiness remains **BLOCKED**.

## Machine 1 — ServiceDll registry-to-SCM identity reconciliation (2026-12-24)

Operator-supplied read-only PowerShell output compared all 225 ServiceDll registry registrations with 288 current `Win32_Service` names:

- Exact registry-name / SCM-name matches: 204.
- Per-user template-to-instance matches using the observed five-hex-suffix pattern: 19.
- Unmatched registry names: 2 — `HomeGroupListener` and `HomeGroupProvider`.

The 19 template-instance matches explain the corresponding name differences as per-user service instances (examples: `AarSvc_6e032`, `BcastDVRUserService_6e032`, `BluetoothUserService_6e032`). Together, the three categories account for all 225 registrations.

The two unmatched names are retained as unresolved registry-to-SCM mappings. Their presence alone does not establish orphaned services, active services, or MysticOS delegated writers. No assumption is made about whether these legacy HomeGroup entries are enabled, loadable, or capable of accessing any future protected evidence path.

This reconciliation is a name-mapping result only. It does not establish service runtime identity, effective token permissions, protected-path access, open handles, delegated execution, or process fencing. No service, process, registry, ACL, firewall, storage or production setting was changed.

**P1 remains OPEN / NOT PASS.** The next evidence must focus on actual access paths to MysticOS protected database/object locations and every process or delegated writer that can reach them, followed by witnessed Windows process-incarnation fencing. SFC remains deferred and is not a MysticOS blocker. Production readiness remains **BLOCKED**.

## Machine 1 — capture source directory versus runtime data root (2026-12-24)

Operator-supplied read-only PowerShell evidence reconciled the M1 checkout location:

- `D:\MysticOs-Máy 1\ui\command-center` does not exist on the inspected host.
- `F:\MysticOS-D-Backup\MysticOS-Máy 1\ui\command-center` exists.
- Its `tools\mystic-lottery-evidence-capture` source directory exists.
- The six conventional runtime-store directory names `coordinator`, `ledger`, `audit`, `archive`, `recovery`, and `objects` do not exist directly beneath that source directory.

This establishes only that those six directories are not present at that source-relative location. It does not establish that no runtime data exists elsewhere on M1, and it does not select or authorize a Data Root.

A focused GitHub source search on `main` found adapter construction in test/process fixtures and recovery-target code, but no verified production composition root. The readiness review and roadmap continue to state that no production service/route/scheduler composition is enabled. The repository therefore does not provide a production path configuration from which to infer M1 runtime DB/object locations.

No recursive disk-wide search, file content inspection, directory creation, service launch, ACL change, or production activation was performed. Do not treat the source module directory as the protected runtime store.

**P1 remains OPEN / NOT PASS.** The next valid input for a host-specific protected-path inventory is an operator-confirmed existing runtime configuration or an explicitly approved Data Root. Until then, do not scan arbitrary user-data volumes or create a substitute store. Production readiness remains **BLOCKED**.

## Machine 1 — operator-selected Data Root (2026-12-24)

The operator explicitly confirms retaining the proposed M1 Data Root despite the previously recorded storage and ACL risks:

- Selected path: `F:\MysticOS-Data\capture`.
- The selected volume is F:, an NTFS partition on the HDD for which the operator previously reported a bad-sector region on the same physical Disk 1 (including a hidden DATA partition).
- Earlier root ACL inspection reported `Authenticated Users` with Modify rights on `F:\`. This is inherited/root-level evidence, not a fresh inspection of the selected target directory's effective ACL.
- The operator's risk acceptance records the path choice only. It does not prove disk health, target-directory ACL isolation, existing path ownership, free capacity, absence of reparse points, or safe durability.
- The selected path is **not yet verified as an existing directory** and has not been created by this record. No data has been initialized, migrated, or written there.

**Operational boundary:** treat `F:\MysticOS-Data\capture` as the operator-selected candidate Data Root for subsequent read-only validation. Before any directory creation or runtime use, verify the selected volume/path and effective ACLs, inspect existing contents without modification, and obtain a separate explicit authorization for any required creation or ACL changes. Do not run repair, format, partition, mount, ACL, service, or production activation operations.

**P1 remains OPEN / NOT PASS.** Selecting a path does not establish process/delegated-writer fencing. Production readiness remains **BLOCKED**.

## Machine 1 — Data Root creation and ACL read-back (2026-12-24)

Following the operator's explicit acceptance of the F: storage and root-ACL risks, the operator authorized creation of the selected Data Root and a dedicated protected ACL. Operator-supplied PowerShell output reports:

- Data Root: `F:\\MysticOS-Data\\capture`.
- Creation marker: `M1_DATA_ROOT_CREATE_AND_ACL=PASS`.
- ACL read-back: `AreAccessRulesProtected=True`.
- Explicit non-inherited Allow ACEs:
  - `NT AUTHORITY\\SYSTEM`: FullControl.
  - `BUILTIN\\Administrators`: FullControl.
  - `ADMIN\\Admin`: FullControl.
- No `Authenticated Users` ACE was present in the displayed target ACL.
- All three ACEs reported `IsInherited=False`.

This confirms the target directory exists and the displayed ACL is protected from inheritance, with the three intended principals receiving explicit FullControl entries. It does not change or remediate the ACL at `F:\\`; the previously observed root-level `Authenticated Users` Modify permission remains a recorded volume-root risk. The selected HDD's previously reported bad-sector region also remains a residual storage risk despite the volume and disk reporting Healthy/Online in the later read-only check.

No database, audit store, archive, recovery state or object data has been initialized or written. No runtime, service, scheduler, endpoint or live capture has been enabled. The Data Root's creation and ACL setup do not satisfy P1 process/delegated-writer fencing or the production durability requirements.

**P1 remains OPEN / NOT PASS. Production readiness remains BLOCKED.** Treat this path as the operator-selected and ACL-initialized M1 Data Root, subject to the explicitly accepted F: storage risk; do not infer that production deployment or live capture is authorized.

## Machine 1 — offline persistence initialization (2026-12-24)

Following the operator's explicit confirmation, the M1 operator ran the bounded offline bootstrap against the selected Data Root `F:\\MysticOS-Data\\capture`. The operator supplied the following terminal output:

- `COORDINATOR_SCHEMA=PASS`
- `LEDGER_SCHEMA=INITIALIZED`
- `AUDIT_SCHEMA=INITIALIZED`
- `OBJECT_STORE_DIRECTORY=CREATED`
- `OBJECT_STORE_DIRECTORY_SYNC=not-provided`
- `HOST_POWER_LOSS_DURABILITY=not-proven`
- `SQLITE_INTEGRITY=3/3 PASS`
- `M1_PERSISTENCE_BOOTSTRAP=PASS`

The four initialized persistence locations are:

| Component              | Path                                                          | Reported result                                           |
| ---------------------- | ------------------------------------------------------------- | --------------------------------------------------------- |
| Quiescence coordinator | `F:\\MysticOS-Data\\capture\\coordinator\\coordinator.sqlite` | Schema initialized; coordinator schema check passed       |
| Attempt ledger         | `F:\\MysticOS-Data\\capture\\ledger\\attempts.sqlite`         | Schema initialized                                        |
| Audit sink             | `F:\\MysticOS-Data\\capture\\audit\\audit.sqlite`             | Schema initialized                                        |
| Immutable object store | `F:\\MysticOS-Data\\capture\\objects`                         | Empty directory created; no evidence object was published |

The reported SQLite integrity check passed for all three database files. The bootstrap closed the audit sink, attempt ledger and coordinator host after initialization. The object store was constructed and its declared durability capabilities were inspected; no object write was performed.

**Durability limitation remains explicit:** the object-store implementation reports `directoryEntrySync=not-provided` and `hostPowerLossDurability=not-proven`. This initialization therefore does not prove NTFS directory-entry durability, host-power-loss durability, or resilience of the operator-selected HDD. The previously accepted F: bad-sector risk remains.

This was an offline persistence initialization only. It did not start a service, worker, scheduler, endpoint, research ingestion, or live capture; it did not create archive/recovery stores, configure signing keys, or establish external archive/key custody. No production composition root was activated.

**P1 remains OPEN / NOT PASS:** creating the stores does not fence old process incarnations or inventoried delegated writers. Production readiness remains **BLOCKED**. The four stores being initialized and SQLite integrity passing are not production authorization or a production-readiness pass.

### Machine 1 — read-only persistence reopen verification (2026-12-24)

The operator supplied the following output from a separate read-only verification against the four initialized persistence locations:

- `COORDINATOR_READONLY_REOPEN=PASS`
- `COORDINATOR_INTEGRITY_SCHEMA=PASS`
- `LEDGER_READONLY_REOPEN=PASS`
- `LEDGER_INTEGRITY_SCHEMA=PASS`
- `AUDIT_READONLY_REOPEN=PASS`
- `AUDIT_INTEGRITY_SCHEMA=PASS`
- `OBJECT_STORE_EMPTY=PASS`
- `M1_READONLY_PERSISTENCE_VERIFY=PASS`

The check opened all three SQLite files with read-only connections, enabled SQLite query-only mode, and reported integrity/schema checks passing. It also reported the coordinator at schema version 3, mode OPEN, epoch 0, with no operation leases, and the object-store directory empty. No data was intentionally written by this verification step.

This establishes a successful read-only reopen and the checked schema/integrity properties at the time of the operator run. It is not a crash/power-loss test, does not establish NTFS directory-entry durability, and does not validate backup/restore or cross-host behavior. The earlier bootstrap result still reports `directoryEntrySync=not-provided` and `hostPowerLossDurability=not-proven`.

P1 remains OPEN / NOT PASS; production readiness remains BLOCKED. No worker, scheduler, endpoint, research ingestion, or live capture was activated.

## Machine 1 — offline baseline backup, checksum and isolated restore drill (2026-12-24)

The operator supplied successful results for a bounded offline backup of the three initialized SQLite persistence databases and the empty object-store directory. The backup destination was:

`C:\\MysticOS-Backup\\M1\\capture-baseline`

Reported backup results:

- `COORDINATOR_BACKUP=PASS`
- `LEDGER_BACKUP=PASS`
- `AUDIT_BACKUP=PASS`
- `OBJECT_STORE_EMPTY_COPY=PASS`
- `M1_OFFLINE_BACKUP=PASS`
- Backup manifest SHA-256: `e3135a3ed47991cbf58926137a26f02d372670076da801a9b7af751f79153206`

A separate read-only re-verification reported:

- `COORDINATOR_BACKUP_REVERIFY=PASS`
- `LEDGER_BACKUP_REVERIFY=PASS`
- `AUDIT_BACKUP_REVERIFY=PASS`
- `DATABASE_CHECKSUM_FILE=CREATED`
- `M1_BACKUP_CHECKSUMS=PASS`
- SHA-256 of `DATABASE_SHA256SUMS.txt`: `C4368623452985E83934D64E7733229F76075022D3467B34EB5C441F4FCA914E`

The first restore-drill attempt stopped during checksum-file parsing because the script expected a different line format. It did not reach the database restore phase. The checksum file was inspected read-only; its actual format contains the header `M1_CAPTURE_DATABASE_SHA256_V1`, three SHA-256 / relative-path rows, and `OBJECT_STORE=EMPTY`. No checksum file or backup artifact was changed to accommodate the parser.

After correcting the parser to the observed format, the operator supplied the following isolated restore-drill results:

- `COORDINATOR_RESTORE_VERIFY=PASS`
- `LEDGER_RESTORE_VERIFY=PASS`
- `AUDIT_RESTORE_VERIFY=PASS`
- `OBJECT_STORE_RESTORE=PASS`
- `RESTORE_MANIFEST_AND_CHECKSUMS=PASS`
- `M1_RESTORE_DRILL=PASS`

Restored scratch location:
`C:\\MysticOS-Backup\\M1\\restore-drill-20261224-175755`

The drill copied the backup database files into a separate scratch tree, verified file SHA-256 values, SQLite `integrity_check`, `foreign_key_check`, schema and logical-content digests, copied the manifest/checksum artifacts, and confirmed the restored object-store directory remained empty. The operator-reported PASS markers establish the result within this isolated offline test boundary. The scratch tree was not connected to the MysticOS runtime, and the original Data Root and backup set were not used as restore destinations.

**Scope limitations:** this is not a coordinated live-runtime backup, a cross-host failover test, a process-fencing test, or a host-power-loss / NTFS directory-entry durability test. The backup was taken while the scoped preflight reported zero matching processes, running services and running tasks; that point-in-time scoped scan is not proof that every external or delegated writer was absent. The earlier object-store capability report remains `directoryEntrySync=not-provided` and `hostPowerLossDurability=not-proven`.

**Disposition:** M1 offline baseline backup, checksum verification and isolated restore drill are **PASS within the reported test boundary**. They do not close P1 Windows process/delegated-writer fencing or P2 durability acceptance. Production readiness remains **BLOCKED**. No service, scheduler, endpoint, research ingestion or live capture was activated by these steps.

## Machine 1 — scoped process inventory and open-files query limitation (2026-12-24)

The operator supplied a read-only scoped inventory from the selected Data Root `F:\\MysticOS-Data\\capture`:

- Data Root exists; coordinator, ledger and audit SQLite files exist; object-store directory exists.
- The inventory ran in 32-bit PowerShell on 64-bit Windows and reported 206 processes, 288 services and 244 scheduled tasks.
- Matches for the scoped patterns (`MysticOS`, `Lottery`, `XOSOMB`, `EvidenceCapture`, and the selected Data Root path) were 0 processes, 0 services and 0 tasks.
- A separate preflight confirmed native 64-bit PowerShell is available. `handle.exe` was not found; `openfiles.exe` and Resource Monitor are present.

The operator then ran `openfiles /query /fo csv /v`. Windows reported that the global `maintain objects list` flag must be enabled to see locally opened files. The query also returned `Access is denied` for remote open files. Therefore:

- Local open-file/handle inventory was **not obtained**.
- Remote open-file inventory was **not obtained**.
- The result does not establish absence of local handles, remote handles, processes with inherited access, brokered/delegated writers, or external services.

No global object-list tracking was enabled, no reboot was requested, no additional utility was installed, and no process, service, task, registry, ACL, firewall, storage or production setting was changed. Do not interpret the zero-match name/path scan as proof that all writers are absent or fenced.

The operator also reported `M_CHECKHEALTH_EXIT=740`; this record does not treat that code as a completed DISM health assessment or as evidence relevant to P1. No DISM repair or service change is authorized by this inventory.

**P1 remains OPEN / NOT PASS.** Actual protected-path access and delegated-writer inventory, followed by witnessed Windows process-incarnation fencing, remain outstanding. Production readiness remains **BLOCKED**; no live capture, scheduler, endpoint or research ingestion is authorized.

## Machine 1 — Windows service and delegated-process boundary inventory (2026-12-24)

The operator supplied the following read-only M1 results for the selected Data Root `F:\\MysticOS-Data\\capture`. These are point-in-time inventory observations, not evidence that every process opened or wrote the protected path.

### Data Root ACL and service identities

The target directory ACL check reported:

| Principal                       | Explicit Allow ACEs | Rights                       |
| ------------------------------- | ------------------: | ---------------------------- |
| `NT AUTHORITY\\SYSTEM`          |                   1 | FullControl                  |
| `BUILTIN\\Administrators`       |                   1 | FullControl                  |
| `ADMIN\\Admin`                  |                   1 | FullControl                  |
| `NT AUTHORITY\\LOCAL SERVICE`   |                   0 | No direct Allow ACE reported |
| `NT AUTHORITY\\NETWORK SERVICE` |                   0 | No direct Allow ACE reported |

The earlier ACL read-back reported the target ACL as protected from inheritance. The current identity check confirms the displayed direct Allow entries, not a complete effective-access evaluation for every possible token. In particular, absence of a direct ACE for LocalService or NetworkService is not proof of absolute denial through all groups, privileges, brokers or alternate paths. No ACL changes were made.

### LocalSystem service and child-process census

The operator's service inventory reported 174 total LocalSystem services, of which 62 were running across 56 distinct process IDs. Shared-host examples included PID 876 (`BrokerInfrastructure`, `DcomLaunch`, `PlugPlay`, `Power`, `SystemEventsBroker`), with five services in one `svchost.exe` process.

A direct-child snapshot of those 56 process IDs reported 35 child processes across 12 parent PIDs. PID 876 had 21 observed children, including WMI provider host, COM surrogates, RuntimeBroker instances, Windows shell processes, Search and update-related workers. PID 3844 had three observed children: two `UltraViewer_Desktop.exe` processes and one `uv_x64.exe`. Other observed parent groups included taskhostw, sihost, ctfmon, Intel DSA, and Defender-related processes.

This is a direct-child snapshot only. It is not a complete descendant tree, token/handle inventory, or proof that the children inherit the parent's effective access. Process metadata queries returned unavailable executable-path/owner fields for the two priority parent processes and unavailable owner fields for the listed children. Treat unavailable metadata as an evidence gap, not as absence of identity or access.

### UltraViewer delegated execution boundary

The SCM service configuration and binary inspection reported:

- Service `UltraViewService` is Running, Automatic, and configured as `LocalSystem`.
- Service image: `C:\\Program Files (x86)\\UltraViewer\\UltraViewer_Service.exe`.
- The service image exists and its Authenticode status was `Valid`; signer: DUC FABULOUS CO., LTD; file version `1.0.0.0`.
- Child PID 6540 (`UltraViewer_Desktop.exe`) resolved to `C:\\Program Files (x86)\\UltraViewer\\UltraViewer_Desktop.exe`; Authenticode status `Valid`, same publisher, file version `6.06.0084`.
- Child PID 8136 (`UltraViewer_Desktop.exe`) and PID 8396 (`uv_x64.exe`) did not yield executable paths in the supplied query; their binary identities and signatures remain unverified.

Because the service runs as LocalSystem and the Data Root grants SYSTEM FullControl, UltraViewer is included as a third-party delegated-execution boundary requiring explicit treatment in the P1 fencing inventory. This does **not** establish that UltraViewer has accessed or written the Data Root. A valid signature establishes publisher identity for the inspected file, not benign behavior, least privilege, or fencing compliance. No UltraViewer process or service was stopped, modified or reconfigured.

### Other host inventory evidence and limitations

The operator's earlier read-only snapshots in this inventory sequence reported:

- 96 direct child processes of `services.exe`, mapped to 102 service records; 19 direct children were non-`svchost.exe`.
- 148 enabled scheduled tasks with 150 actions; the scanned executable/argument strings had no direct matches for the selected MysticOS/Lottery/XOSOMB/EvidenceCapture/Node-related patterns. This string scan does not rule out indirect launch, COM activation, scripts, brokers or delegated execution.
- 69 scheduled-task COM Handler actions across 58 unique CLSIDs. A binary audit found 48 unique registered binaries; all existed and reported Authenticode `Valid`. File existence/signature does not prove that a COM handler cannot access the Data Root.
- The scoped MysticOS process/service/task preflight had previously reported zero direct matches at its sampled time. This is not proof that every external or delegated writer was absent.
- `openfiles` did not provide a usable local/remote handle inventory on this host. No global object-list tracking was enabled and no utility was installed.

### P1 disposition

This inventory identifies a concrete third-party LocalSystem boundary (UltraViewer), Windows broker/service-host boundaries, and material metadata/handle visibility gaps. It does not enumerate every descendant, delegated broker, remote writer, inherited handle, or process capable of reaching the protected paths. It also does not provide supervisor-owned process-incarnation identity, launch serialization, writer-admission closure, or witnessed OS-level fencing.

**P1 Windows process/delegated-writer fencing remains OPEN / NOT PASS.** The required next evidence is a bounded, reviewed inventory of all actual protected-path writers and delegated execution paths, followed by witnessed Windows integration evidence proving that the old supervisor incarnation and every inventoried delegated writer cannot write before takeover or admission recovery. PID absence, service state, signature validity, ACL snapshots, process counts and timeouts are insufficient on their own.

The M1 offline backup/checksum/isolated restore drill remains PASS only within its previously recorded test boundary. The object-store directory-entry sync remains `not-provided`, and host-power-loss durability remains `not-proven`. No production composition root, service, scheduler, endpoint, live capture or research ingestion was enabled by this inventory.

**Production readiness remains BLOCKED.** No production or live-capture authorization is implied by this documentation update.

## P1 — M1 minimum Windows writer-fencing implementation contract (2026-12-24)

Created `P1_M1_MINIMUM_WINDOWS_WRITER_FENCING_IMPLEMENTATION_CONTRACT.md` on `main` to convert the existing .36 supervisor design and .36-B source reconciliation into one bounded implementation sequence:

- **P1-A:** dedicated MysticOS Windows Supervisor, durable process-incarnation identity, serialized controlled launch, supervisor-owned no-breakaway Job Object and signed fail-closed fencing evidence.
- **P1-B:** UltraViewer is optional and excluded from MysticOS protected writer windows. The contract requires service-process, descendant and handle reconciliation plus an enforceable no-restart/no-relaunch exclusion for the entire window. No UltraViewer service/configuration change is authorized by this documentation update.
- **P1-C:** integrate a typed OS-fencing result into the existing quiescence freeze path. The coordinator may issue its opaque freeze capability only after application lease drain and verified request-bound `FENCED_COMPLETE`.

**Host trust boundary:** M1's Data Root grants SYSTEM FullControl. A Job Object cannot contain unrelated LocalSystem services, and the current ACL cannot distinguish them. The minimum same-host profile therefore explicitly assumes the Windows kernel, supervisor and LocalSystem/administrator host boundary are trusted. This is a residual assumption, not proof that every LocalSystem process is harmless or unable to write. If protection against an arbitrary/compromised LocalSystem process is required, same-host P1 cannot pass; a separately controlled VM/host boundary is required.

This is a documentation/contract milestone only. No source runtime, service, Job Object, ACL, process, registry, task, firewall, storage or production setting was changed. No Windows integration test was run by this documentation update.

**P1 remains OPEN / NOT PASS. Production readiness remains BLOCKED.** The implementation sequence is P1-A → P1-B → P1-C; final acceptance requires witnessed Windows 10 Pro build 19045 integration on M1. No live capture, scheduler, endpoint or research ingestion is authorized.

## P1-A1 — Windows supervisor fencing protocol source slice (2026-12-24)

Added `WindowsSupervisorWriterFenceProtocol.ts` and its focused test file `WindowsSupervisorWriterFenceProtocol.test.ts` on `main`.

The typed protocol fixes a canonical request/attestation schema and request-bound Ed25519 verifier. It binds the coordinator freeze identity, exact old/new process identities and launch generation, one-time challenge, zero active application leases, writer-scope inventory, protected-store identity, Job Object evidence, every delegated-writer fencing result, observed termination timestamps and evidence-bundle digest. The trusted public key must match the configured SPKI SHA-256 fingerprint. Refusals, incomplete scope results, mismatched requests/digests, invalid authority pins and invalid signatures fail closed.

Ten focused unit-test cases are present for the positive path and core rejection paths. They are **authored but not yet run on M1**; this record does not claim test or gate PASS.

**Integration limitation confirmed from current source:** `LotteryEvidenceCaptureQuiescenceCoordinator.waitForDrain()` currently transitions `FREEZING → FROZEN` and issues its capability immediately after application lease count reaches zero. The new protocol verifier is not wired into that method. Therefore current `FROZEN` remains application-lease quiescence only; it does not prove Windows process or delegated-writer fencing. P1-C must move capability issuance behind the verified OS-fencing result while preserving schema-v3 state/leases/receipts.

No service, Job Object, process, ACL, registry, task, firewall, Data Root or production runtime setting was modified. P1-A2/A3, P1-B and P1-C remain **OPEN / NOT PASS**. Production readiness remains **BLOCKED**.


### P1-A2 — initial Windows-native Job Object source slice (2026-12-24)

Added the isolated .NET 8 x64 helper project under `windows-supervisor/` in the evidence-capture tool directory. The adapter implements suspended process creation, Job Object assignment before resume, retained process-handle creation-time capture, serialized launch-gate closure, Job Object termination/completion wait and a manually invoked Windows smoke mode. Breakaway flags are not enabled; handle inheritance is disabled.

This is source-only progress. The durable incarnation registry, service host, signed evidence persistence, child/delegated-writer reconciliation, crash recovery and full Windows acceptance matrix remain unimplemented. No M1 service/configuration/ACL/registry change was made. The helper has not yet been built or executed on M1. **P1-A2 OPEN / UNVERIFIED; P1 OPEN / NOT PASS; production BLOCKED.**


## P1-A2 durable incarnation registry source progress — 2026-12-24

The Windows supervisor source now includes an append-only, hash-chained process-incarnation journal bound to a host ID derived from read-only Windows MachineGuid. Launch generations are persisted before process creation; process admission is flushed before the suspended worker is resumed; fence observations are persisted only after Job Object completion and retained process-handle checks. The explicit Windows smoke mode now reopens the journal and checks persistence across supervisor-instance changes.

This source slice is committed on `main`, but the updated project has **not yet been rebuilt or smoke-tested on M1**. It does not provide a production service host, launch-broker IPC, signed fencing evidence, crash recovery, delegated-writer reconciliation or a production journal path/ACL. `Flush(true)` does not establish NTFS directory-entry or host-power-loss durability. P1 remains **OPEN / NOT PASS** and production remains **BLOCKED**.


## P1-A2 Job Object no-breakaway and child-inheritance probes — source progress (2026-12-24)

The explicit Windows smoke mode now queries the live Job Object limit flags and tests a contained worker's own Job membership, child-process Job inheritance and denial of `CREATE_BREAKAWAY_FROM_JOB`. The updated source has not yet been rebuilt or run on M1; these checks remain unverified pending operator output. No service installation, service-control action, ACL, registry, task or runtime change was made. P1 remains **OPEN / NOT PASS**; production remains **BLOCKED**.


## P1-A2 M1 Job Object containment verification — 2026-12-24

Operator-supplied M1 Windows 10 Pro x64 output confirms the updated .NET Release build succeeded with zero warnings/errors. The smoke test passed Job Object assignment, suspended process launch, no-breakaway policy, child-process Job inheritance, launch-gate closure, termination observation, retained process identity and durable incarnation-registry reopen verification.

This evidence verifies the specific Job Object/registry probe slice only. It does not establish the production supervisor service, broker coverage, crash recovery, signed fencing attestation, complete delegated-writer control or end-to-end coordinator gating. P1 remains **OPEN / NOT PASS**; production remains **BLOCKED**.


## P1-A2 — dedicated Windows service-host source slice (2026-12-24)

The operator approved the dedicated virtual service account identity `NT SERVICE\\MysticOSSupervisor`. The Windows-native helper now has an SCM service entry mode. It validates the effective service identity, requires an already-provisioned non-reparse journal directory under `%ProgramData%\\MysticOS\\Supervisor`, opens the durable incarnation registry, creates/verifies its private Job Object policy, reports service lifecycle state, and on STOP/SHUTDOWN closes admission and records a fence only after the existing Job Object completion and retained-handle checks.

This is source-only. The service has **not** been installed, configured, or started on M1. No service account, service SID configuration, ProgramData directory, ACL, registry, signing key or runtime setting was changed. The host refuses to create its journal directory, leaving deployment provisioning explicit and separately reviewable.

Authenticated launch-broker IPC, the exact coordinator client SID, worker executable/scope allowlist, supervisor crash recovery, signed fencing evidence and delegated-writer reconciliation remain unimplemented. The .NET Release build containing `WindowsSupervisorServiceHost.cs` has now passed on M1 with 0 warnings and 0 errors, and the manual `--windows-job-smoke` regression passed. That smoke did not invoke `--service` through SCM and does not verify service dispatcher registration, the dedicated virtual-account runtime token, ProgramData journal deployment or SCM control callbacks. No service was installed, configured, started, stopped or reconfigured; no service account, ProgramData directory, ACL or registry setting was changed.

**P1-A2 remains OPEN / NOT PASS. P1 remains OPEN / NOT PASS. Production readiness remains BLOCKED.**


## P1-A2 — M1 service-host build and source process-topology finding (2026-12-24)

Operator-supplied M1 output confirms the Release build of the supervisor project succeeded with 0 warnings and 0 errors. The `--windows-job-smoke` regression passed Job Object assignment, suspended launch, no-breakaway policy, child inheritance, launch-gate closure, termination observation, retained process identity and incarnation-registry durability. This verifies compilation of the service-host source plus the existing manual Job Object/registry regression; it does not verify that the executable can start under SCM or that the service account and ProgramData journal deployment are correctly provisioned.

The source-level process-ownership reconciliation in `P5_DO_3c_36B_SOURCE_LEVEL_WRITER_PROCESS_OWNERSHIP_RECONCILIATION.md` Section 6.1 records that the current Lottery Evidence Capture and XOSOMB Worker classes execute injected adapters in-process, while child-process usage in the feature area is limited to test fixtures/crash-recovery tests. No production process launcher or service runtime composition root is established in the reviewed source. This repository finding does not rule out an external M1 wrapper. The current service host therefore owns an empty Job Object session and does not yet contain the current Node coordinator/runtime.

The next source boundary is to establish a concrete production writer process topology and executable entrypoint before implementing launch-broker IPC. The broker must be pinned to the actual coordinator caller token SID and a reviewed executable/file-identity/argument-scope allowlist; neither can be guessed from the service account or TypeScript Worker class names. No service or host configuration was changed. **P1-A2 remains OPEN / NOT PASS; P1 remains OPEN / NOT PASS; production readiness remains BLOCKED.**

## P1-A2 — named Job Object crash-recovery source slice (2026-12-24)

The supervisor now reserves a host/session-bound named Job Object in the hash-chained incarnation journal before kernel object creation, records the configured kill-on-close policy before admission, and records explicit crash-recovery or fail-closed recovery-blocked outcomes. Service startup calls recovery before creating a replacement Job Object. If the previous object remains openable, the supervisor verifies policy, terminates it and waits. If the name is no longer present after owner exit, the supervisor reconstructs all admitted PID/creation-FILETIME identities from the journal and waits for each identity to be absent, replaced by a different creation identity, or signaled before persisting recovery together with the exact verified process snapshot set. The extended Windows smoke launches a worker from a separate owner process, exits the owner without orderly disposal, then runs recovery and checks the process identity and journal closure.

Operator-supplied M1 Windows 10 Pro output now verifies this crash-recovery source slice: Release build succeeded with 0 warnings and 0 errors; all prior Job Object/registry smoke markers passed; and the extended `WINDOWS_JOB_CRASH_RECOVERY=PASS` marker passed. This is host verification of the supervisor-owned Job Object crash-recovery probe, not SCM service integration. No service was installed/configured/started/stopped/reconfigured, and no service account, ProgramData directory, ACL, registry or production runtime setting was changed.

This slice verifies only recovery for processes admitted through the supervisor-owned Job Object. It does not close external/delegated-writer paths, SCM integration, signed fencing evidence or P1-C coordinator gating. **P1-A2 remains OPEN / NOT PASS; P1 remains OPEN / NOT PASS; production readiness remains BLOCKED.**


## P1-A2 — current-main coordinator integration and launch-boundary reconciliation (2026-12-24)

Current source inspection confirms the application coordinator wrappers are implemented for direct capture, runtime capture, XOSOMB execution and nested XOSOMB object publication. The source-coverage test contains source-symbol maps for all 29 participants and eight operation policies. These are source-state findings; this update does not claim a fresh TypeScript test or full feature-suite execution.

Production composition remains absent in the reviewed source. The canonical quiescence bootstrap opens only the control-plane database and explicitly constructs no evidence adapters or registers no route, scheduler or Worker. The Worker runtime factory is library code; the reviewed repository does not establish an application composition root constructing the real persistence adapters and Worker runtime as an M1-owned process. The native supervisor SCM host recovers previous Job Objects and creates a new empty Job Object session; it does not yet launch the Node coordinator/runtime or expose an authenticated launch broker.

This blocks a safe broker implementation until the exact production entrypoint, worker process identity, executable file-identity policy, bounded args/environment/scope, and coordinator client token SID are established. The approved NT SERVICE\MysticOSSupervisor identity is the supervisor identity only; it does not determine the worker identity or coordinator SID. No arbitrary executable relay or guessed SID is accepted.

The M1 Release build and Job Object crash-recovery smoke remain PASS for the native supervisor slice only. No service installation/SCM runtime test, production composition, route, scheduler, live capture, ACL, registry or runtime configuration change was performed. **P1-A2 remains OPEN / NOT PASS; P1 remains OPEN / NOT PASS; production readiness remains BLOCKED.**


## P1-A2 — Node production composition and native broker status (2026-12-24)

A minimum headless Node production composition is now source-defined. It constructs the general Lottery Evidence Capture Worker and XOSOMB execution Worker in one process and shares the canonical coordinator, durable attempt ledger, append-only audit sink and content-addressed filesystem object store. A strict JSON-lines v1 entrypoint is intended for supervisor-owned inherited stdin/stdout pipes; the Vite Node 24 profile emits \`dist/lottery-capture-worker/worker.mjs\`.

This source slice is not a live-capture enablement. No capture runs at startup; there is no route, scheduler or listener. The pointer-based generation runtime, checkpoint-signing archive and independent anchor are deliberately not enabled without their verified pointer/trust/key/provider prerequisites. The file store continues to report directory-entry sync and host-power-loss durability as not provided/not proven.

The Node-side command contract and native broker launch/admission/stop contract are recorded in [P1_A2_NODE_PRODUCTION_COMPOSITION_AND_BROKER_CONTRACT.md](./P1_A2_NODE_PRODUCTION_COMPOSITION_AND_BROKER_CONTRACT.md). The native Windows service code does not yet implement the broker: no named-pipe server/client-token authentication, fixed release-manifest verification, child stdio relay or distinct worker-token launch is implemented. Running Node under the current supervisor token would collapse the supervisor/worker trust boundary and is not accepted as the final profile.

Exact client and worker SIDs, token provider, executable/bundle/config release digests and Data Root writer ACL are still deployment inputs requiring explicit review and approval. No identity, service, ACL, registry, pipe, process or M1 runtime configuration was provisioned/changed. The new TS source and tests still require local targeted gates and M1 bundle validation. **P1-A2 remains OPEN / NOT PASS; P1 remains OPEN / NOT PASS; production remains BLOCKED.**
