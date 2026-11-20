# Shared Notes Hub — Provider compatibility spike 40.17.21

- Status: research complete; provider selection intentionally blocked pending workload-identity proof
- Date: 2026-11-20
- Scope: documentation only; no cloud resources, keys, credentials, bindings, routes, adapters, migrations or deployments created
- Runtime under review: Cloudflare Workers
- Existing signer contract: ECDSA P-256 / SHA-256, provider DER signature, local conversion to IEEE-P1363, independent verification against a separately trusted public JWK

## 1. Executive decision

**Do not select AWS KMS or Google Cloud KMS yet.** Both providers are cryptographically compatible with the existing ECDSA P-256/SHA-256 contract and both expose DER-encoded ECDSA signatures. The unresolved critical dependency is how the Cloudflare Worker obtains a narrowly scoped, short-lived identity for the provider API without embedding a long-lived cloud access key or service-account key.

The current repository has no provider SDK, identity binding, OIDC token supplier, provider endpoint or credentials. Cloudflare documents Worker Secrets as encrypted values accessible to Worker code; that is useful for storing a bootstrap secret but does not itself establish workload identity federation. The reviewed Cloudflare material did not establish a native Worker-issued OIDC workload assertion suitable for direct federation to either provider. This is a research gap, not proof that no supported integration exists.

**Gate outcome:** provider-neutral signer boundary remains unchanged. No adapter implementation should begin until a tested identity design is selected and explicitly approved.

## 2. Compatibility matrix

| Requirement | AWS KMS | Google Cloud KMS | Assessment |
|---|---|---|---|
| P-256 / SHA-256 | `ECDSA_SHA_256` | `EC_SIGN_P256_SHA256` | Both compatible |
| Input mode | `MessageType=DIGEST` for precomputed SHA-256 digest; raw messages limited to 4096 bytes | `digest.sha256` request field | Both can sign the existing payload digest |
| ECDSA output | DER-encoded signature | DER-encoded signature | Existing DER-to-P1363 converter can be reused |
| Public-key retrieval / independent verification | `GetPublicKey`; public verification supported | `getPublicKey`; public verification supported | Compatible with current trusted-key verification boundary |
| Provider permission | `kms:Sign` on the key | `cloudkms.cryptoKeyVersions.useToSign` | Both support narrow key-level permission |
| Workload identity | IAM OIDC federation requires a registered external OIDC provider, discovery metadata/JWKS and matching audience | Workload Identity Federation accepts external OIDC providers and supports attribute mappings/conditions for short-lived credentials | Neither is proven to accept an identity assertion natively issued by this Worker deployment |
| Timeout / cancellation | HTTP request can be bounded client-side; provider execution after client abort is not proven canceled | HTTP request can be bounded client-side; provider execution after client abort is not proven canceled | Keep durable job/lease fencing; never assume abort means no remote execution |
| Audit | KMS API activity can be audited through AWS audit services; must be configured and verified | Cloud Audit Logs must be enabled/verified for the KMS operation | Define required evidence before key creation |

## 3. Evidence and implementation implications

### AWS KMS

- The `Sign` API supports `ECDSA_SHA_256`, requires an asymmetric `SIGN_VERIFY` key and `kms:Sign` permission.
- AWS documents ECDSA signatures as DER-encoded. It also supports external public-key verification using `GetPublicKey`.
- The current canonical payload limit is 16 KiB, which exceeds AWS KMS's 4096-byte raw-message limit. The adapter must therefore compute SHA-256 locally and submit the 32-byte digest with `MessageType=DIGEST`; it must not submit the full payload as RAW.
- IAM OIDC federation requires a public issuer URL, discovery document, JWKS, issuer and audience alignment, then a role trust policy. The Worker must first possess a trustworthy short-lived OIDC assertion from an issuer accepted by AWS. No such Worker identity source has been demonstrated in this spike.

### Google Cloud KMS

- `EC_SIGN_P256_SHA256` is the documented recommended P-256/SHA-256 asymmetric signing algorithm.
- `AsymmetricSign` accepts a SHA-256 digest. Google's examples recommend verifying request/response integrity with CRC32C, including the returned signature checksum.
- Google explicitly documents that Cloud KMS returns DER-encoded ECDSA signatures. This matches the existing converter input.
- Google Workload Identity Federation supports external OIDC issuers, attribute mappings and CEL attribute conditions, and is designed to exchange external credentials for short-lived Google credentials. The missing proof remains the Worker-side issuer/token-supplier integration and its claims, audience, subject stability and rotation behavior.

