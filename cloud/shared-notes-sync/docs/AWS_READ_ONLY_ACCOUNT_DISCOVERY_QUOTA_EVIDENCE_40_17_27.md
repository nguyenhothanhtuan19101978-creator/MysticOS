# Shared Notes Hub — AWS Read-only Account Discovery & Quota Evidence 40.17.27

- Status: **READ-ONLY RUNBOOK READY — EXECUTION NOT PERFORMED — ACCOUNT ACCESS NOT AUTHORIZED**
- Date: 2026-11-20
- Parent: `AWS_SANDBOX_PREFLIGHT_COSTED_EXECUTION_MANIFEST_40_17_26.md`
- Scope: define a minimal read-only discovery procedure; no AWS/Cloudflare calls or resource changes performed

## 1. Gate outcome

This gate prepares a bounded read-only evidence collection for the proposed disposable AWS broker proof.

**Current outcome: NOT EXECUTED / HOLD.** No AWS account credentials, profile, account ID, Region, or read-only access grant has been supplied. No AWS CLI command was run and no account state is claimed.

The runbook is deliberately limited to read operations. It does not authorize provisioning, policy changes, quota increases, budget creation, DNS edits, certificate operations, key operations, Worker changes or deployments.

Read-only API calls can still expose account identifiers, resource names, certificate metadata, network topology and audit metadata. Run them only under an approved account-access scope; sanitize output before sharing or committing.

## 2. Required authorization and execution environment

Before an operator runs this runbook, the account owner must approve:
- the exact AWS account and named AWS CLI profile/role;
- the selected Region(s) to inspect (prefer one proposed Region);
- the operator and evidence recipient;
- the read-only inspection window;
- whether existing resource inventory may be inspected (API Gateway, ACM, S3, IAM summary, CloudTrail, DNS);
- an approved location for raw evidence and a separate sanitized evidence package.

Use AWS CLI **version 2**. Do not paste credentials, session tokens, private keys or credential-process output into chat or GitHub. Do not use `--debug`, `--no-verify-ssl`, `--no-sign-request`, or a custom endpoint. Do not switch profiles implicitly.

The operator must explicitly set the intended profile and Region in each command or in a controlled shell session, then verify the caller identity before any other account inspection.

## 3. Read-only command pack

The following examples are templates. Replace placeholders only after approval. They are not executed by this document.

### 3.1 Verify CLI version and caller identity

PowerShell:

```powershell
aws --version
aws sts get-caller-identity --profile <APPROVED_PROFILE> --region <APPROVED_REGION> --output json --no-cli-pager
```

Record only the account ID, ARN, user ID, capture time, profile alias and Region in the sanitized evidence. Never publish environment variables or credential files.

**Hard stop:** if account ID, assumed role, or profile does not exactly match the approval addendum, stop immediately. Do not attempt to switch roles or accounts without owner approval.

### 3.2 Region availability and opt-in status

```powershell
aws ec2 describe-regions --all-regions --profile <APPROVED_PROFILE> --region <APPROVED_REGION> --output json --no-cli-pager
```

This is account/API discovery, not proof that every target service feature is available in the selected Region. Record the selected Region's opt-in status and separately validate the required service feature documentation.

### 3.3 Service Quotas discovery

First enumerate services integrated with Service Quotas:

```powershell
aws service-quotas list-services --profile <APPROVED_PROFILE> --region <APPROVED_REGION> --output json --no-cli-pager
```

Then query the approved service codes individually:

```powershell
aws service-quotas list-service-quotas --service-code apigateway --profile <APPROVED_PROFILE> --region <APPROVED_REGION> --output json --no-cli-pager
aws service-quotas list-service-quotas --service-code lambda --profile <APPROVED_PROFILE> --region <APPROVED_REGION> --output json --no-cli-pager
aws service-quotas list-service-quotas --service-code kms --profile <APPROVED_PROFILE> --region <APPROVED_REGION> --output json --no-cli-pager
aws service-quotas list-service-quotas --service-code s3 --profile <APPROVED_PROFILE> --region <APPROVED_REGION> --output json --no-cli-pager
aws service-quotas list-service-quotas --service-code acm --profile <APPROVED_PROFILE> --region <APPROVED_REGION> --output json --no-cli-pager
```

If a service code is not returned by `list-services`, mark it unsupported/not integrated for this query and consult the official service endpoints/quotas reference. Do not guess a service code or treat missing quota output as zero.

For the selected services, record only relevant quotas for:
- API Gateway REST APIs, Regional custom domains and account-level throttling where exposed;
- Lambda concurrent executions, function count and relevant deployment limits;
- KMS asymmetric keys and request throttling/quotas where exposed;
- S3 bucket limits relevant to the one private truststore bucket;
- ACM certificate and import/request limits relevant to the approved certificate type.

