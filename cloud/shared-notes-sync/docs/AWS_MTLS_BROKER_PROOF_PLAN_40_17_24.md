# Shared Notes Hub — AWS mTLS Broker Proof Plan 40.17.24

- Status: **PROOF PLAN READY — execution requires separate explicit approval**
- Date: 2026-11-20
- Scope: disposable non-production proof plan; no resources provisioned
- Candidate path: Cloudflare Workers mTLS binding → API Gateway REST API Regional custom domain → Lambda authorizer → narrow Lambda signer broker → Lambda execution role → one AWS KMS asymmetric key
- No AWS account resources, IAM roles/policies, KMS keys, certificates/private keys, truststores, S3 buckets, custom domains, DNS records, Lambda functions, API Gateway APIs, Cloudflare bindings/secrets, D1 migrations, routes or deployments were created or changed.

## 1. Purpose and decision

40.17.23 selected the AWS-native broker path as the first disposable proof candidate. This document turns that design into a controlled proof plan with explicit prerequisites, resource boundaries, negative tests, evidence and cleanup.

**No execution is authorized by this document.** A separate owner approval must identify the AWS account, region, budget ceiling, disposable environment, certificate custodian and cleanup owner before any resource or certificate is created.

The proof must answer:

1. Can the intended Cloudflare Worker present a dedicated mTLS client certificate to the API Gateway broker endpoint?
2. Can API Gateway reject missing, expired and untrusted client certificates before invoking the broker?
3. Can an authorizer map the validated certificate to one exact environment and reject a revoked/unknown certificate?
4. Can only the broker Lambda execution role call `kms:Sign` on one pinned P-256 key using `ECDSA_SHA_256`?
5. Does the returned DER signature pass the existing local conversion and independent trusted-public-key verification?
6. Do replay, idempotency, timeout, lease-loss, logging and cleanup controls behave as specified?

This is certificate-authenticated service access, not Cloudflare-issued OIDC workload attestation. The client private key is a managed, rotatable bootstrap credential. Do not represent the result as native platform workload identity.

## 2. Fixed proof architecture

```text
Cloudflare Worker (dedicated mTLS certificate binding)
        |
        | HTTPS + client certificate; broker origin is NOT Cloudflare-proxied
        v
API Gateway REST API / Regional custom domain / mTLS
        |
        | certificate metadata + request context
        v
Lambda REQUEST authorizer
        |
        | exact environment + certificate fingerprint/serial allowlist
        v
One fixed POST /v1/enrollment-receipts/sign integration
        |
        v
Signer broker Lambda
        |
        | dedicated Lambda execution role; temporary AWS credentials
        v
AWS KMS asymmetric ECC_NIST_P256 key
        |
        v
DER signature + pinned key/algorithm metadata
        |
        v
Worker's existing signer verifies locally; D1 lease fence remains authoritative
```

### Required configuration invariants

- API Gateway uses a Regional custom domain with mTLS and TLS 1.2.
- Disable the default `execute-api` endpoint. The proof must not leave a second non-mTLS ingress path.
- The API endpoint's DNS/origin must not be behind Cloudflare proxying: Cloudflare Workers mTLS bindings cannot call a Cloudflare-proxied zone.
- Use a private, dedicated client CA for this disposable environment and issue the minimum number of leaf certificates needed for positive and negative tests.
- Use a REST API with a REQUEST Lambda authorizer so the validated client certificate metadata can be checked against a narrow allowlist and revocation state. API Gateway forwards client certificate details to Lambda authorizers.
- Authorizer cache TTL must be zero for the proof, so a revoked certificate is not accepted using a stale cached allow decision.
- The broker integration is a single fixed route and method. No generic signing route, caller-selected key, caller-selected algorithm, purpose override or arbitrary KMS proxy.
- Broker Lambda has no Function URL, public direct invocation path or unrelated API integration. Its resource policy permits invocation only from the intended API Gateway route/stage/source ARN.
- Lambda uses its dedicated execution role. No AWS access key or service credential is placed in Worker configuration, Lambda environment variables, source or repository.
- KMS key is asymmetric `ECC_NIST_P256`, `SIGN_VERIFY`, and broker calls `Sign` with `ECDSA_SHA_256`, `MessageType=DIGEST`.
- The Worker remains the independent signature verifier. A broker response alone never marks a durable D1 job as signed.

