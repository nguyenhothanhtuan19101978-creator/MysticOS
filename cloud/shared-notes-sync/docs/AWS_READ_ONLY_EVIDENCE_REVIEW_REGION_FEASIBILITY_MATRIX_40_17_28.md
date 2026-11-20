# Shared Notes Hub — AWS Read-only Evidence Review & Region Feasibility Matrix 40.17.28

- Status: **REVIEW FRAMEWORK READY — EVIDENCE NOT SUPPLIED — REGION FEASIBILITY BLOCKED**
- Date: 2026-11-20
- Parent: `AWS_READ_ONLY_ACCOUNT_DISCOVERY_QUOTA_EVIDENCE_40_17_27.md`
- Scope: offline review framework and public-documentation cross-check only; no AWS/Cloudflare account access or resource changes

## 1. Gate decision

**40.17.28 outcome: BLOCKED / HOLD.**

The 40.17.27 read-only runbook has not been executed. No approved AWS account identity, candidate Region, applied quotas, resource inventory, DNS-owner confirmation, or CloudTrail evidence is available in this repository context. Therefore this gate cannot claim that any account or Region is feasible.

This document defines how to review sanitized evidence once the account owner/operator supplies it. It does not authorize AWS CLI execution, IAM changes, quota-increase requests, cost-bearing resources, Cloudflare changes, certificate operations, DNS edits, routes, migrations, or deployment.

## 2. Evidence intake and provenance

Accept only a sanitized evidence bundle collected under the 40.17.27 approval boundary. Each item must include:
- evidence ID from 40.17.27 (RO-01 through RO-12);
- account alias and masked account identifier where practical;
- exact Region and capture timestamp with timezone;
- command/API or console page used, operator role, and result status;
- whether value is applied, default, observed utilization, unavailable, or owner attestation;
- reviewer and review timestamp.

Do not commit raw account inventory, full ARNs, unrelated resource names, certificates, private keys, credentials, session tokens, raw CloudTrail event payloads, or sensitive DNS details. Keep raw evidence in the owner's approved secure location.

Evidence classifications:
- **VERIFIED** — direct, timestamped evidence from the approved account/scope.
- **OWNER ATTESTED** — written confirmation by the responsible account/DNS/Cloudflare owner.
- **PUBLIC DOC** — AWS public documentation only; not proof of account state.
- **UNKNOWN** — missing, denied, stale, ambiguous, or outside the approved scope.
- **FAIL** — direct evidence contradicts a mandatory design invariant.

AccessDenied, missing output, unsupported Service Quotas integration, and stale evidence must be recorded as UNKNOWN, not interpreted as absence or zero.

## 3. Region feasibility matrix

Complete one row per candidate Region. No Region is preselected by this document.

| Gate | Required evidence | PASS condition | Current |
|---|---|---|---|
| Account boundary | RO-02 + owner confirmation | Exact dedicated sandbox account and approved role match | UNKNOWN |
| Region enabled | RO-03 | Candidate Region is enabled/opted-in for account | UNKNOWN |
| API Gateway REST + Regional custom domain | RO-04 + current AWS docs | Required REST API and Regional domain feature supported in Region | UNKNOWN |
| API Gateway mTLS | RO-04 + feature-specific documentation | Regional custom domain mTLS supported and compatible with REST API | UNKNOWN |
| ACM server certificate | RO-04 | Approved certificate type is eligible and co-located as required | UNKNOWN |
| Lambda authorizer and broker | RO-04 + RO-05 | Required runtime/limits available; no quota increase required for bounded proof | UNKNOWN |
| KMS asymmetric signing | RO-04 + RO-05 | ECC_NIST_P256 SIGN_VERIFY and ECDSA_SHA_256 supported in Region | UNKNOWN |
| S3 truststore | RO-04 + RO-05 | Private bucket/object and required truststore integration supported | UNKNOWN |
| Applied quota/headroom | RO-05 | Applied values and current utilization leave sufficient headroom | UNKNOWN |
| Audit evidence | RO-09 | KMS signing events are captured and retained for proof window | UNKNOWN |
| DNS/origin | RO-10 | Owner confirms dedicated hostname and DNS-only/non-proxied origin | UNKNOWN |
| Cloudflare mTLS binding | Separate operator evidence | Dedicated test Worker binding and certificate custody approved | UNKNOWN |
| Cost and TTL | Owner-approved estimate | Region-specific estimate stays within hard owner ceiling and TTL | UNKNOWN |
| Cleanup readiness | RO-12 + cleanup owner attestation | Named operator can disable ingress and remove all proof resources | UNKNOWN |

A Region is **FEASIBLE FOR APPROVAL REVIEW** only when every mandatory row is VERIFIED or OWNER ATTESTED, no row is FAIL, and cost/cleanup approvals are complete. Any UNKNOWN mandatory row keeps the Region BLOCKED. Public documentation alone cannot upgrade an account-specific row to PASS.

## 4. Service Quotas interpretation and correction

For every required quota, collect both:
1. the account's applied quota value, where exposed; and
2. the AWS default quota value.

The 40.17.27 command pack should be supplemented, when approved, with the read-only default-quota call for each service:

