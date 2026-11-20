# Shared Notes Hub — AWS Disposable Broker Provisioning Approval Package 40.17.25

- Status: **APPROVAL PACKAGE READY — NOT AUTHORIZED TO PROVISION**
- Date: 2026-11-20
- Parent: `AWS_MTLS_BROKER_PROOF_PLAN_40_17_24.md`
- Scope: documentation/preflight only; no cloud or application resources created or changed

## 1. Decision requested

This gate converts the 40.17.24 proof plan into a concrete approval boundary. It does not execute provisioning.

**Current decision: HOLD.** No account, Region, spend ceiling, TTL, hostname, certificate custodian or cleanup owner has been supplied in this gate. Therefore no AWS/Cloudflare operation is authorized.

The only proposed workload remains a disposable, non-production AWS mTLS signer-broker proof. It must not receive production enrollment data, production trust, or production signing authority.

## 2. Approval record — all mandatory fields

The owner must complete and explicitly approve every item below before execution.

| Approval item | Required value | Current state |
|---|---|---|
| AWS account ID | Dedicated sandbox account ID; confirm account owner | NOT PROVIDED |
| Account boundary | Confirm no production workloads/roles/keys are in scope | NOT APPROVED |
| AWS Region | One Region; confirm API Gateway, ACM and KMS support and co-location | NOT PROVIDED |
| Maximum total spend | Hard owner-approved currency amount for the entire proof | NOT PROVIDED |
| Resource TTL | Absolute expiry date/time with timezone; default proposal: 72 hours after successful provisioning, unless owner selects shorter | NOT APPROVED |
| DNS hostname | Dedicated test hostname and DNS owner | NOT PROVIDED |
| Origin routing | Written confirmation hostname is DNS-only/non-proxied through Cloudflare | NOT PROVIDED |
| Certificate custodian | Named role/team accountable for test CA and leaf private keys | NOT PROVIDED |
| Cloudflare operator | Authorized person for mTLS certificate upload and Worker binding changes | NOT PROVIDED |
| AWS operator | Authorized person for sandbox resource creation and deletion | NOT PROVIDED |
| Nonce/idempotency store | Choose: in-scope with separate cost/resource approval, or out-of-scope and replay tests BLOCKED | NOT DECIDED |
| Cleanup owner | Named role/team and backup owner | NOT PROVIDED |
| Evidence retention | Approved duration and storage location for sanitized evidence | NOT PROVIDED |
| Stop authority | Person empowered to halt the proof immediately | NOT PROVIDED |

No blank or assumed value may be filled by the implementer. If any mandatory field is unresolved, remain on HOLD.

## 3. Exact proposed resource boundary

The proposed inventory is intentionally narrow and inherits the technical constraints from 40.17.24:

1. One Regional API Gateway REST API, one custom domain, one stage, one fixed route and mTLS truststore.
2. One private, versioned S3 bucket containing only the test truststore bundle.
3. One ACM server certificate for the approved test hostname.
4. One REQUEST Lambda authorizer, with authorization cache TTL set to zero.
5. One signer broker Lambda, with no Function URL or unrelated invocation path.
6. One dedicated Lambda execution role; runtime permissions limited to required logging and `kms:Sign` on the one exact test key ARN.
7. One asymmetric KMS `ECC_NIST_P256` / `SIGN_VERIFY` test key.
8. CloudTrail evidence for KMS use, using the existing account/organization trail where adequate; do not create a duplicate trail without separate justification.
9. A small test CA and minimum leaf-certificate set, generated and held under the approved custody process.
10. One Cloudflare mTLS client certificate upload and one dedicated test Worker binding, only after separate operator approval.
11. Optional durable nonce/idempotency store only if explicitly selected and separately costed.

Explicitly excluded: production accounts, production DNS, production CA/certificates, production KMS keys, NAT Gateway, VPC, ECS, database clusters, public CA purchases, generic signing endpoints, custom OIDC issuer, new WIF infrastructure, unrelated secrets, broad IAM roles, D1 migrations, production routes, cron/scheduler activation and deployment of Shared Notes Hub.

Any inventory expansion requires a new written scope and approval before creation.

## 4. Cost-control plan

### 4.1 No fabricated estimate

A defensible estimate cannot be calculated until the account, Region, API type, request volume, Lambda memory/duration, log volume, certificate/DNS choices, and any nonce store are fixed. Current public prices vary by Region and usage. Use the official pricing pages below and record a dated estimate before approval.

