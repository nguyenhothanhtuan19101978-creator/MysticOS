# XOSOMB Independent Signed Audit Checkpoint Archive Plan

Status: **3c.17a/3c.17b/3c.17c VERIFIED ON MACHINE 1; 3c.18 LONG-LIST DOCUMENTED; 3c.18a REQUIREMENTS BASELINE AND 3c.18b EVIDENCE INTAKE SCAFFOLD PREPARED; PROVIDER ASSESSMENT/SELECTION/DEPLOYMENT PENDING**
Milestone: P5.DO.3c.18b
Date: 2026-12-04

## Goal

Close the gap between the existing Ed25519/Merkle checkpoint primitive and an independently retained, verifiable audit checkpoint archive.

The SQLite audit database is not an independent trust domain. A checkpoint stored only beside that database does not protect against an operator or attacker able to replace both. The signing private key and archive write authority must also be separated from the capture database host.

## Existing capability

- `LotteryEvidenceCaptureAuditCheckpoint.ts` builds deterministic domain-separated SHA-256 Merkle roots and Ed25519-signed checkpoint documents.
- `SqliteLotteryEvidenceCaptureAuditSink.createCheckpoint(privateKey)` refuses to checkpoint an invalid chronological chain.
- `verifyCheckpoint(checkpoint, publicKey)` checks the signature and the checkpoint's historical prefix against the local audit chain.
- These are primitives only. There is currently no external archive publisher, trusted public-key registry, key lifecycle, independent timestamp, retention policy or production schedule.

## Required architecture

Implement a provider-neutral archive boundary before selecting or wiring a storage vendor:

1. **Checkpoint document** — persist the complete canonical checkpoint payload, not a lossy projection. Include schema/algorithm version, sequence, Merkle root, chain head, issuedAt and signature.
2. **Archive record envelope** — bind the checkpoint to an archive record ID, key ID, signing-key version, archive creation time and canonical payload digest. Do not alter the signed checkpoint payload.
3. **Append-only publisher port** — publish only new records; reject overwrite, delete, duplicate record IDs with different bytes, invalid signatures, unsupported algorithms and non-monotonic sequence numbers.
4. **Independent verifier port** — retrieve records and verify signature, trusted key ID, canonical payload digest, monotonic archive sequence, and local audit-chain prefix. Verification must not trust a public key supplied only by the archive record itself.
5. **Trust configuration** — trusted public keys and key IDs are provisioned out of band. A private signing key is not stored on the SQLite/database host. A compromised writer cannot replace the trust root.
6. **Retention/export** — define independent retention, immutable/WORM policy, off-host replication, backup/restore and export format. The archive must remain recoverable if the application host and its SQLite database are lost.
7. **Operational cadence** — define when checkpoints are created, minimum sequence advancement, alerting for missed publication, retry semantics, and a documented operator recovery procedure.

## Security invariants

- A checkpoint is not considered independently archived until a separately controlled archive confirms durable append and returns a stable record identity.
- Never trust a public key embedded in the same untrusted record being verified. Resolve key ID against an independently provisioned trust set.
- Never replace an existing checkpoint at the same archive identity. A retry of identical bytes may be idempotent; different bytes for the same identity must fail.
- Sequence rollback, gaps, forked history, invalid signature, unknown key ID, digest mismatch and unsupported schema/algorithm fail closed.
- A valid signature alone does not establish trusted issuance time. If trusted time is required, use a separately governed timestamping mechanism; do not infer it from the local host clock.
- Key rotation must preserve verification of historical checkpoints. Retain old public keys and key status/revocation metadata for the full evidence-retention period.
- A compromised signing key remains a trust incident. Define revocation and re-issuance; do not silently rewrite old checkpoints.
- No archive operation changes evidence manifest review status or promotes captured evidence.

## Implementation sequence

### 3c.17a — contract and canonical archive envelope
- Define versioned archive envelope and strict parser/validator.
- Define append-only publisher and independent reader interfaces.
- Define trusted-key resolver contract; no self-trust from record payload.
- Add deterministic unit tests for canonical serialization, malformed fields and unsupported versions.

