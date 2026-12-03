# XOSOMB Independent Archive Provider Security Review

Status: **RESEARCHED LONG-LIST — NO PROVIDER SELECTED; DEPLOYMENT EVIDENCE PENDING**
Milestone: P5.DO.3c.18
Review date: 2026-12-03
Scope: Provider capability review based on public first-party documentation only.

## 1. Decision summary

Three object-storage candidates were screened at documentation level:

1. Amazon S3 with S3 Object Lock.
2. Azure Blob Storage with immutable storage.
3. Google Cloud Storage with Bucket Lock.

**No provider is selected or approved.** The public documentation establishes that each platform offers some form of retention/WORM control, but does not establish that a particular MysticOS tenant, account, subscription, project, IAM design, key policy, replication target or operational process is configured securely.

This review is a technical long-list, not a procurement decision, legal/compliance opinion, certification, proof of independent administration or production deployment test.

## 2. Provider capability comparison

| Control | Amazon S3 Object Lock | Azure Blob immutable storage | Google Cloud Storage Bucket Lock |
|---|---|---|---|
| WORM / retention | Object-version retention; Governance and Compliance modes. Compliance mode prevents overwrite/delete for protected version during retention, including by account root. | Time-based retention policies and legal holds; container-level and version-level WORM options. | Bucket retention policy prevents object replacement/deletion until retention expiry; locking policy prevents reduction/removal. |
| Irreversibility / bypass boundary | Compliance mode is strongest documented mode; Governance mode has privileged bypass permissions. Object Lock requires versioning. | Policy behavior depends on scope and locked state; legal holds can be cleared by authorized users. Need verify exact locked-policy behavior for chosen scope. | Bucket retention lock is irreversible; period cannot be reduced or removed after lock. Project lien is applied. |
| Replication evidence | S3 Replication supports Object Lock metadata; both source and destination buckets need Object Lock. Cross-account destinations are supported. Replication is asynchronous. | GRS/GZRS provide geo-replication; Microsoft describes replication lag as an estimate, not a guarantee. Secondary-region access depends on RA configuration/failover. | Bucket Lock documentation proves retention lock, not a separately administered archive replica. A specific replication/backup architecture and restore drill remain to be designed and evidenced. |
| Audit evidence | Need separately configure and retain management/data-event audit evidence; Object Lock alone is not a complete immutable audit-log design. | Policy audit logs exist for certain locked policies; Azure Activity Log and resource logs need persistent retention configured by the customer. | Detailed audit logging can record Cloud Storage request/response details; enablement, log sink separation, retention and access controls require deployment validation. |
| Key management | Object Lock does not prevent loss/deletion of encryption keys. KMS key lifecycle and access separation must be separately controlled. | Customer-managed key / Key Vault design and key deletion/rotation protections require separate review. This review does not assume those protections from immutable Blob alone. | CMEK/KMS lifecycle and IAM separation require separate review. Locked bucket behavior can constrain destruction of key versions protecting retained objects. |
| Export / recovery | Test object/version export and recovery from destination account independently of source account and application host. | Test export and recovery from secondary region/account and document failover limitations. | Test export and recovery outside the source project/application identity; Bucket Lock alone is not an off-host recovery proof. |
| Principal risk | Compliance mode and replication are strong candidates, but key loss, account governance, asynchronous replication and audit-log separation remain separate concerns. | Immutability features vary by policy scope; legal hold and time-based retention are not interchangeable. Geo-replication has lag and failover constraints. | Bucket Lock is irreversible and applies at bucket level; operational mistakes in retention duration/project ownership have long-lived consequences. Replication architecture is not proven by lock feature. |

### Documentation sources

- AWS S3 Object Lock modes and versioning: https://docs.aws.amazon.com/AmazonS3/latest/userguide/object-lock.html
- AWS Object Lock configuration: https://docs.aws.amazon.com/AmazonS3/latest/userguide/object-lock-configure.html
- AWS Object Lock replication considerations: https://docs.aws.amazon.com/AmazonS3/latest/userguide/object-lock-managing.html
- AWS replication requirements and cross-account conditions: https://docs.aws.amazon.com/AmazonS3/latest/userguide/replication-requirements.html
- AWS encryption-key limitation with Object Lock: https://docs.aws.amazon.com/AmazonS3/latest/userguide/object-lock-managing.html
- Azure immutable storage overview: https://learn.microsoft.com/en-us/azure/storage/blobs/immutable-storage-overview
- Azure time-based retention policy overview: https://learn.microsoft.com/en-us/azure/storage/blobs/immutable-time-based-retention-policy-overview
- Azure Blob Storage reliability and geo-replication: https://learn.microsoft.com/en-us/azure/reliability/reliability-storage-blob
- Google Cloud Storage Bucket Lock: https://docs.cloud.google.com/storage/docs/bucket-lock
- Google Cloud Storage lock procedure and irreversible behavior: https://docs.cloud.google.com/storage/docs/using-bucket-lock
- Google Cloud Storage detailed audit logging reference: https://docs.cloud.google.com/storage/docs/audit-logging