## 3. Resource inventory and hard limits

Only the following disposable resources may be considered for the approved proof:

| Resource | Purpose | Required limit |
|---|---|---|
| One isolated AWS account or dedicated sandbox boundary | Contain test resources | No production trust or data |
| One AWS Region | Keep API, ACM and KMS resources co-located | Fixed before approval |
| One private test CA and a small leaf-certificate set | Issue client identities | No production CA reuse |
| One S3 bucket for API Gateway truststore | Host CA bundle | Private, versioned, no public access |
| One ACM server certificate | API Gateway custom domain TLS | Region matches API Gateway |
| One Regional API Gateway REST API + custom domain | mTLS ingress | One route, one stage, default endpoint disabled |
| One REQUEST Lambda authorizer | Certificate allowlist/revocation checks | No cache; no unrelated auth paths |
| One signer broker Lambda | Fixed receipt-sign operation | Bounded memory/time/concurrency |
| One Lambda execution role | Runtime cloud identity | Only required logs + one KMS sign action |
| One asymmetric KMS test key | Test P-256 signing | No production trust anchor |
| CloudTrail evidence | Verify KMS principal/key/operation | Do not exclude KMS events |
| Optional small nonce/idempotency store | Durable replay and retry handling | Only if required by the approved proof scope |

Do not create a NAT Gateway, VPC, private API, ECS cluster, database cluster, custom OIDC issuer, WIF pool, public CA, production DNS zone or production KMS key for this proof. Add any additional resource only after a separate design and approval.

## 4. Certificate identity and revocation model

### Certificate profile

- Separate CA and leaf certificate for this test environment.
- Use a strong supported signature algorithm and key size; the API Gateway truststore accepts SHA-256 or stronger, RSA-2048 or stronger, and ECDSA-256/384.
- Set a short, operationally practical leaf validity period.
- Use distinct subject identity values for the intended Worker, wrong-environment Worker and revoked test identity.
- Never reuse one client private key across production and test or across environments.
- Cloudflare's mTLS certificate upload stores the client certificate/private key for use through a Worker mTLS binding. Restrict upload and binding administration to the approved operators.

### Authorizer checks

The REQUEST authorizer receives certificate metadata from API Gateway. It must:

1. Require the client certificate object to exist.
2. Validate the expected issuer and exact environment subject mapping.
3. Compute or compare a canonical SHA-256 fingerprint of the certificate; do not rely on a caller-supplied header for identity.
4. Check certificate serial/fingerprint against the active allowlist and denylist.
5. Check the certificate validity interval and expected environment.
6. Return a stable environment principal only after every check passes.
7. Fail closed if the allowlist/revocation source is unavailable or malformed.
8. Never log the full PEM or private material.

API Gateway itself does not check certificate revocation. This proof therefore demonstrates revocation through authorizer denylist/allowlist checks (with cache disabled), and separately demonstrates emergency truststore replacement/removal as a break-glass path. Do not claim API Gateway performs CRL/OCSP revocation natively.

### Rotation and emergency revocation

- Stage a new certificate while the old certificate remains valid.
- Update the allowlist/truststore and Cloudflare binding in a controlled overlap.
- Verify new identity succeeds.
- Remove old fingerprint from allowlist and verify old identity is denied immediately.
- For emergency CA compromise, replace truststore with a bundle that no longer trusts the affected CA, update the API Gateway custom domain truststore version, and verify handshake failure. Keep an independent disable-ingress procedure.
- Record who owns certificate issuance, Cloudflare binding changes, truststore updates, emergency revoke and incident evidence.

## 5. Broker request contract

The only allowed request is:

- Method/path: `POST /v1/enrollment-receipts/sign`
- Purpose: `mysticos.shared-notes.enrollment-receipt.v1`
- Algorithm: `ECDSA_SHA_256`
- Payload: exact canonical UTF-8 bytes frozen in the D1 signing job, max 16 KiB.
- Correlation: stable durable UUIDv4 signing job ID.
- Digest: SHA-256 of exact payload bytes, recomputed by the broker.
- Timestamp: bounded request timestamp.
- Nonce: cryptographically random, single-use value.

