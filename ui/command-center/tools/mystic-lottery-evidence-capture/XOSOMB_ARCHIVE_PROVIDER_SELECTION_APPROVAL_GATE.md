# XOSOMB Archive Provider Selection Approval Gate

Status: **PRE-SELECTION GATE — NOT APPROVED FOR PROVIDER SELECTION OR ACCOUNT CREATION**
Milestone: P5.DO.3c.18e
Date: 2026-12-04

## 1. Purpose

Consolidate the decisions and evidence required before selecting a cloud provider or creating the operator's personal archive account. This is a fail-closed approval gate, not a provider recommendation.

Confirmed facts and decisions:
- MysticOS currently has no AWS, Azure or Google Cloud account.
- The future archive account is to be personally owned and controlled by one individual operator.
- MysticOS application administrators/runtime identities must remain separate from personal account ownership and receive least-privilege access only.
- A documented owner-controlled recovery and continuity design exists, but it has not been provider-validated or operationally drilled.

No provider is selected. No account, resource, credential, key, billing arrangement or deployment is authorized.

## 2. Decision register

| ID | Decision | Current state | Required approver/evidence | Gate |
|---|---|---|---|---|
| D01 | Personal archive account owner | **CONFIRMED** — individual operator | Owner decision recorded in requirements baseline | Pass for ownership preference only |
| D02 | Existing cloud tenancy | **CONFIRMED NONE** | Operator statement | Pass for current-state fact |
| D03 | Provider (AWS/Azure/GCP/other) | TBD | Owner selection after evidence comparison | Block |
| D04 | Provider account identity and recovery contact channels | TBD | Owner-controlled, independently recoverable channels | Block |
| D05 | Application administration boundary | TBD | Documented identities, duties and separation evidence | Block |
| D06 | Archive administration and IAM model | TBD | Provider-specific IAM policy and independent review | Block |
| D07 | Data residency / jurisdiction | TBD | Owner/data-governance approval and provider contractual/configuration evidence | Block |
| D08 | Retention per data class and legal hold | TBD | Approved retention schedule and legal/privacy review as applicable | Block |
| D09 | Publication RPO | TBD | Explicit numeric target and measured publication behavior | Block |
| D10 | Archive recovery RPO / RTO | TBD | Explicit numeric targets and witnessed restore results | Block |
| D11 | Primary/recovery copy topology | TBD | Threat model, admin separation and failure-domain evidence | Block |
| D12 | Signing-key and encryption-key custody | TBD | Separate custody design, algorithm support and key lifecycle evidence | Block |
| D13 | Trusted timestamp requirement | TBD | Owner/security decision and independently verifiable evidence | Block |
| D14 | Budget and cost ceiling | TBD | Owner approval including storage, requests, replication, retrieval, egress, support and taxes | Block |
| D15 | Capacity, volume and growth | TBD | Expected checkpoint rate, size, growth and tested capacity assumptions | Block |
| D16 | Operational owner and alert destinations | TBD | Owner-approved runbook and tested alert delivery | Block |
| D17 | Export, portability and provider-exit | TBD | Documented format, cost, time limits and successful export/restore | Block |
| D18 | Account continuity for incapacity/death/suspension | Design drafted; owner/legal/provider approval TBD | Owner-approved continuity plan and provider-specific process | Block |
| D19 | Provider-specific evidence pack | TBD | E01–E14 register populated with provenance and verified configuration/test evidence | Block |
| D20 | Independent security/operations acceptance | TBD | Recorded review and explicit risk acceptance | Block |

## 3. Mandatory evidence pack

No candidate may be scored as production-eligible based solely on marketing pages, feature names, public documentation, screenshots without provenance, local mocks or unit tests.

For each candidate, collect:
1. Exact account/tenant/project ownership and billing boundary.
2. Provider admin roles, application admin roles and workload identity policies.
3. Evidence that application identities cannot alter retention, account recovery, audit logging or key custody.
4. Retention mode, scope, lock state, legal-hold behavior and protected-expiry tests.
5. Independent audit log configuration, retention and export.
6. Replication configuration, lag/failure alerting and failure-domain analysis.
7. Signing and encryption key custody, supported algorithms, rotation/revocation and recovery.
8. Trusted timestamp design if required.
9. Exact-byte append, duplicate, overwrite/delete and tamper test evidence.
10. Independent export/restore drill including trust metadata and historical checkpoint verification.
11. Data residency, contractual terms, suspension/appeal and service continuity evidence.
12. Full cost model and provider-exit/egress costs.