Service Quotas does not expose every service limit or every resource-level utilization value. Mark unavailable values as UNKNOWN and verify against the service's official endpoint/quota documentation. A quota default is not proof of the account's applied quota or available headroom.

### 3.4 Existing account inventory — only if separately approved

These calls inspect metadata only. Run only the subset explicitly authorized by the account owner.

API Gateway REST custom domains:

```powershell
aws apigateway get-domain-names --region <APPROVED_REGION> --profile <APPROVED_PROFILE> --output json --no-cli-pager
```

ACM certificates (metadata only; do not export or retrieve certificate/private key material):

```powershell
aws acm list-certificates --region <APPROVED_REGION> --profile <APPROVED_PROFILE> --output json --no-cli-pager
```

S3 bucket names (global account inventory; potentially sensitive):

```powershell
aws s3api list-buckets --profile <APPROVED_PROFILE> --output json --no-cli-pager
```

Existing CloudTrail trails:

```powershell
aws cloudtrail describe-trails --include-shadow-trails --region <APPROVED_REGION> --profile <APPROVED_PROFILE> --output json --no-cli-pager
```

Recent KMS management events (optional; limited time window and approved scope only):

```powershell
aws cloudtrail lookup-events --lookup-attributes AttributeKey=EventSource,AttributeValue=kms.amazonaws.com --max-results 10 --region <APPROVED_REGION> --profile <APPROVED_PROFILE> --output json --no-cli-pager
```

CloudTrail Event History lookup is not a substitute for confirming trail configuration, retention, organization coverage or all event categories. Do not query or export unrelated event history. CloudTrail LookupEvents is throttled; keep calls sparse.

DNS hosted-zone inventory is a separate privacy-sensitive permission scope. Do not enumerate Route 53 hosted zones unless the DNS owner specifically approves it. Cloudflare proxy mode cannot be established from AWS account discovery alone; obtain DNS owner confirmation and inspect the authoritative DNS/proxy configuration through the authorized DNS operator.

### 3.5 Optional identity/policy metadata

Do not inspect IAM policies or simulate permissions in this gate unless explicitly approved. If approved, limit inspection to the named proposed operator role and existing account-level guardrails. Never retrieve secret values, access keys, login profiles or private material.

## 4. Permission boundary for the read-only operator

Use an owner-approved role with only the read actions required for the selected checks. Example action families may include:
- `sts:GetCallerIdentity`;
- `ec2:DescribeRegions`;
- `servicequotas:ListServices`, `servicequotas:ListServiceQuotas`, and, only if required, `servicequotas:ListAWSDefaultServiceQuotas`;
- explicitly approved `apigateway:GET`, `acm:ListCertificates`, `s3:ListAllMyBuckets`, `cloudtrail:DescribeTrails`, and `cloudtrail:LookupEvents`.

This is an action-family checklist, not a ready-to-attach policy. The account owner/security administrator must validate exact IAM action names, resource-level support and conditions against current service authorization references. Avoid wildcard permissions. No `Create*`, `Put*`, `Update*`, `Delete*`, `ScheduleKeyDeletion`, `DisableKey`, `RequestServiceQuotaIncrease`, `AssumeRole` into an unapproved role, or billing-setting write action is allowed by this read-only gate.

If an operation returns AccessDenied, record the missing read action and stop that branch. Do not request broader permissions or change IAM as part of this gate.

## 5. Evidence register

Create a sanitized record with one row per evidence item:

| ID | Evidence | Required fields | Status |
|---|---|---|---|
| RO-01 | CLI/runtime | AWS CLI v2 version, OS, capture timestamp | NOT COLLECTED |
| RO-02 | Caller identity | Account ID, caller ARN, profile alias, Region | NOT COLLECTED |
| RO-03 | Region state | Selected Region, opt-in status | NOT COLLECTED |
| RO-04 | Service availability | Required service features and official reference | NOT COLLECTED |
| RO-05 | Quotas | Service code, quota name/code, applied/default value, unit, scope, capture time | NOT COLLECTED |
| RO-06 | API Gateway inventory | Only approved domain/API metadata; redact unrelated names | NOT COLLECTED |
| RO-07 | ACM inventory | Certificate ARN/status/type/domain metadata only if approved | NOT COLLECTED |
| RO-08 | S3 inventory | Bucket count/names only if approved; avoid unrelated metadata | NOT COLLECTED |
| RO-09 | Audit configuration | Existing trail reference, event coverage, retention evidence | NOT COLLECTED |
| RO-10 | DNS/proxy confirmation | Written DNS-owner confirmation; source and timestamp | NOT COLLECTED |
| RO-11 | Access gaps | AccessDenied operations and unavailable data; no credential details | NOT COLLECTED |
| RO-12 | Operator attestation | Operator, approver, scope, start/end time | NOT COLLECTED |

