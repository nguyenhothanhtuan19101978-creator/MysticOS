# XOSOMB Free-Tier and Zero-Billing Feasibility Review

Status: **PUBLIC-TERMS REVIEW COMPLETE — NO CANDIDATE PASSES STRICT ZERO-CHARGE GATE**
Milestone: P5.DO.3c.20
Review date: 2026-12-04
Owner constraints: see `XOSOMB_OWNER_REQUIREMENTS_DECISION_RECORD.md`

## 1. Decision summary

No AWS, Azure or Google Cloud option reviewed is currently proven to satisfy all of the following at once:
- long-term recurring free object storage;
- sole personal account ownership and recovery;
- provider-default encryption, TLS and private-only access;
- no automatic paid conversion;
- no payment/billing arrangement capable of generating an unapproved charge;
- bounded over-quota behavior that cannot incur charges;
- simple owner-controlled export and recovery.

**Disposition: no provider selected. No account, billing profile, payment method, resource or service is authorized.**

Google Cloud Storage is the closest match for a recurring published free storage allowance, but it requires a Cloud Billing account. On a paid billing account, usage above Always Free limits is billed. Its free allowance is limited to selected US regions, not Singapore. This does not establish a strict zero-charge guarantee.

AWS Free account plan is time-limited to up to six months or credit exhaustion, whichever occurs first. The account plan closes unless upgraded. It is not a permanent zero-cost archive commitment.

Azure's free account credit lasts 30 days. Subscription/services are disabled when credit expires unless upgraded; after upgrade, usage beyond the included free quantities can be billed. The storage allowance is time-limited and not a permanent zero-cost archive commitment.

## 2. Candidate comparison

| Criterion | Google Cloud Storage | AWS | Azure Blob Storage |
|---|---|---|---|
| Personal account ownership | Possible in principle; account-specific proof not collected | Possible in principle; account-specific proof not collected | Possible in principle; account-specific proof not collected |
| Published free storage | 5 GB-months Standard regional storage per month | Free account plan includes eligible Free Tier offers/credits; plan is time-limited | 5 GB LRS Hot for eligible new customers for 12 months (subject to current offer terms) |
| Region restriction | Always Free storage limited to US-WEST1, US-CENTRAL1, US-EAST1 | Free allowance/credits depend on service, region and plan | Free quantities depend on eligibility, service and offer |
| Billing requirement | Cloud Billing account required | Account plan and credit model; free plan expires | Free-account credit/subscription; upgrade required to continue after credit expiry |
| Over-quota risk | Overage on paid billing account billed at standard rates | After plan/credits or paid-plan usage, charges apply | After upgrade, over-free quantities are billed |
| Hard zero-charge proof | **Not demonstrated** | **Not demonstrated for long-term archive** | **Not demonstrated for long-term archive** |
| Long-term recurring USD 0 | Published Always Free has no end date, but billing/overage condition prevents strict zero-charge approval | No: Free account plan ends after up to six months or credit exhaustion | No: relevant free-account path is time-limited |
| Candidate disposition | Closest to investigate; blocked | Reject for permanent zero-cost requirement | Reject for permanent zero-cost requirement |

## 3. Official sources reviewed

### Google Cloud
1. Google Cloud Free Program — https://docs.cloud.google.com/free/docs/free-cloud-features
   - Cloud Billing account required for Free Tier.
   - Always Free has no end date, but Google can change or eliminate limits with 30 days' notice.
   - If a paid billing account exceeds Free Tier limits, overage is billed.
   - Cloud Storage allowance: 5 GB-months regional storage in US regions, plus 5,000 Class A and 50,000 Class B operations.
2. Cloud Storage pricing — https://cloud.google.com/storage/pricing
   - Always Free usage applies only in US-WEST1, US-CENTRAL1 and US-EAST1.
   - Usage aggregates across these regions.
   - API request caps can help prevent requests beyond free usage limits; they do not establish a hard cap on all billable usage or prove no billing liability.
   - Storage, operations, retrieval, replication and network use have separate pricing dimensions.

