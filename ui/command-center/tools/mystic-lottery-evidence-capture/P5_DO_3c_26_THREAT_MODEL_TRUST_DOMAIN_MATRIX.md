# P5.DO.3c.26 — Threat Model & Trust-Domain Matrix

Date: 2026-12-05
Branch: `main`
Baseline: `9870036bdbe2dcee9aa76b19f7654a6f046be303`
Review record: `P5_DO_3c_26_ARCHIVE_CUSTODY_BOUNDARY_REVIEW.md`
Status: DRAFT — REVIEW BASELINE; NO CLOUD ACTION AUTHORIZED

## 1. Purpose and scope

This document identifies the assets, trust domains, actors, failure modes, current controls, and evidence gaps for the MysticOS lottery evidence-capture audit and checkpoint archive path.

Scope includes the local audit database, checkpoint outbox, archive provider, archive reader, signing keys and trusted-key registry, external archive destinations if separately approved in a future step, and restore operators.

This is a threat-modeling artifact, not a certification. It does not authorize cloud repository/folder creation, data transfer, production data use, production-key handling, or paid services.

## 2. Security objectives

1. Detect unauthorized modification, deletion, reordering, substitution, or truncation of audit and archive records.
2. Preserve verifiable checkpoint history across worker restarts and retry boundaries.
3. Detect loss or divergence between independently retained copies.
4. Recover a verified history from a surviving trusted copy and independently retained verification material.
5. Make custody, operator authority, retention, and recovery claims no stronger than the evidence supports.

## 3. Assets and trust domains

| ID | Asset / domain | Security value | Current boundary | Main residual risk |
|---|---|---|---|---|
| A1 | Audit event and hash-chain SQLite database | Source audit history | Local filesystem and SQLite process permissions | Privileged file replacement, deletion, rollback, host loss |
| A2 | Checkpoint outbox in the audit database | Exact prepared archive bytes and ACK state | Same database and host as A1 | Same compromise/loss domain as A1; forged local state by privileged replacement |
| A3 | SQLite checkpoint archive | Ordered signed archive entries | Local SQLite file/provider | File replacement, deletion, rollback, host loss; SQL triggers are not WORM |
| A4 | Ed25519 private signing key | Authenticity of newly signed checkpoints/archive links | Runtime key supplied to worker | Theft or misuse by process/operator with key access |
| A5 | Trusted public-key registry and revocation state | Determines which signatures are accepted | Resolver supplied by runtime; independent administration not established | Registry compromise, stale state, malicious trust changes |
| A6 | External copy A (future) | Recovery copy | Not created or tested | Same owner/admin/credential/failure domain may defeat independence |
| A7 | External copy B (future) | Additional recovery copy | Not created or tested | Same as A6; product diversity alone is not independence |
| A8 | Synthetic test package and test key | Safe validation material | Local test environment | Accidental mixing with production or unsafe key transfer |
| A9 | Recovery procedure, manifests, and operator records | Enables repeatable restoration | Not yet formalized or exercised across providers | Undocumented steps, missing keys/manifests, operator error |

## 4. Actors and capabilities

| Actor | Assumed capability | Trust treatment |
|---|---|---|
| Worker process | Reads audit/outbox, signs with configured runtime key, publishes and reads archive | Trusted only within its configured permissions; compromise can misuse its key |
| Local filesystem/host administrator | Can stop processes, read/replace/delete local files, restore old snapshots | Privileged; SQLite triggers do not constrain this actor |
| Repository/account owner | Can change repository settings, assets, access, and delete/replace copies | Privileged custodian; actions must be auditable and separately controlled |
| Cloud provider control plane | May restrict access, suffer outage, or apply retention/service policies | External dependency; guarantees must be verified from actual settings and terms |
| Signing-key custodian | Can authorize signing, rotate/revoke keys, and protect private key | High-trust role; separation from archive administration is not yet evidenced |
| Recovery operator | Can retrieve copies, verification material, and perform restore | High-impact role; requires documented authorization and independent verification |
| Malicious or compromised credential holder | Can exercise the privileges of the compromised identity | In-scope threat; assume credentials may be stolen |

## 5. Threat and control matrix

| ID | Threat / failure | Required security property | Existing control or evidence | Residual gap / disposition |
|---|---|---|---|---|
| T1 | SQL UPDATE/DELETE against local audit/archive tables | Ordinary application-level mutation rejected | SQLite triggers and transaction checks | Does not stop privileged DB-file replacement; not WORM |
| T2 | Replace or delete local SQLite file | Detect loss or restore from independent copy | Signed checkpoints and archive chain can detect mismatch if trusted reference survives | Independent copy and restore drill not established |
| T3 | Roll back database/archive to an older valid snapshot | Detect truncation/rollback | External checkpoint sequence/head reference can expose stale state | No independently retained monotonic head/receipt demonstrated |
| T4 | Modify checkpoint or archive-entry bytes | Cryptographic tamper detection | Canonical serialization, digests, Ed25519 signatures, chain links | Depends on trusted public-key registry and independent retained reference |
| T5 | Remove, duplicate, reorder, or substitute archive entry | Ordered full-chain verification | Reader loads chain; verifier checks sequence, linkage, identity and signatures | Requires reader to expose complete, truthful provider contents |
| T6 | Publisher reports success but stores different bytes | Read-after-write exactness | Worker reads back exact bytes, checks ID, position and complete chain before ACK | Provider behavior and independent evidence not tested outside local POC |
| T7 | Worker crashes between prepare, publish, read-back, and ACK | Idempotent recovery | Exact prepared bytes in outbox; restart recovery re-verifies acknowledged batches | Targeted local tests passed; cross-provider crash/restore drill open |
| T8 | Signing key stolen or misused | Prevent unauthorized valid signatures; contain compromise | Ed25519 signatures and trusted/revoked key status | Key isolation, access logging, rotation, incident response and custodian separation not evidenced |
| T9 | Trusted-key registry altered or stale | Correct historical signature validation | Resolver rejects unknown/revoked keys | Independent registry custody, signed registry history and rollback detection open |
| T10 | Both copies lost or inaccessible | Meet agreed recovery objectives | No independent-provider evidence yet | RPO/RTO, third recovery source, and restore strategy open |
| T11 | Both copies controlled by same owner/credentials/admin | Independent failure domains | No live external provider test | Two products/accounts alone do not prove independent custody |
| T12 | Accidental production-data or production-key upload | Data minimization and environment separation | Synthetic-only scope stated in POC; test key remains local | Transfer controls and preflight review must be defined before any future transfer |
| T13 | Retention expiry, account suspension, quota exhaustion, or provider policy change | Retention and availability over required period | No live destination or policy evidence | Retention, quotas, billing, asset limits and account recovery need independent confirmation |
| T14 | Restore produces incomplete or unverifiable history | Restore must be independently verified | Same-machine synthetic byte/hash comparison passed | Multi-checkpoint, cross-provider, clean-environment restore not tested |