```powershell
aws service-quotas list-aws-default-service-quotas --service-code apigateway --profile <APPROVED_PROFILE> --region <APPROVED_REGION> --output json --no-cli-pager
aws service-quotas list-aws-default-service-quotas --service-code lambda --profile <APPROVED_PROFILE> --region <APPROVED_REGION> --output json --no-cli-pager
aws service-quotas list-aws-default-service-quotas --service-code kms --profile <APPROVED_PROFILE> --region <APPROVED_REGION> --output json --no-cli-pager
aws service-quotas list-aws-default-service-quotas --service-code s3 --profile <APPROVED_PROFILE> --region <APPROVED_REGION> --output json --no-cli-pager
aws service-quotas list-aws-default-service-quotas --service-code acm --profile <APPROVED_PROFILE> --region <APPROVED_REGION> --output json --no-cli-pager
```

These are command templates only; not executed. A default value is not the applied account quota. AWS documents that an account's actual quota may be lower than the default, and applied quota/utilization may be unavailable for some quotas. Mark unavailable values UNKNOWN and do not infer headroom. Do not request quota increases under this gate.

For this one-route, low-volume proof, record only quotas that could actually constrain the approved resource count or request volume. Do not treat large account-wide throughput quotas as a reason to increase limits.

## 5. Public-documentation cross-check (not account evidence)

The reviewer should verify current AWS documentation at the time the actual Region is selected:

- AWS Service Quotas distinguishes default and applied quotas; actual account values can be lower than defaults. See AWS General Reference and Service Quotas user guide.
- API Gateway REST API quotas include Regional custom domain and REST API resource limits; account-level throttling is Region-scoped. Confirm the exact quota applicable to the intended REST API, not a neighboring HTTP API quota page.
- API Gateway Regional custom domain/mTLS requirements must be checked against the REST API mTLS documentation. Do not substitute HTTP API feature documentation for REST API behavior.
- ACM certificate type, Region, and domain validation constraints must be confirmed for the chosen custom domain.
- KMS key spec, key usage, signing algorithm and regional availability must be checked for the selected Region.

Public docs validate product capability only. They do not establish account opt-in, account quota, available capacity, billing configuration, permissions, DNS ownership, or existing resource state.

## 6. Decision rules

### PASS — candidate Region ready for costed approval
All mandatory rows are VERIFIED/OWNER ATTESTED; service feature compatibility is confirmed; no quota increase is needed; DNS/proxy and certificate custody are approved; audit and cleanup are viable. Proceed only to the next documentation gate for a dated Region-specific cost model and owner sign-off.

### CONDITIONAL — bounded evidence gap
Only non-critical optional inventory is unknown, and the owner/security reviewer explicitly accepts the gap in writing. Mandatory account, feature, quota, DNS, cost and cleanup evidence may not be waived.

### BLOCKED
Any mandatory item is unknown/denied/stale; account is not an isolated sandbox; production resources or trust enter scope; required feature is unsupported; applied quota/headroom is inadequate; DNS proxy state is unresolved; audit evidence is insufficient; cost exceeds ceiling; or cleanup ownership is missing.

A BLOCKED result cannot be changed by assuming defaults, switching account/Region, requesting broader permissions, increasing quotas, or provisioning a test resource to discover capability.

## 7. Review worksheet

| Field | Value |
|---|---|
| Candidate Region | NOT PROVIDED |
| Account evidence ID | NOT COLLECTED |
| Feature compatibility | UNKNOWN |
| Applied quotas | UNKNOWN |
| Default quotas | UNKNOWN |
| Quota headroom | UNKNOWN |
| DNS/proxy owner attestation | NOT PROVIDED |
| Certificate custodian | NOT PROVIDED |
| Audit coverage | UNKNOWN |
| Region-specific estimate | NOT CALCULATED |
| Cleanup owner | NOT PROVIDED |
| Reviewer / date | NOT ASSIGNED |
| Final disposition | **BLOCKED / HOLD** |

## 8. Stop conditions

Stop review and retain BLOCKED if:
- evidence is from the wrong account, role, Region, or time window;
- a quota value is default-only or utilization is unavailable where headroom is required;
- API Gateway HTTP API documentation is used as proof for REST API behavior;
- the selected Region lacks a required feature;
- the DNS origin's Cloudflare proxy state cannot be independently attested;
- certificate/private-key custody is unclear;
- CloudTrail coverage or retention cannot prove the required KMS operation;
- any estimate exceeds or cannot be bounded by the approved spend ceiling;
- evidence contains secrets or unrelated account inventory.

## 9. Current disposition and next gate

**40.17.28: REVIEW FRAMEWORK READY — NO ACCOUNT EVIDENCE — NO REGION SELECTED — BLOCKED.**

No AWS command was executed. No AWS account was accessed. No quota, resource, Region, DNS or CloudTrail state was retrieved. No AWS or Cloudflare resources, credentials, certificates, keys, policies, routes, migrations, schedules or deployments were created or changed.

Proposed next gate: **40.17.29 — Candidate Region Evidence Intake & Feasibility Decision**, only after the owner supplies the sanitized RO-01–RO-12 evidence bundle and the candidate Region.

## 10. References

- AWS General Reference — AWS service quotas: https://docs.aws.amazon.com/general/latest/gr/aws_service_limits.html
- AWS Service Quotas — What is Service Quotas?: https://docs.aws.amazon.com/servicequotas/latest/userguide/intro.html
- AWS Service Quotas — Viewing service quotas: https://docs.aws.amazon.com/servicequotas/latest/userguide/gs-request-quota.html
- Amazon API Gateway — REST API quotas: https://docs.aws.amazon.com/apigateway/latest/developerguide/api-gateway-execution-service-limits-table.html
- Amazon API Gateway — API Gateway quotas: https://docs.aws.amazon.com/apigateway/latest/developerguide/limits.html
- AWS General Reference — API Gateway endpoints and quotas: https://docs.aws.amazon.com/general/latest/gr/apigateway.html
