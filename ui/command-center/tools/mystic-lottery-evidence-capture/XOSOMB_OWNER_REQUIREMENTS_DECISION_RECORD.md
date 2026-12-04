# XOSOMB Owner Requirements Decision Record

Status: **OWNER DIRECTION RECORDED — PROVIDER / ACCOUNT / DEPLOYMENT NOT APPROVED**
Milestone: P5.DO.3c.19
Date: 2026-12-04
Related:
- `XOSOMB_INDEPENDENT_ARCHIVE_REQUIREMENTS_BASELINE.md`
- `XOSOMB_ARCHIVE_PROVIDER_SELECTION_APPROVAL_GATE.md`
- `XOSOMB_ARCHIVE_RETENTION_AND_RECOVERY_POLICY.md`
- `XOSOMB_INDEPENDENT_ARCHIVE_PROVIDER_EVIDENCE_REGISTER.md`

## 1. Explicit owner decisions

The owner has directed:

1. Archive data may reside outside Vietnam, including Singapore or the United States, provided personal account ownership/control and baseline security requirements are met.
2. The cloud account must be personally owned and controlled by the individual owner, not an organization/shared account.
3. Baseline security is mandatory: provider-default encryption at rest, encrypted transport, private/non-public storage and restricted access.
4. Prefer the simplest option among major cloud providers.
5. Target recurring cost is **USD 0/month** using an eligible Free Tier / Always Free allowance.
6. No paid upgrade, paid-only service, unapproved billing commitment or charge is authorized.

## 2. Minimal operating profile — adopted as design constraints

The following constraints operationalize the owner's simplicity and zero-cost direction. They do not authorize deployment.

| Area | Minimal requirement |
|---|---|
| Data location | Any supported region outside Vietnam is acceptable; prefer a region eligible for a genuine recurring free allowance. |
| Account | One personal owner account; no organization/shared ownership. Owner controls recovery and billing identity. |
| Data scope | Store only signed audit checkpoint envelopes and the minimum trust/verification material required to validate them. Do not use this archive for bulk lottery evidence, general backups or application databases. |
| Storage ceiling | Design for a maximum of **5 GB total stored data** as a conservative initial ceiling. Stop accepting new archive writes before the ceiling or any provider free quota is exceeded. This is an engineering guardrail, not a claim that all providers offer 5 GB free. |
| Encryption | Provider-default encryption at rest and TLS in transit are mandatory. Customer-managed KMS/HSM keys are out of scope for the initial zero-cost/simple design unless proven free and operationally justified. |
| Access | Private-only bucket/container; public access disabled; one human owner with strong MFA; workload identity only if needed, least privilege, no long-lived application secret where avoidable. |
| Redundancy | One region and one cloud archive destination initially. No paid cross-region replication, premium redundancy or secondary cloud provider. |
| Retention | No automatic deletion or lifecycle expiry. Preserve checkpoints while within the storage ceiling and provider free limits. When capacity is near the limit, stop new writes and require owner decision/export; never silently delete old evidence to make room. |
| Recovery | Treat the cloud archive as an additional copy, not the sole source of truth. Maintain an owner-controlled export/recovery copy outside the cloud account. Restore must verify signatures, trust material, sequence and exact bytes. |
| Availability | Best-effort only. No uptime SLA or numeric RPO/RTO is promised under the free-only constraint. If provider service or free quota is unavailable, fail closed and pause publication/archive writes; do not fall back to paid usage. |
| Cost controls | No paid upgrade and no paid service. Use provider usage/budget alerts and request caps where available, but do not treat alerts as hard spend limits. If zero-cost cannot be technically guaranteed, do not create the resource. |
| Complexity | No always-on compute, database, scheduler, event pipeline, cross-region replication, managed SIEM or third-party Marketplace add-on. Prefer direct object storage only. |

## 3. Important zero-cost feasibility finding

Official provider materials reviewed on 2026-12-04:

- Google Cloud Storage advertises 5 GB-months of Standard storage and request allowances under Always Free, restricted to selected US regions. A Cloud Billing account is required; usage beyond free limits on a paid billing account is billed. The published guidance also describes API request caps as a way to limit request usage. Sources:
  - https://cloud.google.com/storage/pricing
  - https://docs.cloud.google.com/free/docs/free-cloud-features
- AWS Free account plan is a limited exploration plan for up to six months or until credits are exhausted, whichever comes first; it closes unless upgraded. This is not a permanent archive commitment:
  - https://docs.aws.amazon.com/en_en/awsaccountbilling/latest/aboutv2/free-tier.html
  - https://aws.amazon.com/free/
- Azure Blob Storage lists 5 GB LRS Hot storage for 12 months for eligible new customers. Azure free account credit is limited to 30 days, and continued use after the credit period requires upgrade; usage beyond eligible free amounts can be billed:
  - https://azure.microsoft.com/en-us/pricing/free-services/
  - https://learn.microsoft.com/en-us/azure/cost-management-billing/manage/avoid-charges-free-account

**Finding:** Google Cloud Storage is the closest published match to a recurring free storage allowance, but its billing-account requirement and overage behavior mean a strict zero-charge guarantee has not yet been demonstrated. AWS and Azure offers reviewed are time-limited for the relevant storage/free-account path. No provider is selected or yet proven to satisfy all owner constraints.

## 4. Zero-charge fail-closed rule

Before any account/resource creation, provider-specific review must demonstrate all of the following:
- the chosen account mode does not automatically convert to paid service;
- no payment method or paid billing commitment is required, unless the owner separately approves that exact requirement;
- over-quota storage, operations, retrieval, egress, logs, replication and support cannot silently incur charges;
- resource shutdown/disable behavior at free-tier expiry is understood;
- usage can be monitored without enabling paid telemetry;
- the owner can stop the service and export the archive without an unapproved charge.

If any item cannot be proven, the provider fails the strict zero-cost gate. A budget alert alone is insufficient.

## 5. Values intentionally not invented

The owner has not supplied a numeric retention period, expected checkpoint volume/growth, legal hold requirement, trusted timestamp requirement, operational alert contact, or numeric RPO/RTO. The minimal design above does not silently set those values. They remain **TBD** pending evidence and owner decision.

## 6. Current authorization

- Owner direction on residency, personal ownership, baseline security and USD 0/month target: **RECORDED**.
- Provider selection: **NOT APPROVED**.
- Cloud account/resource creation: **NOT AUTHORIZED**.
- Billing activation/payment method: **NOT AUTHORIZED**.
- Credentials, keys or recovery secrets: **NOT REQUESTED OR CREATED**.
- Live publisher, scheduler, endpoint, capture or research ingestion: **NOT AUTHORIZED**.
- B5 independent archive/key custody: **OPEN**.
- Production readiness: **BLOCKED**.


## 7. P5.DO.3c.20 — free-tier zero-billing feasibility outcome

Created `XOSOMB_FREE_TIER_ZERO_BILLING_FEASIBILITY_REVIEW.md` after reviewing current official public terms for Google Cloud Storage, AWS Free account plan and Azure Blob Storage/free account.

Finding: Google Cloud Storage is the closest published recurring free storage allowance (5 GB-months in selected US regions), but it requires a Cloud Billing account and paid billing overages are possible. AWS Free account plan is time-limited to up to six months or credit exhaustion. Azure free account credit is 30 days, with limited free services for 12 months; continuation requires upgrade and overages can be billed.

No candidate passes the strict zero-charge gate. This does not change the owner's USD 0/month requirement. Provider selection, account creation, billing activation and payment remain unauthorized.