The broker must reject:

- unknown JSON properties or unsupported schema versions;
- missing/noncanonical UUIDv4 job ID;
- malformed UTF-8 or oversized payload;
- digest mismatch;
- any purpose/algorithm other than the fixed values;
- key ID, key version or provider selection supplied by the caller;
- same job ID with a different digest;
- expired timestamp, reused nonce or wrong environment;
- request bodies that do not match the frozen job contract.

The KMS key ARN and algorithm are immutable broker configuration. The broker hashes the payload locally and sends the 32-byte SHA-256 digest with `MessageType=DIGEST`. AWS KMS limits raw messages to 4096 bytes; digest mode is required for this existing 16 KiB payload contract. AWS KMS returns DER-encoded ECDSA signatures, which must pass the current strict DER-to-P1363 converter and local WebCrypto verification in the Worker.

## 6. Idempotency, replay and failure handling

mTLS authenticates the TLS client; it does not make HTTP requests non-replayable.

For this proof, the authorizer must authenticate the client environment and the broker must enforce:

- A durable nonce ledger with conditional insert; a nonce is accepted once.
- A stable job-ID record bound to one immutable payload digest, purpose, algorithm and key.
- Same job ID + same digest returns the prior completed result or a bounded in-progress response; it must not create an unbounded second signing execution.
- Same job ID + different digest is a hard conflict and audit event.
- Concurrent duplicate requests are serialized by a conditional claim/lease or equivalent atomic operation.
- A timeout after KMS invocation is ambiguous. The broker must not assume KMS did not sign.
- Recovery after a crash between KMS execution and broker result persistence must be documented. A retry may produce a second ECDSA signature; only the current D1 lease holder can persist the locally verified result.
- Broker deadline must fit inside the existing 30-second provider timeout; caller-side 60-second lease and 5-second safety margin remain unchanged. Set shorter internal timeouts for authorizer, API integration and KMS call so response validation and D1 completion retain time.
- AbortSignal/client disconnect is not evidence that API Gateway, Lambda or KMS stopped executing.

If a durable broker ledger is outside the minimal proof budget, do not claim replay/idempotency proof. Mark those tests blocked and keep the broker disabled from production use.

## 7. IAM and KMS policy proof

### Lambda execution role

Allow only:
- minimum CloudWatch Logs write permissions for the broker function;
- `kms:Sign` on the exact test key ARN.

Do not allow:
- `kms:*`, `kms:CreateKey`, `kms:PutKeyPolicy`, `kms:ScheduleKeyDeletion`, `kms:CreateGrant`, `kms:DisableKey`;
- IAM administration, role assumption into unrelated roles, Secrets Manager read, S3 access to unrelated buckets or broad account permissions.

The KMS key policy must explicitly authorize the dedicated broker role. Add an IAM condition for the intended `kms:SigningAlgorithm` and `kms:MessageType` where supported and verified. Test the actual effective permissions rather than assuming an IAM policy alone overrides the key policy.

### Required positive/negative permission tests

- Broker role can sign with the one test key using `ECDSA_SHA_256` + `DIGEST`.
- Broker role cannot sign with a second test key.
- Broker role cannot use `ECDSA_SHA_384`, `RAW` (if policy condition is configured to allow only DIGEST), `Verify`, `GetPublicKey` or key-administration operations unless a separately justified permission is approved.
- A separate admin/deployer principal is responsible for key lifecycle and is never assumed by the broker at runtime.
- CloudTrail evidence identifies the broker execution role and KMS `Sign` event for the intended key.

## 8. Test matrix and pass criteria

