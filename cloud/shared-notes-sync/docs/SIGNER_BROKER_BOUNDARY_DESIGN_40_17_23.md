# Shared Notes Hub — Signer Broker Boundary Design 40.17.23

- Status: **DESIGN COMPLETE — AWS mTLS broker is the preferred disposable proof candidate; no provider selected for production**
- Date: 2026-11-20
- Scope: architecture and trust-boundary review only
- Runtime: Cloudflare Workers caller; AWS Lambda/API Gateway or Google Cloud Run broker candidates
- No cloud account resources, IAM roles, KMS keys, certificates, truststores, service tokens, databases, routes, bindings, secrets, migrations, endpoints or deployments were created or changed.

## 1. Decision summary

The broker design is viable, but it does not remove the Worker-to-broker authentication problem. This gate identifies a concrete, documented bootstrap path:

**Preferred candidate for a disposable non-production proof:**
Cloudflare Worker mTLS binding → AWS API Gateway Regional custom domain with mTLS → narrow Lambda signer broker → Lambda execution role → one AWS KMS asymmetric signing key.

This is a *certificate-authenticated caller boundary*, not Cloudflare-issued OIDC workload identity. The client private key is uploaded to Cloudflare and bound to the Worker; it is a managed, rotatable long-lived credential. It must be treated as a bootstrap credential with narrow scope, short certificate lifetime, per-environment isolation, rotation and emergency revocation procedures. Do not describe it as ephemeral attestation or ambient platform identity.

AWS is preferred for the first proof because the documented components line up directly: Workers can present a client certificate using an mTLS binding; API Gateway supports mTLS on Regional custom domains; Lambda automatically assumes its execution role; and that role can be restricted to KMS signing on one key. API Gateway mTLS has an important limitation: it does not check client-certificate revocation. Emergency revocation therefore requires truststore replacement/removal of the environment-specific issuing CA (and/or disabling the API path), not reliance on a CRL/OCSP check at API Gateway.

**Google Cloud remains a viable alternative:** Cloudflare Worker mTLS binding → Google Cloud external Application Load Balancer frontend mTLS → Cloud Run broker → Cloud Run service identity → Cloud KMS. Google documents mTLS frontend validation and Cloud Run service identity. The exact backend authorization path, ingress policy, trusted client-certificate identity propagation and operational configuration still need a focused proof before this option can be treated as equivalent.

No production provider selection or provisioning is authorized by this design.

## 2. Trust boundaries — AWS candidate

1. **Worker → API Gateway**
   - Worker uses a dedicated Cloudflare mTLS certificate binding and the binding's fetcher for the broker origin.
   - Use a dedicated client certificate/issuing CA for this Hub environment; do not reuse a certificate across unrelated Workers, environments or products.
   - API Gateway validates the client certificate chain against its configured truststore before routing the request.
   - Use a Regional custom domain. API Gateway mTLS is not supported for private APIs.
   - Keep the broker origin DNS-only / not proxied through Cloudflare: Cloudflare documents that Workers mTLS bindings cannot be used to call a service on a Cloudflare-proxied zone (which returns 520).
   - This proves possession of the configured client private key, not the identity of a particular Worker isolate or individual request. A compromised Worker or exposed binding can act as the caller until the credential is revoked.

2. **API Gateway → Lambda broker**
   - Expose one fixed operation only, for example `POST /v1/enrollment-receipts/sign`.
   - Do not expose arbitrary key selection, arbitrary algorithm, arbitrary purpose, generic signing, key administration or verification endpoints.
   - Ensure only the intended API integration can invoke the broker function. The Lambda function must not have an independent public invocation path.
   - Validate request schema and authorization again in the broker; do not treat a successful TLS handshake as sufficient authorization for arbitrary payloads.