## 6. Trust-domain separation criteria

A future pair of copies may be described as independent only after evidence addresses all of the following:

- Separate provider control planes and documented service dependencies.
- Separate administrative identities and credentials; compromise of one identity must not permit deletion or replacement of both copies.
- Separate recovery factors and credential recovery paths.
- Distinct retention/deletion controls, with evidence of their effective configuration and limits.
- Independent verification material retained outside both mutable archive copies.
- Documented detection of rollback, truncation, deletion, and account-level loss.
- Successful restore exercise from each surviving copy in a clean environment.
- Measured recovery time and verified completeness against a known synthetic multi-checkpoint manifest.

If these conditions are not met, describe the result as multiple copies, not independent custody.

## 7. Recovery invariants

A restore is acceptable only if all checks pass:

1. The selected source and its provenance are recorded before restore.
2. The restored set contains the expected checkpoint range and no unexplained gaps or duplicates.
3. Canonical archive bytes and manifest digests match the independently retained reference.
4. Every checkpoint and archive-link signature verifies against the approved historical trust policy.
5. Archive sequence and previous-checkpoint digest linkage verify from genesis or from a separately authenticated checkpoint anchor with an explicitly documented trust basis.
6. The restored audit prefix matches the checkpoint's sequence, Merkle root, and chain head.
7. The result records source copy, operator, start/end times, software version, verification output, and any rejected artifacts.
8. A failed check stops the restore from being declared successful; do not silently repair, re-sign, or replace missing history.

## 8. Decisions still required

| Decision | Required owner input | Current status |
|---|---|---|
| Threat model acceptance | Confirm privileged-administrator and key-compromise threats are in scope | OPEN |
| Custodian separation | Identify whether signing-key, repository, and recovery administration can be separated | OPEN |
| RPO/RTO | RPO = 0 minutes after daily capture session completion (event-driven); RTO <= 60 minutes for complete-chain restore and signature verification | APPROVED BY OWNER — DRILL TARGET |
| Retention target | Set required retention duration and deletion protection | OPEN |
| Provider independence | Approve explicit independence criteria and candidate provider configuration | OPEN |
| Key lifecycle | Approve rotation, revocation, compromise response, and historical verification policy | OPEN |
| External destination gates A/B/C | Explicit approval per destination; independently confirm private/free/no-billing controls; synthetic-only and test-key authorization | NOT GRANTED |

## 9. Required synthetic validation sequence

No cloud action is part of this sequence. First validate locally with synthetic bytes and test-only keys:

1. Generate at least three sequential signed checkpoints and archive links.
2. Export a manifest containing record IDs, sequence positions, canonical byte lengths, and SHA-256 digests.
3. Create two local copies and verify byte equality and complete-chain validity.
4. Simulate loss of copy A; restore and verify from copy B.
5. Simulate loss of copy B; restore and verify from copy A.
6. Simulate truncation, deletion, substitution, reorder, and stale snapshot rollback; each must be detected.
7. Simulate signing-key revocation and historical verification under the approved policy.
8. Record elapsed recovery time and recovered checkpoint range. PASS only if the completed daily capture session has no acknowledged data loss (RPO = 0 minutes, event-driven) and full-chain restore plus signature verification completes within 60 minutes (RTO <= 60 minutes).

A local simulation validates software behavior only. It does not prove provider independence or WORM custody. The RPO = 0 acceptance point is the successful completion of the capture session: the session must not be declared complete until the final checkpoint is locked, the required replica has accepted the exact bytes, and read-back verification has succeeded. A locally simulated second copy can test this protocol but cannot be called an independently controlled provider.

## 10. Current disposition

The implementation has local cryptographic integrity and restart-time verification controls. The current evidence does not establish independent custody, immutable retention against privileged administrators, provider failure independence, or disaster-recovery readiness. Owner-approved drill targets are RPO = 0 minutes after daily capture-session completion (event-driven) and RTO <= 60 minutes for complete-chain restoration and signature verification.

Milestone P5.DO.3c.26 remains IN PROGRESS. The next technical work should be a synthetic multi-checkpoint local recovery drill and an explicit RPO/RTO decision. No cloud destination, transfer, production data, or production key is authorized by this document.

B5 remains OPEN. Production readiness remains BLOCKED.