## 3. Interpretation and security requirements

### 3.1 WORM is not the same as independent custody

A retention feature protects data under the service's documented policy model. It does not, by itself, prove that the archive is outside the application operator's control.

For any candidate, require:
- Separate cloud account/tenant/project and billing/control plane where feasible.
- Archive administrators distinct from MysticOS application administrators.
- Separate write, read, retention-policy, key-administration and audit-log roles.
- MFA / strong authentication, privileged-access workflow and periodic access review.
- No application principal permission to shorten retention, remove legal holds, change key policy, disable audit export or delete the archive account/project.
- Independent alerting on policy, IAM, replication, key and audit-sink changes.

### 3.2 Replication is not automatically independent backup

Replication may be asynchronous and can copy unwanted changes or policy metadata according to provider semantics. It is not a substitute for a separate recovery copy, independent credentials, immutable retention and restore tests.

Required evidence:
- Replication target belongs to a separately administered account/tenant/project.
- Object version, retention metadata, legal hold and encryption metadata are preserved as intended.
- Replication lag and failure are monitored; missed or delayed objects alert.
- A restore drill succeeds with source application account and source SQLite database unavailable.
- Exported archive can be independently enumerated, downloaded and cryptographically verified.

### 3.3 Key custody

Proposed minimum separation (not yet approved):
- Ed25519 signing private key remains outside the capture/database host, preferably in a separately administered KMS/HSM or signing service that supports the required algorithm and controlled signing policy.
- If provider KMS cannot securely support the required Ed25519 operation, use an independently controlled HSM/signing service; do not silently substitute a different algorithm.
- Archive encryption keys are distinct from checkpoint-signing keys.
- Key administrators are separate from archive writers and MysticOS application operators.
- Trusted public keys, key IDs, versions, validity windows and revocation status are provisioned out of band to the verifier.
- Historical public keys and status metadata remain available for the entire evidence-retention period.
- Key loss, compromise, rotation and revocation are rehearsed; no silent re-signing or rewriting of historical records.

### 3.4 Required provider-specific proof pack

A provider cannot pass formal review using marketing statements alone. Require:
1. Exact account/tenant/project ownership and administrative-domain diagram.
2. Exported configuration proving WORM mode, scope, retention period and lock state.
3. IAM policy exports showing separation and absence of bypass permissions for application operators.
4. Audit-log configuration, destination, retention and access policy.
5. Replication configuration, destination ownership, lag monitoring and failure alert evidence.
6. KMS/HSM key policy, deletion protection, rotation and recovery procedure.
7. End-to-end append test: first write succeeds, byte-identical retry is idempotent at the application contract, changed payload/overwrite/delete fails at archive layer.
8. Restore/export drill performed without application host or source database access.
9. Cost, data residency, service availability, account suspension and provider-exit plan.
10. Signed security review and explicit operator approval before any production adapter work.

## 4. Decision gates

| Gate | Required outcome | Current status |
|---|---|---|
| D1 — Requirements | Retention period, residency, recovery objective, evidence volume and budget approved | Pending |
| D2 — Administration model | Independent archive ownership and named accountable administrators established | Pending |
| D3 — Provider proof pack | One candidate supplies verifiable configuration and operational evidence for all mandatory controls | Pending |
| D4 — Key custody | Signing key and encryption key custody, trusted-key bootstrap, rotation and revocation approved | Pending |
| D5 — Deployment test | Provider-specific append, tamper, retention, replication, export and restore drills pass | Pending |
| D6 — Approval | Security, operations and business owner explicitly approve provider and production adapter scope | Pending |

**No provider may be selected solely because its product documentation advertises WORM.**

## 5. Proposed next implementation sequence

- 3c.18a: collect MysticOS constraints (retention, residency, budget, recovery objectives, existing cloud tenancy and administrator separation).
- 3c.18b: obtain provider proof packs for candidates that fit those constraints; score each criterion as evidenced / partially evidenced / absent.
- 3c.18c: conduct architecture and key-custody review; choose a provider only after D1–D4.
- 3c.18d: build a provider-specific test adapter in an isolated non-production environment after approval; run D5.
- 3c.18e: separate production approval for publisher deployment. Production activation remains prohibited until all other XOSOMB gates are closed.

## 6. Explicit exclusions

- No vendor is selected or recommended as the final choice.
- No account, bucket, container, project, IAM role, retention policy, legal hold, replication rule or KMS/HSM key is created or changed.
- No credentials, secrets, private keys, public-key trust bundle or cloud SDK are added to MysticOS.
- No production publisher, scheduler, composition root, endpoint, live XOSOMB capture or research ingestion is implemented or enabled.
- B5 remains open. Production readiness remains **BLOCKED**.