3. **Lambda broker → AWS KMS**
   - Lambda uses its dedicated execution role and automatically supplied temporary role credentials; no AWS access key is stored in Worker Secrets, Lambda environment variables or source.
   - Grant only `kms:Sign` on the exact asymmetric KMS key ARN required for this Hub receipt. Keep key administration, key creation/deletion, policy editing, grant management and unrelated cryptographic actions out of the runtime role.
   - Pin the configured key ARN and algorithm in broker configuration. Reject caller-supplied key identifiers or algorithm overrides.
   - Continue hashing the exact canonical payload locally and use AWS KMS digest mode (`MessageType=DIGEST`) for the existing 16 KiB payload contract; do not submit the full payload as a raw KMS message.
   - Do not fetch a new public key from the request path. The existing signer must continue to verify provider output against the independently pinned Hub trust anchor before the D1 job can complete.

## 3. Worker-to-broker authentication options

| Mechanism | Assessment | Decision |
|---|---|---|
| Workers mTLS certificate binding → broker mTLS listener | Documented protocol-level client authentication; certificate private key is provisioned to Cloudflare, so it is a rotatable static credential rather than a platform-issued OIDC token. | **Preferred for disposable AWS proof**, with strict credential lifecycle and revocation caveat. |
| Cloudflare Access service token | Client ID + Client Secret pair; configurable expiration, rotation, disable/revoke and authentication logs. Still a static bearer credential presented on each request and stored by the Worker. | Viable fallback only if mTLS deployment is impractical; not stronger workload attestation. |
| Service Binding | Private Worker-to-Worker connectivity and public-ingress isolation. It does not authenticate an external AWS/GCP broker request. | Useful only as an internal gateway boundary; not sufficient by itself. |
| Worker-minted custom JWT/OIDC | Requires application-managed issuer/signing key, discovery/JWKS, subject registration, rotation and revocation. | Rejected as a shortcut to platform attestation. |
| Direct AWS/GCP federation | No supported Cloudflare-issued Worker OIDC assertion was demonstrated in 40.17.22. | Not proven; do not implement guessed APIs. |

### mTLS lifecycle requirements

- Use a dedicated CA and leaf certificate for this Hub environment, with a deliberately bounded validity period.
- Store the client private key only in the Cloudflare mTLS certificate facility and bind it only to the signer-calling Worker. Never place it in repository files, logs or ordinary application configuration.
- Maintain a documented renewal procedure with an overlap window: install new trust material, update the Worker binding, verify the new identity, then remove the old trust material and credential.
- Because API Gateway does not check certificate revocation, emergency revocation must remove the affected environment's trust anchor from the API Gateway truststore (or otherwise disable broker ingress) and confirm that the old certificate is rejected. Do not claim leaf-level CRL/OCSP revocation at API Gateway.
- Test certificate expiry, unknown issuer, wrong environment certificate and revoked/removed trust anchor as negative cases.
- The client certificate is not a per-request signature. It authenticates the TLS client; application-level replay and idempotency controls remain mandatory.

### Access service token fallback

Cloudflare Access service tokens have a Client ID and Client Secret, configurable expiry, rotation with an optional grace period, disable/revoke operations and logs for recognized failed tokens. These controls are useful operationally, but the secret remains a bearer credential available to Worker code. If selected, use one token per environment, strict Service Auth policy, shortest operationally viable lifetime, scheduled renewal/rotation, immediate revoke on suspected leak, and broker-side replay/idempotency controls. Do not call it OIDC or workload attestation.

## 4. Google Cloud alternative

Candidate flow:

Cloudflare Worker mTLS binding → Google Cloud external Application Load Balancer with frontend mTLS → Cloud Run signer broker → dedicated Cloud Run service identity → Cloud KMS.

Evidence:
- Google Cloud Load Balancing supports frontend mTLS and configurable trust stores/client-validation modes. The documented setup supports Cloud Run backends for the global external Application Load Balancer.
- Cloud Run service identity is a service account used by the running service to obtain managed credentials for Google APIs; a dedicated user-managed service account is recommended over a broad default identity.
- Cloud Run ingress can be restricted to traffic through an external Application Load Balancer, but Google notes that IAM authentication still applies to requests reaching the Cloud Run endpoint.

