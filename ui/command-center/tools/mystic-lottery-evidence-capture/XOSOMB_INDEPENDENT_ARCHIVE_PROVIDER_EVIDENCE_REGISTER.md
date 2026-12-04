# XOSOMB Independent Archive Provider Evidence Register

Status: **ASSESSMENT SCAFFOLD ONLY — NO PROVIDER EVIDENCE RECEIVED; NO CANDIDATE SCORED**
Milestone: P5.DO.3c.18b
Date: 2026-12-04
Parent records:
- `XOSOMB_INDEPENDENT_ARCHIVE_REQUIREMENTS_BASELINE.md`
- `XOSOMB_INDEPENDENT_ARCHIVE_PROVIDER_SECURITY_REVIEW.md`

## 1. Purpose and decision boundary

This register defines a common evidence intake and comparison process for Amazon S3 Object Lock, Azure Blob immutable storage and Google Cloud Storage Bucket Lock. It is deliberately provider-neutral: the same evidence standard applies to every candidate.

This is **not** a provider assessment result. No tenant/account/project configuration, policy export, IAM export, audit-log sample, replication configuration, key policy, restore result, contract or operator attestation has been supplied for any candidate. Public product documentation is not tenant-specific deployment evidence.

All candidate statuses therefore start at **TBD**. Do not infer a capability from a product feature name, marketing statement, architecture diagram without configuration evidence, or a locally passing unit test.

No provider is ranked, selected or approved. No cloud resource, credential, key, SDK, adapter, publisher, scheduler or live capture is created or enabled by this register.

## 2. Operator-confirmed environment state (2026-12-04)\n\nThe operator confirmed that no AWS, Azure or Google Cloud account currently exists for MysticOS. This is a confirmed environment fact, not a provider assessment. No candidate has a tenant/project configuration to inspect. E01–E14 remain TBD for all candidates; do not treat the absence of an account as evidence that a provider control is Absent. No account creation or paid resource deployment is authorized by this record.\n\n## 3. Prerequisite gate before scoring

The following baseline decisions must be supplied and approved before candidate scoring can become decision-grade:

| Baseline item | Required input | Current state |
|---|---|---|
| Existing tenancy | Cloud provider and account/tenant/project boundary (non-secret identifiers only) | **None — operator confirmed no AWS/Azure/GCP account exists (2026-12-04)** |
| Ownership | Archive owner and separately controlled application/archive administration domains | TBD |
| Retention | Approved minimum retention and legal hold requirements | TBD |
| Residency | Allowed jurisdictions/regions and data classification | TBD |
| Recovery | Publication RPO, archive recovery RPO and archive recovery RTO | TBD |
| Scale | Expected checkpoint count, average/max record size and growth | TBD |
| Cost | Approved budget ceiling and cost owner | TBD |
| Cryptography | Ed25519 signing custody, archive encryption and key lifecycle requirements | TBD |
| Operations | Accountable owner, monitoring and alert destination | TBD |
| Exit | Portable export format and migration/recovery time requirement | TBD |

If any decision required to compare a mandatory control remains unresolved, retain the candidate status as TBD and stop before selection.

## 4. Evidence status vocabulary

- **Evidenced** — direct, current, attributable evidence proves the exact control in the proposed target configuration.
- **Partial** — evidence proves only part of the control, or an important scope/configuration/operational detail remains unverified.
- **Absent** — the control is unsupported, disabled, contradicted by evidence, or cannot meet the approved requirement.
- **TBD** — no adequate evidence has been submitted or a prerequisite decision is unresolved.

An evidence reference must resolve to a retained artifact or witnessed test record. A statement such as "supported by provider" is not an evidence reference. Redact secrets and personal data; never attach access tokens, private keys, recovery codes or credentials.

## 5. Candidate evidence matrix

Candidate labels:
- **AWS** — Amazon S3 Object Lock.
- **Azure** — Azure Blob immutable storage.
- **GCP** — Google Cloud Storage Bucket Lock.

Every cell is intentionally TBD pending actual evidence.

