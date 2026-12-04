# XOSOMB Personal Archive Account Governance and Recovery Plan

Status: **DESIGN BASELINE — OWNER APPROVAL AND PROVIDER-SPECIFIC VALIDATION REQUIRED**
Milestone: P5.DO.3c.18c
Date: 2026-12-04
Parent records:
- `XOSOMB_INDEPENDENT_ARCHIVE_REQUIREMENTS_BASELINE.md`
- `XOSOMB_INDEPENDENT_ARCHIVE_PROVIDER_EVIDENCE_REGISTER.md`
- `XOSOMB_AUDIT_CHECKPOINT_ARCHIVE_PLAN.md`

## 1. Confirmed ownership decision

The operator confirmed that the future cloud account and independent archive are to be personally owned and controlled by the operator as one individual. This plan preserves that single-owner model. It does not convert the account into an organization-owned, shared, or jointly owned account.

No AWS, Azure or Google Cloud account currently exists. This document does not select a provider, create an account, authorize spending, or provision any resource or credential.

## 2. Governance boundaries

| Plane | Authority | Must not be granted to |
|---|---|---|
| Personal account ownership | Individual owner only | MysticOS application operators, runtime identities, contractors |
| Account recovery | Owner-controlled recovery process; any helper is limited to an explicitly approved recovery role | Routine application administration |
| Archive retention / lock policy | Owner-controlled archive administration, separate from application runtime | Application writer/runtime identity |
| Archive write | Narrowly scoped workload identity, only after separately approved deployment | Account ownership, IAM administration, retention changes, key administration |
| Archive read / restore | Explicitly authorized recovery workflow | Unrestricted application operators by default |
| Signing-key custody | Separately approved key custody outside application/database host | Application host and ordinary runtime identity |
| Audit-log review | Owner or separately authorized independent reviewer | Application writer identity |

Account ownership is not itself proof of operational independence. Provider-specific IAM, retention, key and audit evidence is required before B5 can close.

## 3. Account bootstrap requirements (future; not authorized now)

Before creating an account, the owner must approve the provider, region/residency, retention, budget, recovery objectives, operational responsibilities and provider-exit plan.

When separately authorized, bootstrap should:
1. Register the account directly in the owner's legal/personal capacity using an owner-controlled contact channel.
2. Secure the primary email identity independently; it must not depend solely on the MysticOS application, its domain, host or runtime.
3. Enable the strongest MFA methods supported by the provider. Prefer phishing-resistant hardware security keys where supported; enroll a separately stored backup factor.
4. Generate provider recovery codes only if the provider offers them; store them offline under the owner's control, protected from casual access and separately from the primary device.
5. Enable billing notifications, security notifications and account recovery alerts to owner-controlled channels.
6. Record account identifiers and non-secret configuration references in an access-controlled inventory. Never store passwords, MFA seeds, private keys or recovery codes in this repository.
7. Keep root/owner credentials out of application configuration, CI, developer workstations, source control and runtime secrets.
8. Create separate least-privilege workload identities only after the archive architecture and deployment are approved. Do not use owner credentials for application writes.

Do not assume a cloud provider supports every recommended MFA or recovery feature; verify the chosen provider's current controls before account creation.

## 4. Owner-controlled recovery design

Maintain at least two independently usable recovery paths where the selected provider supports them:
- Primary: owner-controlled primary authentication device and primary MFA method.
- Backup: a separately stored phishing-resistant factor or provider-approved recovery method, not kept with the primary device.
- Offline recovery material: provider-issued recovery codes or equivalent, if available, sealed/stored securely under the owner's control and not copied into MysticOS systems.
- Contact channel: a secured owner-controlled email/phone recovery channel whose own recovery does not rely solely on the cloud account being recovered.

The owner remains the sole account owner. A recovery helper, lawyer, trusted contact or custodian, if later chosen, must have a narrowly documented role and must not automatically receive routine sign-in credentials, co-ownership, archive administration or signing-key authority. Any legal continuity arrangement must be reviewed under applicable law and the provider's terms.

## 5. Threat and recovery matrix

| Scenario | Required response | Evidence required before production |
|---|---|---|
| Primary device lost or damaged | Use separately stored backup factor; revoke lost device/session; re-enroll MFA | Witnessed recovery drill and device/session revocation evidence |
| Primary email compromised | Secure email identity first; notify provider; rotate credentials and sessions; review account activity | Email recovery test and cloud account audit review |
| Password/phishing compromise | Use provider recovery process; revoke sessions/tokens; rotate affected credentials; inspect IAM and archive logs | Incident runbook and simulated response |
| MFA factor unavailable | Use owner-controlled backup factor/recovery code; avoid support bypass assumptions | Provider-specific recovery procedure and drill |
| Owner temporarily unavailable | No routine operator access; use only a pre-approved legal/continuity process | Owner-approved continuity document; no shared secret |
| Owner permanently incapacitated or deceased | Follow applicable legal instruments and provider's formal estate/deceased-user process; do not improvise credential sharing | Legal review and provider-specific written process |
| Provider suspends or locks account | Use provider appeal/support process; preserve independent export/recovery copy where available | Suspension escalation path and tested export/restore design |
| Account email/phone becomes inaccessible | Recover contact identity independently, then recover cloud account | Tested dependency map and recovery sequence |
| Archive region/service outage | Restore from independently controlled recovery copy | Restore drill with source account/location unavailable |

A recovery procedure must not depend on access to the MysticOS application host, its SQLite databases, or the archive's primary sign-in session.

## 6. Periodic assurance and change control

Before production and at an owner-approved cadence thereafter:
- Verify owner contact channels and MFA enrollment.
- Verify backup factor and offline recovery material remain accessible to the owner.
- Review active sessions, API keys, workload identities, IAM grants and billing alerts.
- Confirm application identities cannot administer retention, account ownership, audit logs or key custody.
- Exercise a recovery drill without exposing or recording secrets.
- Review provider terms, suspension/appeal paths, retention configuration and export capability after material changes.
- Record test date, scope, outcome, reviewer and evidence hash; do not record secret values.

Any change to ownership, recovery contact, retention lock, key custody or archive administration requires an explicit owner decision and an audit record.

## 7. Production gates

The following are mandatory before account creation or production archive use:
- [ ] Owner approves a named provider and personal account setup.
- [ ] Owner approves residency, retention, budget, publication RPO, archive recovery RPO/RTO and exit requirements.
- [ ] Owner approves primary and backup authentication/recovery methods.
- [ ] Owner approves the continuity approach for incapacity/death, after legal/provider review where needed.
- [ ] Provider-specific account recovery and MFA capabilities are verified.
- [ ] Independent archive administration and least-privilege workload IAM are demonstrated.
- [ ] Signing and encryption key custody are separately designed and tested.
- [ ] Audit, immutable retention, off-host recovery and export/restore evidence is accepted.
- [ ] Recovery drill succeeds without the application host or source SQLite databases.

## 8. Current status and explicit non-actions

This milestone is a documentation-only governance design. It does not:
- create or configure a cloud account or billable resource;
- select AWS, Azure or GCP;
- request, store or generate credentials, MFA seeds, recovery codes or private keys;
- create an IAM principal, bucket, container, KMS/HSM key or provider adapter;
- enable a publisher, scheduler, endpoint, live capture or research ingestion.

Owner approval, provider-specific validation and witnessed recovery testing remain pending. B5 remains open. Production readiness remains **BLOCKED**.