| ID | Test | Expected result |
|---|---|---|
| MTLS-01 | Intended Worker + valid certificate | TLS succeeds; authorizer permits only test environment |
| MTLS-02 | No client certificate | TLS handshake rejected; authorizer/broker not invoked |
| MTLS-03 | Untrusted issuer | TLS handshake rejected |
| MTLS-04 | Expired certificate | TLS handshake rejected |
| MTLS-05 | Wrong environment certificate from another test CA | TLS rejected or authorizer denies; no KMS call |
| MTLS-06 | Trusted CA but unknown leaf fingerprint/serial | Authorizer denies; no broker/KMS call |
| MTLS-07 | Revoked leaf fingerprint | Authorizer denies immediately with cache disabled |
| MTLS-08 | Emergency CA truststore removal | Old certificate fails TLS handshake |
| MTLS-09 | Call default execute-api endpoint | 403 / unreachable; only mTLS custom domain is usable |
| MTLS-10 | Call any path other than fixed route/method | Denied; no broker invocation |
| AUTH-01 | Spoofed identity headers | Ignored; certificate context is authoritative |
| AUTH-02 | Missing or malformed certificate context | Fail closed |
| API-01 | Unknown field / purpose / algorithm / key ID | 4xx; no KMS call |
| API-02 | Payload >16 KiB, invalid UTF-8 or digest mismatch | 4xx; no KMS call |
| API-03 | Same job ID + same digest | Idempotent bounded response; no unbounded duplicate signing |
| API-04 | Same job ID + different digest | Conflict; security audit event |
| API-05 | Expired timestamp or reused nonce | Rejected; no KMS call |
| API-06 | Concurrent same-job requests | One active broker execution; duplicates bounded |
| KMS-01 | Valid P-256 digest sign | DER signature returned; Worker local verification succeeds |
| KMS-02 | Wrong key, wrong algorithm or RAW mode | Denied by broker validation and/or KMS policy |
| KMS-03 | Broker role attempts key admin or unrelated KMS operation | AccessDenied |
| KMS-04 | Non-broker principal attempts Sign | AccessDenied |
| FAIL-01 | KMS timeout / broker timeout / client disconnect | Outcome treated as ambiguous; no false success |
| FAIL-02 | Broker crash after KMS sign but before response persistence | Recovery uses same job ID/digest; no stale D1 completion |
| FAIL-03 | D1 lease expires before completion | Stale Worker cannot persist signature |
| AUD-01 | Successful and denied KMS calls | CloudTrail shows expected principal, key, operation and outcome |
| AUD-02 | Inspect app/API logs | No payload, private key, bearer secret or full signature logged |
| OPS-01 | Rotate certificate | New cert succeeds; old cert denied after overlap ends |
| OPS-02 | Emergency revoke | Old certificate rejected and evidence retained |
| CLEAN-01 | Delete disposable stack | No test ingress, role, key, certificate binding or truststore remains |

**Overall PASS requires every applicable test above.** If replay ledger, revocation freshness or crash recovery is not implemented, the gate is PARTIAL/BLOCKED rather than PASS.

## 9. Evidence package

Collect only non-secret evidence:

- deployed resource inventory and region;
- API Gateway mTLS custom-domain configuration (redact account identifiers as appropriate);
- truststore version identifier and certificate fingerprints, never private keys;
- Worker binding name and non-secret configuration evidence;
- authorizer allow/deny test results;
- sanitized API request IDs and response classes;
- IAM role and KMS key policy review output;
- KMS CloudTrail event metadata (principal, key ARN, operation, timestamp, outcome);
- signature verification test output and public-key fingerprint;
- rotation/revocation test results;
- cleanup inventory proving deletion/disablement.

Never commit certificates, private keys, truststore PEM contents, AWS credentials, access tokens, raw payloads or signatures to GitHub.

## 10. Execution phases and stop conditions

### Phase 0 — approval and prerequisites
- Obtain explicit owner approval for one AWS sandbox account, one Region, maximum budget, resource TTL and cleanup owner.
- Confirm the domain/DNS owner and a non-proxied hostname are available.
- Confirm Cloudflare account permission to upload/bind mTLS certificate and identify the authorized operator.
- Confirm a disposable test receipt payload and a non-production public verification key workflow.
- Stop if any production account, production certificate, production KMS key or real enrollment data is proposed.

### Phase 1 — build isolated identity and ingress
- Create test CA/leaf certificates offline under approved custody.
- Upload truststore to private versioned S3 bucket.
- Configure ACM server certificate and Regional API Gateway REST custom domain with mTLS.
- Disable default execute-api endpoint.
- Configure authorizer and single route; verify negative TLS tests before connecting broker.
- Upload client cert/private key to Cloudflare mTLS certificate facility and bind only the test Worker after explicit approval.
- Stop if the API can be reached without mTLS or from an unintended environment.