| Cost driver | Billing exposure | Required control |
|---|---|---|
| API Gateway REST API | API calls, data transfer and optional features | One route/stage; no caching; low-volume synthetic calls only |
| Lambda authorizer + broker | Requests, execution duration and configured memory | Set short timeout, bounded memory/concurrency, no retry storm |
| KMS asymmetric key | Key storage and API request charges, per current regional pricing | One key; bounded test calls; disable immediately at stop |
| S3 truststore | Storage, requests and versioned object retention | One private bucket; tiny objects; lifecycle/cleanup plan |
| CloudWatch Logs | Ingestion, storage and retention | Explicit short retention; redact payloads; no debug dumps |
| CloudTrail | Management/data event configuration and storage may incur charges | Reuse adequate existing trail; scope evidence collection; verify pricing |
| ACM | Public certificate pricing/eligibility differs by certificate type | Confirm exact certificate type and price before creation |
| DNS | Depends on provider/zone and record arrangement | Prefer existing approved test zone; no production zone changes |
| Optional nonce store | Depends on selected service, capacity and requests | Excluded until separately approved |

### 4.2 Mandatory budget gate

Before provisioning, the owner must approve a single total spend ceiling and a per-service estimate for the exact Region and TTL.

- Record estimate date, pricing source, expected request count, expected log volume and worst-case duration.
- Set AWS Budget notifications at 50%, 75% and 90% of the approved ceiling, with recipients approved by the owner.
- Treat budget notifications as alerts, **not** as an automatic spending stop or guaranteed hard cap.
- Enforce the boundary operationally: dedicated sandbox, restrictive operator permissions, low service quotas/concurrency where possible, no load tests, fixed TTL, daily cost review and immediate stop on unexpected spend.
- Do not start if the estimate plus a reasonable contingency exceeds the owner-approved ceiling.
- No reserved capacity, Savings Plans, paid support plan, marketplace product or long-term commitment may be purchased.

### 4.3 Usage envelope

The execution runbook must record and enforce a small synthetic test envelope before the first request:

- One fixed synthetic receipt fixture, no real user/workspace data.
- Only the test cases in the approved matrix; no fuzzing or load testing against billable services unless separately approved.
- A bounded total KMS Sign-call count and API request count, recorded in the approval addendum before execution.
- Lambda reserved concurrency and timeout set to the smallest values compatible with the proof.
- CloudWatch log retention set explicitly and verified.
- No public endpoint left enabled after the test window.

The exact numeric request and KMS-call ceilings must be entered in the execution addendum; they are not inferred here.

## 5. TTL, shutdown and cleanup controls

### Before creation
- Record the absolute expiry timestamp and timezone in the approval record.
- Record resource names/tags with a unique proof identifier and owner.
- Prepare the cleanup checklist and confirm operator permissions before creating resources.
- Confirm no shared production resource will be overwritten or repurposed.

### During proof
- Check inventory and cost at start, midpoint and end.
- Stop immediately on unexpected resource creation, unexpected KMS calls, budget alert at 90%, public ingress without mTLS, or any evidence of production data/trust.
- Disable the API ingress first on stop/incident; remove the Worker binding and certificate use.
- Disable the KMS key before cleanup where appropriate; do not claim key material is erased merely because deletion is scheduled.

### Cleanup completion criteria
- API Gateway route/stage/API/custom domain removed or disabled.
- Lambda authorizer and broker functions removed; invoke permissions and execution role/policies removed.
- Test KMS key disabled and scheduled for deletion using the required AWS waiting period; record final deletion status separately when it completes.
- S3 truststore bucket and all object versions deleted after evidence retention approval.
- ACM test certificate removed when no longer in use.
- Test DNS record removed.
- Cloudflare Worker mTLS binding removed; test client certificate deleted/revoked according to certificate custody process.
- Any optional nonce store removed.
- No test credentials, private keys, truststore PEM or secrets remain in Worker config, local workstations, CI, logs or repository.
- Final inventory and cost review saved as sanitized evidence.

If KMS deletion is pending, cleanup status must be recorded as **CLEANUP INCOMPLETE — KEY DELETION PENDING**, not complete.

## 6. Execution sequence and mandatory stop gates