| ID | Mandatory control / proof required | AWS | Azure | GCP |
|---|---|---|---|---|
| E01 | Independent account/tenant/project ownership and admin-domain diagram | TBD | TBD | TBD |
| E02 | Exact WORM mode, scope, lock state and approved retention period configuration export | TBD | TBD | TBD |
| E03 | Application identity cannot shorten retention, delete protected records or alter policy | TBD | TBD | TBD |
| E04 | Separate IAM for archive writer, reader, retention admin, key admin and audit admin | TBD | TBD | TBD |
| E05 | Management and data-access audit logs enabled, separately retained and access-restricted | TBD | TBD | TBD |
| E06 | Off-host recovery/replication target under independent administration | TBD | TBD | TBD |
| E07 | Replication lag/failure monitoring, alert test and recovery procedure | TBD | TBD | TBD |
| E08 | Ed25519 signing private-key custody outside capture/database host; algorithm support proven | TBD | TBD | TBD |
| E09 | Out-of-band trusted public-key bootstrap, historical key retention, rotation and revocation | TBD | TBD | TBD |
| E10 | Archive encryption at rest and TLS in transit; encryption-key administration separated | TBD | TBD | TBD |
| E11 | Exact canonical bytes, stable identity, append/retry behavior and overwrite/delete rejection | TBD | TBD | TBD |
| E12 | Export and restore drill with source application host and source SQLite databases unavailable | TBD | TBD | TBD |
| E13 | Residency, cost, service suspension/account recovery and provider exit requirements accepted | TBD | TBD | TBD |
| E14 | Operational ownership, monitoring, incident escalation and periodic access review | TBD | TBD | TBD |

No aggregate score is calculated while any mandatory row is TBD. A provider's product capability cannot override an Absent control or an unresolved governance prerequisite.

## 6. Evidence artifact intake format

For every submitted artifact, record:

| Field | Required value |
|---|---|
| Evidence ID | E01–E14 plus candidate suffix, e.g. E02-AWS |
| Candidate | AWS / Azure / GCP |
| Artifact name and immutable reference | Exact file, export, ticket or test-run reference |
| Source / issuing authority | Provider console export, policy owner, auditor or test operator |
| Scope | Account/tenant/project, region, bucket/container and principal scope as applicable |
| Captured at | UTC timestamp and relevant configuration version |
| Integrity | SHA-256 or repository-controlled immutable artifact reference |
| Redaction | Confirmation that secrets and unnecessary personal data are removed |
| Reviewer | Independent reviewer and review date |
| Status | Evidenced / Partial / Absent / TBD |
| Gap / remediation | Exact unresolved condition, owner and due date |

Prefer machine-readable configuration and policy exports over screenshots. If screenshots are unavoidable, include enough surrounding context to identify the tenant, resource, setting and capture time, while redacting sensitive identifiers where appropriate.

## 7. Required witnessed tests

A candidate must not be marked Evidenced for operational controls solely from configuration exports. Record test procedure, environment, operator, UTC time, expected result, observed result, logs and artifact hash for:

1. First append of a canonical checkpoint succeeds and returns a stable record identity.
2. Byte-identical retry is safely idempotent.
3. Changed bytes under the same identity are rejected.
4. Overwrite and delete attempts are denied by the archive service under the actual application principal.
5. Retention cannot be shortened or bypassed by application administrators or runtime identities.
6. Replication interruption is detected; lag/failure alerts reach the independent operations owner.
7. Recovery/export succeeds while the source application host and source SQLite databases are unavailable.
8. Restored bytes, checkpoint signatures, sequence continuity and audit-chain prefix verify independently.
9. Signing-key rotation/revocation preserves historical verification and fails closed for revoked or unknown keys.
10. Audit records for policy, IAM, key, retention and object operations remain available to a separately controlled reviewer.

A synthetic in-memory fake provider test is contract evidence only and must never be entered as proof of cloud WORM, independent administration or off-host durability.

## 8. Review and decision record

For each candidate, the reviewer must produce:
- Completed E01–E14 matrix with artifact references.
- Explicit list of Partial, Absent and TBD controls.
- Threat-model review of account takeover, insider bypass, key loss/compromise, replication failure, service suspension and operator error.
- Recovery and exit test results.
- Residual-risk owner and signed acceptance, if permitted by governance.

Decision outcomes:
- **Reject** — any mandatory control is Absent or cannot meet approved requirements.
- **Hold** — any mandatory control is TBD/Partial or evidence is stale, incomplete or not independently attributable.
- **Eligible for formal review** — all mandatory controls are Evidenced and prerequisites are approved; this is not production approval.
- **Selected / approved** — requires separate documented decisions by security, operations and business/data-governance owners after all required gates. This register cannot authorize this outcome.

## 9. 3c.18b execution checklist

- [x] Define common evidence status vocabulary and artifact provenance fields.
- [x] Define identical E01–E14 controls for AWS, Azure and GCP.
- [x] Define witnessed tests separately from documentation/configuration evidence.
- [x] Preserve all candidate states as TBD until actual evidence is received.
- [ ] Obtain and approve operator baseline decisions from 3c.18a.
- [ ] Receive candidate-specific, redacted configuration and policy evidence.
- [ ] Independently review evidence provenance and scope.
- [ ] Execute candidate-specific append, retention, IAM, replication, export and restore drills.
- [ ] Complete independent security/operations/governance review.

## 10. Current outcome

**3c.18b is prepared, not completed as a provider assessment.** The operator confirmed there is no existing cloud account. No candidate has been scored because the remaining operator baseline approvals and provider-specific evidence have not been received.