Every evidence item must include source, collection date/time, account/resource scope, collector, integrity hash where applicable, status (Evidenced / Partial / Absent / TBD), and reviewer disposition.

## 4. Fail-closed selection rules

A candidate cannot proceed to formal selection if any of these is true:
- Ownership or account recovery is not controlled by the individual owner.
- Application and archive administration are not demonstrably separated.
- Required retention or legal-hold behavior is unavailable or untested.
- Data residency or legal requirements are unresolved.
- Signing-key custody remains on the application/database host or is not independently verifiable.
- Required independent audit evidence is absent.
- Recovery copy is not independently restorable and verified.
- RPO/RTO targets are missing or not demonstrated.
- Budget/cost ceiling is not approved.
- Export/exit path is not credible and tested.
- Owner has not explicitly approved the candidate and associated spending.

A provider may be technically capable yet still be rejected due to account-control, legal, operational, cost or recovery constraints.

## 5. Approval sequence

| Stage | Required action | Outcome |
|---|---|---|
| G0 — Requirements | Owner approves residency, retention, RPO/RTO, budget, capacity, operations and exit requirements | Approved baseline |
| G1 — Candidate evidence | Populate E01–E14 for each plausible provider with sourced evidence | Evidence-backed comparison |
| G2 — Security review | Review IAM separation, retention, audit, keys, replication and recovery | Security disposition |
| G3 — Owner decision | Owner selects provider and explicitly approves account creation and cost ceiling | Written authorization |
| G4 — Controlled bootstrap | Create personal account and configure owner security/recovery; no application integration yet | Account-control evidence |
| G5 — Deployment proof | Configure isolated archive candidate and run append/retention/tamper/replication/export/restore drills | Verified operational evidence |
| G6 — Production gate | Independent review and all applicable governance/operational blockers closed | Separate production authorization |

Passing one stage does not automatically authorize the next. Account creation is not production activation. Production activation requires a separate explicit decision and closure of all applicable readiness blockers.

## 6. Explicit non-authorization

This document does not authorize:
- selecting AWS, Azure, GCP or another provider;
- creating a cloud account, subscription, project, bucket, container or recovery destination;
- accepting provider terms or starting a paid trial;
- entering payment details or incurring expenditure;
- generating credentials, MFA seeds, recovery codes, signing keys or encryption keys;
- configuring IAM, retention lock, replication, logging or KMS/HSM;
- implementing provider SDKs/adapters or production publisher integrations;
- enabling scheduler, endpoint, live capture or research ingestion.

Never place passwords, MFA secrets, recovery codes, private keys, payment-card data or other secrets in GitHub, this repository, issue comments or chat.

## 7. Current disposition

- D01 personal ownership: confirmed.
- D02 no existing cloud tenancy: confirmed.
- D03–D20: pending as listed.
- Provider selection: **NOT APPROVED**.
- Account creation / spending: **NOT AUTHORIZED**.
- B5 independent archive and key custody: **OPEN**.
- B1/B2 governance and activation controls: remain open.
- B4 durability and deployment validation: remains open.
- B6 operational assurance: remains open.
- Production readiness: **BLOCKED**.

This milestone is documentation-only. All pending values remain TBD until the owner supplies and approves them and independent evidence is collected.


## 8. P5.DO.3c.19 — owner direction and zero-cost gate

Owner direction is recorded in `XOSOMB_OWNER_REQUIREMENTS_DECISION_RECORD.md`: non-Vietnam region acceptable; sole personal account ownership; default encryption at rest, TLS, private access; simplest major-provider option; recurring USD 0/month target; no paid upgrade or unapproved charge.

The minimal profile limits scope to signed checkpoints/trust material, one region and one object-storage destination, a 5 GB initial ceiling, no automatic expiry, no paid replication/compute, owner-controlled export and fail-closed pause on quota/provider failure. The 5 GB figure is a design ceiling, not a statement that every provider offers 5 GB free.