| Phase | Work | Must pass before proceeding |
|---|---|---|
| 0 — approval | Complete every mandatory approval field; dated cost estimate; cleanup rehearsal | Signed/explicit owner approval; all values populated |
| 1 — account preflight | Verify account/Region, quotas, IAM boundary, billing alerts and resource naming | Account is isolated; budget alert recipients work; no production role/key |
| 2 — certificates and ingress | Test CA, private truststore, ACM certificate, Regional mTLS domain, authorizer and fixed route | Missing/untrusted/expired/revoked clients rejected; default endpoint inaccessible |
| 3 — signer and KMS | One broker Lambda, one role, one P-256 key and constrained invoke permission | Positive sign succeeds; unrelated key/admin actions denied |
| 4 — replay and integration proof | Synthetic payload, nonce/idempotency, timeout, lease-loss and local signature verification | All applicable 40.17.24 tests pass; no false success or stale D1 completion |
| 5 — rotation and cleanup | Rotate/revoke test cert, disable ingress, remove disposable stack | Evidence complete; inventory reconciled; KMS deletion state explicit |

A failure at any gate halts the next phase. Do not weaken a security check to make a test pass; document the blocker and return for design review.

## 7. Preflight checklist (documentation-only until approved)

- [ ] Account owner confirms isolated sandbox account.
- [ ] Exact AWS account ID and Region entered.
- [ ] Production account, keys, certificates and data excluded.
- [ ] Total spend ceiling approved.
- [ ] Region-specific service estimate attached.
- [ ] AWS Budget alert recipients approved and alerts configured only after authorization.
- [ ] TTL and expiry timestamp approved.
- [ ] Synthetic request/KMS-call ceilings approved.
- [ ] DNS hostname owner confirms dedicated test hostname.
- [ ] Origin confirmed DNS-only/non-proxied.
- [ ] Certificate custodian and Cloudflare operator named.
- [ ] AWS operator and cleanup owner named.
- [ ] Nonce/idempotency store scope decided.
- [ ] Evidence retention and stop authority approved.
- [ ] Cleanup sequence rehearsed against the exact resource inventory.
- [ ] Separate explicit approval to execute received.

## 8. Approval statement template

The owner must send an explicit statement equivalent to the following, with every bracketed field completed:

> I approve the disposable, non-production Shared Notes Hub AWS mTLS broker proof described in 40.17.24 and 40.17.25, limited to AWS account [ACCOUNT], Region [REGION], total spend ceiling [CURRENCY + AMOUNT], and expiry [DATE/TIME/TIMEZONE]. The approved hostname is [HOSTNAME], confirmed non-proxied by [DNS OWNER]. Test certificate custody is assigned to [CUSTODIAN], Cloudflare changes to [CLOUDFLARE OPERATOR], AWS execution to [AWS OPERATOR], and cleanup to [OWNER + BACKUP]. The nonce/idempotency store is [IN SCOPE / OUT OF SCOPE]. I approve only the resource inventory and test envelope recorded in the attached execution addendum. I understand that budget alerts are not a hard spend cap, KMS key deletion has a waiting period, and this approval does not authorize production use, real enrollment signing, D1 migration, production route activation or deployment.

An incomplete statement is not approval. A general “continue”, “go ahead” or “tiếp theo” is not sufficient authorization to provision billable cloud resources or modify Cloudflare bindings.

## 9. Current disposition

**40.17.25: APPROVAL PACKAGE READY — HOLD FOR OWNER INPUT.**

- No AWS resources created or modified.
- No Cloudflare certificate, binding, secret, DNS record or Worker changed.
- No IAM role/policy, KMS key, API Gateway API/domain, Lambda function, S3 bucket, ACM certificate, CloudTrail trail or nonce store created.
- No D1 migration, route, scheduler, application code or deployment changed.
- No cost estimate represented as a quote; no tests run or claimed.

## 10. Official pricing and configuration references

- AWS API Gateway pricing: https://aws.amazon.com/api-gateway/pricing/
- AWS Lambda pricing: https://aws.amazon.com/lambda/pricing/
- AWS KMS pricing: https://aws.amazon.com/kms/pricing/
- Amazon S3 pricing: https://aws.amazon.com/s3/pricing/
- Amazon CloudWatch pricing: https://aws.amazon.com/cloudwatch/pricing/
- AWS CloudTrail pricing: https://aws.amazon.com/cloudtrail/pricing/
- API Gateway REST API mTLS: https://docs.aws.amazon.com/apigateway/latest/developerguide/rest-api-mutual-tls.html
- API Gateway Lambda authorizer cache TTL: https://docs.aws.amazon.com/apigateway/latest/developerguide/configure-api-gateway-lambda-authorization.html
- Cloudflare Workers mTLS binding and non-proxied origin constraint: https://developers.cloudflare.com/workers/runtime-apis/bindings/mtls/