### 3c.17b — local contract tests with adversarial fake provider
- Verify idempotent retry of byte-identical records.
- Reject overwrite, deletion, duplicate identity with changed payload, sequence rollback and gaps.
- Reject unknown/revoked key IDs, invalid signatures, tampered payload digests and unsupported algorithms.
- Verify historical checkpoint after later audit events are appended.
- Verify a rewritten SQLite chain is detected against an independently retained checkpoint.
- Clearly label fake provider tests as contract tests, not proof of off-host durability or WORM semantics.

### 3c.17c — provider selection and deployment integration (separate approval)
- Select an independently administered archive service/object store and key-management boundary.
- Validate append-only/WORM controls, access separation, audit logging, replication, retention, restore and export on the target platform.
- Provision keys and trusted public-key metadata out of band.
- Add production publisher only after a provider-specific security review and deployment test.
- No scheduler, live capture or production composition-root activation is implied by this plan.

### 3c.17c implementation record (2026-12-03)

Implemented a provider-neutral candidate assessment boundary:
- `LotteryEvidenceCaptureAuditCheckpointArchiveDeployment.ts` evaluates candidate metadata against an explicit minimum-retention policy and required capability set: append-only publication, retention lock, off-host replication, independent IAM, immutable audit logs, export, restore drill, encryption at rest, TLS in transit, out-of-band trusted public keys and signing-key separation from the application host.
- Provider administration and application administration domains must be distinct. Every asserted capability must have a non-empty evidence reference; missing controls, missing evidence, invalid identifiers and insufficient retention fail closed.
- The assessment result is deliberately limited to `eligibleForFormalReview`. `productionActivationAllowed` is a literal `false` for every candidate, including a technically complete candidate. This is a screening aid, not provider certification, procurement approval, security approval or proof that referenced evidence is genuine.
- `LotteryEvidenceCaptureAuditCheckpointArchiveDeployment.test.ts` adds deterministic coverage for a complete candidate, missing controls/evidence, same-domain administration, retention shortfall and malformed inputs.

Deployment boundary and exclusions:
- No provider/vendor is selected or named; no credentials, endpoints, private keys, public-key trust material or cloud SDK are added.
- No provider adapter, network publisher, runtime configuration loader, production composition root, scheduler or activation switch is implemented.
- Provider capability claims must be checked against independently obtained contracts, configuration exports, audit evidence and deployment drills. A passing local assessment is not evidence of WORM enforcement, independent durability, off-host restore or trusted timestamping.
- Provider selection, key custody, trusted-key provisioning, production publisher implementation and activation require separate documented approval and provider-specific security/deployment review.

Machine 1 verification for 3c.17c (2026-12-03): `LotteryEvidenceCaptureAuditCheckpointArchiveDeployment.test.ts` — **1 test file passed / 4 tests passed / 0 failed**, duration **3.43s**. Command: `vitest.cmd run tools/mystic-lottery-evidence-capture/LotteryEvidenceCaptureAuditCheckpointArchiveDeployment.test.ts`. This verifies the local screening helper only; it is not provider-specific deployment or durability evidence.


## 3c.17a implementation record (2026-12-03)

Implemented:
- `LotteryEvidenceCaptureAuditCheckpointArchive.ts` defines the version-1 envelope containing the complete signed checkpoint, archive record ID, key ID/version, canonical archive timestamp and SHA-256 digest of the canonical signed checkpoint.
- Canonical serialization sorts object keys recursively. The parser rejects non-canonical JSON, unknown/missing fields, malformed IDs, invalid key versions/timestamps, unsupported checkpoint schema/algorithm and digest mismatch.
- Publisher and reader ports exchange exact canonical UTF-8 JSON strings, so adapters cannot silently normalize or discard the archived bytes.
- The trusted-key resolver contract resolves `keyId + keyVersion` against an independently provisioned trust source. Verification rejects unknown and revoked keys and checks the checkpoint Ed25519 signature; a key included in the record is never used as trust.
- Unit tests cover deterministic serialization, parse round-trip, non-canonical/unknown fields, digest tampering, malformed metadata, trusted/unknown/revoked keys and wrong-key signatures.

