# Shared Notes Hub — AWS Sandbox Preflight & Costed Execution Manifest 40.17.26

- Status: **MANIFEST TEMPLATE READY — PREFLIGHT BLOCKED — NO PROVISIONING AUTHORIZED**
- Date: 2026-11-20
- Parent: `AWS_DISPOSABLE_BROKER_PROVISIONING_APPROVAL_40_17_25.md`
- Scope: documentation and offline preflight only; no AWS/Cloudflare resources or application code changed

## 1. Gate outcome

40.17.26 defines the exact evidence and parameter set required to turn the 40.17.25 approval package into an executable, bounded runbook.

**Current outcome: BLOCKED / HOLD.** The approval package has no confirmed account, Region, budget ceiling, hostname, certificate custodian, operator assignments, or TTL. Consequently:
- no Region-specific cost total can responsibly be quoted;
- no executable IaC or CLI command is authorized;
- no cloud resources, certificate material, Worker bindings, DNS, routes, migrations or deployments are created.

A completed manifest is still not itself permission to provision. The owner must explicitly approve the completed manifest and its execution addendum.

## 2. Parameter register

Every value must be supplied by the owner or verified from the target account. Do not infer or silently default these fields.

| Parameter | Required value | Validation/evidence | Current |
|---|---|---|---|
| Proof ID | Unique immutable identifier | Used in tags, names and evidence | NOT SET |
| AWS account | 12-digit account ID | Read-only identity check; owner confirms sandbox boundary | NOT SET |
| AWS Region | One commercial Region | Confirm service availability and regional pricing | NOT SET |
| Currency | Billing currency | Confirm payer/account billing currency | NOT SET |
| Spend ceiling | Maximum total spend | Owner approval; include taxes/transfer/contingency | NOT SET |
| TTL | Absolute expiry timestamp + timezone | Owner approval; cleanup calendar entry | NOT SET |
| Hostname | Dedicated test FQDN | DNS owner approval and ownership proof | NOT SET |
| DNS mode | DNS-only / not proxied | DNS configuration evidence | NOT VERIFIED |
| ACM certificate | Certificate type and region | Confirm eligibility, pricing and region constraints | NOT SET |
| Certificate custodian | Named role/team | Key-generation, custody and revoke procedure | NOT SET |
| Cloudflare operator | Named authorized operator | Explicit mTLS upload/binding approval | NOT SET |
| AWS operator | Named authorized operator | Scoped sandbox permissions | NOT SET |
| Cleanup owner + backup | Named roles/teams | Confirm access and cleanup window | NOT SET |
| Evidence retention | Duration and approved location | No secrets or private material | NOT SET |
| Stop authority | Named role/person | Must be reachable during proof | NOT SET |
| Nonce/idempotency store | IN SCOPE or OUT OF SCOPE | If in scope, identify service and add cost/resource approval | NOT DECIDED |
| Request ceiling | Maximum API requests | Exact numeric count | NOT SET |
| KMS Sign ceiling | Maximum KMS Sign operations | Exact numeric count | NOT SET |
| Synthetic fixture | Immutable non-production fixture ID | Confirm contains no real user data | NOT SET |

## 3. Account and region preflight (read-only)

Before any create/update operation, the authorized operator must collect and review:

1. Caller identity and account ID from AWS STS `GetCallerIdentity`.
2. Selected Region and service availability for API Gateway REST custom-domain mTLS, ACM certificate type, Lambda and KMS.
3. Whether the account is an isolated sandbox and whether SCPs, permission boundaries, service control policies or organization policies restrict the proposed actions.
4. Existing CloudTrail coverage for KMS management events and evidence retention; reuse an adequate existing trail rather than creating another by default.
5. Existing DNS zone ownership and whether the selected hostname resolves directly to the API Gateway custom domain without Cloudflare proxying.
6. Quotas and service limits for API Gateway, Lambda concurrency, KMS keys and any selected optional store.
7. Existing AWS Budgets notification capability and approved recipients; do not change billing settings until separately approved.