B5 remains open. Production readiness remains **BLOCKED**. No live capture, scheduler, endpoint, production publisher or research ingestion is authorized.


## 11. Operator update — no existing cloud account

R1 is confirmed as "none" for AWS, Azure and Google Cloud. This removes the possibility of gathering tenant-specific evidence from an existing account. It does not justify creating a new account or selecting a vendor. Before account creation, approve the ownership model, independent administration boundary, residency, retention, recovery objectives, budget and accountable operations owner. All provider evidence cells remain TBD.


## 12. Operator decision — individual personal ownership (2026-12-04)

The operator confirmed that the future cloud account/archive is to be personally owned and controlled by the operator as one individual, rather than owned by an organization or shared account.

This is an ownership decision, not provider evidence. E01 remains TBD for every provider until an actual account and its administrative boundary exist and can be reviewed. The intended design must keep MysticOS application administrators/runtime identities outside the personal owner's root/owner control, prohibit credential/MFA/recovery-secret sharing, and define a tested owner-controlled account recovery and continuity procedure. Any future recovery delegate must be separately scoped and must not be treated as a co-owner without a new explicit decision.

No cloud account or billable resource is authorized or created. AWS/Azure/GCP remain unselected; all E01–E14 candidate evidence cells remain TBD. B5 remains open and production readiness remains BLOCKED.


## 13. P5.DO.3c.18d — retention and recovery evidence prerequisites

The new `XOSOMB_ARCHIVE_RETENTION_AND_RECOVERY_POLICY.md` defines the policy baseline that must be approved before provider-specific evidence can be scored: per-data-class retention, legal hold, protected expiry, independent recovery copy, replication monitoring, three distinct RPO/RTO objectives, restore drills and provider exit/export.

No numeric target or retention duration has been approved. All AWS/Azure/GCP evidence remains TBD; no candidate is ranked or selected. Documentation-only update; no cloud resources or production integrations were created. B5 remains open and production readiness remains BLOCKED.


## 8. P5.DO.3c.19 — owner zero-cost constraints and initial evidence

Owner accepts non-Vietnam regions, requires personal account ownership, default encryption/TLS/private access, and targets recurring USD 0/month with the simplest major-provider option. No paid upgrade or unapproved charge is authorized. The minimal profile is documented in `XOSOMB_OWNER_REQUIREMENTS_DECISION_RECORD.md`.

Official public evidence reviewed:
- Google Cloud Storage: 5 GB-months Always Free in selected US regions; billing account required and overages on paid billing can be charged. Sources: https://cloud.google.com/storage/pricing and https://docs.cloud.google.com/free/docs/free-cloud-features
- AWS: Free account plan limited to six months or credit exhaustion, then closes unless upgraded. Sources: https://docs.aws.amazon.com/en_en/awsaccountbilling/latest/aboutv2/free-tier.html and https://aws.amazon.com/free/
- Azure: Blob Storage 5 GB LRS Hot for 12 months for eligible new customers; free-account credit lasts 30 days and continuation requires upgrade. Sources: https://azure.microsoft.com/en-us/pricing/free-services/ and https://learn.microsoft.com/en-us/azure/cost-management-billing/manage/avoid-charges-free-account

These are public product terms, not account-specific eligibility or configuration proof. No candidate is selected. Strict zero-charge behavior remains unproven for all candidates; provider evidence statuses remain pending pending account-specific validation and owner approval.


## 9. P5.DO.3c.20 — public Free Tier terms reviewed

See `XOSOMB_FREE_TIER_ZERO_BILLING_FEASIBILITY_REVIEW.md` for source links, candidate comparison and ZB1–ZB8 gate results.

Summary:
- Google Cloud Storage: closest recurring published allowance, 5 GB-months in selected US regions; Cloud Billing account required and paid-account overages are billable. Strict zero-charge gate not passed.
- AWS: Free account plan ends after up to six months or credit exhaustion; not a permanent free-account commitment.
- Azure: free-account credit expires after 30 days; free services are limited to 12 months; continuation requires upgrade and overages can be billed.

These are public product terms, not account-specific eligibility or configuration evidence. No candidate passes strict zero-billing verification. No provider is selected; all account/resource/billing actions remain unauthorized.


## 10. P5.DO.3c.21 — consumer cloud-drive alternatives

See `XOSOMB_PERSONAL_CLOUD_DRIVE_ALTERNATIVE_ASSESSMENT.md` for official-source comparison of Google Drive personal, OneDrive Personal and Dropbox Basic.

Consumer drive services provide provider-managed encryption/TLS and personal file storage, but no reviewed option demonstrates WORM retention or an independent archive administration domain. Their version/deletion recovery is finite. They may be considered only as secondary owner-controlled export copies, not B5 archive providers. No account-specific evidence was collected and no candidate was selected.
