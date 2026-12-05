# P5.DO.3c.26 — Archive Custody Boundary & Recovery Readiness Review

Date: 2026-12-05
Branch: `main`
Baseline commit: `9870036bdbe2dcee9aa76b19f7654a6f046be303`
Status: IN PROGRESS — READ-ONLY BASELINE REVIEW

## Objective

Establish the evidence boundary between local archive integrity, independently controlled custody, and recoverability after loss or compromise. This review does not authorize cloud destination creation, data transfer, production use, or changes to signing-key custody.

## Verified implementation facts

- The SQLite audit sink and SQLite archive provider are local persistence adapters. Their UPDATE/DELETE triggers protect against ordinary SQL mutation, but a privileged actor able to replace the database file can rewrite the store.
- Audit events are linked by a chronological SHA-256 hash chain. Signed Merkle checkpoints can detect changes to checkpointed history only when the checkpoint and verification key are retained outside the database trust domain.
- Archive entries carry Ed25519 signatures binding archive position, predecessor digest, record identity, key identity/version, and checkpoint digest.
- The archive reader loads records in provider order and verifies the complete chain from genesis. Missing records, duplicate IDs, malformed canonical bytes, sequence gaps, digest-link errors, and invalid/revoked/unknown signing keys fail verification.
- Worker recovery now re-verifies previously acknowledged (`archived_verified`) batches against the current full archive chain and the exact bytes persisted in the outbox. It checks checkpoint fields, record identity, archive position, and exact read-back bytes. A mismatch fails closed.
- Prepared outbox entries are persisted before publish; exact bytes are reused on retry. The worker verifies the published/read-back chain before acknowledging the batch.

## Evidence and limits

| Area | Current evidence | Assessment |
|---|---|---|
| Local append-only behavior | SQLite transaction boundaries and UPDATE/DELETE triggers | Implemented; not WORM custody |
| Cryptographic integrity | Ed25519 checkpoint/link signatures, canonical bytes, full-chain verification | Implemented in code; runtime key custody remains external |
| ACK/restart integrity | Recovery revalidates acknowledged batches and exact stored entry bytes | Implemented; targeted tests passed on Machine 2 |
| Local restore | Synthetic package byte/hash comparison and same-machine restore drill | Passed, same-machine scope only |
| Independent provider custody | No live GitHub Release or Google Drive transfer | NOT TESTED |
| Cross-provider failure independence | No evidence that provider accounts, administrators, credentials, and failure domains are independent | NOT ESTABLISHED |
| Multi-checkpoint external chain restore | Prior synthetic POC explicitly records multi-checkpoint progression as NOT TESTED | OPEN |
| Recovery objectives | Owner-approved drill targets: RPO = 0 minutes after daily capture-session completion (event-driven); RTO <= 60 minutes for complete-chain restore and signature verification. Not yet measured in a passing drill. | TARGETS APPROVED — VALIDATION OPEN |
| Operational key lifecycle | Code supports trusted/revoked key status; independent custody, rotation, compromise response, and historical-verification policy are not established by this POC | OPEN |

## Hard boundaries

- No production evidence, credentials, OAuth tokens, recovery codes, production keys, database contents, or secrets may be transferred as part of this milestone.
- The synthetic POC private test key remains local and must not be uploaded.
- GitHub and personal Drive copies owned and administered by the same owner are mutable copies, not independent WORM custody by themselves.
- No cloud repository/folder creation or cloud transfer is authorized by this review record.
- Owner gates A/B/C remain required before any external destination or transfer:
  - A: explicit approval to create each specific destination.
  - B: owner independently confirms private visibility, ownership, free quota, no billing/paid upgrade, and relevant asset limits/controls.
  - C: synthetic bytes only and explicit authorization for the test-only signing key handling.
- B5 remains OPEN. Production readiness remains BLOCKED.

## Review exit criteria

1. Define the threat model and trust-domain boundaries for source database, archive providers, account administrators, signing keys, and recovery operators.
2. Apply the owner-approved measurable drill targets: RPO = 0 minutes after daily capture-session completion (event-driven); RTO <= 60 minutes for complete-chain restore and signature verification. Record evidence from the synthetic drill; targets are not considered achieved until measured.
3. Define provider independence criteria; do not equate two storage products with independent custody without evidence.
4. Complete a synthetic multi-checkpoint chain test and restore drill without production data or keys.
5. Define key rotation, revocation, compromise, and historical signature validation policy.
6. Record owner approvals A/B/C before any external destination or transfer is attempted.
7. Keep production readiness blocked until custody and recovery claims are independently evidenced.

## Initial disposition

The current implementation provides meaningful local tamper detection and restart-time archive integrity verification. It does not establish independent custody, WORM retention, provider failure independence, or disaster-recovery readiness.

## Owner-approved synthetic drill targets

- **RPO = 0 minutes after daily capture-session completion (event-driven):** the daily session cannot be marked complete until its final checkpoint is locked, the designated replica has accepted the exact bytes, and read-back verification has succeeded. No loss of any captured draw/session data is acceptable after that completion point.
- **RTO <= 60 minutes:** from recovery activation to restoration of the complete expected checkpoint chain and successful verification of all checkpoint and archive-link signatures.
- **PASS:** both conditions are met in the same drill, with timestamps, checkpoint range, manifest digests, signature-verification output, and recovery source recorded.
- **FAIL:** any captured data acknowledged as complete is missing, any integrity/signature check fails, the restored chain is incomplete, or total recovery and verification exceeds 60 minutes.
- These are acceptance targets for a synthetic local drill. Passing locally demonstrates the recovery protocol only; it does not prove independent provider custody or WORM retention. This milestone remains IN PROGRESS and is limited to review and synthetic evidence until its gates are explicitly satisfied.