Keep raw command output in the owner's approved secure evidence location. Do not commit raw account inventory, ARNs, account identifiers, certificate domains, trail contents or resource names to the public repository. Commit only sanitized findings after review and explicit authorization.

## 6. Evidence interpretation rules

- **Not returned** does not mean **does not exist** unless the API scope and permissions are proven complete.
- **AccessDenied** means unknown, not absent.
- A quota default does not prove applied quota, utilization or remaining headroom.
- A service appearing in Service Quotas does not prove a particular feature is supported in the selected Region.
- A successful `DescribeRegions` response does not prove API Gateway mTLS, ACM certificate eligibility or KMS key configuration is available for the exact design.
- An empty API Gateway/ACM/S3 list is scoped to the command, account, Region/global semantics and permissions; do not overgeneralize.
- CloudTrail Event History visibility does not prove long-term trail delivery or retention.
- AWS cannot independently prove the Cloudflare DNS proxy toggle or Worker mTLS binding state; require the authorized DNS/Cloudflare operator's evidence.
- No read-only result authorizes provisioning.

## 7. Pass criteria for 40.17.27

The gate may be marked **READ-ONLY EVIDENCE COMPLETE** only if:
1. Caller identity matches the owner-approved account and role.
2. The target Region is selected and its opt-in state is known.
3. Required service feature support is verified from current official documentation.
4. Relevant applied quotas and defaults are recorded; unavailable values are explicitly marked UNKNOWN.
5. Existing resource inventory is collected only to the approved extent.
6. CloudTrail coverage/retention evidence is sufficient or the gap is explicitly recorded.
7. DNS owner separately confirms hostname and non-proxied origin.
8. All evidence is sanitized and reviewed by the owner.
9. No write operation was performed.

This result is only a prerequisite for final cost calculation and execution-manifest completion. It does not authorize creating AWS resources.

## 8. Stop conditions

Stop immediately if:
- caller identity or Region differs from approval;
- the operator is using an administrator/root profile when a scoped read-only role was required;
- any command requires a write action;
- a permission error tempts expansion beyond the approved read-only scope;
- resource inventory reveals production trust, production keys or real enrollment data in the proposed scope;
- required quotas/features remain unknown;
- account boundary, DNS proxy state, audit retention or cost inputs cannot be verified;
- sensitive values appear in output or logs;
- any resource change is proposed.

## 9. Current disposition

**40.17.27: RUNBOOK READY — NOT EXECUTED — HOLD FOR ACCOUNT-OWNER APPROVAL.**

- No AWS CLI command executed.
- No AWS credentials or profile accessed.
- No account identity, Region, quota or resource inventory retrieved.
- No AWS or Cloudflare resource created/changed.
- No IAM permissions, budget alerts, quota increases, DNS, certificates, keys, routes, migrations or deployments changed.
- No tests run or claimed.

## 10. Official references

- AWS STS GetCallerIdentity: https://docs.aws.amazon.com/STS/latest/APIReference/API_GetCallerIdentity.html
- AWS CLI describe-regions: https://docs.aws.amazon.com/cli/latest/reference/ec2/describe-regions.html
- Service Quotas CLI list-services: https://docs.aws.amazon.com/cli/latest/reference/service-quotas/list-services.html
- Service Quotas CLI list-service-quotas: https://docs.aws.amazon.com/cli/latest/reference/service-quotas/list-service-quotas.html
- AWS service quotas overview and Region-specific behavior: https://docs.aws.amazon.com/general/latest/gr/aws_service_limits.html
- Viewing applied/default quotas: https://docs.aws.amazon.com/servicequotas/latest/userguide/gs-request-quota.html
- CloudTrail recent management event lookup: https://docs.aws.amazon.com/awscloudtrail/latest/userguide/view-cloudtrail-events-cli.html
- API Gateway REST API CLI: https://docs.aws.amazon.com/cli/latest/reference/apigateway/get-domain-names.html
- ACM list-certificates: https://docs.aws.amazon.com/cli/latest/reference/acm/list-certificates.html
- S3 list-buckets: https://docs.aws.amazon.com/cli/latest/reference/s3api/list-buckets.html
- CloudTrail describe-trails: https://docs.aws.amazon.com/cli/latest/reference/cloudtrail/describe-trails.html