Boundaries:
- No archive provider or persistence implementation is included.
- No chain-prefix verification is performed by this envelope verifier; callers must additionally verify the checkpoint against the audit history using the audit sink's checkpoint verification method.
- The contract does not prove append-only enforcement, independent retention, off-host durability, WORM semantics or trusted timestamping.

## Machine 1 verification record (2026-12-03)

Command executed from `ui/command-center`:

`vitest.cmd run LotteryEvidenceCaptureAuditCheckpointArchive.test.ts SqliteLotteryEvidenceCaptureAuditSink.test.ts`

Result: **2 test files passed / 22 tests passed / 0 failed**, duration **7.36s**. The run covered 8 archive-envelope contract tests and 14 existing SQLite audit sink/checkpoint tests. This is targeted unit-test evidence, not provider durability or production deployment evidence.

## Acceptance criteria

- [x] Versioned archive envelope and canonical serialization are implemented and strictly validated (Machine 1: 8 archive contract tests passed).
- [x] Publisher and reader ports are defined with explicit append-only semantics over exact canonical record bytes.
- [x] Trust resolver contract uses an out-of-band trusted-key set and rejects unknown/revoked keys.
- [ ] Adversarial contract tests cover tampering, overwrite, rollback, sequence gaps and key rotation.
- [ ] Historical checkpoint verification remains valid after subsequent audit appends.
- [x] Fake provider limitations are explicit; no claim of independent durability is made.
- [ ] Provider-specific off-host/WORM/retention/restore evidence exists before production approval.

## Explicit non-goals

- No production archive provider is selected in this milestone.
- No private signing key is provisioned or stored by the application.
- No claim of trusted timestamping, WORM retention, off-host durability or legal non-repudiation.
- No live XOSOMB access, capture scheduler, endpoint, production composition root or research activation.


## 3c.17b implementation record (2026-12-03)

Added deterministic adversarial contract coverage:
- Byte-identical append retries are idempotent; changed bytes under an existing identity are rejected.
- Fake-provider delete is rejected.
- Sequence gaps and rollback are rejected before archive mutation.
- Unsupported algorithms and invalid Ed25519 signatures fail closed; existing tests cover unknown and revoked trusted keys.
- Added a regression proving a sequence-1 checkpoint remains valid after sequence-2 audit data is appended.
- Existing regression verifies a fully recomputed SQLite rewrite fails comparison against the independently retained signed checkpoint.

The fake provider is in-memory test code only. It does not prove independent administration, WORM, off-host durability, independent timestamping or production key custody.

Machine 1 verification: pending targeted execution; do not mark this milestone verified until both targeted test files pass.


## Machine 1 verification record — 3c.17b

Verified on Machine 1 (2026-12-03):
- `LotteryEvidenceCaptureAuditCheckpointArchive.test.ts`: 11 tests passed.
- `SqliteLotteryEvidenceCaptureAuditSink.test.ts`: 15 tests passed.
- Total: 2 test files, 26 tests passed, 0 failed.
- Duration: 7.68s.

This confirms the local adversarial contract suite and historical-checkpoint regression only. It does not establish production archive durability, WORM enforcement, independent administration, off-host replication, trusted timestamping or production key custody.

## 3c.17c acceptance criteria

- [x] Provider-neutral capability checklist and minimum-retention policy input are defined.
- [x] Candidate assessment fails closed for missing controls, missing evidence, same administration domain and insufficient retention.
- [x] Technical screening cannot authorize production activation (`productionActivationAllowed: false`).
- [x] Machine 1 targeted tests pass and are recorded (1 file / 4 tests / 0 failed; 3.43s, 2026-12-03).
- [ ] A real provider is selected through separate review using independently verified evidence.
- [ ] Provider-specific append-only/WORM, IAM separation, off-host replication, retention, export and restore drills are completed.
- [ ] Signing-key custody and out-of-band trusted-key provisioning are approved and tested.



