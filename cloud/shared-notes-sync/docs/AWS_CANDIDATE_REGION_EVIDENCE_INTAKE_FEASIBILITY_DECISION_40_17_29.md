# Shared Notes Hub — AWS Candidate Region Evidence Intake & Feasibility Decision 40.17.29

- Status: **INTAKE PACKAGE READY — NO OWNER EVIDENCE RECEIVED — BLOCKED**
- Date: 2026-11-20
- Parent: `AWS_READ_ONLY_EVIDENCE_REVIEW_REGION_FEASIBILITY_MATRIX_40_17_28.md`
- Scope: define a controlled evidence handoff and decision record; no AWS/Cloudflare account access or resource changes

## 1. Decision

**40.17.29: BLOCKED — no candidate Region or sanitized account evidence supplied.**

The repository contains the 40.17.27 read-only runbook and 40.17.28 review matrix, but no executed RO-01–RO-12 evidence package. No AWS account identity, candidate Region, applied quota, utilization, DNS-owner attestation, certificate custody, audit configuration, or cost approval is established.

This gate does not execute read-only commands on the user's behalf. It does not authorize credentials sharing, account access, IAM changes, quota increases, provisioning, Cloudflare changes, DNS/certificate operations, application routes, migrations, schedules or deployment.

## 2. Minimal intake required to begin a decision

The account owner/operator should provide a sanitized evidence package containing:

| Evidence | Minimum accepted content | Current |
|---|---|---|
| RO-01 CLI/runtime | AWS CLI v2 version, capture time, OS | NOT RECEIVED |
| RO-02 caller identity | Masked account reference, approved role ARN alias, confirmation it matches owner approval | NOT RECEIVED |
| RO-03 Region state | One proposed Region and enabled/opt-in state | NOT RECEIVED |
| RO-04 feature support | Current official evidence for REST API Regional custom domain mTLS, ACM, Lambda, KMS and S3 in that Region | NOT RECEIVED |
| RO-05 quotas | Applied quota, default quota, utilization/headroom, scope, unit, capture time; unavailable values marked UNKNOWN | NOT RECEIVED |
| RO-06 API Gateway inventory | Only approved scoped metadata, or explicit NOT INSPECTED | NOT RECEIVED |
| RO-07 ACM inventory | Only approved certificate metadata, or explicit NOT INSPECTED | NOT RECEIVED |
| RO-08 S3 inventory | Only approved bucket metadata, or explicit NOT INSPECTED | NOT RECEIVED |
| RO-09 audit | Trail coverage, KMS event capture, retention and evidence source | NOT RECEIVED |
| RO-10 DNS/origin | DNS owner attestation of hostname ownership and non-proxied origin | NOT RECEIVED |
| RO-11 access gaps | AccessDenied/unavailable operations; no credential material | NOT RECEIVED |
| RO-12 operator attestation | Operator, approver, scope, capture window and evidence integrity | NOT RECEIVED |

RO-06 through RO-08 are optional inventory checks under the owner's explicit scope. An explicit NOT INSPECTED is acceptable if the decision does not rely on absence of existing resources. Do not expand permissions to fill optional gaps.

Never provide access keys, session tokens, passwords, private keys, PEM contents, certificate private material, credential files, or raw unredacted CloudTrail events. Do not commit raw account identifiers, ARNs, resource names or domain inventory to this repository.

## 3. Quota evidence normalization

For every quota relevant to the proposed single-route, low-volume proof, record these fields separately:

| Field | Meaning |
|---|---|
| Service / quota name / quota code | Exact Service Quotas identity |
| Region / scope | Region, account, or resource scope |
| Default value | AWS published default |
| Applied value | Actual account/resource quota when available |
| Utilization | Current observed utilization, when available |
| Headroom | Applied value minus observed use, only if both values are known and comparable |
| Adjustable | Whether AWS allows increase at this scope |
| Evidence timestamp | When queried |
| Decision | PASS / UNKNOWN / FAIL |

Do not derive applied quota from default quota. If applied value or utilization is unavailable, record UNKNOWN and use the relevant AWS Support/account-owner evidence path; do not request a quota increase in this gate. AWS explicitly notes that actual account quota may be below the default, and that some applied values/utilization may be unavailable.

### Approved read-only CLI supplement

If, and only if, the account owner has authorized the exact profile and Region under 40.17.27, the operator may retrieve default quota values in addition to applied quota values:

```powershell
aws service-quotas list-aws-default-service-quotas --service-code apigateway --profile <APPROVED_PROFILE> --region <APPROVED_REGION> --output json --no-cli-pager
aws service-quotas list-aws-default-service-quotas --service-code lambda --profile <APPROVED_PROFILE> --region <APPROVED_REGION> --output json --no-cli-pager
aws service-quotas list-aws-default-service-quotas --service-code kms --profile <APPROVED_PROFILE> --region <APPROVED_REGION> --output json --no-cli-pager
aws service-quotas list-aws-default-service-quotas --service-code s3 --profile <APPROVED_PROFILE> --region <APPROVED_REGION> --output json --no-cli-pager
aws service-quotas list-aws-default-service-quotas --service-code acm --profile <APPROVED_PROFILE> --region <APPROVED_REGION> --output json --no-cli-pager
```

These are templates, not executed commands. The operator must verify service codes and API availability, retain output in the approved secure evidence location, and submit only sanitized findings.