Open proof items before choosing this route:
1. Prove the exact Cloud Run backend authorization model when requests arrive through the mTLS load balancer; do not assume frontend mTLS automatically becomes a Cloud Run IAM principal.
2. Prove that the backend can securely identify the validated client certificate (for example, a trusted load-balancer-generated fingerprint/SPIFFE field) and that untrusted client-supplied headers cannot spoof it.
3. Restrict Cloud Run ingress to the intended load-balancer path, disable the default `run.app` URL where applicable, and preserve Cloud Run IAM checks.
4. Grant the dedicated service identity only the required Cloud KMS asymmetric signing permission on the intended CryptoKeyVersion; test denial against a different key/version and other operations.
5. Measure the added load-balancer, Certificate Manager/Trust Config, Network Security and Cloud Run operational/cost footprint against the AWS API Gateway + Lambda path.

The Google path may provide a good native Cloud Run → Cloud KMS identity boundary, but it has more unproven ingress/authorization wiring at this stage. It is not rejected; it is simply not the first proof candidate.

## 5. Broker API and authorization contract

The broker operation is limited to the existing durable signing-job model:

- Fixed route and method: `POST /v1/enrollment-receipts/sign`.
- Fixed purpose: `mysticos.shared-notes.enrollment-receipt.v1`.
- Fixed algorithm: ECDSA P-256 / SHA-256.
- Required fields: durable UUIDv4 signing job ID, pinned key identity (or no caller key field at all), payload digest and exact canonical UTF-8 payload.
- Enforce the existing 16 KiB payload limit, strict UTF-8, canonical JSON/claim shape, digest recomputation and immutable job-to-payload binding.
- Broker configuration, not request data, selects the provider key ARN/version and algorithm.
- The broker must map the authenticated client certificate to exactly one Hub environment and operation. A certificate valid for one environment must not authorize another environment.
- Responses return only the provider signature and fixed key/algorithm metadata required by the existing provider-neutral signer. The Worker still performs DER parsing, conversion and independent public-key verification before D1 completion.

### Replay, idempotency and ambiguous execution

mTLS does not prevent a captured HTTP request from being replayed. Apply all of the following:

- Require a bounded request timestamp and a cryptographically random request nonce; reject requests outside the allowed clock-skew window.
- Maintain a durable nonce/idempotency ledger with conditional writes. A nonce is single-use; the same durable signing job ID may be retried only with the identical payload digest, purpose, algorithm and pinned key.
- Same job ID with a different digest or claims is a hard conflict and security event.
- For a completed job, return the previously stored result rather than creating a new logical signing operation.
- For an in-progress job, return a bounded retryable response; never start an unbounded parallel signing storm.
- A timeout after the KMS request may mean the provider executed. Preserve the existing semantics: remote execution is ambiguous, retries use the same durable job ID and immutable payload, and only the current D1 lease holder may persist a locally verified signature. Do not claim exactly-once KMS execution.
- If a broker ledger is introduced (for example, DynamoDB), define its retention, conditional-write behavior, recovery after a crash between KMS and ledger commit, and privacy-safe audit trail before implementation.

The existing 30-second provider timeout, 60-second D1 lease and 5-second safety margin remain the caller-side envelope. Broker/API Gateway/Lambda/KMS deadlines must fit inside that envelope with enough time for the Worker to validate and conditionally commit. AbortSignal is not proof that API Gateway, Lambda or KMS stopped executing.

## 6. Least privilege, audit and operations

### Least privilege
- One broker runtime identity per environment.
- One pinned asymmetric signing key/key version and one signing operation.
- No caller-controlled key ID, algorithm, purpose, provider endpoint or KMS resource.
- No key creation, key deletion, policy editing, IAM administration, secret reading or broad project/account roles from the runtime identity.
- Separate deployer/admin identity from the runtime identity.
- Network ingress limited to the chosen mTLS/API Gateway boundary; no direct public Lambda/Cloud Run invocation.

### Audit fields
Record:
- durable signing job ID;
- authenticated client identity / certificate fingerprint and environment;
- broker request correlation ID;
- provider and pinned key identity/version;
- fixed purpose and algorithm;
- payload digest (not the payload);
- result class, latency, retry count and timestamp;
- authorization failure, replay/conflict, timeout and lease-loss outcomes.

Never log:
- canonical receipt payload or personal claims;
- client private key, service-token secret, access token or cloud credentials;
- full signature bytes unless a separate forensic retention policy explicitly requires them.

Provider-side audit must independently show the expected Lambda execution role or Cloud Run service identity, exact KMS key/version, signing operation and outcome.