## P5.DO.3c.18 — Independent Archive Provider Security Review

Research record: `XOSOMB_INDEPENDENT_ARCHIVE_PROVIDER_SECURITY_REVIEW.md`.

A first-party-documentation long-list was completed for:
- Amazon S3 Object Lock (Governance and Compliance modes; versioning requirement; Object Lock-aware replication).
- Azure Blob immutable storage (time-based retention and legal holds; container/version scope; geo-replication considerations).
- Google Cloud Storage Bucket Lock (bucket retention policy; irreversible lock; detailed audit logging considerations).

This is documentation-level research only. It does not prove any tenant's configuration, independent administration, key custody, retention enforcement, replication health, export or restore capability. No provider is selected.

Key conclusions:
- WORM controls must be evaluated separately from administrative independence, audit-log custody, encryption-key custody and recovery.
- Replication is not automatically an independent backup; test separate ownership, lag/failure alerts, metadata preservation and restore with the source host/database unavailable.
- Ed25519 checkpoint signing keys and archive encryption keys are separate assets and require separate custody. Do not assume a cloud KMS supports the exact signing algorithm without verifying it.
- An actual candidate must provide configuration exports, IAM policy evidence, audit evidence, replication proof, key policy and a successful independent restore/export drill.

Decision gates D1–D6 and proposed 3c.18a–3c.18e sequence are defined in the provider review document. All gates remain pending because MysticOS retention, residency, budget, RPO/RTO, existing cloud tenancy and administrator model have not yet been confirmed.

No cloud resources were created or changed. No credentials, keys, SDKs, provider adapters, production publisher, scheduler, endpoint or live capture were added. B5 remains open; production readiness remains BLOCKED.


## P5.DO.3c.18a — requirements baseline

Created `XOSOMB_INDEPENDENT_ARCHIVE_REQUIREMENTS_BASELINE.md` as an operator-input decision record. It captures the currently unknown cloud account/tenant/project, independent administration domains, retention, residency, RPO/RTO, budget, expected volume, key custody, timestamping, operational ownership and provider-exit requirements.

The baseline also defines non-negotiable security constraints, evidence-pack requirements, evidence-based candidate scoring states (Evidenced / Partial / Absent / TBD), and stop conditions. Unknown values remain TBD; no cloud provider or region is inferred.

Documentation-only milestone. Operator input and governance approval remain pending. No provider selection, cloud resource, key, credential, SDK, adapter, publisher or live capture was created or enabled. B5 remains open; production readiness remains BLOCKED.


## P5.DO.3c.18b — provider evidence register prepared

Created `XOSOMB_INDEPENDENT_ARCHIVE_PROVIDER_EVIDENCE_REGISTER.md` as a provider-neutral intake scaffold for AWS S3 Object Lock, Azure Blob immutable storage and Google Cloud Storage Bucket Lock. It defines a common E01–E14 evidence matrix, evidence provenance fields, status vocabulary (Evidenced / Partial / Absent / TBD), witnessed operational tests and decision outcomes.

All three candidate columns remain TBD. No provider-specific configuration, policy export, IAM evidence, audit-log evidence, key policy, replication proof, restore result or operator attestation has been received. Public product documentation and local fake-provider tests are not tenant-specific operational evidence. Operator baseline approval from 3c.18a remains a prerequisite to scoring.

This is documentation-only preparation; it is not a completed provider assessment, ranking, selection or approval. No cloud resources, credentials, keys, SDKs, adapters, publisher, scheduler or live capture were created or enabled. B5 remains open; production readiness remains BLOCKED.


## P5.DO.3c.18b operator input — no existing cloud account (2026-12-04)

The operator confirmed that MysticOS currently has no AWS, Azure or Google Cloud account. The requirements baseline now records R1 as confirmed "None" rather than TBD. The provider evidence register records that no tenant-specific configuration can yet be inspected and all E01–E14 candidate evidence remains TBD.

