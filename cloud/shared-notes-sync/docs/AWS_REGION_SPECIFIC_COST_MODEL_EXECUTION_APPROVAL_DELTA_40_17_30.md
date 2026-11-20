# Shared Notes Hub — AWS Region-specific Cost Model & Execution Approval Delta 40.17.30

- Status: **COST MODEL FRAMEWORK READY — REGION / USAGE / OWNER CEILING NOT PROVIDED — BLOCKED**
- Date: 2026-11-20
- Parent: `AWS_CANDIDATE_REGION_EVIDENCE_INTAKE_FEASIBILITY_DECISION_40_17_29.md`
- Scope: offline pricing research, cost equations, approval delta and stop conditions; no account access, billing API, AWS CLI, or resource changes

## 1. Gate decision

**40.17.30: BLOCKED / HOLD — no candidate Region, RO-01–RO-12 evidence, workload envelope, or owner-approved spend ceiling has been supplied.**

This gate establishes a reproducible model, not a numeric estimate. AWS prices vary by Region and service configuration; without a nominated Region and bounded usage, a numeric total would be fabricated. Public pricing pages are reference inputs only and do not prove account eligibility, applied quotas, discounts, Free Tier eligibility, tax, or actual bill.

No AWS Pricing Calculator estimate was generated because the Region and usage inputs are absent. The next estimate must be created with the exact nominated Region and owner-approved usage assumptions.

## 2. Architecture and costing boundary

Cost only the previously bounded disposable proof candidate:

Cloudflare Worker dedicated mTLS certificate binding → API Gateway **REST API** Regional custom domain with mTLS → REQUEST Lambda authorizer → one narrow signer Lambda → one AWS KMS asymmetric P-256 signing key; private S3 truststore object; CloudWatch Logs and CloudTrail evidence.

Include these possible cost dimensions:
- API Gateway REST API requests, response data transfer, custom domain-related charge if applicable, and any cache (cache is not in the baseline).
- Lambda authorizer and signer invocations, duration, configured memory/architecture, and any provisioned concurrency (baseline: none).
- KMS asymmetric key-hours and asymmetric Sign API requests.
- S3 truststore storage, PUT/GET requests, lifecycle/retention, and any applicable data transfer or encryption request costs.
- CloudWatch Logs ingestion, storage/retention, queries, metrics, alarms and optional tracing.
- CloudTrail event delivery, data events if enabled, additional copies, CloudTrail Lake only if separately approved.
- ACM certificate costs according to the exact certificate type; integrated non-exportable public certificates versus exportable public certificates must not be conflated.
- Internet egress and any ancillary network service actually introduced.
- Taxes, support, currency conversion and applicable discounts as separately identified items.

Explicitly excluded from baseline unless a later approved design adds them: NAT Gateway, VPC endpoints, EC2, load balancers, CloudHSM, private CA, DynamoDB nonce ledger, CloudTrail Lake, API Gateway cache, Lambda provisioned concurrency, cross-Region replication, and production traffic. If introduced, each requires a separate line item and approval.

## 3. Region-specific pricing model

Create one row per selected Region and pricing dimension. Use AWS Pricing Calculator and the linked service pricing page on the same review date. Record USD and billing currency separately; note taxes and discounts rather than silently netting them.

| Component | Cost driver / model input | Calculation structure | Current input |
|---|---|---|---|
| API Gateway REST | Monthly requests by tier; payload bytes out; custom domain configuration | Request-tier charges + billable data transfer + applicable domain charges | UNKNOWN |
| Lambda authorizer | Invocations; memory GB; average billed duration; architecture; ephemeral storage if used | Requests charge + GB-seconds × Regional rate + applicable extras | UNKNOWN |
| Lambda signer | Same as authorizer, separately measured; retries and timeout attempts included | Requests charge + GB-seconds × Regional rate + applicable extras | UNKNOWN |
| KMS asymmetric key | Number of customer-managed keys × active key-hours | Key-hours × Regional key rate | 1 candidate key, Region/rate UNKNOWN |
| KMS Sign | Count of billable Sign requests; asymmetric key request treatment | Billable asymmetric requests × applicable Regional request rate | UNKNOWN |
| S3 truststore | Average stored GB-month; PUT/GET/LIST requests; retrieval; transfer; optional SSE-KMS calls | Storage + request classes + transfer + any KMS calls | UNKNOWN |
| CloudWatch Logs | Ingested GB; retained GB-month; query scan GB; metrics/alarms | Ingestion + storage + query + metric/alarm charges | UNKNOWN |
| CloudTrail | Management/data/network events; additional copies; destination and retention | Event delivery + optional Lake ingest/retention/query + S3/Logs | UNKNOWN |
| ACM | Certificate class, FQDN/SAN/wildcard count, export choice, renewals | Integrated certificate may be no-charge; exportable certificate issuance/renewal/API charges if selected | UNKNOWN |
| Data transfer | Egress GB by service, destination and Region; cross-AZ/cross-Region paths | Applicable service/transfer rates × measured GB | UNKNOWN |
| Other | Only services explicitly added to the approved design | Individually itemized | NOT IN BASELINE |