The read-only preflight must not create IAM roles, service-linked roles, budget alerts, certificates, keys, buckets, APIs, functions or DNS records. If a read operation is unavailable, record it as UNKNOWN and stop; do not use a write operation to discover capability.

### Preflight evidence schema

| Evidence ID | Evidence | Required sanitized fields |
|---|---|---|
| PF-01 | Account identity | Account ID, caller ARN, capture time |
| PF-02 | Region/service support | Region, service/API availability, capture time |
| PF-03 | Sandbox boundary | Owner confirmation, applicable organization guardrails |
| PF-04 | Existing audit trail | Trail reference, KMS event coverage, retention |
| PF-05 | DNS/origin | Hostname, DNS owner, proxy mode, resolved target |
| PF-06 | Quotas | Relevant quota values and headroom |
| PF-07 | Budget capability | Alert configuration capability and recipients approved |
| PF-08 | Cleanup readiness | Operator access and dependency-aware deletion plan |

Do not place credentials, private keys, certificates, PEM, tokens, raw signing payloads or signatures in evidence.

## 4. Resource manifest and dependency order

The table below is the proposed upper bound inherited from 40.17.24/40.17.25. It is not a create list until approved. Resource names must include the proof ID and environment tag.

| ID | Resource | Count ceiling | Dependency | Cost model input | Teardown |
|---|---|---:|---|---|---|
| R01 | S3 truststore bucket | 1 | Account/Region | Storage GB, PUT/GET/LIST requests, versions, retention days | Delete all object versions, then bucket |
| R02 | Truststore object/version | Minimum required | R01, test CA | Object size, versions, request count | Delete all versions |
| R03 | ACM server certificate | 1 | Hostname/DNS validation | Certificate type, Region, validity/renewal terms | Remove after domain/API no longer references it |
| R04 | API Gateway Regional custom domain | 1 | R02, R03 | Domain hours if applicable, requests, data transfer | Disable/remove API mapping and domain |
| R05 | API Gateway REST API + stage | 1 API, 1 stage | R04 | Requests, payload/data transfer, logs | Disable ingress, remove stage/API |
| R06 | REQUEST Lambda authorizer | 1 | R05 | Request count, memory, duration, logs | Remove integration/API, then function |
| R07 | Signer broker Lambda | 1 | R05, R09, R10 | Request count, memory, duration, concurrency, logs | Remove API invoke permission, then function |
| R08 | Lambda execution role/policy | 1 role | R07, R10 | IAM has no direct per-role charge; associated service usage applies | Remove function association, policies, role |
| R09 | KMS asymmetric P-256 key | 1 | R08 | Key-month fraction, Sign requests, Region | Disable; schedule deletion; wait required period |
| R10 | KMS key policy | 1 | R09, R08 | No standalone resource charge | Remove with key lifecycle |
| R11 | CloudTrail evidence | Reuse existing trail by default | Existing account/org configuration | Event type, event volume, storage/ingestion | Preserve shared trail; remove only proof-specific selectors if added with approval |
| R12 | Test CA and leaf identities | Minimum set only | Custody approval | Issuance/operational cost; not assumed free | Revoke/destroy according to custody policy |
| R13 | Cloudflare mTLS cert upload + Worker binding | 1 test binding | Certificate approval, test Worker | Cloudflare plan/usage terms; outside AWS estimate | Remove binding and uploaded test certificate |
| R14 | Test DNS record | 1 record | DNS owner, R04 | Provider-specific | Remove record |
| R15 | Optional nonce/idempotency store | 0 unless separately approved | Explicit store decision | Selected service capacity, requests, storage, retention | Export sanitized evidence then delete |
| R16 | Budget alerts | Existing account budget preferred; no duplicate by default | Owner billing approval | Budget feature/notification-related costs if any; verify current terms | Remove only proof-specific budget resources after final report |

