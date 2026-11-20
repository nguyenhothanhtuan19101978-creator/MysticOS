# Shared Notes Hub — Workload Identity Proof 40.17.22

- Status: **BLOCKED — no native Worker-issued OIDC workload assertion demonstrated**
- Date: 2026-11-20
- Scope: documentation and architecture proof only
- Runtime: Cloudflare Workers
- Provider candidates: AWS KMS and Google Cloud KMS
- No cloud account, IAM role, WIF pool/provider, OIDC issuer, key, credential, Worker binding, secret, route, migration or deployment was created or changed.

## 1. Decision

Direct Cloudflare Worker → AWS KMS / Google Cloud KMS federation is **not approved** at this gate.

The provider-side federation products can trust external OIDC issuers, but that does not create an identity token for the Worker. A valid design still needs a trustworthy token source that:

- issues a signed, short-lived ID token to the running Worker;
- identifies the exact workload and environment with immutable claims;
- binds the token to a fixed audience for the KMS/federation exchange;
- publishes publicly reachable OIDC discovery metadata and JWKS (or uses an explicitly supported local-JWKS configuration);
- rotates signing keys safely and prevents arbitrary Worker code or tenants from minting identities;
- provides a defensible compromise and revocation procedure.

The reviewed Cloudflare Worker documentation confirms service bindings can isolate one Worker from public Internet ingress and provide an internal Worker-to-Worker call path. It does **not** establish that a service binding is an external OIDC identity issuer or that it produces an AWS/GCP-verifiable workload assertion.

The reviewed Cloudflare documentation also does not establish a platform-issued OIDC workload assertion for a Worker that can be exchanged directly by AWS IAM or Google WIF. This is an evidence gap, not a claim that no Cloudflare product or future integration could support it.

## 2. Federation requirements

### Google Cloud Workload Identity Federation

Google WIF supports external OIDC/SAML identity providers and exchanges a valid external assertion for short-lived Google credentials. For an OIDC issuer, Google needs a signed ID token, a publicly reachable discovery document and JWKS (or a deliberately configured local JWKS), and attribute mappings/conditions that constrain the accepted subject and audience.

Google's guidance for product/platform workload federation further requires that the token identify the workload and its platform instance/tenant with immutable claims. The issuer must publish discoverable metadata and public signing keys. A generic ability to configure an OIDC provider is therefore not sufficient proof that a Worker already has a trustworthy identity token.

### AWS IAM OIDC federation

AWS IAM requires an HTTPS issuer URL, publicly retrievable OIDC discovery metadata and a JWKS endpoint. The role trust policy must bind the provider and expected audience/subject conditions. AssumeRoleWithWebIdentity returns temporary AWS credentials, but it requires the caller to already possess a valid identity token from the trusted issuer.

### Cloudflare Workers

- Service bindings provide private Worker-to-Worker communication and can keep a target Worker off public ingress. They are useful for service isolation, not by themselves a cloud-provider workload identity.
- A Worker Secret is a static secret value delivered to Worker code. It is not a platform-issued OIDC identity token and does not prove workload identity federation.
- No reviewed official source demonstrated an ambient Worker identity token with issuer, immutable subject, audience, expiry, discovery metadata and JWKS that either AWS IAM or Google WIF can validate.

## 3. Candidate architectures

### A. Direct Worker federation — NOT PROVEN

Worker obtains a short-lived OIDC ID token from a Cloudflare-supported platform identity source, then exchanges it with AWS STS or Google STS.

Required proof:
- exact documented Cloudflare token-issuance API and eligibility;
- token issuer, audience, subject, expiry, key ID and signature;
- public discovery/JWKS availability and key rotation;
- AWS/GCP trust conditions restricted to the exact Worker and environment;
- negative test proving a different Worker/environment cannot exchange a token.

No such Cloudflare-issued token source has been demonstrated. Do not implement a guessed API or create a custom OIDC issuer as a shortcut.

### B. Dedicated signer broker on a cloud-native runtime — VIABLE DESIGN TO INVESTIGATE, NOT APPROVED

Place the provider adapter behind a dedicated broker running in the provider's native identity environment:
- AWS Lambda/ECS task role for AWS KMS, or
- Google Cloud Run/service account for Google Cloud KMS.

The broker uses the cloud runtime's native short-lived identity to call KMS. The Cloudflare Worker calls only the broker's narrow signing operation. The broker enforces fixed key ID/version, fixed purpose/algorithm, payload limit, caller authorization, rate limits, job correlation and audit.

This avoids requiring the Worker itself to obtain AWS/GCP ambient credentials. It does **not** eliminate the Worker-to-broker authentication problem. That boundary needs its own design and proof before implementation.

A Cloudflare Service Binding can isolate an internal Worker gateway from public ingress, but the gateway still needs a separately proven authentication mechanism when it calls the external broker. Service binding reachability must not be described as cryptographic workload identity to AWS/GCP.