### 3.1 Formula sheet

Use these variables only after they are owner-approved:

- (R_{api}): monthly REST API requests; (B_{out}): billable response/data-transfer GB.
- (N_a, N_s): authorizer and signer invocation counts, including retries/timeouts.
- (M_a, M_s): configured memory in GB; (D_a, D_s): average billed duration in seconds.
- (K_h): customer-managed KMS key-hours; (N_{sign}): asymmetric KMS Sign operations.
- (S_{gbm}): average S3 GB-month; (N_{put}, N_{get}): request counts.
- (L_{in}, L_{store}, L_{scan}): CloudWatch Logs ingest, retained and scanned GB.
- (E_{ct}): CloudTrail billable event counts by event class; (X_{out}): billable egress GB.

Then:

```text
Lambda compute GB-seconds = (N_a × M_a × D_a) + (N_s × M_s × D_s)

Lambda cost = request charges + compute GB-second charges
              + separately applicable ephemeral-storage / provisioned-concurrency charges

KMS cost = K_h × Regional key-hour rate
           + N_sign × Regional asymmetric Sign request rate

S3 cost = storage GB-month charges + PUT/GET/LIST request charges
          + retrieval / transfer / encryption request charges, where applicable

Observability cost = CloudWatch Logs ingest + retained storage + query scan
                     + selected metrics/alarms/traces
                     + CloudTrail event delivery / optional Lake charges

Total proof cost = API Gateway + Lambda + KMS + S3 + observability
                   + ACM (if billable certificate type selected)
                   + data transfer + approved ancillary services + taxes
```

Do not subtract Free Tier or promotional credits in the approval baseline unless the account owner confirms eligibility, remaining allowance, expiry and cross-service aggregation. Show gross list-price estimate and any eligible credits as a separate sensitivity, not as guaranteed savings.

### 3.2 Usage scenarios

Do not invent low/base/high numerical quantities. Populate all three columns from the approved test plan:

| Input | Low | Expected | Upper bound |
|---|---:|---:|---:|
| API requests | NOT PROVIDED | NOT PROVIDED | NOT PROVIDED |
| Sign operations | NOT PROVIDED | NOT PROVIDED | NOT PROVIDED |
| Authorizer invocations | NOT PROVIDED | NOT PROVIDED | NOT PROVIDED |
| Lambda billed duration / memory | NOT PROVIDED | NOT PROVIDED | NOT PROVIDED |
| Response bytes / egress | NOT PROVIDED | NOT PROVIDED | NOT PROVIDED |
| S3 storage / requests | NOT PROVIDED | NOT PROVIDED | NOT PROVIDED |
| Logs ingest / retention / queries | NOT PROVIDED | NOT PROVIDED | NOT PROVIDED |
| CloudTrail event classes / volume | NOT PROVIDED | NOT PROVIDED | NOT PROVIDED |
| Proof TTL / active key-hours | NOT PROVIDED | NOT PROVIDED | NOT PROVIDED |

Upper-bound scenario must include retry amplification, failed requests, timeouts, abuse/throttling tests, log verbosity and cleanup delay. It must be bounded by explicit request and concurrency limits, not by an assumed average.

## 4. Pricing facts to carry into the estimate

These are public list-price facts or pricing rules observed on 2026-11-20; verify again at estimate time and use the selected Region's price:

1. **KMS key storage:** AWS currently lists $1 per customer-created KMS key per month, prorated hourly. The KMS free tier of 20,000 requests/month excludes requests such as Sign that reference asymmetric keys. Therefore the P-256 asymmetric Sign path must not assume its Sign calls are free. See [AWS KMS pricing](https://aws.amazon.com/kms/pricing/). 
2. **Lambda:** priced by request count and execution duration/GB-seconds, with memory affecting duration cost; architecture and Region affect the rate. Model authorizer and signer independently. See [AWS Lambda pricing](https://aws.amazon.com/lambda/pricing/).
3. **API Gateway:** REST API request and data transfer pricing must be estimated for the selected Region and expected request tier. Do not use HTTP API pricing as a proxy for REST API. See [API Gateway pricing](https://aws.amazon.com/api-gateway/pricing/).
4. **S3:** storage, request and transfer dimensions apply; internet transfer-out rules have shared-service aggregation and exceptions. Use the S3 pricing page and selected Region rather than a generic per-GB assumption. See [S3 pricing](https://aws.amazon.com/s3/pricing/).
5. **CloudWatch:** Logs ingestion, archive storage, queries and selected monitoring features are separate dimensions; prices vary by Region. See [CloudWatch pricing](https://aws.amazon.com/cloudwatch/pricing/).
6. **CloudTrail:** management event first-copy treatment differs from additional copies and data/network activity events; CloudTrail Lake adds ingestion, retention and query costs. Do not enable Lake by default. See [CloudTrail pricing](https://aws.amazon.com/cloudtrail/pricing/).
7. **ACM:** public certificates used exclusively with ACM-integrated services such as API Gateway are free under the standard non-exportable model. Exportable public certificates have separate issuance/renewal pricing; AWS announced a 198-day exportable certificate price of $7 per FQDN and $79 per wildcard name in February 2026. Confirm the selected certificate class and current price. See [ACM pricing](https://aws.amazon.com/certificate-manager/pricing/) and [ACM 2026 pricing update](https://aws.amazon.com/about-aws/whats-new/2026/02/aws-certificate-manager-updates-default/).
8. **Data transfer:** AWS documents a 100 GB/month internet data-transfer-out allowance aggregated across eligible AWS services and Regions, with exceptions including China and GovCloud. Do not assume it applies to every account/service/Region or count it twice. See [EC2 data transfer pricing notes](https://aws.amazon.com/ec2/pricing/on-demand/).

The figures above are not a quote, not a candidate Region estimate and not an authorization to incur charges.

## 5. Cost guardrails and approval mechanics

The cost model must be paired with enforceable operational bounds:

- One nominated sandbox account and one nominated Region only.
- One API route, one authorizer, one signer function, one asymmetric key and one truststore object unless a separately approved exception is recorded.
- Explicit maximum proof TTL, request ceiling, Sign-operation ceiling, concurrency ceiling, Lambda timeout/memory, log retention, S3 retention and maximum response size.
- No provisioned concurrency, cache, NAT Gateway, CloudHSM, private CA, extra Regions or optional nonce store in baseline.
- Set request throttles and Lambda reserved concurrency where appropriate; verify actual service quota/headroom from 40.17.29 evidence.
- Define kill switch, ingress disablement, key disable/delete schedule, truststore and certificate cleanup, log/evidence retention, and a named cleanup owner before any provisioning.
- Budget alerts are supplementary monitoring only. AWS billing/budget data and notifications can be delayed; an alert is not a synchronous hard cap. Require technical ceilings, stop authority and cleanup runbook independently of budget alerts.
- No automatic quota increase, purchase commitment, savings plan, or reserved capacity for a disposable proof.

## 6. Execution approval delta — fields still required

No execution approval is granted by this document. The owner must complete and sign this delta after RO-01–RO-12 are reviewed.

| Approval field | Required value | Current |
|---|---|---|
| AWS account boundary | Dedicated sandbox account alias and masked ID; owner confirmation | NOT PROVIDED |
| Candidate Region | One exact Region | NOT PROVIDED |
| RO evidence | Reviewed RO-01–RO-12; mandatory rows VERIFIED/OWNER ATTESTED | NOT RECEIVED |
| Cost estimate | Dated AWS Pricing Calculator export/link, Region, service assumptions, gross and net breakdown | NOT CREATED |
| Spend ceiling | Absolute USD ceiling for entire proof TTL, including taxes/overages | NOT APPROVED |
| Monthly monitoring threshold | Budget amount, alert recipients and response owner | NOT APPROVED |
| TTL | Start, hard expiry timestamp, maximum duration | NOT APPROVED |
| Request limits | API request ceiling, Sign ceiling, concurrency and retry bounds | NOT APPROVED |
| Certificate/DNS | Hostname owner, DNS-only/non-proxied origin attestation, certificate class and custodian | NOT PROVIDED |
| Cloudflare operator | Named operator and exact Worker binding change approval | NOT PROVIDED |
| AWS operator | Named operator, role alias and approved least-privilege scope | NOT PROVIDED |
| Cleanup owner | Named owner, deadline and independent cleanup verification | NOT PROVIDED |
| Stop authority | Named person empowered to halt ingress and delete resources | NOT PROVIDED |
| Evidence handling | Secure evidence location, retention period and redaction owner | NOT PROVIDED |

Approval must identify exact resources and maximum quantities. A generic “AWS approved” statement is insufficient. Any change to Region, account, certificate class, hostname, service list, spend ceiling, TTL or workload envelope invalidates the estimate and requires a revised approval.

## 7. Decision matrix

| Condition | Disposition |
|---|---|
| Region and RO evidence absent | BLOCKED |
| Region selected but applied quota/headroom unknown | BLOCKED |
| Cost inputs incomplete or no upper-bound usage | BLOCKED |
| Estimate exceeds spend ceiling or ceiling absent | BLOCKED |
| Certificate/DNS custody or non-proxied origin unverified | BLOCKED |
| No named AWS operator, cleanup owner or stop authority | BLOCKED |
| All evidence verified, estimate within signed ceiling, technical limits and cleanup approved | READY FOR SEPARATE EXECUTION REVIEW — NOT AUTOMATIC AUTHORIZATION |

**Current disposition: BLOCKED / HOLD.** No Region-specific amount or approval can be recorded.

## 8. Required handoff to close this gate

Supply, through the approved secure channel:
1. Sanitized RO-01–RO-12 evidence and one candidate Region from 40.17.29.
2. Owner-approved low/expected/upper workload envelope and proof TTL.
3. Absolute spend ceiling and cost currency/tax treatment.
4. Certificate class, hostname/DNS/proxy attestation and responsible operators.
5. Cleanup owner and stop authority.

Then create a dated AWS Pricing Calculator estimate for that Region, export the service breakdown, compare upper-bound total against the signed ceiling, and update this document with source date, assumptions, exclusions and reviewer. Until then, do not create cost-bearing resources.

Proposed next gate: **40.17.31 — Cost Estimate Reconciliation & Owner Approval Record**, only after the evidence and approval inputs above are received. It remains a documentation gate unless separate explicit provisioning approval is provided.

## 9. Safety statement

No AWS account was accessed. No AWS CLI, Pricing API, Billing API, Cost Explorer, Budgets or Pricing Calculator session was run. No resource, key, certificate, IAM policy, DNS record, Cloudflare binding, route, migration, schedule or deployment was created or changed. No charge was incurred by this gate.

## 10. References

- AWS API Gateway pricing: https://aws.amazon.com/api-gateway/pricing/
- AWS Lambda pricing: https://aws.amazon.com/lambda/pricing/
- AWS KMS pricing: https://aws.amazon.com/kms/pricing/
- Amazon S3 pricing: https://aws.amazon.com/s3/pricing/
- Amazon CloudWatch pricing: https://aws.amazon.com/cloudwatch/pricing/
- AWS CloudTrail pricing: https://aws.amazon.com/cloudtrail/pricing/
- AWS Certificate Manager pricing: https://aws.amazon.com/certificate-manager/pricing/
- AWS ACM 2026 certificate validity/pricing update: https://aws.amazon.com/about-aws/whats-new/2026/02/aws-certificate-manager-updates-default/
- AWS Pricing Calculator getting started: https://docs.aws.amazon.com/pricing-calculator/latest/userguide/getting-started.html
- AWS Pricing Calculator assumptions: https://aws.amazon.com/calculator/calculator-assumptions/
- AWS Budgets considerations: https://docs.aws.amazon.com/cost-management/latest/userguide/bcm-lite-use-budget.html