This input does not select a provider or authorize account creation. Before creating any account or billable resource, the ownership and independent administration model, data residency, retention, RPO/RTO, budget and operational owner must be approved. No account, project, subscription, bucket, container, IAM principal, key, credential or cloud resource was created. B5 remains open; production readiness remains BLOCKED.


## P5.DO.3c.18b operator decision — personal ownership model (2026-12-04)

The operator confirmed that the future cloud account/archive will be personally owned and controlled by the operator as an individual. The archive owner is distinct from MysticOS application administrators; application runtime identities receive least-privilege access only and cannot administer account ownership, retention, archive IAM, audit-log custody or signing/encryption keys.

The design must address the single-owner continuity risk before deployment through a documented, tested recovery arrangement controlled by the owner. Do not share passwords, MFA factors, private keys or recovery codes. A recovery delegate, if later approved, is not automatically a co-owner or routine administrator.

This records the ownership preference only. It does not select AWS, Azure or GCP, create an account/resource, authorize expenditure, or close B5. Provider evidence and remaining governance decisions stay pending. Production readiness remains BLOCKED.


## P5.DO.3c.18c — personal archive account governance and recovery

Created `XOSOMB_PERSONAL_ARCHIVE_ACCOUNT_GOVERNANCE_AND_RECOVERY_PLAN.md` to define the personal-owner governance boundary and continuity design. The operator remains the sole account owner; application administrators and runtime identities do not receive account ownership, retention administration, key custody or unrestricted recovery authority.

The plan covers owner-controlled MFA and backup recovery, independent contact-channel recovery, offline recovery material where supported, least-privilege workload access, device/email/MFA compromise, incapacity/death, account suspension and service-outage scenarios, periodic access review and witnessed recovery drills. A recovery helper, if later approved, is not automatically a co-owner or routine administrator.

Documentation-only design. No provider selected, no account/resource or billable service created, no credentials or recovery secrets handled, and no runtime integration enabled. Provider-specific validation and owner approval remain required. B5 remains open; production readiness remains BLOCKED.


## P5.DO.3c.18d — archive retention and recovery policy baseline

Created `XOSOMB_ARCHIVE_RETENTION_AND_RECOVERY_POLICY.md` to define retention by data class, legal-hold and protected-expiry rules, primary/recovery-copy separation, replication assurance, publication RPO, archive recovery RPO/RTO, witnessed restore drills and provider exit/export requirements.

All numeric values and approvals remain TBD. The policy is provider-neutral and does not create or configure cloud resources, select a vendor, authorize expenditure or enable publication/live capture. B5 remains open; production readiness remains BLOCKED.


## P5.DO.3c.18e — provider selection approval gate

Created `XOSOMB_ARCHIVE_PROVIDER_SELECTION_APPROVAL_GATE.md` as the fail-closed decision gate before provider selection/account creation. It consolidates confirmed ownership/current tenancy facts, 20 outstanding decisions, mandatory provider evidence, rejection criteria and staged G0–G6 approval sequence.

No provider is selected, no account or spending is authorized, and no resource, credential, key or runtime integration was created. B5 remains open; production readiness remains BLOCKED.


## P5.DO.3c.19 — owner requirements decision

Created `XOSOMB_OWNER_REQUIREMENTS_DECISION_RECORD.md` to record owner direction: non-Vietnam region acceptable, personal sole ownership, default encryption/TLS/private access, simplest major cloud provider and recurring USD 0/month target. Minimal profile limits archive scope to signed checkpoints/trust material, 5 GB initial ceiling, one region, no paid replication/compute, no automatic expiry and fail-closed pause on quota/provider failure.

Public Free Tier review: Google Cloud Storage is closest to recurring free storage (5 GB-months in selected US regions) but billing account and overage risks remain; AWS and Azure paths reviewed are time-limited. No strict zero-charge provider has been proven. Provider selection, account creation and spending remain unauthorized. Numeric retention and RPO/RTO remain TBD. B5 remains open; production readiness remains BLOCKED.


## P5.DO.3c.20 — Free Tier and zero-billing feasibility