**Dependency rule:** disable ingress first; detach API integrations and permissions before deleting compute; detach custom domain mappings before certificate removal; empty versioned S3 objects before bucket deletion; disable KMS key and schedule deletion last. Preserve shared CloudTrail infrastructure unless a proof-specific resource was separately approved.

No VPC, NAT Gateway, ECS, RDS, public CA, custom OIDC issuer, new WIF pool, production DNS, production key, or general-purpose signing proxy is permitted in this manifest.

## 5. Cost model — inputs, formulas and estimate status

### 5.1 Estimate status

**No total or per-resource amount is asserted.** The Region, request counts, resource hours, data transfer, log ingestion, KMS operation count, certificate type and optional store have not been supplied. Public AWS prices vary by Region and usage; calculator output must be captured for the exact selected configuration.

Use the AWS Pricing Calculator for a dated estimate. It supports estimates across Regions and does not require an AWS account to begin planning. It currently does not expose a public API, so retain the calculator export/screenshot or saved estimate as evidence rather than inventing an automated estimate.

### 5.2 Required cost worksheet

| Cost line | Formula/input | Required source |
|---|---|---|
| API Gateway REST | Billable request units × regional rate + outbound data transfer | AWS API Gateway pricing + selected Region |
| Lambda authorizer | Requests × request rate + GB-seconds × duration rate | AWS Lambda pricing |
| Lambda broker | Requests × request rate + GB-seconds × duration rate | AWS Lambda pricing |
| KMS key | Key-hours/month fraction + Sign API requests | AWS KMS pricing |
| S3 truststore | Stored GB-month + request classes + versioned objects | Amazon S3 pricing |
| CloudWatch Logs | Ingested GB + retained GB-month + any selected metrics/alarms | CloudWatch pricing |
| CloudTrail | Existing trail coverage; any additional data events/storage/ingestion | CloudTrail pricing and account configuration |
| ACM | Exact certificate type and eligibility | ACM pricing/terms for selected type |
| DNS | Provider/zone/record terms | DNS provider pricing |
| Optional nonce store | Capacity/time + read/write requests + retention/backup | Selected provider pricing |
| Transfer/tax | Cross-service and internet transfer + applicable taxes | Relevant regional pricing and billing jurisdiction |
| Contingency | Owner-approved percentage/amount | Explicit approval, not an assumed quote |

### 5.3 Estimate acceptance

The estimate is accepted only when it records:
- calculator capture date and estimate identifier/export;
- account billing currency and Region;
- every resource count and expected billable hours;
- API request ceiling and response/data-transfer assumptions;
- Lambda memory, duration and invocation ceiling for both functions;
- KMS key count, active hours and Sign ceiling;
- log ingestion and retention assumptions;
- S3 object size, versions and retention;
- optional store selection and expected capacity;
- tax/transfer assumptions and a contingency;
- total estimate below the approved spend ceiling.

If a line item cannot be estimated, mark it UNKNOWN and keep the gate blocked. Do not substitute zero.

### 5.4 Budget alert limitation

Budget alerts are notifications, not a guaranteed hard spending cap and may arrive after usage has occurred. They do not replace the request ceilings, IAM boundary, low concurrency, TTL, monitoring and manual stop procedure. Never describe an AWS Budget as a hard cap.

## 6. Fixed execution envelope (must be completed before approval)

| Guardrail | Required value | Current |
|---|---|---|
| API request ceiling | Integer total for entire proof | NOT SET |
| KMS Sign ceiling | Integer total for entire proof | NOT SET |
| Lambda authorizer timeout | Seconds, within API Gateway limits | NOT SET |
| Lambda broker timeout | Seconds, shorter than upstream deadline | NOT SET |
| Lambda memory | Minimum tested value for each function | NOT SET |
| Reserved concurrency | Small fixed maximum for each function | NOT SET |
| Maximum payload | 16 KiB canonical payload, inherited from signer contract | FIXED |
| Signing purpose | `mysticos.shared-notes.enrollment-receipt.v1` | FIXED |
| Signing algorithm | `ECDSA_SHA_256` | FIXED |
| KMS key spec | `ECC_NIST_P256`, `SIGN_VERIFY` | FIXED |
| Broker route | `POST /v1/enrollment-receipts/sign` only | FIXED |
| Authorizer cache TTL | 0 seconds for proof | FIXED |
| Log retention | Explicit short retention period | NOT SET |
| TTL | Absolute expiry timestamp + timezone | NOT SET |
| Nonce store | In/out of scope | NOT DECIDED |