### C. Custom OIDC issuer hosted in Workers — REJECTED AS DEFAULT

A custom issuer would require the application to operate an OIDC issuer, signing-key custody, discovery/JWKS, immutable workload registration, audience policy, rotation and revocation. If its signing private key is simply stored as a Worker Secret, compromise of that Worker or secret can permit identity minting. This would move the trust root into application-managed secret custody and does not satisfy the desired managed workload identity proof by itself.

Do not build this issuer or publish its JWKS as a substitute for platform attestation.

### D. Static service token / long-lived cloud key — REJECTED

Do not use:
- long-lived AWS access keys;
- Google service-account JSON private keys;
- broad static bearer tokens stored in Worker Secrets;
- an unbounded shared secret as the only authorization to the signer.

A short-lived credential may still be bootstrapped by a static secret in some systems; that does not make the bootstrap secret short-lived. Any such exception requires a separate threat model, rotation plan and explicit owner approval. It is not the default architecture.

## 4. Proof matrix

| Requirement | Result | Evidence / remaining work |
|---|---|---|
| Google WIF accepts external OIDC | Documented | External issuer must meet token, discovery and JWKS requirements |
| AWS IAM accepts external OIDC | Documented | Issuer, discovery, JWKS, audience and role trust conditions required |
| Cloudflare Worker has documented platform-issued OIDC identity token for direct federation | **Not demonstrated** | No supported API/token contract identified in reviewed official docs |
| Service Binding isolates internal Worker service | Documented | Isolation only; not external KMS identity |
| Static Worker Secret equals workload identity | **No** | Secret delivery is not OIDC attestation |
| Broker can use native cloud runtime identity | Architecture candidate | Must be separately tested on disposable non-production resources |
| Worker-to-broker caller authentication | **Open** | Must be proven before broker implementation |
| Wrong caller/environment denied | Not tested | Requires negative integration test |
| KMS least privilege and key-version pinning | Not tested | Requires disposable key and provider IAM test |
| Audit principal and key version visible | Not tested | Requires provider audit test |

## 5. Recommended next step

Continue with a **broker-boundary design review**, not provider adapter coding.

1. Compare a dedicated AWS-native broker and a Google-native broker, including operational ownership, runtime identity, regional constraints and cost.
2. Specify Worker-to-broker authentication separately. Require short validity, audience binding, replay protection, key rotation and caller/environment isolation. Do not assume Service Binding alone authenticates an external request.
3. Keep the broker's API purpose-scoped: one fixed enrollment-receipt signing operation, one pinned key version, bounded canonical payload, durable signing job ID and no arbitrary signing endpoint.
4. Specify broker-side KMS permissions to only the intended asymmetric key/version and sign operation.
5. Define audit fields and alerting without logging payloads, access tokens, private material or full signatures.
6. Obtain explicit approval before provisioning a disposable non-production broker, IAM/WIF configuration or KMS key.

## 6. Exit criteria

40.17.22 can be marked PASS only after all of the following are evidenced:

- A supported Worker-to-broker identity/authentication mechanism is documented and tested.
- A different Worker, environment, audience or expired/replayed token is rejected.
- Broker runtime obtains short-lived cloud-native identity without long-lived cloud private keys.
- Provider IAM denies all operations except signing with the one intended key/version and algorithm.
- A disposable P-256 test signature is returned as DER, converted to P1363 and independently verified against the pinned public key.
- Timeout, ambiguous remote execution, retry with the same durable job ID, lease loss and late responses are tested.
- Provider audit evidence identifies the expected broker principal, key version, operation and outcome.
- Owner explicitly approves any external resources before they are created.

## 7. References (official documentation)

- Google Workload Identity Federation: https://cloud.google.com/iam/docs/workload-identity-federation
- Google WIF with other OIDC providers: https://cloud.google.com/iam/docs/workload-identity-federation-with-other-providers
- Google requirements for platform workload federation: https://cloud.google.com/iam/docs/use-workload-identity-federation-to-let-customers-access-their-cloud-resources
- AWS IAM OIDC identity provider requirements: https://docs.aws.amazon.com/IAM/latest/UserGuide/id_roles_providers_create_oidc.html
- AWS STS AssumeRoleWithWebIdentity: https://docs.aws.amazon.com/STS/latest/APIReference/API_AssumeRoleWithWebIdentity.html
- Cloudflare Workers Service Bindings: https://developers.cloudflare.com/workers/runtime-apis/bindings/service-bindings/
- Cloudflare Workers Secrets: https://developers.cloudflare.com/workers/configuration/secrets/

## 8. Safety boundary

This gate is documentation-only. No issuer, OIDC keypair, JWKS, AWS IAM provider/role, Google WIF pool/provider, service account, broker, KMS key, credential, Worker Secret/binding, route, scheduler, D1 migration, endpoint activation or deployment was created or changed. No Machine 2 tests are required or claimed because no executable source changed.