Created `XOSOMB_FREE_TIER_ZERO_BILLING_FEASIBILITY_REVIEW.md` comparing official Google Cloud Storage, AWS and Azure free-tier terms and strict ZB1–ZB8 zero-billing checks.

Google Cloud Storage is closest to a recurring free storage allowance but requires Cloud Billing and exposes paid overage risk. AWS Free account plan and Azure free-account paths are time-limited. No candidate passes strict USD 0/month verification. The owner's no-charge requirement is unchanged; no provider/account/resource/billing is approved. B5 remains open; production readiness remains BLOCKED.


## P5.DO.3c.21 — personal cloud drive alternatives

Created `XOSOMB_PERSONAL_CLOUD_DRIVE_ALTERNATIVE_ASSESSMENT.md` comparing Google Drive personal (15 GB shared account quota), OneDrive Personal (5 GB shared quota) and Dropbox Basic (2 GB). Vendor documentation confirms provider-managed encryption at rest/in transit, but each service remains a mutable consumer file drive with finite deletion/version recovery behavior and no demonstrated WORM/independent archive administration.

Disposition: a private personal-drive folder may be considered only as a secondary owner-controlled export copy, subject to a separate owner decision and account-specific quota/security/restore checks. Do not use Google Drive appDataFolder for this purpose; it is hidden, app-only and deleted when the app is uninstalled. No account was accessed, no files uploaded and no provider selected. B5 remains open; production readiness remains BLOCKED.



## P5.DO.3c.23 — free dual-provider checkpoint archive design (2026-12-04)

Design record: `XOSOMB_FREE_DUAL_PROVIDER_CHECKPOINT_ARCHIVE_DESIGN.md`.

The proposed low-cost topology is a separately created, personally owned GitHub Private repository as the primary archive control/index, with signed checkpoint packages attached to GitHub Releases, plus a manually maintained secondary copy in a new, separate private folder in the owner's personal Google Drive. A verified local copy remains required. This is a proposal for a controlled proof-of-concept, not an approved live archive deployment.

Important distinction: GitHub Releases are not the same as committing binary packages into the Git object database. Keep only source-controlled index/manifest/documentation in the repository; store package binaries as release assets. Do not use Git LFS, GitHub Packages, Actions artifacts, paid runners, paid APIs or other billable features. Published immutable-release protection may be enabled only if available at no cost and verified in the target repository, but it does not make the repository/account undeletable or establish independent WORM custody.

The Drive copy must use a new, visible, private My Drive folder, separate from every historical MysticOS application-data folder. Do not inspect, move, rename, reorganize, overwrite, sync or delete historical application data. Do not use appDataFolder. The Drive copy is secondary owner-controlled redundancy only; it is mutable and does not satisfy B5.

Before any real checkpoint is copied, run a synthetic-data proof-of-concept and verify private access, exact downloaded bytes, SHA-256, Ed25519 signature, sequence/hash-chain continuity, independent restore and destination separation. Check account-specific free quota and feature availability first. Stop before quota exhaustion or any charge; no upgrade, billing activation or paid feature is authorized. Do not automate or connect OAuth in this milestone.

No GitHub repository/release or Drive folder was created; no account was accessed, no files were uploaded and no billing was enabled by this design. See the design record for limits, acceptance criteria and explicit approval gates. B5 remains open; B1/B2, B4 and B6 remain unresolved. Production readiness remains **BLOCKED**.


## P5.DO.3c.24 — synthetic dual-provider POC execution gate (2026-12-04)

Execution plan: `XOSOMB_SYNTHETIC_DUAL_PROVIDER_POC_EXECUTION_PLAN.md`. Plan-only; no external destinations or accounts were created or accessed. Repository and Drive-folder creation each require explicit owner approval, followed by zero-cost/private-access verification. The POC is synthetic-only, manually operated and fail-closed. No real checkpoint, historical MysticOS Drive data, production key, OAuth, automation, paid feature or billing is in scope. POC execution is NOT STARTED; B5 remains open and production readiness remains **BLOCKED**.