The API/broker timeout must fit within the existing provider timeout and D1 lease boundary defined in 40.17.20. Do not extend the D1 lease or change the processor timeout as a workaround in this gate.

## 7. IAM and ingress review checklist

Before any deployment approval, the operator must demonstrate from the proposed policies/configuration:

- [ ] Broker role has only required log write permissions and `kms:Sign` on the exact test key ARN.
- [ ] No broker permissions for KMS key creation, key policy mutation, grants, deletion scheduling, disablement, unrelated keys or unrelated services.
- [ ] KMS key policy authorizes only the dedicated broker runtime role for the fixed signing use.
- [ ] Broker validates fixed purpose, algorithm, key binding, canonical payload, digest, UUIDv4 job ID, timestamp, nonce and environment.
- [ ] API Gateway invocation permission is scoped to exact API/stage/method/path.
- [ ] Broker has no Function URL and no public direct invocation route.
- [ ] Default execute-api endpoint is disabled.
- [ ] API Gateway mTLS custom domain is Regional and truststore is private.
- [ ] Authorizer cache TTL is zero and certificate allowlist/revocation checks fail closed.
- [ ] Cloudflare mTLS origin is non-proxied.
- [ ] Logs redact payload, certificate PEM, private key, credentials, raw signature and bearer material.
- [ ] D1 lease fencing remains the only authority for persisting completion.

Any unchecked item blocks ingress activation.

## 8. Test budget and evidence ledger

The 40.17.24 test matrix remains normative. This manifest adds an execution ledger so test volume is bounded and auditable.

| Test family | Planned attempts | Actual attempts | KMS calls | Result/evidence |
|---|---:|---:|---:|---|
| mTLS positive/negative | Fill before approval | — | 0 expected for rejected ingress | NOT RUN |
| Authorizer allow/deny | Fill before approval | — | 0 for denied identity | NOT RUN |
| API schema/payload rejects | Fill before approval | — | 0 for invalid request | NOT RUN |
| Replay/idempotency | Fill before approval | — | Within approved ceiling | NOT RUN |
| KMS positive/negative permissions | Fill before approval | — | Count against ceiling | NOT RUN |
| Timeout/crash/lease-loss | Fill before approval | — | Count ambiguous calls conservatively | NOT RUN |
| Rotation/revocation | Fill before approval | — | 0 unless signing explicitly required | NOT RUN |
| Cleanup verification | 1 full inventory pass | — | 0 | NOT RUN |

Before the first billable request, calculate the maximum possible KMS calls across all tests, including retries and ambiguous outcomes. The KMS ceiling must be at least that test envelope and no higher than the owner-approved count. If the test plan cannot bound a category, do not execute it.

## 9. Execution and rollback sequence

### Gate A — offline review
- Complete parameter register, resource manifest, cost worksheet and test attempt counts.
- Review 40.17.24 and 40.17.25 safety boundaries.
- Obtain owner approval of exact manifest revision and execution addendum.

### Gate B — read-only preflight
- Run only the approved read-only checks in section 3.
- Compare account, Region, DNS and quotas with approved values.
- Stop on any mismatch; do not auto-correct.

### Gate C — staged resource creation (requires explicit approval)
- Create only approved truststore, certificate, API/mTLS and authorizer resources.
- Run negative mTLS/ingress tests before creating or enabling signer broker.
- Create one test KMS key and narrowly scoped broker only after ingress tests pass.
- Record resource IDs and cost envelope as each resource is created.
- No production Worker route, D1 migration, scheduler or deployment.