## 4. Candidate Region decision table

No default Region is selected. Evaluate exactly the owner-nominated candidate:

| Criterion | Required decision evidence | Decision |
|---|---|---|
| Account is isolated non-production sandbox | RO-02 + owner confirmation | UNKNOWN |
| Candidate Region enabled | RO-03 | UNKNOWN |
| API Gateway REST Regional custom domain + mTLS | RO-04, REST-specific docs | UNKNOWN |
| ACM certificate type/Region eligibility | RO-04 | UNKNOWN |
| Lambda runtime and bounded concurrency | RO-04 + RO-05 | UNKNOWN |
| KMS ECC_NIST_P256 / SIGN_VERIFY / ECDSA_SHA_256 | RO-04 + RO-05 | UNKNOWN |
| S3 truststore integration | RO-04 + RO-05 | UNKNOWN |
| Applied quota and sufficient headroom | RO-05 | UNKNOWN |
| KMS CloudTrail evidence and retention | RO-09 | UNKNOWN |
| Dedicated DNS hostname, non-proxied origin | RO-10 | UNKNOWN |
| Certificate custody and Cloudflare operator | Owner attestation | UNKNOWN |
| Region-specific cost below approved ceiling | Approved cost worksheet | UNKNOWN |
| Cleanup owner and rollback readiness | RO-12 + owner attestation | UNKNOWN |

Decision rule:
- **FEASIBLE FOR COST REVIEW**: every mandatory criterion is VERIFIED or OWNER ATTESTED, no FAIL, and enough information exists for a dated Region-specific cost estimate.
- **BLOCKED**: any mandatory criterion is UNKNOWN, FAIL, stale, or outside the approved evidence scope.
- **NOT FEASIBLE**: direct evidence shows a required feature is unavailable or a mandatory security/cost/cleanup invariant cannot be met.

No candidate Region can be marked feasible based solely on public documentation or assumed defaults.

## 5. Architecture-specific checks

The selected path remains Cloudflare Worker mTLS binding → API Gateway REST API Regional custom domain mTLS → REQUEST Lambda authorizer → one narrow signer Lambda → one AWS KMS asymmetric P-256 key.

The Region reviewer must verify the REST API path, not substitute HTTP API documentation. AWS's REST API mTLS documentation requires a Regional custom domain with TLS 1.2 and states that API Gateway does not verify certificate revocation. Therefore the previously designed authorizer-side certificate allowlist/revocation check and truststore rotation/break-glass process remain mandatory; mTLS handshake success alone is not a complete revocation control.

No feature compatibility claim should be inferred for an unselected Region. Verify the current official documentation again when a candidate Region is supplied.

## 6. Cost decision inputs

Do not calculate or invent a total until the owner provides:
- Region and currency;
- approved absolute TTL;
- API request ceiling and expected request count;
- Lambda memory, duration and concurrency bounds;
- KMS Sign operation ceiling;
- log retention and expected log volume;
- truststore storage/requests;
- ACM certificate type;
- optional nonce/idempotency store decision;
- DNS and data transfer assumptions;
- contingency and hard spend ceiling.

Budget alerts are notifications, not hard spending caps. The execution gate must separately enforce operational limits and cleanup ownership.

## 7. Final decision record

| Field | Current value |
|---|---|
| Candidate Region | NOT PROVIDED |
| Account boundary | NOT VERIFIED |
| RO-01–RO-12 | NOT RECEIVED |
| Applied quota evidence | UNKNOWN |
| Default quota evidence | UNKNOWN |
| Service feature support | PUBLIC DOC ONLY; ACCOUNT/REGION NOT VERIFIED |
| DNS/proxy attestation | NOT PROVIDED |
| Certificate custodian | NOT PROVIDED |
| Audit coverage | UNKNOWN |
| Region-specific estimate | NOT CALCULATED |
| Spend ceiling / TTL | NOT APPROVED |
| Cleanup owner | NOT PROVIDED |
| Final disposition | **BLOCKED / HOLD** |

## 8. Next action

Supply the sanitized RO-01–RO-12 evidence bundle and the single candidate Region through the approved evidence channel. The reviewer can then complete this decision record and either mark the candidate feasible for cost review or document the specific blockers.

Proposed next gate after evidence intake: **40.17.30 — Region-specific Cost Model & Execution Approval Delta**. This remains documentation-only until the account owner separately approves any cloud operation.

## 9. Current safety statement

No AWS CLI command was executed. No AWS account was accessed. No credentials or account state were retrieved. No AWS/Cloudflare resource, certificate, key, IAM policy, DNS record, route, migration, schedule, or deployment was created or changed.

## 10. References

- AWS Service Quotas — terminology and applied/default quota concepts: https://docs.aws.amazon.com/servicequotas/latest/userguide/intro.html
- AWS Service Quotas — viewing applied and default quotas; actual account quota may be lower than default: https://docs.aws.amazon.com/servicequotas/latest/userguide/gs-request-quota.html
- AWS General Reference — AWS service quotas: https://docs.aws.amazon.com/general/latest/gr/aws_service_limits.html
- Amazon API Gateway — REST API quotas: https://docs.aws.amazon.com/apigateway/latest/developerguide/api-gateway-execution-service-limits-table.html
- Amazon API Gateway — REST API mutual TLS: https://docs.aws.amazon.com/apigateway/latest/developerguide/rest-api-mutual-tls.html