### AWS
1. AWS Free Tier — https://docs.aws.amazon.com/us_en/awsaccountbilling/latest/aboutv2/free-tier.html
   - New customers can choose a Free account plan or Paid account plan.
   - Free account plan is for up to six months or until credits are exhausted, whichever occurs first.
   - The Free account plan ends and closes unless upgraded.
   - Paid plan usage beyond credits or services not covered by credits can be charged.

### Azure
1. Avoid charges with your Azure free account — https://learn.microsoft.com/en-us/azure/cost-management-billing/manage/avoid-charges-free-account
   - Eligible new users receive $200 credit for 30 days and limited free services for 12 months.
   - Subscription/services are disabled when credit runs out or expires unless upgraded.
   - After upgrade, usage beyond included free quantities is billed.
   - Free service quantities expire after 12 months.
2. Azure Blob Storage pricing — https://azure.microsoft.com/en-us/pricing/details/storage/blobs/
   - Cost depends on data volume, operation types, transfer and redundancy.
   - Replication and tier changes can introduce separate charges.

Public terms are not account-specific eligibility evidence. No signup flow, account setting, billing profile, payment method or resource configuration has been inspected or changed.

## 4. Strict zero-billing gate results

| Gate | Required proof | Result |
|---|---|---|
| ZB1 | Personal account owner and recovery control | Not tested; account does not exist |
| ZB2 | No paid conversion without explicit owner action | Not proven for a persistent archive configuration |
| ZB3 | No payment method / billing liability capable of unapproved charge | Not proven |
| ZB4 | Hard stop for storage, operations, retrieval, egress, logs and support overages | Not proven |
| ZB5 | Free-tier expiry behavior prevents charge and is operationally acceptable | AWS/Azure time-limited; GCP billing-account condition unresolved |
| ZB6 | Usage visibility itself remains free | Not proven account-specifically |
| ZB7 | Owner export and restore remain available without charge | Not tested |
| ZB8 | Private access and default encryption can be configured without paid add-ons | Public product capability only; not tested |

A budget alert is not a hard spend cap. API request caps are not a complete billing firewall. Deleting a resource after an alert is not a guarantee against already accrued charges.

## 5. Recommended technical disposition

1. **Do not provision any cloud resource yet.**
2. Keep the signed checkpoint archive interface provider-neutral.
3. Continue retaining local signed checkpoints and trust material as the current engineering source until a separately approved archive destination exists.
4. If the owner requires strict 0 USD with no billing liability, reject any candidate that requires an active paid billing account or permits chargeable overage.
5. If no major-provider object-storage plan meets this rule, present the owner with the explicit trade-off: accept a provider-supported billing account with carefully constrained usage and residual billing risk, or keep the cloud archive unprovisioned. Do not silently weaken the zero-charge requirement.
6. Any alternative such as consumer cloud-drive storage must be assessed separately; it is not automatically equivalent to append-only/WORM object archive, independent custody or a verified recovery service.

## 6. No-action boundary

This review does not:
- select or recommend a provider for deployment;
- create or access a cloud account;
- enter payment information or activate billing;
- create buckets, containers, IAM roles, keys or replication;
- enable lifecycle deletion, retention lock or public access;
- add provider SDKs, adapters, publishers, schedulers or endpoints;
- enable live capture or research ingestion.

## 7. Final disposition

- P5.DO.3c.20 public-terms comparison: **COMPLETE**.
- Google Cloud Storage: **closest published recurring free allowance; strict zero-billing gate NOT PASSED**.
- AWS: **not suitable as a permanent free-account commitment based on reviewed plan terms**.
- Azure: **not suitable as a permanent free-account commitment based on reviewed plan terms**.
- Provider selection: **NOT APPROVED**.
- Account/resource/billing creation: **NOT AUTHORIZED**.
- B5: **OPEN**.
- Production readiness: **BLOCKED**.