### Cloudflare Workers

- Worker Secrets are encrypted values accessible to Worker code. They are appropriate for secrets only where a bootstrap credential is unavoidable and approved; a long-lived AWS access key or Google service-account JSON key is not accepted as the default design.
- The existing processor uses AbortSignal and a 30-second default timeout inside a 60-second lease. The adapter must pass the signal to the outbound request and stop local waiting on timeout. This is not evidence that the KMS service did not receive or execute a request.
- Keep the existing durable job UUID as the correlation identifier. Do not claim exactly-once signing. A retry may cause more than one provider execution; only the current D1 lease holder may persist a locally verified signature.

## 4. Recommended next architecture gate

Before choosing a provider, prove one of these designs in a disposable, non-production environment after explicit approval:

1. **Direct federation:** a supported OIDC issuer/token source for the Worker, with immutable subject, fixed audience, short token lifetime, issuer discovery/JWKS, rotation plan and provider-side condition restricting the exact Worker identity.
2. **Dedicated signing broker:** Worker authenticates to a separately isolated broker using a narrowly scoped, rotatable service credential or mutual TLS; the broker alone obtains cloud-native workload identity and calls KMS. The broker must enforce fixed key ID, purpose, algorithm, payload size, rate limits and durable job correlation. This adds a service and operational boundary and must be separately approved.

Do not fall back to long-lived cloud administrator keys or broad service-account credentials stored as Worker Secrets.

## 5. Adapter contract requirements (provider-neutral)

- Fixed key identity and immutable key version / ARN / resource name.
- Fixed ECDSA P-256 + SHA-256; reject algorithm substitution.
- Hash the exact canonical UTF-8 payload once. For APIs that accept digest input, explicitly use digest mode to avoid accidental double hashing.
- Validate provider response resource identity and algorithm metadata.
- Validate transport integrity where supported (Google CRC32C request/response checks).
- Decode DER strictly, convert to IEEE-P1363, and verify locally against the independently pinned trusted public key before D1 completion.
- Propagate AbortSignal to the outbound request; use a bounded request deadline shorter than the D1 lease with the existing safety margin.
- Treat timeout as ambiguous remote execution. Reuse the same durable job ID and payload digest; never persist a late response after timeout or lease loss.
- Emit privacy-safe audit fields: signing job ID, provider, key version, algorithm, purpose, result class, latency and correlation ID. Never log payload, private material, access tokens or full signatures.
- Test transient transport failures separately from malformed/substituted cryptographic output. Transient errors requeue; integrity/output errors quarantine.

## 6. Exit criteria for provider selection

- A documented, supported Worker-to-provider identity flow is demonstrated without long-lived cloud private keys.
- Trust conditions bind issuer, audience and immutable subject to the one intended workload.
- Token acquisition and KMS request deadlines fit within the 60-second lease and 5-second safety margin.
- Provider cancellation semantics are tested; ambiguous completion is handled as at-least-once execution with D1 lease fencing.
- A disposable non-production P-256 key proves DER output, public-key export, local verification and key-version pinning.
- Audit event visibility and retention are demonstrated.
- Owner explicitly approves the provider and any external resources before provisioning.

## 7. References

- AWS KMS Sign API: https://docs.aws.amazon.com/kms/latest/APIReference/API_Sign.html
- AWS asymmetric key specs: https://docs.aws.amazon.com/kms/latest/developerguide/symm-asymm-choose-key-spec.html
- AWS IAM OIDC provider requirements: https://docs.aws.amazon.com/IAM/latest/UserGuide/id_roles_providers_create_oidc.html
- Google Cloud KMS signatures and DER format: https://cloud.google.com/kms/docs/create-validate-signatures
- Google Cloud KMS algorithms: https://cloud.google.com/kms/docs/algorithms
- Google Workload Identity Federation: https://cloud.google.com/iam/docs/workload-identity-federation
- Google WIF external providers and conditions: https://cloud.google.com/iam/docs/workload-identity-federation-with-other-providers
- Cloudflare Workers Secrets: https://developers.cloudflare.com/workers/configuration/secrets/
- Cloudflare Workers limits and request lifetime: https://developers.cloudflare.com/workers/platform/limits/

## 8. Boundary

This spike is research/documentation only. It does not authorize or perform cloud account access, provider selection, KMS key creation, IAM/WIF configuration, Worker secret/binding changes, SDK installation, adapter code, external network calls from the application, routes, schedulers, remote D1 migrations or deployment.
