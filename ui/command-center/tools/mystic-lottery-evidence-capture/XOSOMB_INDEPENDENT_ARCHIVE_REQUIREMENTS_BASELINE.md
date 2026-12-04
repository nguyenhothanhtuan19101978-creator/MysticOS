# XOSOMB Independent Archive Requirements Baseline

Status: **DRAFT — OPERATOR INPUT REQUIRED; NO PROVIDER OR DEPLOYMENT APPROVED**
Milestone: P5.DO.3c.18a
Date: 2026-12-04
Parent review: `XOSOMB_INDEPENDENT_ARCHIVE_PROVIDER_SECURITY_REVIEW.md`

## 1. Purpose

Capture the deployment constraints that must be known before selecting an independent archive provider or implementing a provider adapter.

This document is a decision record template. Unknown values remain explicitly **TBD**. Do not infer a cloud account, region, retention duration, budget, recovery objective or administrator identity from local development settings.

## 2. Mandatory operator decisions

| ID | Requirement | Current value | Evidence / decision owner |
|---|---|---|---|
| R1 | Existing cloud provider(s) and active account/tenant/project | **None — operator confirmed on 2026-12-04 that no AWS, Azure or Google Cloud account currently exists** | Confirmed operator input; no account identifiers or credentials supplied |
| R2 | Archive ownership | TBD | Must be independent from application administration |
| R3 | Application administration domain | TBD | Identify organization/team boundary, not personal secrets |
| R4 | Archive administration domain | TBD | Must be separately controlled from R3 |
| R5 | Evidence/checkpoint retention period | TBD | Business/legal policy owner |
| R6 | Data residency / allowed regions | TBD | Governance requirement |
| R7 | Recovery Point Objective (RPO) | TBD | Maximum acceptable archive publication loss/window |
| R8 | Recovery Time Objective (RTO) | TBD | Maximum acceptable time to restore and verify archive |
| R9 | Budget / cost ceiling | TBD | Include storage, requests, replication, retrieval and audit logs |
| R10 | Expected checkpoint volume and growth | TBD | Estimate records/day, average/max bytes, annual growth |
| R11 | Encryption requirements | TBD | Provider-managed or customer-managed key; key custody boundary |
| R12 | Independent timestamp requirement | TBD | Decide whether trusted third-party timestamp evidence is mandatory |
| R13 | Operational owner and alert destination | TBD | Named role/team and escalation path |
| R14 | Provider exit / export requirement | TBD | Portable format and maximum acceptable migration time |

Do not submit passwords, API tokens, private keys, recovery codes or other credentials in this document or chat.

## 3. Non-negotiable security constraints

A candidate architecture must satisfy all of the following before provider-specific implementation:

- Archive administration is independent of the MysticOS application administration domain.
- Application runtime identity cannot shorten retention, unlock/delete protected records, alter archive IAM, disable immutable audit export, or administer signing/encryption keys.
- Retention is enforced by the archive service, not merely by application code.
- Checkpoint signing private key is outside the capture/database host. The selected signing mechanism must support Ed25519 or a separately approved cryptographic design; do not silently substitute algorithms.
- Trusted public keys and revocation state are provisioned out of band.
- Archive encryption keys are distinct from checkpoint-signing keys.
- Replication target and recovery credentials are independently controlled.
- Audit evidence covers policy, IAM, key, retention, replication and archive-object operations.
- A restore/export drill succeeds without access to the application host or source SQLite database.
- The archive preserves exact canonical checkpoint bytes and stable record identity.
- A failed, delayed or missing checkpoint publication is observable and alerts an accountable operator.
- Archive publication never changes evidence review state or authorizes live capture.

## 4. RPO/RTO interpretation

For this archive, distinguish:
- **Publication RPO:** maximum interval or number of audit events that may exist locally without an independently confirmed archived checkpoint.
- **Archive recovery RPO:** maximum archive data loss tolerated after loss of the primary archive location/account.
- **Archive recovery RTO:** maximum time to obtain an independently controlled copy and verify its signatures, chain prefix and object integrity.

The provider's advertised availability or replication feature does not establish these values. They must be tested against the chosen architecture.

## 5. Candidate scoring rubric

Score each criterion only from verifiable evidence. Use:
- **Evidenced** — configuration export, policy, contract or witnessed drill supports the claim.
- **Partial** — feature exists but exact configuration or operational proof is missing.
- **Absent** — unsupported or evidence contradicts requirement.
- **TBD** — no evidence supplied.