### Gate D — proof and verification
- Run only the approved synthetic test ledger.
- Check KMS CloudTrail events and cost/usage after each family.
- Stop immediately on unexpected KMS operation, unexpected key ARN, request ceiling reached, budget alert at 90%, mTLS bypass, stale lease completion, replay acceptance or sensitive logging.

### Gate E — cleanup
- Disable ingress and remove Cloudflare test binding.
- Remove API integration, authorizer, broker and IAM role/policies in dependency order.
- Delete test DNS record and ACM certificate when detached.
- Delete all S3 truststore object versions and bucket.
- Disable KMS key and schedule deletion; record pending-deletion state and later confirm final deletion.
- Remove optional store if approved.
- Reconcile actual resource inventory against manifest and record all residual resources.

If a resource cannot be deleted, mark cleanup **INCOMPLETE**, identify owner and deadline, and keep the proof gate closed.

## 10. Stop conditions

Stop and do not proceed if:
- any approval field is missing or differs from the approved manifest;
- account is not the dedicated sandbox;
- Region, hostname, DNS mode or certificate custody is unverified;
- dated estimate exceeds the ceiling or contains UNKNOWN costs;
- request/KMS ceilings are not fixed;
- mTLS can be bypassed through default endpoint or alternate integration;
- authorizer fails open or accepts revoked/unknown identity;
- broker can invoke unrelated KMS keys or admin actions;
- nonce/idempotency is claimed but not durably enforced;
- any timeout is treated as proof that remote KMS execution stopped;
- stale D1 lease holder can persist a signature;
- budget reaches the 90% alert threshold or unexpected usage appears;
- production data, keys, certificates or accounts enter scope;
- cleanup cannot be performed by the named owner.

## 11. Required owner approval addendum

A future approval must explicitly refer to this exact 40.17.26 revision and include:

- AWS account ID and Region;
- currency and total spend ceiling;
- dated calculator estimate/export;
- TTL expiry timestamp and timezone;
- hostname, DNS owner and non-proxy evidence;
- certificate custodian and Cloudflare operator;
- AWS operator, cleanup owner, backup and stop authority;
- nonce/idempotency store decision;
- exact API request and KMS Sign ceilings;
- Lambda timeout/memory/concurrency values;
- log retention and evidence retention;
- exact resource manifest and test attempt counts.

A general “continue”, “go ahead” or “kế tiếp” is not authorization to provision. Even a completed approval package does not authorize production rollout, real enrollment signing, D1 migration, route activation or deployment.

## 12. Current disposition

**40.17.26: MANIFEST TEMPLATE READY — PREFLIGHT BLOCKED — HOLD.**

- No AWS identity/preflight command was run.
- No AWS resource, IAM role/policy, KMS key, API, Lambda, S3 bucket, ACM certificate, budget alert or CloudTrail resource created or changed.
- No Cloudflare certificate, binding, Worker, DNS or secret changed.
- No D1 migration, application route, scheduler, code or deployment changed.
- No cost estimate/quote generated; no tests run or claimed.

## 13. Official references

- AWS Pricing Calculator: https://calculator.aws/ and guide https://docs.aws.amazon.com/pricing-calculator/latest/userguide/getting-started.html
- API Gateway pricing: https://aws.amazon.com/api-gateway/pricing/
- Lambda pricing: https://aws.amazon.com/lambda/pricing/
- KMS pricing: https://aws.amazon.com/kms/pricing/
- S3 pricing: https://aws.amazon.com/s3/pricing/
- CloudWatch pricing: https://aws.amazon.com/cloudwatch/pricing/
- CloudTrail pricing: https://aws.amazon.com/cloudtrail/pricing/
- API Gateway REST mTLS: https://docs.aws.amazon.com/apigateway/latest/developerguide/rest-api-mutual-tls.html
- Cloudflare Workers mTLS bindings: https://developers.cloudflare.com/workers/runtime-apis/bindings/mtls/