Current official Free Tier review does not establish a strict zero-charge provider. Google Cloud Storage is closest to a recurring free allowance but requires billing and can bill overages on paid billing. AWS and Azure paths reviewed are time-limited. Therefore G3 provider selection remains BLOCKED until the strict zero-charge fail-closed checklist is evidenced. Numeric retention, volume/growth, legal hold, timestamp, alert destination and RPO/RTO remain TBD.

No provider, account, billing method, resource or spending is approved. B5 remains open; production readiness remains BLOCKED.


## 9. P5.DO.3c.20 — Free Tier feasibility gate result

The public-terms review is recorded in `XOSOMB_FREE_TIER_ZERO_BILLING_FEASIBILITY_REVIEW.md`.

No candidate passes the owner's strict zero-charge requirement:
- Google Cloud Storage has the closest recurring free allowance but requires Cloud Billing and permits billable overage on a paid billing account.
- AWS Free account plan is time-limited to up to six months or credit exhaustion.
- Azure free-account credit is 30 days and free services are time-limited; continued use requires upgrade and overages can be billed.

A budget alert is not a hard spend cap, and API request caps do not prove all billable usage is blocked. G3 remains BLOCKED. Do not select a provider, create an account/resource, activate billing or enter payment details without a separate owner decision.


## 10. P5.DO.3c.21 — consumer cloud-drive boundary

The personal-drive comparison is recorded in `XOSOMB_PERSONAL_CLOUD_DRIVE_ALTERNATIVE_ASSESSMENT.md`. Google Drive, OneDrive Personal and Dropbox Basic may be evaluated as owner-controlled secondary export copies only. They are not accepted as independent append-only/WORM archives: owner mutability, finite version/trash recovery and lack of demonstrated separate archive administration prevent B5 closure.

No provider selection, account connection, folder creation, OAuth credential, upload or spending is authorized.

## 11. P5.DO.3c.22 — existing Google Drive use clarification

The owner confirms their personal Google Drive was used by MysticOS for ordinary application data in the early project period, before GitHub was adopted. This is historical-use context only; current contents, ongoing integration, quota and backup status are unverified. Preserve existing Drive contents and do not repurpose, overwrite, reorganize or delete them for XOSOMB.

The Google Drive connector is unavailable in this ChatGPT environment (`DISABLED_BY_ADMIN` / `NOT_AVAILABLE`), so account-specific inspection was not performed. No connection, folder creation, upload, modification or spending occurred. Any future XOSOMB export must use a separately approved private destination and must not interfere with historical application data. B5 remains open; production readiness remains blocked.

## 12. P5.DO.3c.22 — bounded repository scan result

Read-only GitHub `main` searches for `Google Drive`, `GoogleDrive`, `drive.google.com`, `googleapis.com/drive`, `google-auth-library`, `Google Workspace Connector` and `Drive API` found only conceptual legacy Plugin SDK and generic architecture references to Google Workspace/Drive. No direct Drive endpoint/library match was returned. These documents do not prove a deployed integration. This bounded search did not inspect local ignored files, environment values, deployment secrets, OAuth grants, runtime traffic or the owner's Drive. Record the result as **no direct integration evidence found in searched GitHub `main` text**, not as proof of disuse or migration completion.

A read-only Machine 1 local audit is required before concluding whether application code still accesses Drive. Preserve existing Drive contents; no account access or file operation is authorized by this scan.



## 11. P5.DO.3c.23 — free dual-provider proof-of-concept gate

The proposed topology and acceptance gates are defined in `XOSOMB_FREE_DUAL_PROVIDER_CHECKPOINT_ARCHIVE_DESIGN.md`. This is a lower-cost **secondary-copy architecture proposal**, not a replacement for the independent WORM provider requirements in this approval gate.

A separate GitHub Private repository and GitHub Releases may be evaluated as the primary owner-controlled archive/index; a newly created visible private Google Drive folder may be evaluated as a manually populated secondary copy. Neither service is treated as an independent administration domain from the same individual owner. GitHub immutable-release controls, if available, are defense-in-depth only and do not prevent deletion of the whole repository/account. Google Drive remains mutable with finite recovery. B5 therefore remains open.

No repository, release, Drive folder, OAuth connection, token, automation, account setting or cloud resource is authorized or created by this design. A synthetic-only proof-of-concept requires separate explicit approval before creating either destination. Real checkpoint upload, automation, paid features, billing or production activation each require separate approval. Existing historical Drive application data must remain untouched.
