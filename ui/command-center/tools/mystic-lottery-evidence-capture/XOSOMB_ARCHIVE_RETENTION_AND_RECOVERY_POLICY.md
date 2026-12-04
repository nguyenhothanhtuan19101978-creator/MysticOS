# XOSOMB Archive Retention and Recovery Policy

Status: **POLICY DESIGN BASELINE — OWNER / GOVERNANCE APPROVAL REQUIRED; VALUES UNSET**
Milestone: P5.DO.3c.18d
Date: 2026-12-04
Parent records:
- `XOSOMB_INDEPENDENT_ARCHIVE_REQUIREMENTS_BASELINE.md`
- `XOSOMB_PERSONAL_ARCHIVE_ACCOUNT_GOVERNANCE_AND_RECOVERY_PLAN.md`
- `XOSOMB_INDEPENDENT_ARCHIVE_PROVIDER_EVIDENCE_REGISTER.md`

## 1. Purpose and decision boundary

Define provider-neutral retention, backup, recovery, verification and exit requirements for independently archived XOSOMB audit checkpoints.

The operator has confirmed there is no current AWS, Azure or Google Cloud account and that the future archive account is to be personally owned and controlled by one individual. No provider, region, retention duration, budget, RPO or RTO has been approved.

This document is a policy template, not a production policy or provider configuration. Every unresolved numeric or legal value remains **TBD**. Do not infer retention from local test fixtures, provider defaults or application code.

## 2. Data classes and preservation rules

| Class | Content | Required handling | Retention value |
|---|---|---|---|
| A — signed audit checkpoints | Canonical signed checkpoint envelopes, stable identity, sequence and digest | Append-only; exact bytes preserved; verify signature and chain continuity; prohibit silent overwrite | TBD |
| B — checkpoint trust material | Historical trusted public keys, key IDs/versions, activation/revocation metadata and verification policy | Preserve out of band from archive objects; retain enough history to verify every retained checkpoint | TBD / aligned to Class A |
| C — archive control evidence | Retention policy exports, IAM and audit configuration, replication status, restore reports and incident records | Separately retained, access-restricted and integrity-protected | TBD |
| D — operational telemetry | Publication attempts, lag/failure alerts and routine diagnostics | Minimize personal/sensitive data; retain only approved operational period | TBD |

Do not put signing private keys, passwords, MFA seeds, recovery codes, provider credentials or unnecessary personal data in the archive evidence set or repository.

## 3. Retention policy decisions (all pending)

The owner/governance approver must explicitly decide:
- Minimum retention for signed checkpoints (Class A): **TBD**.
- Retention for historical public trust/revocation material (Class B): **TBD**; it must not expire before any checkpoint that depends on it can be verified.
- Retention for policy, IAM, audit and restore evidence (Class C): **TBD**.
- Operational telemetry retention (Class D): **TBD**.
- Applicable legal, contractual, privacy, data-residency and deletion obligations: **TBD**.
- Legal hold authority, activation criteria, evidence record and release approval: **TBD**.
- Whether retention is fixed, event-triggered or tiered; and how the end date is calculated: **TBD**.
- Who may authorize lifecycle transitions or deletion after retention expiry: individual owner, subject to applicable law and provider controls; formal process **TBD**.

Non-negotiable controls:
- Application runtime and application administrators cannot shorten, bypass or unlock protected retention.
- Retention must be enforced by the archive service, not solely by application code.
- Expiry must not cause automatic deletion until legal hold, policy and owner authorization checks have completed.
- Any permitted post-expiry deletion must be auditable and must not rewrite historical checkpoints or hide prior archive state.
- Provider-native retention mode, lock irreversibility and policy scope must be verified against the exact account/resource configuration before use.

## 4. Backup and replication model

The design must distinguish the primary archive from a recovery copy. Replication alone is not automatically an independent backup.

Required architecture properties before production:
1. Primary archive is in the owner's personal cloud account and protected by provider-enforced retention.
2. Recovery copy is separately recoverable if the primary archive location or service is unavailable. Its administration and recovery credentials must not depend solely on the application host or primary archive session.
3. The owner retains control of both account ownership and the approved recovery process; the application runtime cannot administer either copy.
4. Replication scope includes object bytes, stable identity, required metadata, retention/legal-hold state where supported, and verification/trust material needed for independent validation.
5. Replication lag, failures, permission errors, quota/capacity limits and suspended-account conditions are monitored and alert to an owner-controlled channel.
6. Recovery copies are protected against accidental or malicious overwrite/deletion and are periodically checked for byte integrity.
7. A provider-specific design must document correlated failure risks if both copies remain within the same provider, account, billing identity, region or administrative control plane.

Number of copies, provider/account separation, destination jurisdiction, replication frequency and cost ceiling: **TBD**. No second provider or account is presumed.

## 5. Recovery objectives (must be approved, then tested)

Keep three objectives separate:

| Objective | Definition | Approved target |
|---|---|---|
| Publication RPO | Maximum audit-event gap/time between local checkpoint creation and independently confirmed archive publication | TBD |
| Archive recovery RPO | Maximum loss of already published archive data after primary archive loss | TBD |
| Archive recovery RTO | Maximum time to obtain a usable independent copy and verify signatures, sequence continuity, trust material and exact bytes | TBD |

Targets must be measurable and tested. Provider availability percentages, replication feature descriptions or local unit tests do not establish these objectives.

The recovery runbook must define:
- Detection and declaration authority.
- Source of truth when primary and recovery copies disagree.
- Recovery-copy selection and authorization.
- Exact-byte export and integrity verification.
- Signature, historical key, revocation and sequence-prefix verification.
- Reconciliation of missing, duplicate, delayed and orphaned checkpoint records.
- Audit logging of every recovery action.
- Conditions for resuming publication.
- Escalation when neither copy can be trusted.

A recovery must fail closed on invalid signature, unknown/revoked trust key, changed bytes, sequence rollback/gap not covered by an approved recovery procedure, or unresolved identity conflict.

## 6. Required restore and resilience drills

Before production and at an owner-approved recurring cadence, perform witnessed drills with evidence artifacts:
1. Restore while the MysticOS application host and source SQLite databases are unavailable.
2. Restore while the primary archive location is unavailable.
3. Recover from accidental deletion/overwrite attempts and demonstrate archive-side denial.
4. Simulate replication interruption; verify alert delivery, lag visibility and catch-up behavior.
5. Export all retained canonical checkpoint bytes and associated trust metadata in a documented portable format.
6. Verify each restored object's exact bytes, digest, signature, key version, sequence continuity and audit-chain prefix.
7. Verify recovery permissions work without sharing owner credentials or MFA secrets with application operators.
8. Record elapsed recovery time against the approved RTO and measured loss/window against approved RPOs.
9. Demonstrate that legal hold and retention state survive the tested backup/restore/export path, or document a compensating control.
10. Record test operator, independent witness, UTC time, environment, procedure version, expected/observed result, logs and SHA-256 evidence references.

A local copy test or in-memory fake provider is not evidence of cloud replication, WORM enforcement or disaster recovery.

## 7. Provider exit and portability

Before selection, define:
- Canonical export format and schema version: **TBD**.
- Maximum export completion time: **TBD**.
- Maximum acceptable migration/recovery time: **TBD**.
- How exact bytes, object identities, retention metadata, legal holds, audit logs and trust history are preserved: **TBD**.
- How signatures and chain continuity are verified after import to a different provider or independent storage system: **TBD**.
- Data egress, retrieval, API, support and early-termination costs: **TBD**.
- Procedure for account suspension, provider termination, service discontinuation and owner-initiated exit: **TBD**.

The exit plan must not depend on a functioning application host or the primary provider control plane.

## 8. Approval checklist

- [ ] Owner approves each data-class retention period and legal-hold policy.
- [ ] Data residency and applicable legal/privacy obligations are approved.
- [ ] Primary and recovery-copy topology and administrative boundaries are approved.
- [ ] Publication RPO, archive recovery RPO and recovery RTO are approved.
- [ ] Capacity, growth, retrieval/egress and total cost ceiling are approved.
- [ ] Export format and provider-exit requirements are approved.
- [ ] Provider-specific retention lock, replication and audit evidence is reviewed.
- [ ] Restore and resilience drills pass with independent evidence.
- [ ] Recovery and continuity procedures are compatible with the personal-owner model.
- [ ] Security/operations review accepts remaining risks before any production use.

## 9. Current status and non-actions

This milestone is documentation-only. It does not:
- choose a cloud provider, region or retention duration;
- create an account, subscription, project, bucket, container or recovery copy;
- create credentials, IAM principals, signing keys or encryption keys;
- configure retention lock, replication, lifecycle rules, alerts or billing;
- implement a provider adapter, publisher, scheduler or production endpoint;
- authorize live capture or research ingestion.

All policy values and approvals remain pending. B5 remains open. Production readiness remains **BLOCKED**.


## 10. P5.DO.3c.19 — minimal zero-cost operating constraints

Owner direction is to accept non-Vietnam regions, require personal account ownership, default encryption/TLS/private access and target recurring USD 0/month. The minimal profile stores signed checkpoint envelopes and required trust material only, with a 5 GB initial ceiling, one region, no paid replication, no automatic expiry and fail-closed write pause before any free quota is exceeded.

When capacity approaches the ceiling, new writes stop pending owner decision/export; historical evidence is not silently deleted. Cloud storage is an additional copy, not the sole source of truth. Numeric retention duration and recovery RPO/RTO remain TBD; the zero-cost design makes no availability SLA or numeric recovery promise.

Provider review has not proven a strict zero-charge option. No resource or billing arrangement is authorized. See `XOSOMB_OWNER_REQUIREMENTS_DECISION_RECORD.md`.