### Revocation and incident response
- Define separate procedures for Worker credential compromise, broker code compromise, broker runtime identity compromise and KMS key compromise.
- Worker credential compromise: revoke/replace the client certificate trust path (or disable/rotate the Access token fallback), then verify old credentials fail.
- Broker compromise: disable broker ingress/integration and revoke runtime role/service-account KMS permission.
- Key compromise: disable/rotate the signing key according to the Hub trust-anchor transition protocol; do not silently replace the pinned public key.
- Preserve audit evidence and avoid logging sensitive payloads.

## 7. Proof plan and exit criteria

A future disposable, non-production proof may proceed only after explicit approval for the selected cloud resources and certificate material. Required tests:

1. Valid Worker certificate reaches only the intended signing operation.
2. Missing, expired, unknown-issuer, wrong-environment and revoked/removed-trust-anchor certificates are denied.
3. Spoofed certificate identity headers, arbitrary route, arbitrary key ID, purpose and algorithm are rejected.
4. Fresh request succeeds; expired timestamp and replayed nonce are rejected.
5. Same job ID + same digest is idempotent; same job ID + different digest is rejected.
6. Concurrent duplicate requests cannot create an unbounded signing storm; crash after KMS execution but before ledger commit is recoverable without violating D1 lease fencing.
7. Lambda/Cloud Run runtime has no long-lived cloud key and can sign only with the exact intended key/version.
8. KMS denial tests prove a different key, algorithm, operation and administrative action are not permitted.
9. Returned DER signature passes existing local DER-to-P1363 conversion and independent verification against the pinned Hub public key.
10. Provider/API timeout, client disconnect, ambiguous KMS execution, retry with the same durable job ID, lease loss and late response are tested.
11. Provider audit evidence identifies the expected runtime principal, key version, operation and outcome.
12. Rotation and emergency revocation are demonstrated, including API Gateway's lack of certificate revocation checking if AWS is selected.

**Exit status:** design complete; implementation/provisioning blocked pending explicit owner approval and a disposable proof. No Machine 2 tests are required or claimed because no executable source changed.

## 8. Official references

### Cloudflare
- Workers mTLS bindings: https://developers.cloudflare.com/workers/runtime-apis/bindings/mtls/
- Workers Service Bindings: https://developers.cloudflare.com/workers/runtime-apis/bindings/service-bindings/
- Access service tokens (expiry, rotation, revocation, logs): https://developers.cloudflare.com/cloudflare-one/access-controls/service-credentials/service-tokens/

### AWS
- API Gateway mTLS for REST APIs: https://docs.aws.amazon.com/apigateway/latest/developerguide/rest-api-mutual-tls.html
- API Gateway mTLS for HTTP APIs: https://docs.aws.amazon.com/apigateway/latest/developerguide/http-api-mutual-tls.html
- Lambda execution roles and least privilege: https://docs.aws.amazon.com/lambda/latest/dg/lambda-intro-execution-role.html
- AWS KMS key access and permissions: https://docs.aws.amazon.com/kms/latest/developerguide/control-access.html
- AWS KMS least-privilege policy guidance: https://docs.aws.amazon.com/kms/latest/developerguide/iam-policies-best-practices.html

### Google Cloud
- Frontend mTLS with user-provided certificates: https://cloud.google.com/load-balancing/docs/https/setting-up-mtls-ccm
- Mutual TLS overview: https://cloud.google.com/load-balancing/docs/mtls
- Cloud Run ingress restrictions: https://cloud.google.com/run/docs/securing/ingress
- Cloud Run service identity: https://cloud.google.com/run/docs/securing/service-identity
- Cloud Run service-to-service authentication: https://cloud.google.com/run/docs/authenticating/service-to-service

## 9. Safety boundary

This gate is design/documentation only. No cloud account, API Gateway, Lambda, IAM role/policy, KMS key, Google load balancer, Trust Config, Cloud Run service, service account, certificate/private key, truststore, Access token, Worker binding/secret, broker database, endpoint, route, D1 migration, scheduler or deployment was created or changed. No provider was selected for production. No Machine 2 tests were run or claimed.