Mandatory criteria:
1. Independent account/tenant/project ownership and administration.
2. Irreversible or strongly protected WORM retention at the required scope.
3. Application writer cannot bypass retention or change policy.
4. Independent IAM for archive, keys and audit logs.
5. Immutable or separately retained management and data access logs.
6. Off-host replication or independently controlled recovery copy.
7. Replication monitoring, lag/failure alerting and documented recovery.
8. Signing-key custody outside application/database host.
9. Out-of-band public-key trust bootstrap and historical key retention.
10. Encryption at rest and TLS in transit.
11. Exact-byte export and cryptographic verification.
12. Restore drill without source host/database credentials.
13. Data residency, cost, service suspension and provider-exit risks accepted.

A candidate with any **Absent** or **TBD** mandatory criterion cannot pass formal security review. A score is not an approval.

## 6. Required evidence pack from the selected candidate

- Account/tenant/project and administrative-domain diagram.
- WORM policy export showing scope, retention duration and lock state.
- IAM exports proving application principals lack retention, key and audit administration permissions.
- Audit-log configuration and independent destination retention.
- Replication configuration, destination ownership, lag metrics and alert tests.
- KMS/HSM/signing service key policy, algorithm support, rotation, revocation and recovery evidence.
- Exact-byte append, duplicate, overwrite/delete and tamper test results.
- Export and restore drill with source host/database unavailable.
- Cost model, data residency statement, service suspension risks and exit plan.
- Formal sign-off from security, operations and business/data governance owners.

## 7. Work sequencing and stop conditions

### 3c.18a — Requirements baseline
- [x] Define mandatory decision fields and evidence owners.
- [x] Define non-negotiable security constraints.
- [x] Define RPO/RTO terms for checkpoint publication and archive recovery.
- [x] Define evidence-based scoring states and fail-closed rule.
- [ ] Operator supplies non-secret infrastructure and policy decisions.
- [ ] Requirements owner approves retention, residency, RPO/RTO and budget.

### 3c.18b — Candidate evidence assessment
- [ ] Compare only providers compatible with approved requirements.
- [ ] Obtain provider-specific configuration and operational proof.
- [ ] Record evidence references and unresolved gaps for each candidate.

### Stop conditions
Stop before provider selection or adapter implementation if:
- No independent archive administration domain can be established.
- Retention/residency requirements are unknown or conflict with provider capabilities.
- Signing-key custody cannot be separated from the application host.
- Archive recovery cannot be tested independently.
- Required budget or data-governance approval is absent.

## 8. Current decision

**No provider selected. No deployment approved.**

This milestone adds documentation only. It does not create cloud resources, configure accounts, provision keys, add credentials/SDKs, implement a provider adapter, activate a publisher, or authorize live XOSOMB capture.

B5 remains open. Production readiness remains **BLOCKED** pending B1/B2 governance and activation controls, B4 durability risk acceptance and deployment validation, B5 independent archive/key custody, and B6 operational assurance.


## 9. Operator update — 2026-12-04

The operator confirmed that MysticOS currently has **no cloud account** with AWS, Azure or Google Cloud.

Consequences:
- R1 is no longer TBD: the current state is no existing cloud tenancy.
- No provider-specific tenant configuration or deployment evidence can be collected yet.
- Do not create an account, project, subscription, bucket, container, IAM principal, key or billable resource as an implied next step.
- Provider selection remains a separate decision after ownership/admin separation, residency, retention, recovery objectives and budget are approved.
- The future archive administration domain must be planned as a separate control boundary from MysticOS application administration from the beginning; do not assume that creating an account automatically makes it independent.

All other R2–R14 decisions remain TBD unless separately approved. No credentials or secrets are requested or recorded.


## 10. Operator decision — personal archive ownership (2026-12-04)

The operator explicitly confirmed that the future cloud account and independent archive environment are to be personally owned and held under the operator's own individual authority. This is a confirmed ownership preference; it does not identify a provider, create an account, or authorize spending.