### Phase 2 — broker and KMS least privilege
- Create one disposable P-256 KMS key and dedicated Lambda execution role.
- Deploy one broker Lambda with fixed key ARN, algorithm, purpose and strict schema.
- Add API Gateway invoke permission scoped to the intended API/stage/route.
- Run positive and negative IAM/KMS tests before connecting to the existing D1 processor.
- Stop if broker can sign with any unrelated key or perform key administration.

### Phase 3 — replay, timeout, audit and signature proof
- Run the full test matrix, including nonce/job idempotency, concurrent requests, ambiguous timeout and lease-loss cases.
- Verify returned DER signature through the existing Hub signer path and pinned public key.
- Verify CloudTrail identity and ensure logs contain no sensitive payload or credential.
- Stop on any false success, stale completion, replay acceptance, unbounded retry or missing audit evidence.

### Phase 4 — rotation, revocation and cleanup
- Demonstrate leaf rotation and old-certificate denial.
- Demonstrate emergency truststore replacement / ingress disablement.
- Remove Worker binding, API custom domain/API, Lambda functions/roles, test KMS key, S3 truststore bucket/objects, ACM certificate and test DNS record, following dependency order.
- Verify no resources or active credentials remain; preserve only sanitized evidence.
- KMS key deletion follows AWS's required pending-deletion period; do not claim cryptographic key material is immediately erased when deletion is merely scheduled. Verify the key is disabled and pending deletion as applicable.
- Confirm no production config or repository source was changed.

## 11. Approval required before execution

A future execution request must explicitly approve:
- AWS sandbox account and Region;
- maximum spend / resource TTL;
- DNS hostname and confirmation it is not Cloudflare-proxied;
- test CA/certificate generation and custody;
- Cloudflare mTLS certificate upload and Worker binding change;
- AWS API Gateway, Lambda, IAM, S3, ACM, CloudTrail and KMS disposable resources;
- whether a nonce/idempotency store is in scope;
- cleanup owner and evidence retention period.

Approval for this proof does not authorize production rollout, production key creation, real enrollment signing, route activation, remote D1 migration or deployment of the Shared Notes Hub.

## 12. Official references

- Cloudflare Workers mTLS bindings: https://developers.cloudflare.com/workers/runtime-apis/bindings/mtls/
- API Gateway REST API mTLS: https://docs.aws.amazon.com/apigateway/latest/developerguide/rest-api-mutual-tls.html
- API Gateway Lambda authorizer input (client certificate metadata): https://docs.aws.amazon.com/apigateway/latest/developerguide/api-gateway-lambda-authorizer-input.html
- Disable default REST API endpoint: https://docs.aws.amazon.com/apigateway/latest/developerguide/rest-api-disable-default-endpoint.html
- Lambda execution role: https://docs.aws.amazon.com/lambda/latest/dg/lambda-intro-execution-role.html
- AWS KMS Sign API (digest mode, 4096-byte raw-message limit, DER ECDSA output): https://docs.aws.amazon.com/kms/latest/APIReference/API_Sign.html
- AWS KMS key spec and signing algorithm conditions: https://docs.aws.amazon.com/kms/latest/developerguide/symm-asymm-choose-key-spec.html
- AWS KMS least privilege: https://docs.aws.amazon.com/kms/latest/developerguide/least-privilege.html
- AWS KMS CloudTrail logging: https://docs.aws.amazon.com/kms/latest/developerguide/logging-using-cloudtrail.html

## 13. Safety boundary

40.17.24 is a plan only. No AWS account, API Gateway API/domain, Lambda authorizer/function, IAM role/policy, KMS key, S3 bucket, ACM certificate, DNS record, CloudTrail trail, test CA/leaf certificate, private key, truststore, Cloudflare mTLS binding/secret, nonce store, D1 migration, Worker route, scheduler or deployment was created or changed. No tests were run or claimed. Execution requires a separate explicit approval with account, region, budget, TTL and cleanup owner.