Ownership and control interpretation:
- The individual operator is the archive account owner and ultimate authority for account recovery and ownership decisions.
- MysticOS application administrators and runtime identities receive only narrowly scoped application access; they do not become owners or archive administrators by virtue of operating MysticOS.
- The personal archive administration boundary must remain separate from the application administration boundary. Account ownership alone is not sufficient evidence of independent operational control.
- Do not share the owner's password, MFA factors, private keys or recovery codes with application operators.
- Design a documented continuity path before deployment: securely escrow recovery material under the owner's control, use strong MFA and independently stored recovery methods, and define a tested emergency recovery procedure. Any helper/recovery contact, if later approved, must not silently become a co-owner or routine administrator.
- Assess the single-owner risks (loss of access, incapacity, account suspension and death/continuity) and record the owner's accepted recovery arrangement before any account is created.

R2 (archive ownership) is now confirmed as individual personal ownership. R4 (archive administration) is confirmed in principle as owner-controlled and separate from MysticOS application administration. R3 (application administration domain), recovery arrangement, retention, residency, RPO/RTO, budget and operational details remain TBD. No cloud account, resource or credential is created or authorized by this decision.


## 11. P5.DO.3c.18c — personal account governance and recovery design

Created `XOSOMB_PERSONAL_ARCHIVE_ACCOUNT_GOVERNANCE_AND_RECOVERY_PLAN.md`. The design preserves the operator as sole personal account owner while separating account ownership, recovery, archive retention administration, workload write access, restore access, signing-key custody and audit review.

The plan defines owner-controlled primary and backup authentication, offline recovery material where supported, independent contact-channel recovery, least-privilege workload identities, threat/recovery scenarios (device loss, email compromise, MFA loss, incapacity/death, account suspension and service outage), periodic assurance and production gates. Provider-specific capabilities must be verified; no universal provider feature is assumed.

This is a documentation-only design, not owner approval of a provider or recovery method. No account, resource, credential, MFA factor, recovery code, key or billable service was created. R2 remains confirmed as personal ownership; recovery details and all remaining infrastructure requirements remain pending. B5 remains open; production readiness remains BLOCKED.


## 12. P5.DO.3c.18d — archive retention and recovery policy baseline

Created `XOSOMB_ARCHIVE_RETENTION_AND_RECOVERY_POLICY.md` defining data classes, retention and legal-hold controls, primary/recovery-copy separation, replication assurance, publication and archive recovery RPO/RTO, restore drills, portability and provider-exit requirements.

All durations, legal obligations, topology, numeric recovery objectives, cost limits and approval fields remain TBD. The document does not select a provider, set a retention value, authorize spending or create resources. No account, key, credential, replication target or runtime integration was created. B5 remains open; production readiness remains BLOCKED.


## 13. P5.DO.3c.18e — provider selection approval gate

Created `XOSOMB_ARCHIVE_PROVIDER_SELECTION_APPROVAL_GATE.md` consolidating 20 decisions, mandatory evidence-pack requirements, fail-closed rejection rules and G0–G6 approval stages from requirements through a separately authorized production gate.

Personal ownership and the absence of an existing cloud account are confirmed. Provider, residency, retention, RPO/RTO, topology, key custody, trusted timestamp, budget, capacity, operations, exit and provider-specific evidence remain pending. Provider selection, account creation and spending are explicitly not authorized.

This is documentation-only. No cloud resource, credential, key, payment or runtime integration was created. B5 remains open and production readiness remains BLOCKED.


## 14. P5.DO.3c.19 — owner requirements decision

Recorded owner direction in `XOSOMB_OWNER_REQUIREMENTS_DECISION_RECORD.md`:
- Non-Vietnam regions (including Singapore or US) are acceptable.
- Sole personal account ownership/control is mandatory.
- Default at-rest encryption, TLS in transit, private/non-public storage and restricted access are mandatory.
- Prefer the simplest major-provider option with recurring target cost USD 0/month.
- No paid upgrade, paid-only service, unapproved billing commitment or charge is authorized.

Minimal design constraints: checkpoint envelopes and required trust material only; initial 5 GB total storage ceiling with fail-closed write stop; one region/one object-storage destination; no paid replication/compute; no automatic expiry; owner-controlled recovery export; best-effort availability only, with no numeric RPO/RTO promise. Values not supplied by the owner remain TBD.

Official Free Tier review found no provider yet proven to satisfy a strict zero-charge guarantee. Google Cloud Storage is the closest recurring allowance but requires a billing account and can bill overages on paid billing; AWS and Azure storage/free-account paths reviewed are time-limited. Provider selection and account creation remain unauthorized. B5 remains open; production readiness remains BLOCKED.
