# Founder Provisioning Approval Contract

**Status: OWNER-APPROVED DESIGN DECISION — DESIGN ONLY — NOT IMPLEMENTED — NOT A PROVISIONING COMMAND**

This document records the owner's explicit single-owner approval model for the first Founder enrollment and defines a Founder-specific bootstrap ceremony. It authorizes this design direction only; it does not itself approve a concrete Founder ID/device enrollment, create a trust anchor, provision credentials or identity, grant capabilities, or activate any service. Existing provisioning behavior remains unchanged.

## 1. Repository findings

The current repository establishes these boundaries:

- The root `README.md` states that Founder approval is the final authority for product and deployment decisions; Council and automation operate only within explicitly authorized boundaries.
- `tools/founder-auth-server/provision-founder.ts` interactively collects Founder ID, device fingerprint, and a hidden secret, then creates a credential through the create-once store. This entry point does not consume an approval record.
- `tools/founder-auth-server/provision-founder-identity.ts` collects an identity ID, local OS username, a free-form approval ticket/reason, and a confirmation phrase. The ticket/reason is not resolved against an authoritative approval source.
- `FounderIdentityRegistryOperator.ts` derives the operator identifier from the local OS account. That is attribution, not proof of Founder authorization.
- `SqliteFounderIdentityRegistry.ts` records local operator attestation in its audit chain. The chain is stored in the same SQLite database and does not independently establish the authenticity of an approval.
- `src/core/security/governance/SecurityGovernanceDecisionService.ts` currently keeps decisions in a process-local Map. Its approve/reject methods do not authenticate a principal. It is not suitable as a provisioning approval authority.
- `tools/council/approval.ts` is a read-only pending-queue viewer, not an approval issuer.

No authoritative, durable, independently verifiable approval artifact or trusted operator-authorization source was identified in the inspected paths. Do not treat a Council recommendation, a free-form ticket string, an OS username, or a local confirmation phrase as such evidence.

## 2. Authority model

1. Founder approval remains the final authorization for Founder provisioning.
2. Council and automation may prepare evidence and recommendations; neither may mint or substitute for Founder approval.
3. The operator is the actor who executes the local procedure. Operator attribution does not itself grant authority.
4. The credential store and identity registry remain persistence mechanisms, not approval authorities.
5. Provisioning must fail closed when approval authenticity, scope, subject, or freshness cannot be verified.

## 3. Proposed approval envelope

A future approval artifact should be immutable and independently verifiable. Its logical fields are:

| Field | Requirement |
|---|---|
| `schemaVersion` | Exact supported version; unknown versions rejected |
| `approvalId` | Unique, bounded identifier |
| `decision` | Exactly `APPROVED`; all other states rejected |
| `subjectFounderId` | Exact Founder ID being provisioned |
| `deviceFingerprint` | Exact device binding, where credential provisioning requires it |
| `permittedOperations` | Explicit allow-list: `CREDENTIAL_PROVISION` and/or `IDENTITY_PROVISION` |
| `approvedAt` / `expiresAt` | Valid bounded time interval; expired and future-dated approvals rejected |
| `approverPrincipal` | Stable identity of the approving Founder |
| `evidenceDigest` | Digest binding the approval to the exact canonical subject, device, and permitted operations |
| `signature` | Cryptographic authenticity proof verified against a separately trusted public-key anchor |

The canonicalization format, signature algorithm, key identifier/rotation policy, revocation mechanism, and trusted public-key distribution are intentionally unspecified. They must be selected from an existing approved MysticOS trust mechanism if one exists; otherwise they require an explicit security design decision. Do not invent a parallel keyring or trust store in the implementation.

A plain JSON file, database row, ticket number, hash chain stored beside the data, or operator-entered phrase is not sufficient by itself.

## 4. Required provisioning checks

Both entry points must eventually consume the same approval-verification boundary:

- Verify artifact structure and supported schema.
- Verify signature against the configured trusted anchor; missing or unknown anchors reject.
- Require `decision = APPROVED`.
- Match `subjectFounderId` exactly to the entered Founder ID / identity ID.
- Match device fingerprint exactly for credential provisioning.
- Require the operation to be explicitly present in `permittedOperations`.
- Enforce approval validity interval and reject replay/consumption.
- Reject duplicate or conflicting approvals and any approval already consumed.
- Record approval ID, evidence digest, operation, subject, operator attribution, and result in the existing audit event without recording secrets or private key material.
- Preserve create-once credential semantics, immutable audit behavior, and one-way identity revocation.

The two provisioning commands must not be able to use different Founder IDs. The identity and credential records must resolve to the same exact Founder subject before authentication can succeed. Existing runtime identity matching remains necessary but is not a substitute for provisioning-time approval binding.

## 5. Bootstrap and trust-anchor blocker

The initial Founder credential cannot be authorized by a Founder credential that does not yet exist. This is a bootstrap trust problem, not something that should be bypassed with a default operator, OS username, Council vote, or self-signed local file.

**Superseded by the owner decision in Section 14.** The owner has selected a single-owner authority model for the first Founder enrollment and has confirmed direct custody of a Founder-specific trust anchor through a channel/process independent of ordinary runtime. The concrete custody medium, cryptographic profile, target-host import procedure, recovery custodian, and later-enrollment policy remain implementation-time decisions and must be documented before code is written. Until a trust anchor is actually established and independently verified on the target host, no approval artifact can be treated as authentic.

## 6. Operator authorization

The local OS username may remain as an audit attribution field. It must not be interpreted as an authorization decision.

The future operator check must be an explicit policy boundary backed by the approved provisioning ceremony. It must distinguish:
- who executed the command;
- who approved the exact operation;
- which Founder subject and device were approved;
- whether the approval is still valid and unused.

Do not reuse `FounderCommandAuthorization` or `AuthorityGuard` as-is: those classes authorize in-memory Founder commands against supplied identity/permission objects and do not establish an authenticated server session, signed approval artifact, durable approval, or bootstrap trust.

## 7. Non-goals and preservation constraints

This proposal does not:
- change credential hashing, secret input, create-once storage, file permissions, or locking;
- change the SQLite schema, audit hash-chain format, triggers, or revocation behavior;
- authorize production service startup, deployment, public ingress, recovery, or broader capabilities;
- treat Zalo identity, Council decisions, local OS accounts, or local files as Founder approval;
- provision a real or synthetic Founder against an existing database.

## 8. Implementation gate

Implementation may begin only after the bootstrap authority and trusted-anchor source in Section 5 are explicitly resolved. The first implementation slice should be limited to a pure approval-envelope parser/verifier contract and fail-closed unit tests using synthetic test keys. Wiring either provisioning entry point, consuming approvals durably, or changing persistence requires a separate review of replay/atomicity and failure ordering.

No runtime source, configuration, database, credential, service, or ACL was changed as part of this proposal.


## 9. Follow-up source audit: existing bootstrap/authentication mechanisms

The following current-main sources were inspected after the initial proposal:

- `src/core/security/authentication/DefaultDenyFounderAuthenticationSource.ts` returns `null` unconditionally. The exported `FounderAuthenticationRuntime` defaults to this source, so the default runtime does not supply a bootstrap authority.
- `src/core/security/authentication/ProductionFounderAuthenticationSource.ts` is an adapter around an injected `FounderAuthenticationAuthority`. Its default authority is `null`; the adapter returns no assertion without an explicitly supplied authority, secret, and device fingerprint.
- `docs/integrations/ZALO_ACCOUNT_LINKING_DESIGN.md` states that no production gateway/authority wiring was found and that the local `LocalFounderAuthenticationSource` / `FounderIdentityBootstrap` path is development compatibility only. It requires a configured production authority and an already-existing, verified Founder identity.
- `FounderAuthenticationGateway` validates an assertion returned by its source and matches its identity ID to the active context. This is an authentication/activation boundary for an existing identity, not a first-enrollment approval issuer.
- `docs/WINDOWS_11_OPERATIONS_MANAGER_DESIGN.md` explicitly requires credential provisioning and identity provisioning to remain separate, explicitly authorized steps with approved Founder ID and approval evidence. It also prohibits the Operations Manager from invoking either command automatically.
- `docs/integrations/SHARED_NOTES_DEVICE_ENROLLMENT_PROTOCOL.md` specifies a one-time, 32-byte out-of-band bootstrap capability for the separate Shared Notes Pilot. That document explicitly excludes Founder Auth credentials and existing MysticOS login sessions from its enrollment credentials. Its bootstrap capability is therefore not reusable as Founder approval evidence.

These findings narrow the bootstrap decision: neither the default Founder authentication runtime, the injected production-authentication adapter, the development local bootstrap, nor the Shared Notes bootstrap capability supplies the missing first-Founder approval root. The repository documents the need for approved Founder provisioning evidence but the inspected sources do not define its authoritative issuer, delivery channel, or trust-anchor custody.

## 10. Historical decision checkpoint

The earlier owner/governance decision blocker was resolved at the design level by the explicit owner decision recorded in Section 14. The design remains non-implemented: no authority key or approval artifact has been created, no trust anchor has been delivered or pinned, and neither provisioning command consumes approval evidence.


## 11. Follow-up audit: existing Founder step-up signing mechanism

Additional current-main sources were inspected:

- `tools/auth-contracts/FounderStepUpProof.ts` defines a signed assertion with fixed issuer `mysticos-founder-auth`, audience `mysticos-zalo-auth`, and purpose `ZALO_ACCOUNT_LINK`. It binds an existing Founder identity, verified/active status, Zalo session digest, issue/expiry times, and a nonce. Its maximum lifetime is five minutes.
- `tools/founder-auth-server/FounderStepUpProofIssuer.ts` uses HMAC-SHA256 with a server-only signing key of at least 32 bytes. It first verifies the already-provisioned Founder credential, re-reads the credential to detect replacement, resolves the credential's Founder ID against the active verified identity registry, re-reads the credential, then issues the short-lived assertion.
- `docs/integrations/ZALO_FOUNDER_STEP_UP_OPERATIONS_RUNBOOK.md` requires separate high-entropy signing and service-request HMAC keys, provisioned out-of-band through a deployment secret manager or protected service environment. The keys must be distinct, shared only by the two trusted services, inaccessible to browser code, and rotated in a controlled maintenance window. The runbook describes operational key custody, not who authorizes the first Founder or who is the governance issuer of a provisioning approval.
- `docs/integrations/ZALO_ACCOUNT_LINKING_DESIGN.md` explicitly states that the step-up proof issuer, production signing-key management, authenticated transport, authoritative resolver, audit persistence, and step-up endpoint are not wired into the running service composition. The linking flow remains not production-enabled.

### Security disposition

This is a useful existing pattern for *subsequent* purpose-bound proof after a Founder credential and active verified identity already exist. It is not reusable as the first-Founder approval mechanism:

1. The issuer requires a working Founder credential before it can issue any assertion.
2. Its purpose is fixed to `ZALO_ACCOUNT_LINK`; it cannot authorize `CREDENTIAL_PROVISION` or `IDENTITY_PROVISION`.
3. HMAC is a shared-secret MAC, not a public-key signature. Every holder of the shared key can mint assertions; it does not by itself distinguish the Founder approver from the service operator.
4. The deployment secret manager provides a custody mechanism for service secrets, but the inspected runbook does not identify the governance authority that approves initial enrollment or controls the initial secret injection.
5. The runbook's out-of-band key provisioning is an operational instruction, not an independently authenticated Founder approval record.

Therefore, do not adapt this HMAC key or assertion for provisioning approval, and do not broaden its fixed purpose. Its existing narrow scope and key separation must remain intact.

## 12. Updated implementation gate

The accountable authority model is now owner-selected and single-owner. Implementation remains gated on a separate technical/security review of the Founder-specific asymmetric approval envelope, trust-anchor delivery and pinning, durable one-time consumption, audit evidence export, key rotation, emergency revocation, recovery, and exact integration failure ordering. The approval authority, operator attribution, and runtime secret custody must remain distinct concepts.

No key generation, token generation, verifier implementation, provisioning integration, or persistence change is authorized by this design-only decision.


## 13. Cross-domain trust-governance precedent review

A targeted repository search found two Shared Notes design documents with more explicit trust-anchor governance requirements:

- `SHARED_NOTES_EDGE_PRIVACY_OPERATOR_TRUST_PREFLIGHT_40_18_4.md` requires key administration to be separate from signer invocation; key create/activate/disable/rotate/revoke must use an audited operator workflow and two-person operational approval. It also requires independent trust-anchor delivery, pinned key metadata, documented custodian/resource/version/access policy, rotation and revocation contacts, recovery constraints, and independent test-signature verification.
- `SIGNER_BROKER_BOUNDARY_DESIGN_40_17_23.md` separates runtime signing permission from key administration, pins the exact key and algorithm, rejects caller-selected key/algorithm, and requires explicit owner approval before disposable non-production proof.

These are useful governance patterns, not an existing Founder Auth authority. They belong to the Shared Notes/Hub signing boundary, refer to different principals and resources, and do not establish that the same custodians, approval policy, KMS/HSM, certificate authority, or independently authenticated release channel exist for Founder provisioning. Do not reuse their keys, principals, bootstrap capabilities, endpoints, or trust anchors.

The targeted repository searches in this continuation did not identify a documented MysticOS-wide PKI/certificate authority, cloud secret-manager deployment, enterprise identity-provider integration, or Windows device-management channel that is designated as the Founder first-enrollment authority. Search results are not an exhaustive proof that no such external organizational control exists.

### Decision-ready disposition

The owner has now explicitly selected a Founder-specific single-owner authority model. Shared Notes' two-person approval model remains a separate domain precedent and is not imported into Founder Auth. The Founder ceremony below defines the design direction; it does not claim an existing external channel, key, custodian service, or trust anchor has already been provisioned.


## 14. Owner decision: single-owner first-Founder authority

**Decision recorded from explicit owner instruction in this conversation (2026-12-15):**

1. The owner self-approves the first Founder enrollment under a **single-owner approval** model.
2. The owner is the accountable approval authority and directly retains custody of the Founder-specific trust anchor.
3. Trust-anchor custody and approval signing must use a channel/process independent of ordinary MysticOS runtime.
4. Do not reuse Shared Notes tokens, keys, principals, endpoints, trust anchors, or its two-person governance policy.
5. Do not reuse or broaden `FounderStepUpProofIssuer.ts`, its HMAC signing key, issuer/audience, or fixed `ZALO_ACCOUNT_LINK` purpose.
6. The design must provide durable audit evidence, controlled rotation, and emergency revocation.

This records the owner's governance choice, not proof of the owner's civil identity or possession of any cryptographic key. The owner's identity-to-key binding must be established by the independent ceremony before any signed approval is trusted. Single-owner approval deliberately does not require a second approver; it must instead preserve strong separation between the approval authority channel and the runtime being bootstrapped.

## 15. Founder-specific first-enrollment bootstrap ceremony

### 15.1 Trust architecture

Use a **Founder-only asymmetric signing authority**:

- The owner-controlled private signing key is held outside the target MysticOS runtime, preferably in an offline or hardware-protected custody boundary selected during implementation review.
- The target host receives only the corresponding public trust anchor through an independently authenticated delivery channel. The target host must not obtain its initial trust anchor from the Founder Auth runtime, the provisioning command, a local database, a downloaded approval document, or a key supplied by the same untrusted host.
- The approval artifact is signed by the owner-controlled private key and verified locally against the already-pinned Founder public key.
- The verification profile is purpose-specific and limited to first-Founder provisioning. It is not a general signing service and is not a runtime login/session assertion.
- Cryptographic algorithm, canonical serialization, key encoding, key identifier format, hardware/custody medium, and trust-anchor file/container format remain to be selected and reviewed before implementation. No private/public keypair is generated by this document.

### 15.2 Independent trust-anchor establishment

1. On a separately controlled trusted device or offline ceremony environment, the owner establishes or selects the Founder-only signing key under the approved custody medium. This is a future operation, not performed by this documentation change.
2. Export or display only the public-key trust-anchor material and a canonical fingerprint. Never export the private key to the target host, repository, ordinary environment variables, command line, chat, or runtime configuration.
3. Transfer the public anchor to the target host using a separately authenticated physical or organizational channel. The transfer channel must not depend on the MysticOS process or credentials being initialized.
4. Verify the full fingerprint through a second independent channel before pinning. A fingerprint displayed by the same transfer medium alone is not independent verification.
5. Record the anchor ID, algorithm/profile, fingerprint, owner/custody statement, establishment time, target environment/device scope, and verification evidence in the external ceremony record. The target host's pinned public key must match that record exactly.
6. If the independent channel, fingerprint, custody, or target binding cannot be verified, abort. No local fallback, self-signed trust-on-first-use, OS username, or runtime-provided key is accepted.

### 15.3 Approval envelope and scope

For each provisioning operation, the owner signs a distinct immutable approval envelope. Minimum logical claims:

| Claim | Required semantics |
|---|---|
| `schemaVersion` | Exact supported version; unknown versions fail closed |
| `approvalId` | Unique unpredictable identifier |
| `decision` | Exactly `APPROVED` |
| `approverPrincipal` | Stable owner authority identifier bound to the pinned Founder trust anchor |
| `subjectFounderId` | Exact Founder ID; no wildcard or inferred identity |
| `deviceFingerprint` | Exact target device fingerprint |
| `permittedOperation` | Exactly one of `CREDENTIAL_PROVISION` or `IDENTITY_PROVISION` per envelope |
| `approvedAt` / `expiresAt` | Bounded validity interval; reject expired, future-dated, or excessive lifetime |
| `anchorId` | Exact pinned trust-anchor identifier |
| `evidenceDigest` | Digest over the canonical subject, device, operation, and approval claims |
| `nonce` | Unique anti-replay value |
| `signature` | Asymmetric signature over the canonical envelope, verified only against the pinned Founder public key |

The credential and identity operations require separate approvals and separate consumption records. Both must bind to the same exact Founder ID; credential approval also binds to the exact device fingerprint. A free-form ticket/reason and the operator confirmation phrase remain descriptive/interactive evidence only and never replace the signed envelope.

### 15.4 Ceremony execution sequence

1. **Prepare without mutation:** identify the exact Founder ID, target device fingerprint, intended single operation, credential/identity destination, and bounded approval window. Read and record relevant existing-state identifiers without modifying them.
2. **Owner review:** on the independent authority device, review the exact canonical claims and approve or reject. The owner must see the Founder ID, device fingerprint, operation, target environment, and expiry before signing.
3. **Sign outside runtime:** produce the signed approval artifact using the Founder-only private key. The private key never enters the target host or MysticOS process.
4. **Transfer artifact:** deliver the signed artifact to the target host through a controlled channel. Treat the artifact as public-but-sensitive authorization evidence; do not place it in source control, logs, shell history, or browser-accessible paths.
5. **Verify before any mutation:** a future verifier checks schema/canonical form, signature, pinned anchor ID, exact subject/device/operation, time bounds, nonce, revocation status, and unused approval state. Any mismatch or unavailable dependency aborts before credential or registry mutation.
6. **Consume once:** future implementation must durably reserve/consume the approval atomically with the relevant provisioning transaction or use a crash-safe reservation/finalization protocol. Concurrent replay, duplicate use, partial completion, and ambiguous crash recovery must fail closed. Do not claim this property until a persistence design and adversarial tests prove it.
7. **Execute the separately authorized operation:** credential provisioning and identity provisioning remain separate explicit operator actions. Do not automatically invoke one from the other or from Operations Manager.
8. **Read back and reconcile:** verify the exact resulting Founder ID and device binding without exposing credential material. Record whether the operation succeeded, failed before mutation, or entered an ambiguous state requiring manual reconciliation.
9. **Close ceremony:** export the signed approval, anchor ID/fingerprint, verification result, consumption receipt, operator attribution, result, timestamps, and any failure/recovery record to an independently controlled audit destination.

### 15.5 Audit and evidence requirements

Maintain two complementary evidence records:

- **Local operational audit:** approval ID, envelope digest, anchor ID, exact operation, Founder ID, device fingerprint where applicable, operator OS identity as attribution only, verification result, consumption result, timestamps, and provisioning outcome. Never record Founder secrets, credential verifier contents, private keys, raw secret input, or full sensitive authentication payloads.
- **Independent custody/audit record:** owner approval record, signed envelope, public anchor fingerprint and version, independent fingerprint verification evidence, key custody events, delivery/receipt evidence, consumption receipt, and export/retention location under a separately controlled account/device/system.

A hash chain in the same SQLite database is not an independent audit record. If independent evidence export is unavailable, the ceremony must not claim independently durable audit completion; provisioning remains blocked unless the owner explicitly accepts a documented alternative evidence destination before implementation.

### 15.6 Rotation, revocation, and recovery

- **Planned rotation:** establish a new Founder-only key and public anchor through the same independent ceremony; verify its fingerprint independently; publish an authenticated anchor transition containing old/new anchor IDs, sequence, activation time, and overlap policy; then retire the old key only after verification and pending-approval handling are complete.
- **No silent replacement:** never replace a pinned public key merely because a new key appears locally. Unknown, rolled-back, expired, or unlinked anchor versions fail closed.
- **Emergency revocation:** the owner can declare an anchor compromised or unavailable through the independent authority channel. Mark that anchor revoked in the authoritative revocation record, reject all approvals signed by it, invalidate outstanding unconsumed approvals under it, and block provisioning until a replacement anchor is independently established and verified.
- **Lost custody / recovery:** do not recover or recreate the private key from Founder runtime, credential database, identity registry, Shared Notes keys, or Zalo Step-up material. Recovery requires a separately documented owner-controlled recovery ceremony and re-establishment of the public trust anchor. If owner custody cannot be proven, stop; do not synthesize a replacement authority.
- **Audit:** record rotation/revocation reason, old/new anchor IDs and fingerprints, authority action, timestamps, affected pending approvals, verification evidence, and recovery outcome without exposing private material.

### 15.7 Failure and abort conditions

Abort before any filesystem/database mutation when any of the following holds: missing or unverified trust anchor; fingerprint mismatch; invalid signature/canonical encoding; unknown schema/algorithm/key ID; wrong Founder ID/device/operation/environment; expired or future-dated approval; replay or already-consumed approval; revoked/rolled-back anchor; unavailable revocation/consumption state; conflicting existing credential/identity; or inability to write the required audit evidence.

Do not fall back to local OS identity, Council approval, a free-form ticket, a local hash chain, a self-signed key, Shared Notes bootstrap, or Zalo Step-up HMAC.

## 16. Implementation boundary and current disposition

**Owner authority model: DECIDED. Founder-specific ceremony: DESIGNED. Implementation/provisioning: NOT AUTHORIZED BY THIS CHANGE.**

This update is documentation-only. It does not generate, import, pin, or rotate keys; create tokens or approval artifacts; change source/runtime/configuration; add or migrate database tables; write credentials or identity records; alter ACLs; start services; or modify existing user data.

Before implementation, require a separate review to select the cryptographic/canonicalization profile and custody medium, prove independent anchor delivery, design crash-safe one-time consumption and independent audit export, define revocation availability/fail-closed behavior, and add adversarial tests. Only then may a separately scoped implementation decision authorize code changes.


## 17. Technical design review: cryptography, canonicalization, Windows custody, and crash recovery

This section records a read-only review of current-main implementation patterns. It narrows the design but does not authorize implementation or claim that the required independent custody infrastructure exists.

### 17.1 Cryptographic profile

**Candidate profile: Ed25519**, subject to a separate implementation review and compatibility tests on the supported Node.js runtime.

The repository already uses Node's built-in `node:crypto` Ed25519 APIs in the release-provenance tooling, including `createPrivateKey`, `sign(null, message, privateKey)`, public-key verification, and explicit `asymmetricKeyType` checks. This is evidence that the algorithm is technically available in the repository's Node environment; it is not authority to reuse the release-signing key, key ID, keyring, custody process, or trust domain.

Founder provisioning must have its own keypair, anchor identifier, fingerprint, custody record, and lifecycle. The Founder verifier must pin the permitted algorithm in policy and reject caller-selected or artifact-selected algorithms. Do not reuse Shared Notes material or the HMAC key/purpose of Founder Step-up.

### 17.2 Canonical envelope and signature input

Before implementation, freeze a versioned wire format with these minimum requirements:

- Canonical JSON serialization using RFC 8785 JSON Canonicalization Scheme (JCS), encoded as UTF-8 without a byte-order mark.
- Strict schema validation, exact supported version, bounded strings/numbers, and rejection of unknown fields.
- Duplicate JSON object member names must be rejected before ordinary object materialization; `JSON.parse()` alone is not sufficient to establish this property.
- The signature input must include a fixed, versioned Founder-provisioning domain-separation prefix followed by the canonical envelope bytes. The prefix must be distinct from release provenance, Shared Notes, Founder Step-up, and every other signing purpose.
- The algorithm is fixed by verifier policy. A signed artifact cannot negotiate or downgrade its own algorithm.
- Signature encoding must be fixed and strictly validated; malformed, non-canonical, or ambiguous encodings are rejected.
- The signed claims must bind the exact schema version, approval ID, decision, approver principal, Founder ID, device fingerprint where required, one permitted operation, validity interval, anchor ID, evidence digest, and nonce.

For avoidance of ambiguity, the Section 15.3 single-operation rule is normative: one envelope authorizes exactly one operation. The earlier generic `permittedOperations` wording in Section 3 is superseded and must not be implemented as a multi-operation grant.

### 17.3 Windows trust-anchor custody and local protection

The inspected credential and registry implementations use POSIX mode-bit checks only when the platform is not Windows. Those checks do not prove Windows ACL security. No current-main evidence reviewed for this design establishes a Founder-specific Windows trust-anchor import/pinning mechanism or a designated Windows PKI/TPM/HSM authority.

Before implementation, specify and test:

- An independently authenticated delivery route for the public anchor, separate from MysticOS runtime and from the approval-artifact transfer route.
- Out-of-band verification of the complete public-key fingerprint and exact target host/environment binding.
- A pinned anchor record protected against unauthorized write, replacement, rollback, and deletion.
- Windows ACL validation for the anchor and any local consumption state, including owner, explicit and inherited ACEs, inheritance behavior, and the principals permitted to modify them.
- A recovery procedure that does not derive trust from the target runtime, credential store, identity registry, or the same host's untrusted state.

Do not assume that the Windows certificate store, TPM, a hardware security module, or an enterprise PKI is available or approved. Select a custody medium only after confirming its actual availability, ownership, threat model, recovery behavior, and independent administration. The private key remains outside the target runtime.

### 17.4 One-time consumption and cross-store crash consistency

Current persistence has two independent commit domains: the credential store uses a create-once filesystem operation and lock, while the identity registry uses SQLite transactions and triggers. There is no shared transaction manager or atomic commit spanning these stores. Consequently, neither a single SQLite transaction nor the existing credential-store lock can make credential provisioning, identity provisioning, external approval consumption, and independent audit export one atomic operation.

A future design must choose and prove a crash-safe state machine for each single-operation approval. At minimum, it must distinguish:

- `UNSEEN`: no consumption record exists;
- `RESERVED`: the approval is durably claimed by one operation attempt;
- `COMMITTED`: the exact intended provisioning result has been read back and reconciled;
- `ABORTED_NO_MUTATION`: evidence proves the attempt stopped before any protected mutation;
- `IN_DOUBT`: crash or I/O failure prevents proving whether mutation occurred.

The design must define concurrency exclusion, durable write ordering, fsync/flush guarantees for the selected platform and storage medium, idempotent reconciliation, and authenticated recovery transitions. A consumed or in-doubt approval must never silently return to `UNSEEN`. Reuse is prohibited unless independent evidence proves that no protected mutation occurred and an explicitly authorized recovery procedure permits a new approval.

The reservation/consumption journal must be durable and protected independently of the mutable credential/identity records. If the journal is placed in a third local file, it still requires independent protection and backup/recovery controls; simply moving the record to another file on the same writable host does not make it an independent authority or tamper-proof evidence source.

Because credential storage, SQLite identity storage, and independent custody evidence cannot commit atomically, the implementation must explicitly handle every partial outcome. In particular:
- A crash after reservation but before provisioning leaves the approval reserved/in-doubt until reconciled.
- A crash after credential creation but before read-back/audit completion must not trigger a second credential creation attempt; inspect and reconcile the existing create-once record.
- A crash during identity registration must be reconciled against the SQLite identity and audit state without bypassing its triggers or immutable audit rules.
- Failure to export independent evidence must be represented as incomplete evidence, not reported as a completed ceremony.
- No automatic deletion, overwrite, rollback, stale-lock removal, or approval un-consumption is permitted as generic crash recovery.

The state machine and recovery protocol require adversarial tests for process termination at every durable-write boundary, concurrent replay, partial filesystem writes, SQLite busy/crash behavior, unavailable revocation state, and failed evidence export. Do not claim atomicity or exactly-once execution without those proofs.

### 17.5 Independent audit destination and trust-state availability

The independent custody/audit destination must be controlled outside the ordinary MysticOS runtime and must not be the same SQLite database, credential directory, or merely another path writable by the same runtime principal. Its actual medium, access controls, retention, backup, and operator recovery must be selected and verified before implementation.

The verifier must fail closed if the authoritative anchor version or revocation state cannot be obtained and validated. Define monotonic versioning and rollback detection for anchor transitions and revocation records. A cached state may be used only under an explicitly bounded freshness policy that cannot accept a revoked anchor after the allowed freshness interval. If no trustworthy freshness proof is available, provisioning stops.

### 17.6 Implementation gate after this review

The design direction is now narrowed to: Founder-only Ed25519 candidate; JCS canonical envelope; fixed domain separation; exactly one operation per approval; independently delivered and pinned public anchor; Windows ACL-specific protection; crash-safe reservation/reconciliation across independent persistence domains; and external audit/revocation evidence.

These are design requirements, not proof that a suitable Windows custody medium, independent audit destination, or revocation service already exists. Before code changes, separately approve the exact wire schema, signature bytes, duplicate-key parser strategy, custody medium and delivery procedure, Windows ACL policy, consumption state machine, external journal/evidence destination, anchor transition format, revocation freshness/rollback rules, and recovery authority.

**Current authorization remains unchanged:** documentation/design only. No keys or tokens were generated, no approval artifact was created, no trust anchor was imported or pinned, no runtime or provisioning code was modified, and no credential, identity, database, configuration, ACL, service, or existing user data was changed.


### 17.7 Existing strict-parser and JCS implementation precedent

A targeted current-main inspection found concrete Shared Notes implementation/test precedents:

- `cloud/shared-notes-sync/src/security/strictJson.ts` (`c3022edae86a53f341d61986d2069068fd385f0b`) implements recursive duplicate-key rejection, including escaped-equivalent names, rejects malformed/trailing JSON, unpaired surrogates, non-finite numbers, and bounds nesting depth to 16 and node count to 512. It creates parsed objects with a null prototype.
- `cloud/shared-notes-sync/src/security/strictJson.test.ts` (`a163879c32318ede44ad9fb1d8b0309b5e775c9b`) contains unit vectors for top-level/nested/escaped-equivalent duplicate keys, malformed syntax, nesting/node limits, and prototype-like keys.
- `cloud/shared-notes-sync/src/sync/pushPersistence.ts` (`1ca19de48950162c7b4246f8ee91ac472eba10a2`) contains `canonicalizeJsonForJcs`, which orders object keys, uses ECMAScript JSON primitive serialization, rejects non-finite numbers and lone surrogates, and prefixes the semantic Push digest input with a Shared Notes-specific versioned domain string.
- `cloud/shared-notes-sync/src/sync/pushPersistence.test.ts` (`3f9d0d08aab0b8763ef8d1c97bef10b41fd15ba6`) contains JCS-oriented vectors for UTF-16 key ordering, escaping, number serialization (including RFC 8785 Appendix B IEEE-754 cases), array order, Unicode, and invalid values.

These sources improve confidence that strict parsing and JCS-compatible canonicalization are technically achievable in the repository's Node/TypeScript ecosystem. They do **not** authorize importing the Shared Notes protocol, prefix, keys, principals, storage, or trust policy into Founder Auth.

Specific constraints for a future Founder implementation:

1. The strict parser's documented caller contract requires a byte limit and fatal UTF-8 decoding before parsing. The parser itself accepts a JavaScript string and does not enforce the original byte limit or perform byte decoding.
2. The parser's existing depth/node limits are Shared Notes implementation choices, not yet approved Founder limits. Founder schema bounds must be explicitly selected and tested against the maximum legitimate envelope.
3. The JCS helper is embedded in the Shared Notes Push persistence module. Do not create a cross-domain runtime dependency on that module merely to reuse a helper. If an independently owned Founder utility is approved, it must have Founder-specific fixtures and exact byte-level expected outputs.
4. The Shared Notes prefix `MYSTICOS-SHARED-NOTES-PUSH-OPERATION-CANONICAL-V1\n` is forbidden for Founder approval. Founder requires its own fixed domain-separation string and signed-envelope profile.
5. The current strict parser and canonicalizer are source precedents, not independent conformance certification. Founder-specific tests must include raw UTF-8 decoding failures, duplicate keys (including escaped-equivalent names at nested depths), trailing content, depth/node/byte limits, numeric edge cases, Unicode scalar validation, exact canonical bytes, and signature verification over those exact bytes.
6. Approval parsing must operate on the exact received artifact bytes. Do not parse with native `JSON.parse` first and then attempt duplicate-key detection on the materialized object; the duplicate information would already be lost.

The Shared Notes package is configured for Node 24.18.x and Vitest, but its Cloudflare Worker/D1 environment and package boundary differ from `ui/command-center`. Package-level compatibility does not establish that its source module can or should be imported into Founder Auth. A separate dependency review is required.

**Disposition:** existing strict-parser/JCS code and tests may inform an independently scoped Founder implementation after authorization. No Shared Notes code, dependency, prefix, key, token, anchor, principal, or runtime behavior is adopted by this contract.


### 17.8 Founder Approval Envelope v1 — candidate wire schema (not yet normative)

This is a concrete review candidate to make the next security review testable. It is **not** a frozen contract, does not authorize parser/verifier implementation, and does not authorize any real approval. The owner must separately approve the exact field names, bounds, time policy, evidence-digest preimage, and signature framing before implementation.

#### 17.8.1 Proposed transport shape

Use a two-member top-level object so the signed claims are distinct from the detached signature:

```json
{
  "payload": {
    "schemaVersion": 1,
    "approvalId": "00000000-0000-4000-8000-000000000001",
    "decision": "APPROVED",
    "approverPrincipal": "OWNER_PRINCIPAL_ID",
    "subjectFounderId": "FOUNDER_ID",
    "deviceFingerprint": "EXACT_EXISTING_DEVICE_FINGERPRINT",
    "operation": "CREDENTIAL_PROVISION",
    "targetEnvironment": "MYSTICOS_LOCAL",
    "approvedAt": "2026-12-15T09:00:00Z",
    "expiresAt": "2026-12-15T09:05:00Z",
    "anchorId": "FOUNDER_BOOTSTRAP_ANCHOR_1",
    "anchorVersion": 1,
    "evidenceDigest": "sha256:LOWERCASE_HEX_DIGEST",
    "nonce": "BASE64URL_32_RANDOM_BYTES"
  },
  "signature": "BASE64URL_ED25519_SIGNATURE"
}
```

All identifiers and cryptographic-looking values above are illustrative placeholders only; this is not a usable approval artifact or a generated signature. The example deliberately contains no private key, real Founder identity, device fingerprint, or approval evidence.

#### 17.8.2 Candidate field constraints

| Field | Candidate constraint |
|---|---|
| Top-level members | Exactly `payload` and `signature`; reject missing, duplicate, or unknown members |
| `schemaVersion` | Integer exactly `1`; reject all other versions |
| `approvalId` | Lowercase canonical UUID string; globally unique within the Founder approval domain |
| `decision` | Exactly `APPROVED`; no implicit or default decision |
| `approverPrincipal` | Stable owner principal identifier resolved through the independently established owner-to-anchor binding; never derived from OS username |
| `subjectFounderId` | 1–128 printable characters, no surrounding whitespace or control characters, matching the existing Founder provisioning policy; compare byte-for-byte/code-unit-for-code-unit with no case folding or normalization |
| `deviceFingerprint` | Required for `CREDENTIAL_PROVISION`; preserve the exact existing value accepted by `validateFounderProvisioningMetadata`: 1–256 printable characters, no surrounding whitespace or control characters. Do not impose a SHA-256 format or rewrite existing values. For `IDENTITY_PROVISION`, include only if the approved identity record is explicitly device-bound |
| `operation` | Exactly one of `CREDENTIAL_PROVISION` or `IDENTITY_PROVISION` |
| `targetEnvironment` | Exact allow-listed environment identifier; no wildcard or caller override. `MYSTICOS_LOCAL` in the illustrative JSON is not evidence of an existing canonical environment ID and must not be treated as approved until the deployment environment contract is identified |
| `approvedAt`, `expiresAt` | UTC RFC 3339 timestamp with seconds and `Z`; reject offsets, fractional seconds, leap-second ambiguity, invalid dates, and non-canonical forms |
| `anchorId` | Exact identifier of the pinned Founder-only anchor |
| `anchorVersion` | Positive safe integer; must match an authenticated, non-rolled-back anchor state |
| `evidenceDigest` | SHA-256 digest of a separately specified canonical owner-reviewed evidence package; exact preimage format remains an approval gate |
| `nonce` | Exactly 32 bytes encoded as unpadded canonical base64url; unique per approval |
| `signature` | Exactly 64 bytes encoded as unpadded canonical base64url; Ed25519 only under the pinned verifier policy |

The Founder ID bound is grounded in `FounderProvisioningPolicy.ts` and `FileFounderCredentialStore.ts` (1–128 printable characters, no surrounding whitespace; the policy also rejects control characters); the identity registry independently caps `identityId` at 128. The device fingerprint bound/character policy is grounded in `FounderProvisioningPolicy.ts` (1–256 printable characters, no surrounding whitespace/control characters) and the credential record's 256-character limit. The candidate therefore preserves those existing accepted values exactly; it does not mandate a SHA-256 fingerprint format. No numeric limit is established here for owner principal ID, environment ID, or evidence-package size. Those bounds must be selected explicitly before implementation. Reject values outside approved bounds rather than truncating or normalizing them.

#### 17.8.3 Candidate signing and verification framing

Candidate signing input:

1. Parse the original artifact bytes with a strict UTF-8 decoder; reject BOM, malformed UTF-8, duplicate JSON keys, trailing content, and byte-limit violations.
2. Validate the exact transport and payload schemas before signature verification; reject unknown members.
3. Canonicalize only the `payload` object using RFC 8785 JCS.
4. Encode the canonical payload as UTF-8.
5. Prefix it with a Founder-only, versioned domain-separation byte string. Candidate label: `MYSTICOS-FOUNDER-PROVISIONING-APPROVAL-V1\n`. This literal is a proposal, not an activated protocol constant.
6. Verify Ed25519 over those exact bytes using the public key selected by the independently pinned `anchorId` and authenticated `anchorVersion`. Never accept an algorithm or public key supplied by the artifact.

The detached `signature` is not part of the canonical payload and is not recursively signed. The transport object must still be strictly parsed so duplicate or extra top-level members cannot create alternate interpretations.

#### 17.8.4 Candidate time and replay policy

- Require `approvedAt <= now < expiresAt`; equality at expiry is invalid.
- Candidate maximum approval lifetime: five minutes. This is a proposed bootstrap-artifact freshness bound, not copied from or connected to the Zalo Step-up token.
- Require a separately approved maximum clock-skew allowance and a trustworthy local time source; if time confidence is unavailable or the clock is outside the permitted skew, reject.
- `approvalId` and `nonce` are both one-time identifiers. Durable consumption must reject either identifier if previously reserved, committed, or in doubt.
- Credential and identity provisioning require different approval artifacts, different IDs/nonces, and the same exact Founder ID. A successful credential approval cannot authorize identity registration, and vice versa.
- The environment, Founder ID, device fingerprint, operation, anchor ID/version, and evidence digest are all signature-bound. No field may be overridden by command-line arguments or environment variables after verification.

#### 17.8.5 Required independent test-vector package

Before implementation, publish Founder-owned deterministic fixtures with expected raw bytes, canonical payload bytes (hex), domain-separated signing bytes (hex), public-key fingerprint, signature bytes (hex), and expected verifier outcome. Fixtures must use explicitly synthetic test-only keys and identifiers and must never be accepted by a production trust-anchor configuration.

Minimum positive vectors:
- One valid `CREDENTIAL_PROVISION` approval with exact Founder/device/environment binding.
- One valid `IDENTITY_PROVISION` approval with a separate approval ID and nonce but the same Founder ID.
- One vector proving object-property order and insignificant JSON whitespace do not change canonical payload bytes after strict parsing.
- One RFC 8785 numeric/Unicode edge-vector set, including UTF-16 property ordering and IEEE-754 boundary serialization.
- One valid signature verified against the exact pinned test public key and rejected against a different public key.

Minimum negative vectors:
- Duplicate top-level and nested keys, including escaped-equivalent key names.
- Invalid UTF-8, BOM, trailing content, malformed JSON, unpaired surrogates, non-finite/out-of-profile numbers, and oversized/deep/complex artifacts.
- Unknown/missing fields, wrong types, unknown schema version, non-canonical UUID/base64url/timestamp, and unexpected algorithm-like fields.
- Altered payload byte, altered signature, wrong anchor ID/version, wrong Founder ID, wrong device fingerprint, wrong environment, wrong operation, and wrong evidence digest.
- Not-yet-valid, expired, overlong lifetime, clock skew, revoked anchor, stale/rolled-back anchor version, unavailable revocation state, duplicate approval ID, duplicate nonce, and replay after crash in every consumption state.
- Valid credential approval presented to identity provisioning and vice versa.

Every negative vector must assert rejection before protected mutation. Replay/crash vectors must assert that uncertain approvals remain reserved or in-doubt and are never silently reusable. Test outputs must not print private test keys or sensitive approval payloads.

#### 17.8.6 Decisions still required before this schema can become normative

The owner/security review must explicitly accept or change: transport member names; canonical UUID profile; owner principal binding and bounds; exact environment identifiers; timestamp precision and clock-skew allowance; five-minute maximum lifetime; anchor ID/version semantics; evidence-digest preimage and evidence package format; nonce generation/encoding; domain-separation bytes; signature encoding; byte/depth/node limits; whether identity approval binds a device fingerprint; and the independent revocation/time-state freshness contract. The existing Founder ID and device-fingerprint length/printability constraints are compatibility baselines, not new enrollment policy.

Until those decisions are recorded, Section 17.8 is a review proposal only. No parser, canonicalizer, signer, verifier, trust-anchor store, consumption journal, command-line option, runtime path, or provisioning behavior may be implemented on the assumption that this candidate is already approved.


#### 17.8.7 Compatibility correction from current-main source

The candidate values were checked against the current Founder provisioning implementation on `main`:

- `FounderProvisioningPolicy.ts` accepts Founder IDs of 1–128 printable characters and device fingerprints of 1–256 printable characters, rejecting surrounding whitespace and control characters.
- `FileFounderCredentialStore.ts` persists Founder IDs up to 128 characters and device fingerprints up to 256 characters; it does not require either field to be a SHA-256 digest.
- `SqliteFounderIdentityRegistry.ts` caps identity IDs at 128 characters and applies bounded printable-text validation.

Accordingly, the illustrative SHA-256 device-fingerprint value and the SHA-256-only candidate constraint above are withdrawn. The candidate now requires the exact existing device-fingerprint value and preserves its current accepted character/length contract. This is a compatibility correction only; it does not validate the provenance or security strength of an existing fingerprint.

The repository code inspected does not establish a canonical `targetEnvironment` identifier or an authoritative owner-principal identifier. The sample `MYSTICOS_LOCAL` and `OWNER_PRINCIPAL_ID` remain placeholders, not accepted production values. These bindings require an independent deployment/owner identity contract before the envelope can become normative.


#### 17.8.8 Read-only source-of-truth audit: environment and owner principal

A targeted read-only inspection of the current Founder Auth entry point and provisioning commands found:

- `tools/founder-auth-server/start.ts` reads operational settings such as the Founder Auth port, allowed origins, trusted proxies, credential path, identity-registry path, session database path, Step-up signing/service keys, and nonce database path. The inspected entry point does not resolve a canonical deployment-environment identifier for an approval envelope.
- `provision-founder.ts` reads the credential file path and prompts for Founder ID and device fingerprint. It does not obtain an authoritative deployment-environment ID or owner principal.
- `provision-founder-identity.ts` obtains `operatorId` from `getLocalOperatorId()`; `FounderIdentityRegistryOperator.ts` implements that value as the local operating-system username. It is recorded as operator attribution, not authenticated owner authority and not a stable cryptographic principal.
- The identity registry validates and audits that operator string, but its `LOCAL_OPERATOR_ATTESTATION` source is explicitly not third-party identity proof. The approval-ticket/reason prompt is free-form text and is not an authenticated approval record.

**Disposition: unresolved; do not infer or synthesize either value.**

1. `targetEnvironment` must remain an unapproved placeholder until a deployment-owned environment inventory or equivalent authoritative configuration defines immutable environment IDs and their mapping to the exact provisioning target. Do not substitute `NODE_ENV`, hostnames, file paths, port numbers, or operator-supplied CLI/environment strings without an explicit owner-approved mapping.
2. `approverPrincipal` must remain unresolved until the owner-to-Founder-trust-anchor binding is independently established and recorded through the separate custody channel. Do not substitute the local OS username, GitHub login, Founder ID, credential file contents, Zalo identity, or a Shared Notes principal.
3. The two bindings are independent: a valid environment identifier does not authenticate the approver, and a valid owner-to-key binding does not establish the target environment.
4. Until both bindings can be verified fail-closed by the future verifier, no approval envelope may authorize either provisioning operation.

This section records source findings only. It does not define new environment IDs, assign an owner principal, select a custody medium, create trust material, or authorize implementation/provisioning.


#### 17.8.9 Read-only crash/replay evidence review of current persistence

The current implementation and tests were inspected on `main`:

**Credential file store**

- `FileFounderCredentialStore.provision()` uses an exclusive `wx` lock, writes a unique temporary file, calls file-handle `sync()`, closes it, and uses atomic `link()` to create the final path without replacing an existing credential.
- It removes the temporary path and then calls `syncDirectory()`; on Windows, `syncDirectory()` deliberately returns without a directory-handle flush. The repository therefore does not establish a Windows power-loss durability guarantee for the directory entry.
- The `finally` block closes and unlinks the lock even when an error occurs after the final hard link. In that case the credential may already exist although the caller received an error. A future approval coordinator must read back and reconcile the exact record before deciding any state; it must never retry as if no mutation occurred.
- The existing tests cover create-once behavior, two concurrent writers, a pre-existing lock, malformed records, and path/permission checks. They do not inject process termination or I/O failure at write, file sync, close, link, temporary unlink, directory sync, or lock cleanup boundaries.

**SQLite identity registry**

- `SqliteFounderIdentityRegistry.provisionFounder()` and `revokeFounder()` use `BEGIN IMMEDIATE`, append the corresponding audit event, mutate the identity row, and commit or roll back within the same SQLite transaction.
- The registry enables WAL, `synchronous=FULL`, a five-second busy timeout, and foreign keys. Its tests cover durable reopen, duplicate provisioning, immutable/one-way triggers, and detection of a single altered audit event.
- The hash chain is stored in the same SQLite database as the identity data. It detects the tested inconsistency but is not independent tamper-proof evidence: an actor able to rewrite the database and recompute the chain is outside the protection demonstrated by these controls.
- The current tests do not inject abrupt process termination or SQLite I/O/storage failures at transaction boundaries, nor do they prove external approval replay protection.

**Cross-store and approval evidence**

- No Founder approval reservation/consumption journal, approval-ID/nonce uniqueness store, crash-reconciliation coordinator, or independent audit-export transaction was found in the inspected provisioning stores and tests.
- Credential creation and identity registration remain separate operations and separate durability domains. The existing local SQLite audit event does not prove the credential-file outcome, and the credential file does not prove that independent approval evidence was durably consumed.
- No end-to-end test currently demonstrates the required crash/replay matrix across credential file, identity SQLite, approval consumption, revocation-state freshness, and independent evidence destination.

**Required design consequence**

1. A future coordinator must persist a reservation before any protected mutation and bind it to the exact approval ID, nonce, operation, Founder ID, device binding (when applicable), environment, anchor version, and attempt ID.
2. Once a protected mutation may have started, any exception or process loss must leave the attempt `IN_DOUBT` until read-back and independent evidence reconcile it. In particular, an error returned after the credential hard link must not be treated as `ABORTED_NO_MUTATION`.
3. Credential and identity operations must each have separate approval and consumption records. A credential approval must never authorize identity registration, or vice versa.
4. The independent audit/custody record and revocation/anchor freshness state must be separately protected and verifiable. A local journal or the existing SQLite hash chain alone cannot satisfy that requirement.
5. Windows durability claims require a platform-specific documented flush/ACL design and fault-injection evidence; POSIX directory-sync behavior must not be generalized to Windows.
6. Before any implementation authorization, add deterministic fault-injection tests for every durable-write boundary, concurrent duplicate approval attempts, crash/restart in every state, partial credential creation, SQLite rollback/reopen, unavailable independent evidence, and unavailable/stale/revoked anchor state. Every ambiguous outcome must fail closed without retrying protected mutation.

This is a source-and-test coverage assessment, not a claim that the current stores are defective for their existing scoped responsibilities. It does not add replay protection or change any persistence behavior. The Founder approval coordinator remains unimplemented and provisioning remains unauthorized.


#### 17.8.10 Windows ACL and Founder trust-anchor custody source audit

Read-only inspection of current `main` covered `scripts/mysticos-auth-setup.ps1`, its isolated PowerShell harness, the Founder Auth operations runbook, `FileFounderCredentialStore.ts`, `SqliteFounderIdentityRegistry.ts`, and the recorded Windows ACL checkpoint in `docs/continuity/MYSTICOS_HANDOFF.md`.

**What the local setup script actually enforces**

- The local setup script derives the current interactive Windows user's SID and applies `icacls.exe /inheritance:r /grant:r` to five directories, granting Full Control to that SID and SYSTEM; it applies the same two-principal pattern to the generated local configuration file.
- The script checks the `icacls.exe` exit code. It does not read back the resulting DACL with `Get-Acl`, enumerate every ACE, validate effective access, or prove that no unexpected explicit ACE remains.
- The isolated setup harness replaces `icacls.exe` with a stub that returns success/failure. Its tests establish control-flow behavior when that command reports success or failure; they do not validate Windows ACL semantics or the resulting DACL.
- The script's `DataRoot` is `data\\auth-local` beneath the repository root. The Founder Auth operations runbook separately requires a dedicated data root outside the repository and outside web-served directories. The local setup layout and the operations runbook therefore describe different placement profiles; local setup success must not be treated as production storage compliance.
- The setup ACL grants the interactive user's SID and SYSTEM, not a separately identified non-interactive Founder Auth service SID or a designated recovery operator. It is a local-development setup, not the production least-privilege ACL model.
- `FileFounderCredentialStore` and `SqliteFounderIdentityRegistry` skip POSIX mode enforcement on Windows. The inspected Founder store constructors do not independently apply or verify NTFS ACLs. The operations runbook assigns this responsibility to deployment operations and requires protecting SQLite sidecars and backups as well as primary files.

**Recorded ACL evidence versus present deployment state**

- The continuity handoff records a prior read-only `Get-Acl` inspection of ten local Auth targets, reporting exactly two Allow ACEs (SYSTEM and the then-current interactive account), each with Full Control.
- That repository note is a historical inspection result, not a live query of the current machine. The raw ACL capture, target SID values, timestamps, and current deployment identity mapping were not available in the inspected source. It cannot establish that ACLs remain unchanged or that the production service identity/recovery operator is correctly represented now.
- Consequently, the prior local ACL checkpoint does not close the production ACL gate, and no ACL modification or current-host ACL inspection was performed in this audit.

**Founder trust-anchor custody finding**

- The inspected Founder provisioning/runtime sources and operational runbook do not define an implemented Founder-specific trust-anchor import/pin store, independently authenticated owner-to-anchor binding, second-channel fingerprint verification record, anchor version/rollback state, emergency revocation channel, or independent custody evidence ledger.
- The approval contract's proposed Ed25519/JCS envelope remains a design candidate. It does not itself create a trust anchor, authenticate the owner-to-key binding, or make an approval verifiable.
- Existing Founder Step-up HMAC keys are operational service credentials for the fixed Zalo step-up purpose. They are not a Founder provisioning trust anchor and must remain separate.
- Release-provenance signing/keyring mechanisms and Shared Notes trust mechanisms remain separate trust domains; no key, keyring, principal, storage location, or rotation/revocation procedure is authorized for reuse here.
- No certificate store, TPM, HSM, removable medium, secret manager, Windows service identity, or other custody technology is selected by this audit. Selecting one requires a separate owner/security decision and evidence of independent delivery, pinning, rotation, revocation, backup, and recovery behavior.

**Disposition and required follow-up**

1. Treat the local setup ACL script as a local-development convenience only. Do not infer production ACL compliance from its success output or its stubbed harness.
2. Before production use, define the exact out-of-repository data root, service SID, recovery-operator SID, SYSTEM/administrator policy, inherited and explicit ACE policy, and access model for SQLite database/WAL/SHM, credential, journal, backups, and containing volume. Verify the final DACL by read-back and effective-access review.
3. Reconcile the setup-script path with the operations runbook in a separately authorized change; do not relocate existing Auth data as part of this design audit.
4. Establish the Founder owner-to-anchor binding and independent trust-anchor delivery/pinning/revocation mechanism before any approval artifact can be accepted.
5. Keep implementation, provisioning, key generation/import, ACL changes, and service activation unauthorized by this documentation review.

This section records source-level and historical-evidence boundaries only. No local ACL was read or changed, no key or trust anchor was created/imported/pinned, no credential/identity was provisioned, and no existing data or runtime configuration was modified.


#### 17.8.11 Backup/restore, rollback, and trust-state recovery audit

Read-only review of the Founder credential store, Founder identity registry, Founder session store, Founder Step-up service nonce store, their focused tests, the Zalo Founder Step-up operations runbook (section 7), and the Windows 11 operations design identified the following current behavior and gaps.

**Existing backup guidance**

- The Zalo Founder Step-up runbook requires a SQLite-consistent online backup or clean shutdown of both services before offline copies; it explicitly warns against copying only a live main SQLite file while WAL mode is active.
- It recommends a coordinated recovery set containing the Founder identity registry, Founder service nonce DB, Zalo auth DB, and Founder credential file; encrypted backups; access controls independent from the production host; and isolated restore rehearsal.
- It warns that restoring an older Founder nonce DB or Zalo proof-nonce/session DB can omit consumed replay nonces. Its prescribed response for that Zalo Step-up domain is to rotate both Founder Step-up keys, update both services, validate the identity registry/audit chain, and verify old-key rejection before reopening step-up traffic.
- The runbook is operational guidance, not evidence that an automated backup pipeline, immutable backup retention, restore orchestration, or independent rollback checkpoint is implemented. No such Founder-specific backup/restore implementation was established by this source review.

**Identity rollback risk**

- The identity registry stores ACTIVE/REVOKED state and its audit chain in the same SQLite database. Its triggers enforce one-way revocation and immutable audit rows within that database state.
- Restoring an earlier, internally consistent database snapshot can restore an identity to its earlier ACTIVE state and remove later revocation/audit events. The local hash chain can still validate because the restored snapshot is a valid historical chain. The inspected design has no independent monotonic revocation checkpoint or external witness that proves the restored database is current.
- Therefore, successful schema checks or `verifyAuditIntegrity()` alone cannot establish freshness or anti-rollback. After a suspected rollback, Founder identity resolution must remain unavailable until the restored state is reconciled against independently retained revocation/audit evidence.

**Replay-state rollback risk**

- The current Founder Step-up service nonce store persists consumed request nonces in SQLite and uses a transaction for one-time consumption. Its tests cover one-time use and persistence across close/reopen, but do not establish safety after restoring an older database snapshot.
- The existing runbook's dual-key rotation response applies only to the existing Zalo Step-up protocol. It must not be copied into Founder Provisioning Approval as a substitute for a Founder-specific anchor/revocation protocol, and no Step-up key, purpose, issuer, or audience may be reused.
- The proposed Founder approval ID/nonce consumption journal does not yet exist. Restoring an old journal in a future implementation could make previously consumed approvals appear unused unless an independent anti-rollback mechanism prevents acceptance.

**Recovery-set consistency and session effects**

- The runbook's coordinated recovery-set recommendation does not itself prove that separate files and SQLite databases were captured at one atomic instant. A future backup process must define a consistency barrier, service quiescence or SQLite-aware snapshots, manifest binding, and exact inventory of credential, identity registry, sessions, nonce stores, journal, audit evidence, and trust/revocation state.
- Restoring an older Founder session database can resurrect sessions that were created before the backup point and may omit later logout/session deletion events. Session restoration must therefore be treated as authentication-sensitive; the recovery policy should invalidate all pre-restore sessions or otherwise prove their freshness before any service accepts them.
- Credential and identity state must be reconciled as a pair. A credential file alone does not establish an active identity; an active identity row alone does not establish possession of the matching credential. Mismatch, partial restore, or uncertain restore point must block Founder authentication and provisioning.

**Founder-specific anti-rollback requirements before implementation**

1. Maintain an independently protected, monotonic trust-state record covering anchor ID/version, revoked anchors, approval consumption checkpoint, and the latest accepted evidence sequence. The record must not be restorable from the same backup domain as the local journal or identity registry.
2. Bind every backup manifest to a unique backup ID, creation time, exact environment, inventory of included stores, per-artifact digest, schema/version metadata, and the independently observed trust-state checkpoint. Authenticate the manifest using a separately controlled mechanism; do not place signing authority in the ordinary Founder runtime.
3. Reject restore if the backup checkpoint is older than the independent trust-state checkpoint, if any anchor is revoked/rolled back, if approval consumption freshness cannot be established, or if the evidence destination is unavailable. Do not reset the independent checkpoint to match a restored local database.
4. Treat any uncertain or partial restore as `IN_DOUBT`; keep Founder authentication/provisioning blocked pending independent reconciliation. Never auto-replay a credential/identity mutation or automatically re-enable an identity from backup.
5. Define session invalidation after restore, credential/identity pair reconciliation, revocation evidence replay, and a witnessed isolated restore drill before production authorization.
6. Keep Zalo Step-up key rotation confined to its existing purpose. Define separate Founder provisioning anchor rotation/revocation and recovery semantics; if custody or monotonic freshness cannot be proven, stop and require a new independently authorized trust establishment.

This audit records source-level behavior and design requirements only. It does not implement backups, restore tooling, journals, monotonic checkpoints, trust anchors, key rotation, revocation, provisioning, or any data mutation. Founder provisioning remains unauthorized.


#### 17.8.12 Founder bootstrap ceremony threat model — source-based review

This is a focused, design-stage threat model for the single-owner Founder bootstrap ceremony. It reviews the current provisioning entry points and persistence boundaries, the candidate approval envelope, and the already documented trust-anchor, replay, ACL, and recovery gaps. It is not a penetration test, a host-forensics finding, an external cryptographic certification, or evidence that any attack has occurred.

**Current implementation facts used by this review**

- `provision-founder.ts` rejects command-line arguments, reads Founder ID and device fingerprint interactively, reads the Founder secret through a hidden TTY path, hashes it, and calls the create-once credential store. It does not verify or consume a signed approval artifact.
- `provision-founder-identity.ts` requires a local interactive TTY, attributes the action using `getLocalOperatorId()` (the OS username), accepts a free-form approval ticket/reason, and requires the literal confirmation phrase. It does not authenticate the operator as the owner or verify a signed approval artifact.
- `FounderProvisioningPolicy.ts` validates printable Founder ID/device-fingerprint bounds and an absolute credential path. It does not authenticate the device fingerprint or an owner principal.
- `SqliteFounderIdentityRegistry.ts` stores local operator attribution and a same-database hash-chained audit. The chain does not establish an independent owner authorization or resist a privileged actor who can rewrite the database and recompute the unkeyed chain.
- `FileFounderCredentialStore.ts` provides create-once persistence and local lock semantics. It does not verify provisioning approval or establish who authorized its caller.
- The candidate envelope, its Ed25519/JCS profile, independent public-anchor pinning, and one-time approval-consumption state remain design-only. Targeted current-main searches for the candidate claim names/domain separator and Founder approval verifier did not locate an implementation; this is bounded search evidence, not an exhaustive proof of repository-wide absence.
- The inspected implementation does not establish that a supplied device-fingerprint string is a hardware-backed or independently attested device identity. A syntactically valid string is not proof that the command is running on the device it names.

**Threat scenarios and required controls**

| Threat | Current exposure / consequence | Required control before implementation or use |
|---|---|---|
| Owner signing workstation compromise | Malware or a hostile administrator controlling the owner workstation may alter the displayed claims, steal an approval artifact, or cause unauthorized signatures. An offline or non-exportable key alone does not prevent misuse of a signing interface that accepts attacker-selected claims. | Use a separate Founder-only custody/signing boundary outside MysticOS runtime. The owner must review the exact human-readable Founder ID, device, operation, environment, evidence reference, and expiry on a trusted display before each signature. Keep private material non-exportable and inaccessible to target-host processes. Establish a clean/recovery process for the signing device. If the signing device or its trusted display cannot be trusted, stop; do not treat a valid signature as proof of informed owner intent. |
| Approval artifact theft, copying, or relay | A valid signed artifact is an authorization capability until it expires and is consumed. An attacker who obtains it may attempt to use it first, even though the signature prevents editing its signed claims. | Bind each artifact to one exact subject, one operation, exact target environment, applicable device identity, anchor version, and a narrow validity interval. Require unique approval ID and nonce, durable one-time consumption with replay protection outside the artifact's backup/rollback domain, and auditable reservation before protected mutation. A stolen artifact must not be usable for another Founder, operation, environment, or device. |
| Public trust-anchor substitution or malicious rotation | Replacing the pinned public key, key metadata, or verifier configuration can make attacker-created approvals appear valid. A compromised current key can authorize a malicious replacement if ordinary key rotation trusts that key without an independent recovery path. | Verify the full public-key fingerprint through a genuinely independent second channel and preserve the establishment record outside the target host. Pin exact anchor ID, version, algorithm/profile, and fingerprint. Require a separately reviewed, authenticated rotation transition and monotonic anti-rollback state. Define emergency replacement after suspected key compromise without trusting the compromised key to authorize its own successor. If the independent authority channel or revocation state is unavailable, fail closed. |
| Target provisioning host or verifier compromise | A local administrator or maliciously replaced verifier can skip signature checks, substitute the pinned key, falsify read-back, alter the credential/registry, or suppress audit export. A correct envelope does not protect a host that controls the verifier and the protected mutation. | Treat target-host integrity as a separate prerequisite: verified deployment artifact/release provenance, protected verifier and trust-store paths, reviewed Windows DACLs/service identity, restricted administrative access, and independent target/environment confirmation. Define whether hardware/boot attestation is required; no mechanism is selected today. If the host or verifier integrity is uncertain, no local signature check can restore trust—stop provisioning and investigate/re-establish the host. |
| Device-fingerprint spoofing or substitution | The current CLI accepts a text value. Matching that value to a signed envelope does not prove the caller is physically using the intended device; an operator can type the same value on another host. | Define an independently verifiable device-binding source and exact canonical measurement before treating the fingerprint as an authorization boundary. The verifier must compare the approval to evidence obtained from the target trust boundary, not merely to a caller-supplied string. If no reliable attestation is selected, label the field as an operator-supplied identifier and do not claim hardware binding. |
| Evidence-package substitution or misleading evidence | A signed `evidenceDigest` proves only that the signer approved a digest. It does not prove the referenced evidence is complete, truthful, current, or from a trustworthy source. The exact digest preimage/package format remains open. | Specify a versioned canonical evidence package, source/provenance requirements, exact byte/digest calculation, retention location, and human-readable signer presentation. The owner must review the evidence content and target claims before signing. The verifier must retrieve or receive the exact package and recompute the digest; missing, changed, or unverifiable evidence rejects. |
| Clock manipulation, expiry extension, or stale revocation | Candidate timestamps and a proposed short lifetime do not help if the target clock can be rolled back or the revocation/anchor state is stale. The current design has no selected trusted-time or independent freshness source. | Define an authenticated time/freshness source and bounded skew policy, plus monotonic anchor/revocation/consumption checkpoints outside local backups. Reject future-dated, expired, overlong, stale, rolled-back, or unverifiable state. Do not accept a wall-clock-only expiry check as sufficient where the host clock is not trusted. |
| Audit evidence deletion, withholding, or fork | The local registry hash chain can be rewritten with the database. A compromised host can omit or delay exporting an outcome; a digest alone does not prove an independent recipient received it. | Use an independently administered, append-only custody/audit destination with authenticated acknowledgments and monotonic sequence/checkpoint receipts. Record approval intent/reservation before mutation and outcome/reconciliation afterward. Do not report complete success without the required evidence receipt. If the mutation may have occurred but the outcome receipt is unavailable, preserve `IN_DOUBT` and block retry or further provisioning until independent reconciliation. |
| Local operator bypass of the planned ceremony | The current provisioning entry points do not consume owner approval. TTY presence, OS username, free-form ticket/reason, confirmation phrase, and filesystem permissions are not owner authentication. A local actor with sufficient access can invoke the existing provisioning behavior without the future envelope gate. | Before enabling the ceremony, both credential and identity entry points must pass through the same mandatory, fail-closed approval verifier and separate per-operation consumption boundary. There must be no legacy CLI, alternate API, direct store call, automation path, or recovery path that bypasses the control. Until that integration is implemented and independently tested, this owner decision does not make current provisioning commands approval-enforced. |
| Cross-operation, subject, or environment confusion | A credential approval used for identity registration, a different Founder ID, or a different deployment target would cross the intended authority boundary. The candidate claims are not yet implemented; environment and owner-principal bindings remain unresolved. | Accept exactly one operation per artifact; compare every claim to trusted, deployment-owned values; prohibit wildcard/default subjects and caller overrides. Credential and identity provisioning require distinct approvals and consumption records bound to the same Founder ID. Until canonical environment and owner-principal bindings exist, reject all artifacts. |
| Denial of service or dependency suppression | An attacker may block the signer, trust channel, revocation source, clock, journal, or audit destination. This should affect availability, not create an authorization fallback. | Fail closed on every missing, stale, conflicting, or unavailable security dependency. Do not fall back to OS identity, local trust-on-first-use, a free-form ticket, cached revocation state beyond an approved freshness bound, another MysticOS trust domain, or manual database edits. |

**Single-owner model: explicit residual risk**

The owner deliberately selected single-owner approval, not a two-person quorum. Therefore compromise or coercion of the sole owner authority, its trusted signing interface, or its private signing key can compromise the approval authority. This is an intentional governance trade-off, not a risk that can be removed by envelope fields or replay controls. The compensating requirements are independent custody, trusted claim display/review, non-exportable private material, rapid emergency revocation, independent evidence retention, and a recovery route that does not trust the compromised key. The recovery custodian/authority and private-key loss procedure are not yet selected and remain implementation blockers.

**Minimum adversarial validation before any provisioning integration**

- Compromised or altered signer display; attacker changes each signed claim before owner confirmation; signer is unavailable or revoked.
- Stolen, copied, delayed, reordered, or concurrently submitted artifacts; replay after restart, backup restore, and clock rollback.
- Public anchor substitution at first import, anchor downgrade, forged rotation, compromised old-key rotation, revocation-feed loss, and rollback of revocation epoch.
- Target-host administrator modifies verifier, pinned anchor, environment mapping, device input, credential file, registry, or local audit after signature verification.
- Same fingerprint text replayed from a different device; missing/forged device-attestation evidence.
- Evidence package swapped, truncated, unavailable, falsely sourced, or inconsistent with the signed digest.
- Local operator invokes either existing CLI or persistence boundary without an approval artifact; credential approval is presented to identity provisioning and vice versa.
- External audit destination rejects, delays, duplicates, forks, or loses the reservation/outcome receipt at every crash boundary.
- Trusted time unavailable, rolled backward, too far skewed, or inconsistent with approval validity.
- Every negative case must reject before protected mutation where possible; once mutation may have started, ambiguous results remain `IN_DOUBT`, never silently retry.

**Disposition**

The current repository evidence supports the conclusion that the proposed ceremony is not yet an enforced security boundary. Highest-priority blockers are (1) mandatory verifier integration across both provisioning entry points with no bypass, (2) independent owner signing and anchor custody plus emergency recovery, (3) target-host/verifier integrity and independently verified device binding, (4) independent replay/revocation/time freshness, and (5) acknowledged external audit evidence. These are design gates, not implementation instructions or proof that a particular machine is compromised.

This section is documentation-only. It does not generate/import keys, create approval artifacts, alter verifier/runtime code, change configuration or ACLs, access or mutate databases/credentials, provision an identity, or activate a service. Owner authority remains decided; ceremony remains designed; implementation and provisioning remain unauthorized.

#### 17.8.13 Direct provisioning mutation call-graph audit

This targeted source audit checks whether the planned approval ceremony is enforced at the persistence boundary or only described as a future CLI integration requirement.

**Current-main evidence**

- `package.json` exposes two direct operator commands: `founder:provision` runs `tools/founder-auth-server/provision-founder.ts`, and `founder:identity:provision` runs `tools/founder-auth-server/provision-founder-identity.ts`.
- `provision-founder.ts` directly constructs `FileFounderCredentialStore` and calls its public `provision()` method after collecting the Founder ID, device fingerprint, and secret. The command does not verify or consume the candidate approval envelope.
- `FileFounderCredentialStore.ts` explicitly assigns trusted provisioning authorization to its caller. The store enforces create-once persistence, but it is not itself an approval-verification boundary.
- `provision-founder-identity.ts` directly calls the registry's `provisionFounder()` method after collecting an OS username, free-form reason/ticket, and confirmation phrase. It does not verify or consume a signed approval.
- The registry's `provisionFounder()` method enforces its local data and audit invariants, not owner approval authenticity. The direct CLI call therefore remains a path around the future ceremony.
- Targeted repository code-search results found the above two production CLI mutation call sites. Other direct calls found in the search results are test fixtures and integration tests that construct temporary stores/registries. This is bounded search evidence, not a proof that no dynamically loaded, generated, or otherwise unindexed caller exists.

**Security consequence**

The current approval ceremony is not an enforced boundary. Anyone able to execute the existing provisioning commands with access to their configured storage can attempt credential creation or identity registration without presenting owner-signed approval evidence. The interactive TTY, OS username, free-form ticket, confirmation phrase, and create-once/SQLite invariants do not close this authorization gap.

The persistence APIs also remain callable directly by other code in the same process/package. A future CLI-only check would be insufficient if another production caller can invoke the mutation methods without passing the same mandatory authorization boundary. Tests and explicitly isolated fixtures may retain a controlled way to construct synthetic state, but that test capability must not become a production bypass.

**Required implementation gate**

1. Route both production mutation paths through one Founder-specific authorization service, with exact operation-specific approval consumption and the already-decided subject/device/environment bindings.
2. Enforce authorization at the narrowest practical mutation boundary, or make unauthenticated mutation primitives inaccessible to production callers. Do not assume a wrapper CLI alone prevents direct method invocation.
3. Inventory every production import/call path for credential and identity mutation, including package scripts, programmatic entry points, maintenance/recovery tools, and dynamically loaded modules. Classify test-only fixtures separately.
4. Add negative tests proving each production entry point and each exposed mutation boundary rejects missing, invalid, wrong-operation, wrong-subject, expired, replayed, revoked, or stale approvals before protected mutation.
5. Preserve a non-production test seam that cannot be selected or activated by production configuration. Do not add a local override, environment bypass, emergency backdoor, or implicit legacy mode.
6. Until both mutation paths are enforced and independently tested, treat all current provisioning commands as unauthenticated administrative mutation tools and keep real Founder provisioning unauthorized.

This is a source-level call-graph finding, not evidence that an unauthorized provisioning attempt has occurred. This documentation update changes no source code, package scripts, runtime, persistence API, database, credential, identity, key, trust anchor, ACL, service, or existing data.

#### 17.8.14 Source, build and release provenance audit for provisioning code

This is a targeted read-only audit of current-main provisioning entry points and the repository's existing build/release provenance controls. It does not claim a complete software-supply-chain assessment.

**Current-main evidence**

- GitHub reports the inspected main head commit as unsigned (verification.verified=false, reason=unsigned). The main branch metadata reports protected=false and branch protection disabled. This means the inspected repository metadata does not demonstrate enforced signed-commit policy or required branch review/status gates. It does not prove that the commit contents are malicious or that no out-of-band review occurred.
- package.json exposes founder:provision and founder:identity:provision as direct tsx executions of the two TypeScript source entry points. The inspected scripts do not route through a signed release artifact or an independently pinned provisioning verifier.
- The normal build script runs TypeScript/Vite build, dist integrity generation/verification, build provenance generation/verification, independent dist verification, and a provenance trust-anchor check. It does not invoke the detached release-signing command or require signed release provenance.
- verify-build-integrity.mjs hashes and inventories files under dist/. Its manifest does not cover the provisioning TypeScript sources, the tsx loader, node_modules, package-manager lockfile, TypeScript compiler, or the verification scripts themselves.
- generate-build-provenance.mjs records git rev-parse HEAD, Node version, platform, architecture, build command, and the dist integrity manifest digest. The inspected implementation does not establish a clean working tree or bind uncommitted source/configuration changes into the recorded source revision.
- verify-build-provenance.mjs and verify-build-provenance-independent.mjs compare the provenance source revision to the current Git HEAD and verify dist assets. These checks establish internal consistency against the local checkout and generated manifest; they do not independently authenticate the source commit or the verifier implementation.
- verify-provenance-trust-anchor.mjs accepts an externally supplied SHA-256 pin. When no pin is supplied and strict mode is not enabled, provenance-trust-policy.mjs returns UNANCHORED; the script emits a warning rather than failing.
- Detached Ed25519 release attestation is available through a separate command. verify-release-provenance-signature.mjs can verify it against an externally supplied release keyring and expected source revision, but the normal build does not require this path. The release keyring and signing domain are for release provenance and MUST NOT be reused as Founder provisioning trust anchors, owner principals, approval keys, or custody/revocation state.

**Security consequence**

The current build provenance is useful for detecting dist tampering and internal source-revision/manifest mismatch, but it does not prove that the provisioning source, dependencies, runtime loader, or verifier reviewed by the owner are the exact components later executed. The ordinary build path can complete with provenance marked UNANCHORED when external pinning is not configured. An unsigned commit on an unprotected branch further means the inspected Git metadata alone cannot establish an authenticated source-approval chain.

Therefore, neither npm run build passing nor a local dist integrity PASS is sufficient evidence to authorize Founder provisioning. A detached release signature is stronger only when its public key, key lifecycle, expected source revision, and verification path are independently trusted and enforced by the actual provisioning execution path.

**Required implementation and operational gate**

1. Establish an independently administered source-approval policy for main: authenticated review/approval, immutable reviewed commit SHA, and an explicit signed-commit or equivalent source-attestation requirement. Verify the effective GitHub ruleset/branch policy and its enforcement, not only UI settings or documentation.
2. Build from an immutable commit in a controlled, clean environment. Reject dirty or untracked source/configuration state; bind the complete source tree, lockfile, toolchain identity, build scripts, and relevant dependency inputs to provenance.
3. Extend the measured artifact boundary to include the provisioning entry points, approval verifier, policy/parser/canonicalization modules, mutation-boundary code, package scripts, runtime loader, dependency lockfile and relevant build tooling. Define how installed dependency bytes are authenticated rather than relying only on package names/version strings.
4. Produce a detached signed attestation over the reviewed source revision and build outputs using a separately governed signing authority. Keep its trust root, custody, rotation, revocation, and anti-rollback controls independent from Founder approval keys and from release-signing keys already present in another trust domain.
5. Make the production provisioning launcher verify the expected source/build attestation and verifier identity before loading or invoking mutation code. A standalone optional verification command or a warning-only UNANCHORED result is not an enforcement boundary.
6. Test substitution attacks: modified provisioning source with unchanged HEAD, dirty/untracked source, replaced tsx/Node executable, altered lockfile or installed dependency, modified verifier, stale/revoked signing key, mismatched source revision, and a validly signed but unapproved build. Every case must stop before protected mutation.
7. Record the exact reviewed commit, source-tree digest, build attestation digest, verifier version/digest, trusted key/anchor version, and independent approval evidence in an audit destination that is not writable solely by the build/provisioning runtime.

Until these gates are implemented and verified, treat current provisioning commands as direct source execution without an enforced authenticated build-provenance gate. This does not authorize provisioning and does not authorize reuse of existing release-provenance keys or keyrings.

This section records source and GitHub metadata observations only. No workflow was triggered or inspected; no source/runtime/package script/dependency/build artifact, branch rule, signature, key, trust anchor, credential, identity, ACL, service, or existing data was changed.

#### 17.8.15 Windows execution identity and filesystem authorization audit

This targeted source/configuration audit evaluates the intended Windows execution boundary for Founder provisioning and Founder Auth. It does not inspect the current workstation's effective ACLs, process tokens, service configuration, or installed binaries.

**Current-main evidence**

- The Windows service manifest remains status staging-inventory-not-installable. For MysticOS-FounderAuth it records Node plus tools/founder-auth-server/start.ts and package script founder:auth-server, but global policy keeps installAuthorized=false and productionActivationAuthorized=false. The manifest does not select a Windows service account/SID or immutable executable directory.
- The Windows Operations Manager audit says the service wrapper/account, service identities, NTFS ACLs, startup dependencies, restart policy, log rotation, and rollback remain unimplemented. Its safe implementation sequence defers SCM installation to a separately approved future phase.
- The Founder Auth operations runbook recommends a dedicated non-interactive service identity and restricted filesystem access, but this is operational guidance, not evidence of an installed service or an effective Windows access-control boundary.
- The local Auth setup script applies ACLs to data/auth-local under the repository root. It grants Full Control to the current interactive user's SID and SYSTEM for the data directories and generated local config. It does not establish ACLs for the repository source tree, package scripts, node_modules, tsx loader, Node executable, package-manager cache, lockfile, or provisioning verifier.
- The local Auth preflight reads back ACLs for selected data/config targets and restricts accepted principals to the current interactive user's SID and SYSTEM. It does not inspect source/toolchain ACLs, resolve a production service SID, or prove that a non-interactive service identity is the only principal able to modify executable code.
- package.json invokes founder:provision and founder:identity:provision directly through tsx source entry points. The commands therefore depend on the effective integrity of the working tree, package resolution and Node/tsx execution environment at invocation time; the inspected package scripts do not select a separately pinned immutable provisioning artifact.
- The package also invokes several PowerShell scripts with ExecutionPolicy Bypass. This is an execution-policy invocation choice, not a filesystem authorization control and not proof that scripts or their parent directories are protected from modification.
- The source-level ACL setup/test evidence is not live host evidence. No current DACL, owner, inherited ACE, effective-access result, reparse-point state, service logon SID, process token, executable path, or running process was queried in this audit.

**Security consequence**

The repository currently documents data-at-rest ACL checks for local Auth storage, but it does not establish who can modify the code and toolchain that read or mutate that data. A principal that can replace a provisioning TypeScript file, package script, tsx loader, dependency, Node executable, or verifier may alter the behavior before any data-directory ACL check or approval verification executes.

Likewise, a future service running under a restricted SID would not be protected if that SID can load code from a developer-writable checkout or dependency directory. Conversely, protecting only the executable directory would not protect credentials, registry/WAL/SHM, approval consumption state, or independent audit destinations. These are separate access-control domains and require explicit, independently reviewed ACL policies.

The existing local setup and preflight cannot be represented as a production execution boundary. No evidence in the inspected sources establishes that a Windows service has been installed or that the interactive user, service identity, recovery operator, and administrators have the intended separation of duties.

**Required Windows implementation and evidence gate**

1. Select an explicit deployment layout outside the developer checkout: immutable/versioned release directory for source or compiled provisioning artifact, separately protected toolchain/runtime directory, and separately protected data/credential/registry/journal directories. Do not relocate or mutate existing data as part of this design review.
2. Resolve the exact service logon identity and SID from the approved deployment design. Define distinct rights for the provisioning operator, runtime service identity, recovery operator, SYSTEM, and administrators. Do not infer identity from the interactive user's SID or OS username.
3. Apply and read back DACLs for every executable ancestor and target: repository/release directory, source files, package scripts, Node executable, tsx/loader, dependencies, lockfile, verifier, configuration, and relevant parent directories. Review explicit and inherited Allow/Deny ACEs, ownership, inheritance, reparse points, and effective access. The runtime service must not be able to modify the code or verifier it executes; ordinary operators must not be able to replace dependencies or runtime binaries through writable parent directories.
4. Pin absolute Node and launcher paths and the exact artifact digest. Do not rely on an ambient PATH, mutable developer checkout, globally resolved tsx, or an operator-controlled current working directory. Verify the signed/anchored build provenance before loading mutation code; fail closed if artifact, verifier, ACL, or trust state cannot be established.
5. Keep provisioning execution separate from the long-running Founder Auth service identity. The service process must not inherit provisioning-only authority, approval signing capability, or write access to independent owner custody/revocation evidence. Define narrowly scoped read/write rights for each persistence operation.
6. Test as each relevant Windows principal, not only as the interactive developer: prove intended read/execute and data access; prove denied write/delete/replace of source, verifier, Node, tsx, dependencies and parent directories; prove the runtime service cannot provision or modify its own executable boundary; and prove recovery access is controlled and audited.
7. Capture redacted, independently retained evidence of the effective SID/token, executable and working-directory paths, artifact digest, ACL/DACL snapshots, parent-directory ACLs, effective-access results, service configuration, and test outcomes. Do not include secrets, private keys, or credential contents in evidence.

Until these requirements are implemented and verified on the actual Windows deployment, the host execution-integrity gate remains NOT ESTABLISHED and Founder provisioning remains unauthorized. The current local Auth setup/preflight must not be treated as satisfying this gate.

This is documentation-only source/configuration analysis. No host ACL, service account, SCM entry, executable, Node installation, dependency, source file, configuration, credential, identity, database, trust anchor, or existing data was inspected or changed on a live machine.

#### 17.8.16 Local Administrator and SYSTEM residual-risk audit

This targeted audit considers a hostile, compromised, or misused Windows local-administrator/SYSTEM principal. It is a source-and-document review only; it does not inspect live host privilege assignments, effective tokens, security policy, event logs, ACLs, or running processes.

**Current-main evidence**

- The local Auth session script reads the ACLs of selected local Auth data/configuration targets and accepts only Allow ACEs for the current interactive user's SID and SYSTEM, requiring Full Control for both. This is a local development policy, not an administrator-resistant security boundary: a principal with sufficient local administrative privilege can change ownership or DACLs, replace protected files through privileged access, or alter the host execution environment.
- The Founder Auth preflight explicitly reports Windows ACL state as WARN because the Node application cannot establish NTFS ACL correctness. It verifies local database/schema/hash-chain properties, not whether a privileged host actor has substituted the executable, verifier, trust state, or data.
- The Founder identity registry stores its append-only audit and unkeyed hash chain in the same SQLite database as identity state. The operations runbook explicitly states that a host administrator able to rewrite the database can also recompute the hash chain. The chain is application-level tamper evidence, not an independent immutable audit ledger.
- The runbook recommends exporting security-relevant audit events to a separately controlled system and recommends dedicated non-interactive service identities with restricted filesystem access. These are recommendations; the inspected Windows service adapter audit still records service identities, wrapper, NTFS ACLs, and installation as unimplemented.
- The runbook's designated recovery operator and required platform-administrator access are deployment policy requirements, not evidence of an independently authenticated recovery custodian or a live least-privilege administrator configuration.
- The provisioning contract's threat model already identifies target-host administrator/verifier compromise as capable of bypassing signature checks, substituting a pinned key, altering credentials/registry, falsifying read-back, and suppressing audit export. It also records that no hardware/boot attestation mechanism, independent recovery custodian, or private-key-loss procedure has been selected.
- The inspected sources do not establish a Founder-specific remote audit receiver, immutable external audit receipt protocol, Windows security-event subscription/forwarding configuration, protected event-log retention policy, independent backup administration, measured-boot/remote-attestation verifier, or an out-of-band host recovery authority. Absence from this targeted source review is not proof that no external organizational control exists.

**Security consequence**

NTFS DACLs, service SIDs, SYSTEM-only grants, SQLite triggers, and an unkeyed local hash chain can reduce ordinary-user and application-level risk. They cannot make a Windows host trustworthy against an actor who already controls local Administrator, SYSTEM, the boot/runtime environment, or the verifier executing on that host.

A privileged actor may be able to change the ACLs after inspection, replace the verifier or trust-store file, alter process memory or inputs, roll back local databases, suppress local logs, or prevent evidence export. Therefore, a successful local signature verification is not sufficient if the same host controls the verifier, trust-anchor copy, freshness state, protected mutation, and reported result.

The single-owner approval decision intentionally does not introduce a two-person quorum. This increases the importance of protecting the owner's independent signing/custody channel and of ensuring that the target host cannot silently redefine the owner's signed claims or suppress the evidence of what it did.

**Required residual-risk controls before any future authorization**

1. **Explicit privileged-administrator threat model:** identify all local administrators, delegated administrators, SYSTEM-level services, backup/restore operators, hypervisor/endpoint-management operators, and remote-management paths. Record who can grant themselves access, take ownership, change DACLs, replace boot/runtime components, restore snapshots, or suppress telemetry. Do not equate an ACL read-back with proof that these principals are harmless.
2. **Separate owner authority from the target host:** keep the Founder-only private signing authority and owner-to-anchor binding outside the target Windows host and ordinary MysticOS runtime. The owner must review the exact claims through a trusted independent channel/display. Never store a private approval key or recovery secret on the provisioning host.
3. **Independent verifier and target-integrity decision:** decide whether the target host must provide hardware-rooted measured-boot/attestation evidence and how that evidence is verified by an independent authority. Any such technology is a candidate requiring a separate security review; no TPM, Secure Boot, WDAC, HSM, cloud attestation provider, or other mechanism is selected or assumed by this audit. If an administrator can replace the verifier without detection, the local verifier cannot attest to its own integrity.
4. **Independent approval consumption, revocation, and audit:** place monotonic approval-consumption and anchor-revocation state, plus authenticated reservation/outcome receipts, in a separately administered failure domain that the target host's Administrator/SYSTEM and provisioning/runtime identities cannot rewrite or roll back. Require an authenticated acknowledgment before reporting completion. If the independent authority is unavailable, stale, or inconsistent, fail closed and preserve the IN_DOUBT state.
5. **Remote evidence with bounded trust:** forward security-relevant Windows and application events to an independently administered collector with authenticated transport, restricted writer identities, retention/immutability policy, sequence/freshness checks, and alerting for forwarding gaps or log clearing. Local Windows Event Logs alone are not independent evidence against local Administrator/SYSTEM. A remote collector proves only what it actually received; it does not prove that a compromised host emitted every relevant event.
6. **Administrative separation and recovery:** minimize standing local-admin membership; use separately controlled privileged access, time-bounded elevation, approval and session recording where available, and independent recovery custody. Define a clean-room rebuild/re-enrollment process from trusted installation media and independently retained evidence. Recovery must not trust a host, backup, verifier, or trust-anchor copy suspected of privileged compromise.
7. **Adversarial validation:** in a disposable non-production Windows environment, test administrator/SYSTEM replacement of the verifier, anchor copy, source/runtime, service configuration, ACLs, local DB, WAL/SHM, and local logs; test restore of stale local state; and verify that independent approval consumption, revocation, and audit systems detect or reject the altered state. Never run these destructive tests on the active workstation or production data.
8. **Honest assurance statement:** distinguish (a) ordinary-user access controls, (b) privileged-host tamper evidence, (c) independently witnessed authorization/outcome, and (d) trusted-host attestation. Do not claim the stronger properties from a successful ACL check, SQLite integrity check, local hash-chain verification, or application log.

Until the privileged-host trust model, independent evidence/consumption/revocation, and recovery authority are separately established and tested, a host with unbounded local Administrator/SYSTEM control must be treated as capable of bypassing local Founder provisioning controls. Founder provisioning remains unauthorized.

This section records source and operational-document findings only. No local account/group membership, privilege assignment, Windows Event Log, ACL, service, process, executable, trust anchor, credential, identity, database, backup, or existing user data was inspected or changed on a live machine. No workflow was triggered or inspected.

#### 17.8.17 Clean-room recovery and re-establishment after privileged host compromise

This targeted audit evaluates whether the documented MysticOS source and operating procedures can restore Founder provisioning trust after the target Windows host, its local Administrator/SYSTEM boundary, or its executable environment is suspected of compromise. It is a repository-source and documentation review only; it does not inspect or restore a live host, backup, credential, database, or external account.

**Current-main evidence**

- The Founder credential store is create-once and protects ordinary file operations with exclusive locking, temporary writes, synchronization, and atomic linking. Those properties do not authenticate a backup or establish that a restored credential file is the newest authorized version. A privileged actor able to replace the host's files or restore an older filesystem image is outside those local invariants.
- The Founder identity registry stores identity state and its unkeyed audit hash chain in one SQLite database. Its one-way revocation trigger protects normal application mutations, but a privileged host actor or a restore of an older database can replace the database state. Recomputing a same-database unkeyed chain does not establish freshness or an independently witnessed revocation history.
- The approval-envelope design requires one-time consumption, monotonic anchor/revocation state, and independent reservation/outcome receipts outside the target host's backup/rollback domain. The current source does not implement a Founder approval journal, independent consumption authority, remote revocation service, or authenticated external receipt protocol.
- The Founder-specific trust anchor, owner-to-anchor binding, anchor version state, emergency revocation channel, recovery custodian, and private-key-loss procedure remain unselected or unimplemented. A public anchor copied from a suspect host or restored from that host's backup cannot independently re-establish owner authority.
- The Windows Operations Manager design recommends encrypted off-host backups, SQLite-aware backup/restore, isolated restore testing, and a documented recovery procedure. It also explicitly records that install/start/stop/update/recovery commands are not exposed yet and that no automatic credential, identity, key, or trust recreation is permitted. These are design requirements, not evidence of a tested recovery capability.
- The signed-release operations runbook describes an independent Repo B signer, a public keyring maintained outside the candidate artifact, separate signing and verification jobs, and key rotation/revocation procedures. The same runbook records that signing remains disabled until implementation and review gates are complete, no real signed release has been operationally verified, and the selected repository-secret model is not HSM-equivalent or resistant to a malicious repository writer.
- MysticOS has local build-integrity and provenance verification, and a separate detached Ed25519 release-attestation verifier. The normal build path can report provenance as UNANCHORED when no external pin is supplied and strict mode is not enabled. The detached signature check is a separate command; the inspected Founder provisioning commands execute TypeScript through tsx and do not require that signed release verification before mutation.
- The two-repository release-signing trust domain is explicitly separate from Founder provisioning authority. Its private key, public keyring, signer workflow, repository secrets, key IDs, and recovery process must not be repurposed as Founder approval or trust-anchor custody.
- The Windows Operations Manager design requires separate service identities, protected data directories, external backup storage, and restore testing. It does not identify an independently authenticated Founder recovery authority or prove that backup administrators, endpoint-management administrators, hypervisor operators, and local host administrators are separated in an actual deployment.
- No inspected source establishes a Founder-specific, independently administered recovery image or installation-media digest, a reproducible clean-room provisioning verifier, a monotonic off-host revocation/consumption ledger, a remote immutable audit-receipt service, or a tested owner-key-loss recovery ceremony. This is bounded source/document evidence, not proof that no external organizational service exists.

**Recovery consequences**

A backup is a copy of state, not proof that the state is current or authorized. Restoring a credential file and identity database from the same host backup can resurrect a revoked identity, reintroduce previously consumed or expired approval state if such state is later added locally, and restore a substituted trust anchor or verifier. SQLite integrity, WAL consistency, local audit-chain validity, file hashes, and a successful local signature check cannot independently detect a coherent rollback when the host controls both the restored material and the verifier.

Likewise, rebuilding from the current GitHub main branch alone is not yet a sufficient trust re-establishment procedure. The inspected main commit is unsigned and branch protection was reported disabled at the audit checkpoint; local provenance can be UNANCHORED; the release-signature verification path is optional to the normal build and is not enforced by the current provisioning entry points. A clean checkout may therefore reproduce repository contents without proving that those contents are the independently approved provisioning verifier intended by the owner.

A host that may have been controlled by local Administrator/SYSTEM must be treated as untrusted for reporting its own recovery success. Do not copy its local trust store, verifier, credential/identity state, local logs, or backup catalog into a replacement host as authoritative merely because local checks pass.

**Required recovery design gates before any future provisioning authorization**

1. **Declare the compromise boundary and containment rule.** Define triggers that classify a host as suspect, including privileged account compromise, verifier/source substitution, boot/runtime compromise, unexplained anchor change, backup rollback, or loss of independent evidence forwarding. Stop provisioning and Founder Auth trust decisions on that host; preserve available evidence without treating local logs as complete or authoritative.
2. **Establish recovery authority outside the target host.** Select and document the independent owner-to-anchor binding, recovery custodian/authority, trusted owner claim-display channel, and emergency contact/authorization procedure. The recovery authority must not depend on a credential, database, key, local administrator account, or recovery secret stored only on the compromised host.
3. **Define a trusted clean-room source.** Identify installation media or a controlled rebuild source, immutable source revision, complete source/toolchain/dependency inputs, provisioning artifact digest, and independently authenticated verifier identity. Require a signature/attestation whose trust root is obtained independently of both the artifact and the target host. Do not treat a Git branch name, local HEAD, unsigned source commit, local hash, or warning-only UNANCHORED result as that root.
4. **Keep Founder trust state monotonic and external.** Establish separately administered records for anchor identity/version and revocation, approval reservation/consumption, recovery epoch, and last accepted identity/credential state. Each record needs authenticated integrity, anti-rollback freshness, durable acknowledgments, and defined outage behavior. A stale, unavailable, conflicting, or unverifiable checkpoint must block recovery and preserve IN_DOUBT rather than fall back to a local backup.
5. **Specify backup consistency and restore reconciliation.** Define an application-consistent backup protocol for the credential file and SQLite database including WAL/SHM handling, identify the backup operator and retention/immutability controls, and bind each backup to a manifest containing exact artifact/version, capture time, recovery epoch, and external checkpoint references. Restore first into an isolated environment; compare restored identity/revocation state and credential binding against the independent authority before any service or provisioning use. Never automatically reactivate a revoked identity or replay an approval from a backup.
6. **Treat credential and identity recovery as separate authorized operations.** Reconcile each persistence domain independently against the owner-approved Founder subject and independent evidence. If either side is ambiguous, inconsistent, or potentially rolled back, keep the authentication path disabled and require a new explicit approval decision. Do not silently regenerate a credential, re-provision identity, or infer authorization from the presence of one record.
7. **Re-establish host and operator boundaries.** Before use, verify the replacement host's boot/runtime state, service identities, immutable executable paths, verifier and trust-store digests, DACL/effective access, administrator/endpoint/backup management paths, and remote evidence forwarding using an independently trusted verifier. The exact hardware-rooted attestation mechanism remains a separate decision; do not claim trusted-host status from local self-report.
8. **Retain independent incident and recovery evidence.** Capture the compromise declaration, owner authorization, source and verifier identities, backup manifest/checkpoints, revocation and consumption state, restore reconciliation, ACL/identity evidence, test results, and authenticated receipt from the independent audit destination. Record gaps explicitly. A local export awaiting delivery is not an acknowledged independent receipt.
9. **Test recovery only in a disposable non-production environment.** Exercise stale credential and identity backups, revoked-identity resurrection, WAL/SHM mismatch, trust-anchor substitution, verifier replacement, old recovery epochs, lost owner signing key, unavailable revocation/consumption authority, interrupted restore, and missing audit receipts. Prove fail-closed behavior and recovery from independently retained authority. Do not perform destructive restore or compromise tests on an active workstation or production data.
10. **Define owner-key loss and replacement without self-authorization.** Specify how the owner proves control of the independent recovery authority, invalidates the lost/compromised anchor, establishes a replacement anchor through a separately authenticated transition, and preserves historical audit verifiability. The compromised or lost key must not authorize its own successor. Until this procedure is approved and tested, loss of owner custody means stop, not local reset or trust-on-first-use.

**Disposition**

The current repository provides useful local persistence invariants and documents desirable backup, release-signing, and recovery controls, but it does not establish a trusted clean-room Founder recovery chain after privileged target-host compromise. The highest-priority gaps are independent recovery authority and owner-key-loss handling; authenticated, monotonic off-host anchor/revocation/consumption state; independently verified source/toolchain/verifier provenance enforced by the provisioning path; backup anti-rollback and cross-store reconciliation; and acknowledged external audit receipts.

This is a design/audit finding, not evidence that a specific host or backup has been compromised. No recovery should be attempted by trusting local state from a suspect host. Founder provisioning remains NOT AUTHORIZED.

This section is documentation-only. It does not create or import keys, tokens, approval artifacts, recovery media, backups, or credentials; change source/runtime/configuration, schemas, ACLs, services, or workflows; inspect or mutate a live host or existing data; or provision/revoke a Founder identity.

#### 17.8.18 Owner signing-device compromise, loss, and custody re-establishment

This targeted audit examines the Founder single-owner signing authority when the owner's signing device, trusted display, custody medium, or independent signing channel is lost, stolen, coerced, remotely controlled, or suspected of compromise. It extends the existing threat model and clean-room recovery review; it does not select or provision a hardware device, generate/import a key, or claim that any current device or owner account is compromised.

**Current-main evidence**

- The owner selected a single-owner Founder approval authority and direct custody of a Founder-specific trust anchor through a channel independent of ordinary MysticOS runtime. This establishes the intended governance model, not a verified owner-to-key identity binding or proof that a signing device currently exists.
- The contract requires a Founder-only asymmetric private key outside the target host, independent public-anchor delivery, a second-channel fingerprint check, trusted review of exact approval claims, anchor rotation, emergency revocation, independent audit evidence, and a recovery path that does not trust a compromised key.
- The contract explicitly leaves the custody medium, owner-principal binding, recovery custodian/authority, private-key-loss procedure, trusted display, and emergency revocation channel unresolved. No inspected Founder source implements owner signing, key custody, anchor pinning, or an owner-key recovery protocol.
- The candidate approval envelope binds an approver principal, subject Founder ID, operation, target environment, anchor ID/version, validity interval, evidence digest, and nonce. Those fields can constrain a valid artifact but cannot prove that the owner saw and knowingly approved the claims if the signing UI, display, input path, or owner workstation is controlled by an attacker.
- The existing Founder Step-up mechanism is a post-enrollment HMAC proof with fixed Zalo purpose. It is not a recovery authority, owner identity proof, or replacement-key authorization path. Its key and purpose remain excluded from Founder bootstrap custody and recovery.
- The separate MysticOS release-signing architecture documents Repo B repository-level Actions secret custody and explicitly accepts that this is not HSM-equivalent or resistant to a malicious repository writer. It is a distinct release-provenance trust domain and is not evidence of secure Founder owner-key custody. Its key, keyring, repository, workflows, maintainers, and recovery procedures must not be reused for Founder authority.
- The clean-room recovery audit in Section 17.8.17 found no implemented Founder-specific independent recovery authority, monotonic off-host revocation/consumption ledger, authenticated audit-receipt service, or tested owner-key-loss ceremony. The general release runbook's key rotation instructions do not resolve Founder owner identity re-binding or authorize a new Founder anchor.
- No inspected source identifies a selected owner signing device, hardware-backed non-exportable key, trusted independent claim display, device attestation policy, custody inventory, compromise-reporting channel, recovery credential, or independently administered emergency anchor-revocation service. This is bounded repository evidence, not proof that the owner has no external device or process.

**Incident classes and required response**

| Incident class | Security interpretation | Required response |
|---|---|---|
| Device lost, with credible evidence the private key remained non-exportable and the signing interface was not accessed | Availability/custody incident; absence of known key extraction is not proof that the device or signing session remained safe. | Suspend signing immediately. Independently establish whether the device, key, trusted display, recovery material, and any active sessions remain under owner control. If that conclusion cannot be established through a pre-approved independent process, treat the anchor as compromised and revoke it. |
| Device stolen, seized, remotely accessed, or physical custody uncertain | Assume the attacker may use the signing authority even if key bytes cannot be exported. | Stop all signing; invoke emergency revocation through the independent authority channel; invalidate outstanding approvals and the affected anchor epoch; preserve independent incident evidence. Do not wait for proof of private-key extraction. |
| Private key or recovery material suspected copied/exported | Cryptographic authority is compromised; every approval under that key may be attacker-mintable within its policy scope. | Revoke the anchor immediately using authority that does not depend on the affected key/device; reject all artifacts under the revoked anchor regardless of their original expiry; investigate approvals and consumption receipts since the last trusted checkpoint; rotate to a newly established anchor only through the independent recovery ceremony. |
| Trusted display, signing application, input path, or owner workstation compromised | The key may remain secret while the owner is induced to sign attacker-selected claims. A valid signature would not prove informed intent. | Treat all signatures produced during the suspected interval as suspect. Stop signing, revoke the affected signing authority, preserve independent records, and re-establish the trusted claim-review path before any replacement key is used. |
| Owner identity, recovery channel, or sole approval authority coerced or impersonated | Single-owner authority can be misused without breaking cryptography. | Suspend approvals. Re-establish owner control using the independently pre-established identity/recovery procedure; if that procedure is unavailable or cannot distinguish the owner from an impersonator, do not create a replacement anchor or resume provisioning. |
| Device unavailable but no independently authenticated revocation path exists | The system cannot reliably distinguish an unavailable key from a still-active key controlled by an attacker. | Remain blocked. Do not use local deletion, a host administrator, an OS account, GitHub identity, a Founder credential, or a replacement device's self-assertion as emergency revocation authority. |

**Required custody and recovery controls before any future authorization**

1. **Create a documented custody inventory without exposing secrets.** Record the device/custody-medium identity, anchor ID/version/fingerprint, owner binding evidence, custody location class, authorized physical access, backup/recovery material location, last independent verification, and incident contact. The inventory must never contain private-key bytes, recovery secrets, or exportable signing material.
2. **Separate key secrecy from signing-intent integrity.** Require a trusted display and signing flow that independently renders the exact Founder ID, device binding, operation, target environment, evidence reference/digest, expiry, anchor ID/version, and decision. The owner must review those claims on a channel not controlled by the target host or the untrusted workstation session. A hardware-backed/non-exportable key alone does not satisfy this requirement.
3. **Pre-establish emergency revocation independent of the affected device.** Define how the owner can authenticate a revoke/disable event if the signing device, private key, workstation, or primary signing interface is unavailable or compromised. The revocation authority and channel must be established and tested before first enrollment; it must not require a signature from the key being revoked, access to the target host, or recovery from its local database.
4. **Make revocation monotonic and externally acknowledged.** Record the revoked anchor ID/version, effective time/epoch, incident reference, invalidated approval IDs/nonces where known, and authenticated acknowledgment in an independently administered ledger. Verifiers must obtain sufficiently fresh revocation state and reject the revoked anchor and all outstanding approvals bound to it. Local cache, copied keyring, wall-clock expiry, or host backup cannot override a newer revocation checkpoint.
5. **Distinguish approval artifact exposure from key compromise.** A stolen signed approval artifact must be treated as a live authorization capability until its validity, scope, revocation, and one-time consumption are independently established. Revoke or invalidate the specific approval through the independent consumption/revocation authority where supported; do not assume rotating the signing key alone proves the stolen artifact was never consumed or used. Preserve IN_DOUBT if the outcome cannot be independently reconciled.
6. **Define replacement as a new owner-binding ceremony.** Establish a new Founder-only asymmetric key and anchor version on a trusted replacement device/custody boundary. Verify the new public-key fingerprint through a second independent channel; authenticate the owner's identity-to-new-key binding using the pre-established recovery authority; record a signed transition/revocation event and historical linkage outside the target host. The old key must not authorize its own successor. Do not use self-signed trust-on-first-use or a local administrator's import confirmation.
7. **Constrain overlap and outstanding approvals.** Prefer immediate revocation for suspected compromise. Any planned overlap during non-emergency rotation must have a documented narrow purpose and deadline, and must not allow the old key to create new approvals after cutover. Define whether every outstanding approval is invalidated on anchor rotation; the safe default for a suspected compromise is to invalidate all of them and require fresh owner review/signatures under the new anchor.
8. **Protect recovery material as an independent authority.** If a recovery copy or sealed recovery mechanism is selected, document who can access it, how access is detected and audited, how it is tested without exposing the private key, and how compromise of the recovery material triggers revocation. Do not place recovery material on the provisioning host, in MysticOS repository secrets, in Shared Notes, in Zalo Step-up configuration, or in the release-signing repository/keyring.
9. **Retain an independently witnessed incident timeline.** Record detection, owner notification, signing suspension, last known trusted anchor checkpoint, approvals issued/consumed, revocation request and acknowledgment, device custody findings, replacement-anchor ceremony, verifier/keyring updates, and resumed-operation authorization. The independent recipient must return an authenticated durable receipt. Local logs or a document authored solely on the suspected device are supporting evidence only.
10. **Test the complete loss/compromise matrix in a disposable non-production environment.** Test device loss, stolen device with non-exportable key, exported key, compromised display, malicious claim substitution, owner impersonation, lost primary channel, unavailable revocation authority, stale verifier/keyring, stolen approval artifact, delayed revocation propagation, rollback of anchor epoch, and interruption during replacement. Demonstrate that signing stops, revoked approvals fail, no local fallback succeeds, and historical evidence remains verifiable.
11. **State the single-owner residual risk explicitly.** The owner remains the sole approver by decision. No two-person quorum is introduced by this audit. Compromise, coercion, incapacity, or impersonation of the sole owner remains a governance-level residual risk. A technical device cannot independently prove the owner's informed intent; the recovery procedure must not silently delegate owner authority to an administrator, Council, automation, or another trust domain.
12. **Define a no-recovery state.** If the owner cannot prove control of the pre-established independent recovery authority, if the revocation channel is unavailable, or if historical anchor/approval state cannot be reconciled, Founder signing and provisioning remain suspended. No local reset, manual key replacement, emergency bypass, recreated database, or OS identity substitution may restore authority.

**Disposition**

The repository specifies the intended single-owner authority and several cryptographic controls, but does not yet establish a trustworthy owner signing-device lifecycle. In particular, a non-exportable key would not prevent misuse through a compromised signing interface; a valid signature would not prove informed owner intent; and device replacement without independent owner re-binding could let an attacker substitute a new anchor. Emergency revocation, recovery identity proof, trusted claim display, independent revocation acknowledgment, and tested owner-key replacement remain blockers.

This audit does not change the owner's single-owner decision or introduce a second approver. It records the necessary distinction between (a) device loss, (b) private-key compromise, (c) signing-interface compromise, and (d) compromise/coercion of the sole owner authority. Until the independent recovery and revocation procedure is selected, tested, and externally evidenced, any uncertainty about signing custody means stop. Founder provisioning remains NOT AUTHORIZED.

This section is documentation-only. It does not create/import/export keys, tokens, recovery secrets, approval artifacts, or device credentials; select or configure hardware; change runtime, source code, package scripts, configuration, schemas, ACLs, services, workflows, or existing data; or provision/revoke any Founder identity.

#### 17.8.19 Owner identity spoofing, transaction deception, and social-engineering resistance

This targeted audit examines whether the proposed single-owner Founder approval ceremony can distinguish the real Owner from an impersonator and whether the Owner can be induced to sign claims different from the intended provisioning transaction. It builds on Sections 17.8.8, 17.8.12, 17.8.14, 17.8.17, and 17.8.18. The audit is based on inspected repository sources and design text; it is not a live phishing exercise, identity-proofing test, or claim that an actual compromise occurred.

**Current-main source evidence**

- The root governance statement makes Founder approval the final authority, but the inspected source does not define a verified Owner civil/person identity, an immutable Owner principal, or an authenticated identity-proofing ceremony that binds that person to the Founder-specific public trust anchor.
- The candidate approval envelope includes `approverPrincipal`, `subjectFounderId`, `deviceFingerprint`, `operation`, `targetEnvironment`, `anchorId`, `anchorVersion`, `evidenceDigest`, time bounds, and a nonce. These are transaction claims to be signed and checked; their presence does not establish who is operating the signer or what the Owner actually saw.
- Section 17.8.8 leaves the authoritative Owner-principal-to-anchor binding unresolved. Section 17.8.18 leaves the trusted display, independent owner identity/recovery proof, custody medium, and emergency revocation channel unresolved. A value copied into `approverPrincipal` is not proof of identity.
- `provision-founder.ts` reads Founder ID and device fingerprint from ordinary interactive line input, then asks for a hidden secret and confirmation. It does not show or verify a signed approval artifact, establish Owner identity, or require the Owner to review the exact operation/environment/evidence claims.
- `provision-founder-identity.ts` reads identity ID, OS-derived operator attribution, a free-form ticket/reason, and a typed confirmation phrase. `FounderIdentityRegistryOperator.ts` uses `userInfo().username` for attribution and requires a local TTY. Neither a TTY nor a local username authenticates the Owner or the approval.
- The current Founder Step-up issuer authenticates an already provisioned credential and resolves an active verified identity for its fixed `ZALO_ACCOUNT_LINK` purpose. Zalo account-linking design explicitly rejects browser-supplied identity claims and display names as authority. This is a useful contrast for server-side identity resolution, but it cannot establish first-Founder authority, Owner identity, or approval for provisioning.
- The inspected Zalo design and operations runbook do not implement the Founder bootstrap Owner-signing ceremony. Their session cookies, HMAC keys, issuer/audience/purpose, service identities, and recovery procedures are not interchangeable with the Founder-specific trust domain.
- The inspected repository does not identify a deployed trusted Owner display, independently authenticated Owner contact directory, anti-phishing origin pinning process, or independent transaction-confirmation channel for this ceremony. This is bounded source evidence, not proof that no external personal or organizational process exists.

**Attack paths and security consequences**

1. **Lookalike ceremony or phishing origin.** An attacker presents a cloned portal, document, QR code, or support message that resembles the intended signing flow. A valid signature from a genuine Owner key can then authorize attacker-selected claims if the Owner cannot independently authenticate the ceremony endpoint and trusted display.
2. **Claim substitution before signing.** An attacker changes Founder ID, device fingerprint, operation, environment, evidence digest, anchor ID/version, expiry, or destination after the Owner's informal review. A signature protects only the bytes actually signed; it does not prove those bytes match the Owner's intended request.
3. **Display-to-signature TOCTOU.** The signing UI displays one set of claims but signs a different payload, or the payload changes between review and signing. A green success state or a displayed summary is not enough unless the exact canonical payload digest is transaction-bound to the signer and independently checked.
4. **Principal/display-name confusion.** A lookalike username, email address, GitHub login, Zalo profile, avatar, contact label, or OS account is presented as the Owner. Human-readable labels are not stable identity proof and must not resolve `approverPrincipal` or the trusted anchor.
5. **Urgency, authority, or helpdesk impersonation.** A caller claims an outage, security incident, expiring approval, emergency revocation, or instruction from an administrator/Council and pressures the Owner to approve without independent verification. The single-owner model makes coercion, impersonation, and incapacity material residual risks.
6. **Artifact/screenshot/voice/QR replay.** A screenshot, voice note, QR code, copied envelope, or prior approval is presented as current authorization. Informal confirmations cannot replace a fresh, exact-scope signed envelope and independent replay/consumption/revocation checks.
7. **Recovery-channel downgrade.** An attacker who cannot obtain a normal signature redirects the Owner to a weaker recovery path, alternate device, OS account, GitHub identity, email/Zalo account, administrator, or manual key import. A replacement anchor accepted through a weaker path would defeat the original custody boundary.
8. **Stale state and fabricated success.** A local UI or compromised host reports that an anchor is current, an approval was consumed, or a revocation was acknowledged when the independent authority has not confirmed it. Local clocks, caches, screenshots, and host logs cannot prove current revocation/consumption state.

A cryptographically valid signature therefore establishes, at most, that the corresponding private-key operation occurred over a particular message under the assumed key-verification model. It does not independently establish the human identity of the operator, the Owner's informed intent, the authenticity of the displayed claims, the freshness of revocation state, or successful completion of the provisioning transaction.

**Required ceremony controls before implementation or any provisioning authorization**

1. **Establish Owner identity-to-anchor binding independently.** Define an identity-proofing procedure and authoritative Owner principal before the public anchor is pinned. Record what evidence binds the real-world Owner to the exact public-key fingerprint, who or what verifies it, how the binding is independently retained, and how it is re-established after loss. Do not infer the principal from OS username, GitHub login, email address, Zalo identity, display name, repository ownership, or possession of the candidate key alone.
2. **Authenticate the ceremony channel before entering approval context.** Publish and independently verify the exact signing application/origin and its update identity through a pre-established second channel. Do not follow a signing link, QR code, attachment, phone number, or contact detail supplied only by the approval request. The trusted channel must not depend on DNS, browser state, or the target host alone.
3. **Use a trusted transaction display bound to the exact bytes.** Before signing, independently render all security-critical claims: Owner principal, Founder ID, device fingerprint, operation, target environment, evidence package identity/digest, expiry, anchor ID/version, and decision. Display the exact canonical payload digest or an unambiguous equivalent. The signing operation must consume the same immutable payload snapshot that was displayed; any byte/claim change requires a new review and signature.
4. **Make confirmation transaction-specific, not phrase-based.** Require an explicit affirmative action on the trusted signing device for each distinct operation. Credential and identity provisioning require separate approvals and separate one-time artifacts. A typed phrase, checkbox, email reply, chat message, verbal instruction, or screenshot is not a substitute for the signed transaction.
5. **Verify the signed transaction independently after signing.** A verifier outside the untrusted request UI must recompute the canonical payload digest, verify the signature against the independently pinned anchor/version, and compare every claim with the prepared provisioning request. Any mismatch, unsupported field, ambiguous rendering, or untrusted verifier state aborts before mutation.
6. **Protect against substitution between review, transfer, and use.** Bind the approval ID, nonce, subject, operation, environment, evidence digest, anchor epoch, and validity window into the signed payload and independent consumption record. The target must not accept operator-edited metadata alongside the artifact. The verifier must derive the intended operation from the verified artifact, not from a second untrusted prompt.
7. **Use independent freshness and revocation acknowledgments.** Before mutation, obtain authenticated, sufficiently fresh anchor/revocation and approval-consumption state from the independent authority. A stale cache, local clock, unavailable service, or unacknowledged revocation request must fail closed. Preserve IN_DOUBT if an approval may have been used but no independent receipt resolves the outcome.
8. **Define an anti-social-engineering protocol.** For unexpected requests, changed bank/contact details, emergency claims, unusual urgency, new devices, recovery, or anchor rotation, pause and independently contact the Owner through a previously established contact path. The request itself must never supply the verification channel. No urgency exception, verbal override, or administrator/Council escalation may bypass the single-owner signature policy.
9. **Constrain human-readable identifiers.** Treat labels and display names as informational only. Show stable principal and anchor fingerprints in a collision-resistant form, with enough context to distinguish similar values. Do not accept Unicode lookalikes, truncation, hidden characters, or ambiguous formatting in security-critical identity/subject fields; reject unsafe representations rather than silently normalizing signed values.
10. **Record independently verifiable ceremony evidence.** Retain the exact signed envelope, canonical digest, trusted display/version identity, anchor/version, Owner-binding reference, verification result, independent freshness checkpoint, consumption receipt, and final outcome. The independent recipient must authenticate and acknowledge receipt. Do not log private keys, recovery secrets, Founder secrets, or unnecessary personal identity documents.
11. **Test adversarially in a disposable non-production environment.** Cover fake origin/QR, lookalike principal, malicious payload mutation, display/sign mismatch, Unicode spoofing, stale anchor/revocation, replayed screenshot/artifact, compromised workstation, malicious helper/support request, coercive urgency, compromised recovery contact, and interrupted confirmation. Prove each case stops before mutation and that no weaker fallback succeeds.
12. **Preserve the owner's explicit single-owner decision.** These controls do not introduce a second approver or delegate authority to Council, automation, platform administrators, or helpdesk staff. The independent channel authenticates the same Owner and the same transaction; it is not a quorum. Coercion, incapacity, and compromise of the sole Owner remain governance-level residual risks. If the Owner cannot be authenticated independently, the correct state is no approval and no provisioning.

**Disposition**

The repository defines transaction fields and recognizes the need for independent custody, but it does not yet establish an end-to-end mechanism that proves (a) the real Owner is bound to the pinned Founder trust anchor, (b) the Owner's trusted display shows the exact payload later signed, and (c) the approval remains fresh and unused at the mutation boundary. Current interactive prompts, OS username, local TTY, free-form ticket, confirmation phrase, screenshots, chat/email/voice instructions, and existing Zalo Step-up are not substitutes for these properties.

The highest-priority blockers are independently verified Owner-to-anchor identity binding, authenticated ceremony origin, trusted display-to-payload transaction binding, independent post-signature verification, anti-phishing/recovery procedures, and authenticated freshness/consumption receipts. The single-owner approval decision remains unchanged; no two-person quorum is introduced. Founder provisioning remains NOT AUTHORIZED.

This is a bounded source/design audit, not a phishing simulation, identity-proofing exercise, penetration test, or evidence of an actual impersonation incident. This section is documentation-only. It does not create/import keys, tokens, recovery secrets, approval artifacts, or device credentials; select or configure hardware; change source/runtime/package scripts/configuration/schemas/ACLs/services/workflows; access or mutate databases/credentials/identities; or provision/revoke a Founder identity.

#### 17.8.20 Founder verifier integrity, trust-anchor pinning, and rollback resistance audit

This targeted source audit evaluates whether the repository currently provides an enforceable Founder-specific approval verifier and whether the existing provenance/release-signing implementations can serve as evidence or precedent for that trust boundary. They cannot be substituted for Founder authority. The review covers current-main source and documented release architecture; it does not execute verifiers, inspect live process environments, inspect Repo B secrets, or validate any external key custody.

**Current-main source evidence**

- Targeted GitHub code searches for `FounderApprovalEnvelope`, `FounderTrustAnchor`, `FounderProvisioningApprovalVerifier`, and `FounderApprovalVerifier` returned no source matches. The inspected Founder source still exposes provisioning metadata validation and direct credential/identity mutation paths described in Section 17.8.13. The candidate envelope and ceremony remain architecture-document content, not an implemented verifier.
- The candidate Founder envelope requires Ed25519, a Founder-specific anchor ID/version, an exact operation and subject binding, a canonical payload, and independently pinned public trust material. The contract explicitly prohibits reuse of release-signing, Shared Notes, or Zalo Step-up trust material. No Founder anchor store, pin loader, trust-state version ledger, verifier entry point, or mandatory mutation-boundary integration was found in the targeted source search.
- `scripts/provenance-trust-policy.mjs` accepts an externally supplied SHA-256 digest. If the pin is absent and `requireTrusted` is false, it returns `UNANCHORED`; only strict mode rejects a missing pin. The command `verify-provenance-trust-anchor.mjs` obtains both strict-mode selection and the expected digest from process environment variables `MYSTICOS_REQUIRE_TRUSTED_PROVENANCE` and `MYSTICOS_EXPECTED_PROVENANCE_SHA256`.
- `package.json` runs the ordinary `build` script through `verify-provenance-trust-anchor.mjs` but does not itself set strict mode or require an externally authenticated pin. Therefore the ordinary build path can report `UNANCHORED` when the caller has not supplied the environment configuration. A local digest comparison is meaningful only if the expected digest and the verifier/configuration path are trusted independently of the bytes being checked.
- `provenance-trust-policy.mjs` checks that provenance bytes are non-empty, parse as JSON, and match the repository generator's pretty-printed serialization. It computes SHA-256 over the original bytes and compares an externally supplied pin when present. It does not authenticate the source of that pin, the executable/verifier, the environment that supplied it, or the freshness of the pin. Its UTF-8 conversion uses Node Buffer decoding rather than an explicitly fatal UTF-8 decoder; canonical byte comparison rejects many malformed/non-canonical inputs, but this helper is not a general strict JSON trust-anchor parser.
- The release verifier obtains `MYSTICOS_TRUSTED_RELEASE_KEYRING_JSON` and strict-mode selection from process environment. The keyring parser fixes the algorithm to Ed25519, requires exact parsed object fields, unique key IDs, valid key windows, no more than one active key, rejects revoked keys, and limits retired-key verification by `verifyUntil`. Its tests cover those policy branches and mismatched signer private/public keys.
- The release keyring parser uses ordinary `JSON.parse` and validates the resulting object, not the original keyring byte stream. Duplicate JSON member names are therefore not explicitly rejected before JavaScript's parser resolves them. The keyring itself has no signature, digest pin, authenticated version checkpoint, or rollback counter in this code; its trust depends on the external provisioning and integrity of the environment/configuration supplying the JSON.
- Release-key lifecycle evaluation uses the verifier process's `Date.now()`. The inspected policy has no independently authenticated time source or off-host monotonic revocation checkpoint. A stale but otherwise valid keyring can therefore continue to represent stale status unless the surrounding operator/configuration process prevents rollback.
- `verify-release-provenance-signature.mjs` can report `UNANCHORED` when no detached attestation is supplied and strict mode/keyring configuration is absent. When strict verification is requested, it requires an independently supplied expected source revision and resolves the key ID from the supplied release keyring. These controls are useful release-domain checks, but they are not connected to Founder provisioning.
- The release runbook describes the public keyring as reviewed public trust material maintained in Repo B and loaded independently by the verifier. The same architecture documentation explicitly records that Repo B repository-level Actions secrets are not isolated to one workflow, GitHub Free/private does not enforce the intended branch/tag/reviewer protections, and the design is not HSM-equivalent or resistant to a malicious repository writer. This documented release-domain limitation is not a Founder custody guarantee.
- The release attestation signs a message derived from the provenance byte digest and source revision. The attestation's key ID is used to select a key from the externally supplied keyring and is checked against the expected key ID by the verifier; it is not itself included in the signed message construction. This is a release-format observation only and must not be copied as a Founder envelope design without a separate cryptographic review.
- No live environment variables, private keys, public keyring deployment, repository Actions secrets, host files, or active verifier processes were inspected. Source-level configuration names and documented architecture do not prove the values or controls currently deployed outside the repository.

**Security consequence**

The repository contains useful release-provenance primitives, but they do not establish a Founder bootstrap trust root. A digest pin is not self-authenticating: if an attacker can replace both the provenance bytes and the expected digest, or replace the verifier/configuration that reads them, the check can still pass. Likewise, a syntactically valid Ed25519 keyring is not trusted merely because its parser accepts it. The keyring's origin, integrity, version, revocation freshness, and anti-rollback state must be authenticated independently.

The release keyring's key lifecycle rules protect against malformed entries and some invalid status/time combinations after a trusted keyring has been supplied. They do not prove that the supplied keyring is the latest authorized one, that the verifier binary/source is the reviewed verifier, or that the local clock is trustworthy. The release pipeline's own documented repository and secret limitations further prohibit treating it as a secure substitute for Founder-specific custody.

For Founder bootstrap, a signature verification result is meaningful only if the verifier executable, canonicalization implementation, pinned anchor, owner-to-anchor binding, revocation/epoch checkpoint, time/freshness source, and mutation boundary are all authenticated outside the target host's control. If these components are selected from the same mutable checkout, environment, or host-controlled configuration, an attacker with sufficient local privilege may substitute the verifier or anchor and fabricate a successful result.

**Required Founder-specific verifier and pinning gates before implementation or provisioning authorization**

1. **Define the independent trust-root delivery protocol.** Specify exactly how the Founder public key, anchor ID, version, algorithm, fingerprint, owner-principal binding, activation state, and policy digest are delivered and verified outside the target host. The provisioning artifact must never select its own trust root, and a local file/environment variable alone is not independent delivery evidence.
2. **Authenticate the verifier before it reads approval artifacts.** Pin the verifier's complete source/build identity and runtime dependencies through a separately governed source/release trust process. The expected verifier digest and its trust root must be obtained independently of the target host and approval artifact. Do not treat local Git HEAD, local dist hashes, optional build checks, or an unanchored provenance result as verifier authenticity.
3. **Make strict mode mandatory at the mutation boundary.** Both credential and identity provisioning must fail before any protected mutation if the Founder verifier, anchor, policy, time, revocation, or consumption state is absent, stale, invalid, or unavailable. No environment flag may silently downgrade a production invocation to an unanchored or legacy path. Test-only seams must be structurally unavailable to production.
4. **Separate Founder trust from every existing domain.** Define Founder-only key IDs, algorithm policy, anchor format, domain-separation context, key custody, rotation, revocation, recovery, and audit receipt. Do not import release keyrings, Repo B secrets, release attestation context, Shared Notes keys, Founder Step-up HMAC keys, Zalo sessions, or their principals/endpoints.
5. **Specify strict byte-level parsing and canonicalization.** Reject malformed UTF-8, BOM if prohibited, duplicate keys including escaped-equivalent names, unknown/missing fields, trailing data, invalid Unicode, oversized/deep payloads, non-canonical encodings, and ambiguous numeric/time representations before signature verification. Publish independent positive/negative test vectors with exact input bytes, canonical bytes, digest, signature, and expected result.
6. **Bind the trust anchor and policy version to every verification.** Resolve the public key only from independently pinned anchor ID/version and a locally fixed algorithm policy. Reject artifact-selected algorithms, keys, fallback anchors, unknown versions, downgraded policy versions, and conflicting anchor metadata. The signed claims and external anchor binding must agree exactly.
7. **Make revocation and rotation monotonic and externally fresh.** Require authenticated off-host anchor version/epoch, revocation status, and policy checkpoint with durable acknowledgment. Reject rollback to an older keyring/anchor snapshot even if its signature is mathematically valid. Define bounded freshness and outage behavior; unavailable or stale state means fail closed, not cache indefinitely.
8. **Define trusted time and approval expiry semantics.** The verifier must use a documented time source and skew policy whose trust is independent of the target host where required. It must reject future approvals outside the permitted skew, expired artifacts, rollback of time/epoch state, and any ambiguity around the validity interval.
9. **Verify before mutation and reconcile after uncertain outcomes.** The verifier must compare every signed claim with the exact prepared operation and target, reserve approval ID/nonce in an independent monotonic consumption authority before mutation, and require an authenticated receipt. A crash or ambiguous cross-store result remains IN_DOUBT until independent readback/reconciliation; never retry by assuming no mutation occurred.
10. **Protect the verifier's execution boundary.** Define immutable verifier/runtime/dependency locations, deployment identities, effective access rules, independent artifact verification, and the response to local Administrator/SYSTEM or boot/runtime compromise. If the target host can replace the verifier or its pinned configuration without independent detection, local verification cannot establish trusted authorization.
11. **Test substitution and rollback attacks in disposable non-production.** Include verifier replacement, altered environment variables, replaced public anchor, stale/revoked anchor, old anchor snapshot restore, changed policy digest, parser differential/duplicate-key inputs, algorithm downgrade, clock rollback, expired/future approval, keyring substitution, missing external receipt, and process interruption between reservation and mutation. Every failure must stop before protected mutation or remain explicitly IN_DOUBT.
12. **Retain independent evidence.** Record the exact verifier identity/digest, policy version, anchor ID/version/fingerprint, Owner-binding reference, approval payload digest, verification result, freshness checkpoint, consumption receipt, and mutation reconciliation result in an independently administered destination with authenticated durable acknowledgment. Local logs and a local hash chain alone are not independent evidence.

**Disposition**

Current-main evidence shows no implemented Founder-specific verifier, anchor pin store, independent trust-root delivery, or mandatory verifier integration at the credential/identity mutation boundary. Existing release-provenance and Ed25519 keyring code demonstrates reusable cryptographic techniques only; it remains a separate trust domain with optional/unanchored modes and documented repository-level custody limitations. The release verifier/keyring must not be repurposed as Founder authority.

The principal blockers are independent verifier authenticity, independently delivered and monotonic Founder anchor state, owner-to-anchor binding, strict byte-level envelope verification, fresh off-host revocation/consumption state, trusted time, and enforcement before every mutation. Founder provisioning remains NOT AUTHORIZED.

This is a bounded source/design audit. No verifier was executed; no live environment, key, keyring, secret, host, or database was inspected; no keys, tokens, approval artifacts, or trust anchors were created/imported/rotated/revoked; no runtime/source/package/configuration/ACL/service/workflow or existing data was changed. The update is documentation-only.

#### 17.8.21 Owner-reviewed evidence package and evidenceDigest integrity audit

This section audits the evidence that an Owner is asked to review before signing a first-Founder provisioning approval. It distinguishes the truth/provenance of evidence, the integrity of package bytes, the binding of that package to the signed approval, and the independent retention of a review/consumption receipt. A digest is not itself evidence that the underlying claims are true.

**Current contract and source evidence**

- The candidate envelope in Section 17.8.2 describes `evidenceDigest` as the SHA-256 digest of a separately specified canonical owner-reviewed evidence package, while explicitly leaving the exact preimage format open. Earlier candidate field descriptions also describe the digest in terms of canonical subject/device/operation/approval claims. Those descriptions are not yet reconciled into one normative preimage contract.
- Section 17.8.6 lists the evidence-digest preimage and evidence-package format as unresolved decisions. No Founder-specific evidence package schema, manifest format, package size/count limits, attachment encoding, provenance policy, canonicalization version, digest domain separator, or independent evidence repository was found in the targeted source search.
- The current `provision-founder.ts` prompts for Founder ID and device fingerprint and then provisions a credential after secret confirmation. It does not load, display, verify, or retain an owner-reviewed evidence package or evidence digest.
- The current `provision-founder-identity.ts` prompts for identity ID, local OS-derived operator attribution, a free-form reason/ticket, and a typed confirmation phrase. The registry records an audit event, but this flow does not authenticate the ticket, establish the provenance of attached evidence, or bind a package digest to an Owner signature.
- The existing Council Evidence Bundle is part of the Council autonomous evidence-acquisition architecture. Its stated role is to supply evidence to Decision Context; the Founder credential design explicitly says the Evidence Bundle must not change and Founder must not become the routine Council evidence source. It is not a Founder provisioning approval package and must not be repurposed as one.
- The repository contains strict JSON/JCS implementation precedent in Shared Notes: a parser that rejects duplicate keys and bounds depth/node count, and a JCS canonicalizer that defines deterministic JSON bytes. These are useful review references only. Their domain-separation prefix, protocol schema, keys, principals, endpoints, and runtime dependencies are not Founder approval assets; no cross-domain dependency is authorized.
- Reality Proof documentation distinguishes an artifact digest from target identity and trust authority, and explicitly warns that hashing untrusted JSON proves only which bytes were received, not who produced them. This is a general evidence-integrity lesson, not a Founder evidence issuer or trust anchor.
- No source inspected implements a Founder evidence-package builder, owner review renderer, evidence-source authenticator, package verifier, or immutable external receipt. This is bounded source evidence, not proof that no external manual evidence exists.

**Security properties that must not be conflated**

1. **Package integrity:** a digest can detect byte changes relative to a trusted expected digest. It does not establish who created the bytes or whether their contents are accurate.
2. **Evidence provenance:** each claim needs an attributable source and a verifiable collection/attestation path. A filename, screenshot, pasted text, self-authored statement, local log, GitHub URL, or checksum alone does not authenticate its origin.
3. **Owner review and intent:** the Owner must be shown the actual evidence and the exact provisioning claims. A signature over a digest does not prove the Owner saw or understood the package if the display or review channel is compromised.
4. **Transaction binding:** the signed approval must bind one exact package digest together with the same Founder ID, device fingerprint (when applicable), operation, target environment, and policy/anchor versions. The verifier must independently compare the package manifest claims with the signed envelope; neither side may silently override the other.
5. **Freshness and state:** a correctly hashed package may be stale, superseded, withdrawn, or already used. The verifier needs independent freshness, revocation, and one-time consumption state.
6. **Auditability:** local package storage and a local hash chain do not prove that the package, signature, or outcome was durably received by an independent custodian.

**Required evidence-package contract decisions before implementation**

1. **Define one normative package purpose and schema per operation.** Credential provisioning and identity provisioning remain separate. Define the minimum required evidence items for each, the claims each item supports, and which items are conditional. Do not let a generic ticket or free-form reason stand in for verified evidence.
2. **Define exact subject and target binding.** The package must identify the exact Founder ID, device fingerprint where applicable, identity ID where applicable, one permitted operation, immutable target-environment ID, policy version, and requested outcome. The verifier must compare these values byte-for-byte or under an explicitly approved canonical profile against the signed approval; it must reject mismatches and omitted required bindings.
3. **Define a bounded manifest.** Specify schema/version, package ID, creation time, expiry/review deadline, evidence item IDs, item type, media type/encoding, exact byte length, SHA-256 digest, source identity, source reference, collection time, provenance/attestation reference, and whether the item is required or supplemental. Set maximum raw package bytes, per-item bytes, item count, nesting depth, and total decoded attachment size before parsing or allocation.
4. **Specify the digest preimage exactly.** Decide whether `evidenceDigest` covers canonical manifest bytes only, a deterministic package container, or a versioned manifest plus the exact attachment byte digests. Publish the complete byte-level construction, character encoding, canonicalization standard/version, hash algorithm, domain-separation context, and output encoding. Do not hash a display rendering, filesystem traversal order, archive metadata, or a JSON object after lossy parsing. Do not leave the verifier free to choose among multiple preimages.
5. **Avoid self-reference and ambiguous duplication.** The package digest must not include the signature or a field that recursively contains the digest itself. If subject/operation/environment claims appear both in the package and envelope, define a single authoritative comparison rule and reject any disagreement. The detached signature remains over the approval payload that contains the resulting package digest; it does not replace package verification.
6. **Authenticate evidence sources.** For every required evidence class, identify the authoritative issuer/source, its identity binding, how the verifier authenticates it, and what the source can actually prove. Distinguish owner attestation from independently observed facts. If an item has no independently verifiable source, label it explicitly as an Owner assertion and do not describe it as independently verified.
7. **Prevent mutable-reference substitution.** A URL, repository path, cloud object name, ticket ID, screenshot, or document title is only a locator. Resolve and capture exact immutable bytes or a source-authenticated immutable version; bind the byte digest and source/version metadata into the manifest. Do not fetch changing remote content at signing or provisioning time without verifying that it is the same reviewed content.
8. **Provide a trusted evidence-review display.** Render every required item and its provenance, plus the exact subject, device, operation, environment, expiry, anchor/version, package digest, and missing/contradictory evidence warnings. The displayed manifest and attachments must be the same immutable bytes used to compute the signed digest. If any item changes after review, invalidate the review and require a new digest and approval.
9. **Define supersession, withdrawal, and expiry.** Specify how a package is withdrawn or superseded, how a correction creates a new package ID/digest, how review validity expires, and how the verifier obtains current status independently. Never edit an already reviewed package in place or silently treat an old package as current.
10. **Keep the package privacy-minimal.** Include only evidence necessary for the exact provisioning decision. Do not put Founder secrets, private keys, recovery secrets, access tokens, session cookies, unrelated personal documents, or unnecessary sensitive personal data into the package, digest logs, repository, chat, or ordinary runtime logs. Retain protected source references where full evidence cannot safely be copied, but still define how those references are authenticated and remain available.
11. **Record independent receipts.** Retain the exact manifest and item digests, canonical preimage version, computed package digest, Owner-review event, signed approval ID, verifier identity/version, anchor and policy version, freshness checkpoint, one-time consumption receipt, and final mutation reconciliation result. An independently administered recipient must authenticate and durably acknowledge the receipt; a local log or hash chain alone is insufficient.
12. **Publish deterministic fixtures and adversarial vectors.** Include synthetic-only positive packages for both operations and negative cases for changed attachment bytes, reordered manifest items, duplicate IDs, duplicate JSON keys, altered source/version, missing required evidence, contradictory claims, stale/withdrawn package, mutable URL content, oversized/deep input, Unicode edge cases, digest algorithm/domain downgrade, package/envelope mismatch, replay, and crash between reservation and mutation. Every negative case must fail before protected mutation or remain explicitly IN_DOUBT.
13. **Require independent review of the package contract.** The protocol author or implementation maintainer cannot independently certify the package they designed. An accountable reviewer who did not author/implement the protocol must receive the immutable contract, vectors, source evidence, and residual-risk register and be able to keep the gate BLOCKED without approval pressure. This is a security review requirement, not a second Owner approval or a change to the single-owner governance decision.

**Preimage decision status**

The exact evidence package and `evidenceDigest` preimage remain **OPEN / NOT NORMATIVE**. This audit does not select a container format, manifest schema, digest construction, canonicalization profile, evidence source, external repository, or retention provider. In particular, it does not declare the Council Evidence Bundle, Shared Notes JCS helper, Reality Proof artifact digest, GitHub commit hash, or a local file hash to be the Founder evidence package. Those systems have distinct semantics and trust boundaries.

**Disposition**

Current-main code does not construct, authenticate, display, digest, verify, or independently retain a Founder owner-reviewed evidence package. The candidate envelope contains a digest field, but without a normative preimage and authenticated evidence-source contract the field cannot establish what the Owner reviewed or whether the underlying claims are trustworthy. A valid signature over an undefined or attacker-substituted evidence digest is insufficient authorization.

Before implementation or provisioning authorization, the Owner/security review must freeze the per-operation evidence requirements, authoritative source map, package manifest and byte-level digest preimage, trusted review display, immutable package/version handling, privacy/retention policy, independent receipt protocol, and deterministic adversarial test vectors. Founder provisioning remains NOT AUTHORIZED.

This is a bounded source/design audit. No evidence package or approval artifact was created; no keys, tokens, credentials, personal evidence, or secrets were collected; no runtime verifier was executed; no source/runtime/package/configuration/schema/ACL/service/workflow or existing data was changed. The update is documentation-only.

#### 17.8.22 Provenance of Founder identity and device-binding claims

This section audits whether the current Founder provisioning and authentication sources establish the provenance of the identity and device claims that a future Owner approval would authorize. It distinguishes syntactic validation, local operator attribution, credential possession, device-string equality, and independently authenticated identity/device evidence.

**Current-main source evidence**

- `FounderProvisioningPolicy.ts` validates the Founder ID as a bounded printable string (1–128 characters) and the device fingerprint as a bounded printable string (1–256 characters). It rejects surrounding whitespace and control characters. It does not derive either value from an authoritative identity source, attest a device, or establish who supplied the values.
- `provision-founder.ts` reads both Founder ID and device fingerprint through ordinary interactive line input. The values are then passed to the credential store. The hidden secret is separately confirmed and hashed, but the secret-confirmation step does not authenticate the provenance of the Founder ID or device fingerprint.
- `FileFounderCredentialStore.ts` persists the supplied Founder ID and device fingerprint with the verifier and creation timestamp. Its create-once and atomic-write behavior protects against accidental overwrite and concurrent creation; it does not prove the supplied identity/device claims are true. Its module documentation explicitly leaves trusted provisioning authorization to the caller.
- `provision-founder-identity.ts` accepts an identity ID from ordinary TTY input, derives `operatorId` from `userInfo().username`, accepts a free-form approval-ticket/reason string, and asks for a typed confirmation phrase. The ticket is not resolved against an issuing authority, the local username is not an authenticated Owner principal, and the confirmation phrase proves only that the operator entered the requested text.
- `SqliteFounderIdentityRegistry.provisionFounder()` validates the supplied identity ID, operator ID, reason, and confirmation, then inserts the identity as `type=FOUNDER`, `status=ACTIVE`, and `verified=1` with verification source `LOCAL_OPERATOR_ATTESTATION`. This is an explicit local operator assertion. It is not independent proof of a human identity, legal identity, Founder ownership, or Owner approval. The database's own documentation limits its authority to the operator-managed deployment registry.
- The credential and identity stores do not share a transaction. The credential record's `founderId` is later used as the identity-registry lookup key; the source code therefore enforces an identifier match at authentication time, but the match does not independently validate the real-world identity represented by that identifier.
- `FounderCredentialAuthenticator.authenticateWithCredential()` uses its `sourceKey` as a rate-limiter key and verifies the submitted secret against the stored scrypt verifier. The HTTP handler passes the normalized trusted-proxy peer address as that source key. The login request body accepts only the secret; it does not submit or attest a device fingerprint.
- `FounderAuthenticationSessionService.login()` compares the credential snapshot returned by authentication with a fresh credential-store read, including the stored `deviceFingerprint`, and resolves the matching active/verified identity. This protects against credential replacement races and registry mismatch. It does not compare the stored fingerprint with a fresh hardware/device attestation or a device claim from the login request. The peer address used for rate limiting is transport metadata, not a device identity.
- A separate legacy `src/core/security/authentication/FounderCredentialAuthenticationAuthority.ts` compares a caller-supplied fingerprint string for equality with its in-memory credential source. That equality check does not establish hardware provenance, anti-spoofing, or an independently authenticated device. It is not the same implementation path as the current Node Founder Auth service and must not be represented as proof that the server-side login path attests a device.
- The repository's local Reality Proof bootstrap documentation describes a separate target-baseline candidate and requires independently provisioned trust material and expected fingerprint before verification. That Reality Proof trust domain is not currently bound by the inspected Founder provisioning commands to the Founder ID/device fingerprint fields. Do not assume a Reality Proof baseline or signer can be reused as Founder identity/device authority.

**Security consequences**

1. **Identifier validity is not identity proof.** A string can satisfy all current bounds while naming the wrong person, an unapproved alias, a duplicate identity, or an identifier selected by an attacker.
2. **Local verification status is not independent identity proof.** The registry's `verified=true` value is derived from the local operator provisioning action. It must not be described as independent verification of the Owner or Founder person's identity.
3. **Credential possession is not identity enrollment authorization.** A successfully confirmed secret proves knowledge of the newly selected secret at enrollment; it does not establish that the person was authorized to select the Founder ID or that the identity record was approved.
4. **Fingerprint persistence is not device attestation.** A stable opaque string can be copied, replayed, spoofed, or supplied for another device unless an independently trusted device-binding mechanism proves its origin and freshness.
5. **Transport peer identity is not device identity.** The current trusted-proxy peer address is used for rate limiting and trust-proxy admission. It is not a cryptographic device identifier and must not be substituted for the envelope's device fingerprint.
6. **Cross-store identifier equality is not cross-domain authorization.** Matching `credential.founderId` to an active registry row establishes an internal consistency relationship only. It does not authenticate the person, the device, the approval ticket, or the Owner-to-anchor binding.
7. **The two provisioning operations remain distinct.** Credential creation and identity registry creation have different persistence and failure domains. Evidence for one operation cannot be inferred from the success of the other, and a credential approval must not implicitly authorize identity creation or vice versa.

**Required provenance decisions before implementation**

1. **Founder identity source:** define the authoritative issuer of the canonical Founder ID, the evidence that binds the ID to the intended Founder identity, the verifier's means to authenticate that issuer, and the process for correction, alias handling, collision, and revocation. A locally typed ID or a registry row cannot be its own authority.
2. **Owner principal source:** define the independent identity-proofing and recovery process that binds the single Owner to the Founder-specific trust anchor. The principal value must be derived from that verified binding, not typed into an envelope or inferred from a local account.
3. **Device identity source:** decide whether device binding is required for each operation. If required, define the device attestation issuer, hardware/software trust assumptions, exact device key or identifier binding, challenge freshness, verifier policy, revocation/replacement, and what a successful attestation actually proves. If not required for identity provisioning, explicitly state that it is not device-bound rather than inventing a fingerprint.
4. **Separate enrollment evidence from login evidence.** Define what proves initial enrollment authorization and what proves subsequent authentication. A login-time secret or network peer address cannot retroactively validate first-enrollment claims.
5. **Authoritative approval-ticket handling:** if a ticket/reason is retained, identify its issuer, immutable record ID, authenticated retrieval method, scope, target, decision, expiry, and revocation state. Otherwise label it as explanatory operator text only; do not call it an approval ticket.
6. **Operation-specific binding:** the credential approval must bind the exact Founder ID and any required device claim; identity approval must bind the exact registry identity ID and the approved verification assertion. Both must bind the same Founder ID only where the policy explicitly requires that relationship.
7. **Independent evidence and display:** include the authenticated identity/device source artifacts and their provenance in the Section 17.8.21 package. The Owner's trusted display must distinguish independently verified facts from Owner assertions and local operator statements.
8. **No trust-domain substitution:** do not reuse Zalo Step-up, Shared Notes enrollment, Council Evidence Bundle, Reality Proof, release signing, OS username, GitHub account, or local registry state as the Founder identity/device issuer unless a separate explicit authority decision defines and verifies a non-conflicting binding. Existing keys, tokens, principals, endpoints, and trust anchors remain prohibited for reuse.
9. **Negative test requirements:** reject arbitrary but syntactically valid Founder IDs, unverified aliases, mismatched credential/identity IDs, spoofed/replayed device claims, missing or stale device attestation, wrong attestation issuer, revoked/replaced device, forged ticket references, cross-operation approvals, and attempts to convert `LOCAL_OPERATOR_ATTESTATION` into an independent identity-verification claim.
10. **Honest assurance labels:** report separately whether a value is syntactically valid, operator-entered, locally attested, issuer-authenticated, hardware-attested, Owner-approved, or independently witnessed. Never collapse these states into a generic `verified` boolean in the evidence narrative.

**Disposition**

Current source establishes input validation, create-once credential persistence, local operator attribution, a local registry state transition, secret verification, and internal credential-to-registry identifier consistency. It does not establish the provenance of the initial Founder ID, independently authenticate the Owner's human identity, authenticate an approval ticket, or attest the device fingerprint as hardware-backed device identity. The current server login's peer-address rate-limit key must not be mistaken for device binding.

The Founder identity issuer, Owner identity-to-anchor binding, and any device-attestation authority remain **UNRESOLVED / NOT IMPLEMENTED**. These are mandatory evidence-source decisions for the Section 17.8.21 package and approval verifier. Founder provisioning remains NOT AUTHORIZED.

This is a bounded source audit. No identity/device evidence was collected, no identity or device was enrolled, no credential or registry record was created or changed, and no key, token, attestation, approval artifact, runtime, configuration, ACL, service, workflow, or existing data was modified. The update is documentation-only.

#### 17.8.23 Target-environment identity and provisioning-scope binding audit

This section evaluates whether the current provisioning commands and deployment inventory establish an immutable target-environment identity that a future Founder approval can safely authorize. A filesystem path, process environment, service name, hostname, port, or operator-selected label must not silently become the authority for the approval's `targetEnvironment` claim.

**Current-main source evidence**

- `provision-founder.ts` resolves the credential destination from `MYSTICOS_FOUNDER_CREDENTIAL_FILE`. The policy requires only a non-empty absolute path. The command does not resolve a deployment-environment ID, authenticate a target host, or bind the path to a reviewed deployment inventory.
- `provision-founder-identity.ts` obtains the identity-registry destination through `MYSTICOS_FOUNDER_IDENTITY_REGISTRY_DB_PATH`. Its operator helper validates an absolute path and local filesystem shape/permissions where supported; it does not establish an environment identity or authenticate the host that owns the database.
- The two provisioning entry points therefore accept separate destination configuration and mutate separate persistence domains. Their current code does not prove that the credential file and identity registry belong to the same approved deployment, host, environment, or recovery domain.
- `FounderProvisioningPolicy.ts` validates Founder ID and device-fingerprint syntax and the credential path's absolute form. It has no `targetEnvironment` field, environment allow-list, immutable environment identifier, deployment-manifest digest, or host-to-environment verifier.
- `config/windows-services.manifest.json` explicitly identifies itself as `staging-inventory-not-installable`; `environmentValuesIncluded=false`, `installAuthorized=false`, and `productionActivationAuthorized=false`. Its policy says unknown values must remain null and be reported blocked rather than inferred. The Founder Auth service inventory lists environment-variable names and local data-root references, not an authoritative environment ID or authenticated deployment binding.
- `docs/WINDOWS_SERVICE_HEALTH_CONTRACT.md` distinguishes process liveness/readiness from Founder identity, authority, or provisioning approval. A healthy Founder Auth process cannot establish that the provisioning target is the environment named in an Owner approval.
- `docs/WINDOWS_11_OPERATIONS_MANAGER_DESIGN.md` is a target architecture, not production enablement. It describes a proposed single-host topology and separate authorization boundaries, but does not establish a selected production environment identifier or an authenticated host-enrollment authority.
- Targeted current-main searches for `MYSTICOS_ENVIRONMENT`, `targetEnvironment`, and Founder provisioning environment identifiers did not identify an implemented authoritative resolver or deployment-owned immutable environment registry. This is bounded repository search evidence, not proof that no external inventory exists.

**Security consequences**

1. **Path substitution:** an operator or privileged host actor can redirect the credential or identity database path without changing the intended human-readable environment label. Approval for one storage target must not authorize another.
2. **Split-target provisioning:** credential and identity commands can be configured independently. Matching Founder IDs alone does not prove that both stores are in the same approved deployment or trust domain.
3. **Environment-label spoofing:** caller-supplied `NODE_ENV`, a hostname, directory name, service ID, port, or arbitrary environment string is not an authenticated environment identity.
4. **Manifest downgrade:** the current staging manifest is explicitly non-installable and has no production activation authority. Treating its service ID or staging label as a production target would convert inventory metadata into an unsupported authorization claim.
5. **Host cloning and restore:** copying a directory, database, VM, or backup can reproduce paths and labels on a different host. A stable name does not prove host identity, current deployment ownership, or anti-rollback freshness.
6. **Configuration drift:** environment-variable names and service defaults document configuration shape; they do not authenticate the actual runtime values or prove that the provisioning command and eventual Founder Auth service use the same immutable configuration snapshot.
7. **False health assurance:** a passing local readiness check proves only the service's documented local readiness predicate. It does not attest the environment, verifier, trust anchor, or approval boundary.

**Required target-binding contract before implementation**

1. **Define environment identity independently.** Establish deployment-owned immutable environment IDs and their authoritative issuer, lifecycle, uniqueness, and retirement rules. The Owner approval must refer to one exact ID from that authority. Do not substitute `NODE_ENV`, hostname, path, port, repository branch, Windows service name, or a free-form operator value.
2. **Authenticate the target host/deployment.** Specify what independently proves that the verifier is executing on the intended enrolled host and deployment. State hardware/boot/runtime assumptions, challenge freshness, host replacement, clone detection, and recovery behavior. Do not assume TPM, Secure Boot, WDAC, HSM, cloud identity, or a device-management service is available until selected and verified.
3. **Bind both persistence destinations.** Resolve credential and identity stores through one authenticated deployment descriptor or equivalent atomic target context. Bind canonical store identities, expected data-root identities, host/environment IDs, and operation-specific destination to the approval. Reject symlinks/reparse-point or path-resolution changes where they could redirect the approved target; define Windows-specific verification rather than relying on POSIX mode bits.
4. **Use one target snapshot across prepare, review, verify, and mutation.** The trusted display must show the exact environment ID and destination identities derived from the same immutable snapshot consumed by the verifier. Any change to environment, host, store path, manifest, or configuration digest invalidates the review and requires a new approval.
5. **Keep operation scope explicit.** Credential provisioning and identity provisioning remain separate approvals. Each approval must bind exactly one operation and its exact destination. If policy requires both records in the same deployment, the verifier must independently prove their common environment binding without allowing one operation's approval to authorize the other.
6. **Authenticate deployment policy and manifest freshness.** Bind a reviewed deployment-manifest/policy version and digest to an independently authenticated source. Reject staging/non-installable manifests for production, unknown/null fields, stale inventory, rollback, unapproved service activation, and caller-selected policy downgrades.
7. **Enforce at the mutation boundary.** Both credential-store and identity-registry mutation paths must receive a verified, immutable target context; CLI checks alone are insufficient while public store/registry APIs can be called directly. Missing or inconsistent target identity must fail before any mutation.
8. **Reconcile uncertain outcomes per store and target.** A process crash or lost response after one store mutates must remain operation-specific IN_DOUBT. Readback must use the same authenticated target identity; never retry against a newly resolved path or cloned environment without independent reconciliation and fresh authorization.
9. **Publish synthetic adversarial vectors.** Cover wrong environment ID, hostname/path/port substitution, credential/registry split targets, symlink/reparse redirection, changed environment variables after review, stale/rolled-back manifest, cloned VM/backup, host replacement, staging-to-production confusion, unavailable attestation, and crash after one store commits. Prove rejection before mutation or explicit IN_DOUBT with independently recorded evidence.
10. **Preserve explicit non-authorization.** Until the deployment authority, immutable environment IDs, host attestation assumptions, store binding, policy freshness, and target-bound verifier are independently reviewed and implemented, `targetEnvironment` remains unresolved. Example values such as `MYSTICOS_LOCAL` are illustrative placeholders, not approved environment identifiers.

**Disposition**

Current source establishes absolute-path checks and local persistence initialization, while the staging service manifest explicitly remains non-installable and production activation is unauthorized. No inspected Founder provisioning source authenticates an environment ID, host identity, deployment manifest, or common credential/identity storage target. The candidate envelope's `targetEnvironment` field is therefore not yet enforceable: a signed string would not prove that mutation occurs in the intended environment.

The authoritative environment issuer, immutable environment IDs, host/deployment attestation model, destination binding, and authenticated manifest freshness remain **UNRESOLVED / NOT IMPLEMENTED**. These are prerequisites for a normative `targetEnvironment` claim and for any future mutation-boundary integration. Founder provisioning remains **NOT AUTHORIZED**.

This is a bounded source/design audit. No live environment variables, host identity, filesystem targets, databases, service state, or deployment credentials were inspected. No key, token, approval artifact, environment identity, attestation, credential, or Founder record was created. No runtime, source code, package, configuration, manifest, ACL, service, workflow, or existing data was changed; this update is documentation-only.

#### 17.8.24 Trusted time, clock rollback, approval freshness, and revocation freshness audit

This section audits whether the candidate approval's time bounds, anchor revocation state, and one-time consumption can remain trustworthy across clock correction, host restart, backup restore, and privileged host compromise. A valid signature and a syntactically valid timestamp do not establish that the approval is current.

**Current-main source evidence**

- The candidate Founder Approval Envelope defines `approvedAt` and `expiresAt`, a bounded lifetime, nonce, anchor ID/version, and a required revocation check. These remain design-only fields; targeted searches did not locate a Founder approval verifier, anchor-state store, approval-consumption journal, or independent freshness service.
- The contract's current ceremony says the future verifier must check time bounds, revocation status, and unused approval state before mutation, but does not yet select an authenticated time source, rollback detector, maximum permitted clock uncertainty, or independently monotonic freshness checkpoint.
- `FounderStepUpProofIssuer.ts` is a separate post-enrollment Zalo Step-up flow. It injects `now` (default `Date.now`), rejects non-safe/non-negative issue times and invalid expiry arithmetic, then sets expiry to the fixed five-minute Step-up lifetime. This is input validation of a wall-clock reading; it does not prove that the host clock is accurate, monotonic, or protected against rollback.
- `FounderStepUpProof.ts` defines a one-minute maximum clock-skew constant and five-minute maximum lifetime for the fixed `ZALO_ACCOUNT_LINK` purpose. That policy belongs only to the existing Step-up contract. It is not a trusted-time authority or a policy decision for first-Founder provisioning, and must not be copied or broadened into the Founder bootstrap protocol.
- `SqliteFounderStepUpServiceNonceStore.ts` atomically consumes service-request nonces in a local SQLite transaction and removes rows whose expiry is less than or equal to the caller-supplied `now`. It validates integer timestamps and nonce shape, but does not authenticate the clock, persist a monotonic time high-water mark, or resist restoration of an older database snapshot. Its documented scope is one-host service-request replay protection, not Founder approval consumption.
- `SqliteFounderIdentityRegistry.ts` validates event timestamps as positive safe integers and stores provisioning/revocation times in the same local SQLite database as the identity and audit chain. The timestamp is supplied by the caller or local wall clock path; the database does not establish trusted time or independent revocation freshness. The same-database hash chain cannot prove that the latest event has not been removed by rollback or privileged rewrite.
- `release-keyring-policy.mjs` parses canonical UTC key validity strings and evaluates them against a caller-provided `now` defaulting to `Date.now()`. It rejects invalid numeric time and enforces not-before/not-after/retired-key deadlines, but this release-signing domain does not provide authenticated time, anti-rollback state, or an independently current revocation checkpoint. It is not a Founder trust source.
- The Zalo account-linking design describes durable nonce consumption for Step-up proofs, but separately identifies service-request freshness as a short time window with a process-local replay cache. It also states that Step-up issuance/consumption is not recorded in a dedicated durable security-event ledger. These are bounded observations about Zalo's distinct flow, not authorization to reuse its keys, nonce store, purpose, or service.
- Section 17.8.11 already records that restoring an older local identity registry can resurrect a previously revoked Founder identity and that the same-database audit chain cannot prove it is latest. Section 17.8.18 requires emergency revocation independent of the signing device and invalidation of outstanding approvals. This audit extends those risks to time and freshness state; it does not claim the controls have been implemented.

**Security consequences**

1. **Wall-clock rollback extends apparent validity.** If verification relies only on the target host's current wall clock, moving that clock backward can make an expired approval appear unexpired or a future-dated approval appear acceptable later.
2. **Clock jump-forward creates denial and unsafe cleanup.** A forward jump can expire valid approvals prematurely and delete nonce/consumption records early. If the clock is then corrected backward, the deleted replay state may permit reuse unless a separate monotonic record prevents it.
3. **Clock disagreement across hosts is not bounded by syntax.** A canonical UTC timestamp only specifies representation. It does not establish clock accuracy, uncertainty, synchronization source, or whether the verifier's clock is behind the Owner's review device.
4. **Process monotonic clocks do not survive reboot as a global authority.** A monotonic timer can measure elapsed time within a boot/process context, but cannot alone establish UTC approval time, survive restart, or order events across hosts and recovery domains.
5. **Local nonce expiry cleanup can be rollback-sensitive.** The Step-up nonce store's expiry deletion uses caller-supplied wall-clock time. Restoring an earlier DB snapshot can also restore previously consumed nonce state. This is not a suitable Founder bootstrap replay ledger.
6. **Revocation freshness is separate from signature validity.** A signature can remain cryptographically valid after its anchor is emergency-revoked. If the verifier cannot obtain current authenticated revocation state, it cannot safely infer that the anchor remains authorized.
7. **Approval consumption freshness is separate from nonce uniqueness.** A local unique row or transaction only prevents replay relative to the current database state. Rollback, cloning, failover, or restore can reintroduce an unconsumed view unless consumption is independently monotonic.
8. **Stale cache and offline operation can authorize revoked material.** A cached anchor status, policy version, or revocation response without a bounded freshness lease can continue to accept an approval after emergency revocation.
9. **Expiry does not neutralize a stolen artifact by itself.** Until expiry, independent revocation, and one-time consumption are trustworthy, a copied approval artifact remains a potential capability within its signed scope.
10. **A valid timestamp does not prove informed Owner intent.** The trusted review/display and identity-binding requirements in Sections 17.8.18–17.8.21 remain necessary; time correctness cannot repair a compromised signing interface or misleading evidence display.

**Required trusted-time and freshness contract before implementation**

1. **Select an independent time authority.** Define the authenticated source(s), trust bootstrap, transport/authentication, permitted uncertainty, outage behavior, and monitoring. Specify whether time is witnessed by an independent service, secure hardware, or another selected mechanism. Do not assume NTP, Windows Time, TPM, cloud time, or local administrator configuration is trustworthy without a documented threat analysis and verification.
2. **Define approval-time semantics.** Specify whether `approvedAt` is the trusted signing event time, trusted receipt time, or another witnessed event. Define `expiresAt` calculation, maximum lifetime, allowed skew, timestamp precision, leap-second handling, and treatment of missing/ambiguous time. These values remain OPEN; do not copy the Zalo Step-up five-minute/one-minute policy.
3. **Use a freshness lease, not an indefinite cache.** Every verification must obtain or validate a short-lived authenticated freshness statement covering the current anchor status, revocation epoch, policy version, and consumption authority state. Bind its issuer, sequence/version, issue/expiry, and request context. Reject expired, replayed, rolled-back, or context-mismatched statements.
4. **Maintain independent monotonic state.** The authoritative revocation and approval-consumption service must provide authenticated monotonic sequence/epoch values or equivalent anti-rollback proofs, durably acknowledged outside the target host's administrative failure domain. A local timestamp, SQLite row, hash chain, backup manifest, or wall-clock comparison is not sufficient by itself.
5. **Fail closed on uncertainty.** If time is unavailable, outside uncertainty bounds, inconsistent between authorities, moves backward beyond policy, or cannot be reconciled with the last authenticated checkpoint, do not approve or mutate. If mutation may already have occurred, enter explicit IN_DOUBT and reconcile against the same independent authority before retry.
6. **Bind every approval to freshness context.** The signed approval must bind the exact anchor ID/version and policy version. Verification must additionally require the current non-revoked anchor epoch, current environment/policy checkpoint, approval ID/nonce unused state, and an unexpired authenticated time lease. A signed artifact must not choose its own verifier clock, keyring, or revocation source.
7. **Make consumption durable and atomic in the independent domain.** Reserve/consume approval ID and nonce before protected mutation with a unique operation/subject/environment binding. Define reservation lease, crash recovery, commit/finalize, cancellation, and IN_DOUBT states. Expiry cleanup must use authoritative time and must never make a previously consumed approval reusable after rollback or restore.
8. **Make emergency revocation immediately authoritative.** The independent revocation authority must advance a monotonic epoch, revoke the anchor, invalidate all outstanding approvals under affected epochs, and issue an authenticated durable acknowledgment. A verifier with stale/unavailable revocation state must block; it must not fall back to a local cache or local operator override.
9. **Define backup/restore and clone behavior.** A restored host must re-establish current time, anchor, revocation, policy, and consumption checkpoints online before provisioning can resume. Restored local state may be diagnostic only until reconciled. Cloned VMs, copied databases, stale WAL/SHM files, and snapshot rollback must not create a second valid consumption domain.
10. **Separate event time from observation/receipt time.** Independently record Owner signing time, artifact receipt time, verifier decision time, reservation time, mutation time, reconciliation time, and remote audit receipt time. Preserve source and uncertainty for each; never rewrite prior events to fit a corrected wall clock.
11. **Specify clock-failure and recovery tests.** Synthetic-only tests must cover backward/forward jumps, invalid/NaN/infinite time, skew beyond bound, clock authority outage, disagreement, stale freshness lease, revoked anchor with stale cache, sequence/epoch rollback, nonce cleanup after jump, database/VM restore, cloned consumption ledger, delayed receipt, interrupted reservation/finalization, and recovery after time authority returns.
12. **Keep trust domains separate.** Do not reuse Founder Step-up HMAC keys/purpose, Zalo nonce DB, Shared Notes device/lease state, release keyring, Reality Proof trust, or local identity registry as Founder bootstrap time/revocation/consumption authority. The Owner's single-owner approval decision remains unchanged; independent freshness infrastructure does not add a second Owner approver.

**Disposition**

Current code contains bounded wall-clock validation and local transactional nonce consumption for the separate Zalo Step-up service, plus local identity audit timestamps. None establishes authenticated time, monotonic anti-rollback state, independently fresh anchor revocation, or Founder approval consumption. The Founder bootstrap's time source, clock uncertainty policy, revocation freshness protocol, and off-host monotonic consumption authority remain **UNRESOLVED / NOT IMPLEMENTED**.

Until these controls are independently specified, implemented, and adversarially verified, a timestamp-valid signature cannot authorize first-Founder provisioning. Founder provisioning remains **NOT AUTHORIZED**.

This is a bounded source/design audit. No live system clock, time service, environment variable, key, token, nonce, approval artifact, database, backup, revocation state, host, or service was inspected or changed. No runtime verifier was executed. No key, token, approval artifact, credential, or Founder record was created. No runtime, source code, package, configuration, schema, ACL, service, workflow, or existing data was changed; this update is documentation-only.

#### 17.8.25 Independent audit receipts, crash reconciliation, and compromised-target outcome proof

This section audits whether the Founder bootstrap can produce independently verifiable evidence of what happened when provisioning crashes, returns an ambiguous error, partially mutates separate stores, or executes on a target host controlled by a privileged attacker. A local log entry, API response, in-memory receipt, or successful signature check is not an independent proof of the mutation outcome.

**Current-main source evidence**

- `FounderCommandAuditEvidenceLayer.ts` stores records in a process-local array. `record()` appends to memory and `getHistory()` returns a shallow copy. The inspected implementation has no durable persistence, authenticated remote export, independent receipt, sequence checkpoint, or tamper-evident external acknowledgment.
- `FounderCommandExecutionLifecycle.ts` records an `EXECUTED` event in that in-memory layer and returns `audited: true`. The event is not backed by a read-back of a protected resource or by an independent audit receiver. This Founder command lifecycle is not the Founder Auth credential/identity provisioning transaction and must not be treated as its completion receipt.
- `FounderCommandExecutionReceipt.ts` defines a receipt with `commandId`, `executor`, `status`, and `timestamp`; its factory creates only a `DISPATCHED` receipt using local `Date.now()`. The inspected contract does not bind an approval ID, envelope digest, Founder ID, device fingerprint, exact provisioning operation, target environment/store identity, resulting record digest, independent consumption reservation, or remote receipt ID.
- `FileFounderCredentialStore.ts` uses an exclusive lock, a temporary file, file-handle sync, and atomic hard-link creation. After the final link succeeds, temporary-file cleanup and directory sync occur; on Windows `syncDirectory()` returns without flushing a directory handle. The `finally` block then closes and removes the lock even when a later operation fails. Thus the target credential can exist even though the caller observes an error, and the inspected code does not emit an independent durable outcome receipt or provide an operation-status query keyed to an approval ID. Its comment correctly leaves authorization to the caller.
- `SqliteFounderIdentityRegistry.ts` appends its audit event and changes identity state within one local SQLite transaction using WAL and `synchronous=FULL`. This gives a local transaction boundary for that registry operation; it does not create an independently administered receipt, prove the database is the latest state after restore, or establish that the credential store was mutated in the same operation.
- Sections 17.8.9, 17.8.11, 17.8.13, 17.8.16, and 17.8.17 already identify the missing cross-store coordinator, external approval consumption, anti-rollback state, privileged-host boundary, and clean-room recovery requirements. The present source review found no implemented Founder bootstrap coordinator joining credential mutation, identity mutation, independent consumption, and external receipt finalization.
- Targeted searches for Founder receipt/audit evidence identified the above in-memory Founder command abstractions and the existing Founder provisioning contract. They did not identify a deployed Founder-specific independent audit receiver or authenticated outcome-receipt protocol. This is bounded repository evidence, not proof that no external organizational logging service exists.
- Other MysticOS subsystems have their own receipt, archive, and evidence patterns. They have different principals, data models, trust anchors, and operational boundaries; none is automatically an authorized Founder bootstrap receipt authority. Do not import or reuse their keys, tokens, endpoints, schemas, or trust roots.

**Security consequences**

1. **False completion:** a local `EXECUTED` event or `audited: true` can be emitted without proving the exact credential or identity record exists and matches the approved claims.
2. **Process-loss ambiguity:** an in-memory record disappears on process exit. A crash can occur after mutation but before response/audit recording, or after local logging but before independent receipt delivery.
3. **Credential link ambiguity:** the credential file may have been atomically linked even when a later cleanup/sync step fails and the caller receives an exception. Retrying blindly can encounter an existing credential without knowing whether it belongs to the same approved attempt.
4. **Split-store outcome:** credential and identity provisioning are separate persistence operations. A crash between them can leave credential-only or identity-only state. A receipt for one store cannot imply the other store committed.
5. **Local audit forgery or suppression:** a privileged target-host actor can alter process memory, local logs, local DB/WAL/SHM, executable code, or the reported result. Local hash chains and triggers do not protect against an actor who controls the host and storage.
6. **Receipt fabrication:** if the target host is the only party allowed to assert its own outcome, a compromised host can fabricate a success receipt, omit a failure, or report a read-back from a substituted store.
7. **Remote omission:** a remote collector can prove what it received and acknowledged. It cannot prove that a compromised host emitted every event, that omitted events never occurred, or that a reported resource state was truthful without an independently trusted observation path.
8. **Receipt replay or reordering:** without unique operation binding, monotonic sequence, freshness, and one-time receipt identity, an old success receipt may be replayed as evidence for a new attempt or a stale state may be presented as current.
9. **Unacknowledged export:** a successful local export attempt or network send does not prove durable remote acceptance. A transport acknowledgment without a signed, content-bound, independently retained receipt is insufficient.
10. **Recovery misclassification:** after restore or host compromise, local absence of a record does not prove no mutation occurred; local presence does not prove the record is authentic or current. An unresolved attempt must remain `IN_DOUBT`, not be relabeled success or failure from local state alone.

**Required independent receipt and outcome-proof contract before implementation**

1. **Define a separate receipt authority.** Select an independently administered receiver/failure domain that the target host's Administrator/SYSTEM, provisioning process, and local backup operators cannot rewrite, roll back, or impersonate. Define its identity, authentication, availability, retention, incident ownership, and recovery authority. No provider or technology is selected by this audit.
2. **Use a staged receipt protocol.** Require authenticated durable receipts for at least: approval reservation; mutation intent; each individual store outcome; final reconciliation; approval consumption finalization; and terminal operation disposition. Each receipt must identify its stage and must not be interpreted as proof of a later stage.
3. **Bind exact claims in every receipt.** Include protocol/schema version, unique receipt ID, approval ID and envelope digest, anchor ID/version and revocation epoch, exact Founder ID, operation, device fingerprint when applicable, target environment and authenticated host/deployment identity, canonical destination/store identity, attempt ID, evidence-package digest, policy version, and the previous receipt/sequence reference. Exclude secrets, verifier material, private keys, raw authentication inputs, and unnecessary personal data.
4. **Authenticate and make receipts tamper-evident.** Specify the receiver's authentication and receipt-signing authority, canonical byte format, signature profile, key lifecycle, domain separation, sequence allocation, duplicate handling, and independent public verification. The target host must not choose the receipt verification key or rewrite acknowledged receipt content.
5. **Require durable acknowledgment, not send success.** The receiver must return a cryptographically verifiable acknowledgment only after the receipt is durably committed under its declared retention policy. The caller must verify the acknowledgment's signature, exact payload digest, receiver identity, sequence, and freshness. Network send, HTTP success, or local queue insertion alone is not a receipt.
6. **Keep reservation and mutation separate.** The independent authority must reserve the approval/nonce for one exact operation and target before mutation. Credential and identity operations require distinct reservations/receipts. A reservation is not proof of mutation; a mutation receipt is not proof of final reconciliation; a final receipt is not proof that a different store also committed.
7. **Prove each store outcome independently.** Define how a trusted verifier obtains evidence of the exact resulting credential/identity state without exposing secrets. Bind a non-secret canonical record commitment or approved state claims to the operation. For credentials, never export the verifier or secret-derived material; for identity, include only necessary status/provenance claims. The source of read-back must be authenticated independently of the compromised target wherever the threat model requires outcome proof.
8. **Model crash states explicitly.** Persist and externally acknowledge a state machine such as `UNSEEN → RESERVED → MUTATION_INTENT → STORE_PARTIAL / STORE_COMMITTED → RECONCILING → COMMITTED`, with terminal `ABORTED_NO_MUTATION` only when independent evidence proves no protected mutation occurred, and `IN_DOUBT` whenever evidence is insufficient. Specify idempotency keys, lease expiry, recovery ownership, and which transitions are legal after restart.
9. **Never blindly retry an ambiguous mutation.** If the credential file may have been linked or a SQLite transaction may have committed before process loss, query the independent operation authority and perform authenticated read-back against the same bound target. If target identity or state cannot be proven, preserve `IN_DOUBT`, block further provisioning, and require a separately authorized recovery decision.
10. **Treat remote audit as evidence with limits.** Record receiver-side receipt time, monotonic sequence, payload digest, authenticated sender identity, and retention acknowledgment. Alert on gaps, duplicates, sequence rollback, delayed delivery, unexpected sender changes, and collector outage. Explicitly state that receipt of a host assertion proves receipt of that assertion, not the truth or completeness of the host's observation.
11. **Survive host compromise and rebuild.** Keep the independent receipt ledger, approval consumption, revocation epoch, trust-anchor history, and owner custody evidence outside the target host's administrative and backup domain. After suspected compromise, quarantine the host, stop accepting its self-reported success, rebuild verifier/host from independently authenticated sources, and reconcile every outstanding attempt against independent receipts and independently verified resource state.
12. **Define retention, privacy, and export.** Specify append-only/immutable retention guarantees, retention duration, access separation, legal hold, deletion policy, evidence export format, periodic independent verification, and secret/PII minimization. A WORM label or object lock is not sufficient unless administrative bypass, account recovery, retention changes, and key custody are also threat-modelled.
13. **Test failure windows in disposable non-production environments.** Inject process termination and I/O failures before/after credential temp write, file sync, atomic link, temp unlink, directory sync, lock cleanup, SQLite BEGIN/COMMIT, receipt send, receiver commit, acknowledgment receipt, and final read-back. Test duplicated/reordered receipts, network partition, stale receiver state, host-admin receipt forgery, log suppression, DB/WAL restore, cloned host, and recovery after receiver outage.
14. **Keep trust domains separate.** Do not reuse Founder Step-up HMAC keys/purpose, Zalo nonce store, Shared Notes device receipts/keys, release attestation keys, local Founder command audit arrays, or any subsystem's receipt authority without a separately approved Founder-specific trust-domain decision. The Owner's single-owner approval authority remains unchanged; an independent receipt service witnesses protocol events and does not become a second Owner approver.

**Disposition**

The inspected Founder command receipt is a local `DISPATCHED` data structure, and the command audit evidence layer is process-local memory. The Founder Auth credential store has a post-link ambiguous-error window, while the identity registry provides only a local SQLite transaction and same-database audit chain. No inspected source implements an independent Founder bootstrap receipt receiver, authenticated durable acknowledgment, cross-store crash coordinator, or independent outcome-proof mechanism.

Accordingly, current MysticOS source cannot independently prove all of the following after crash or target-host compromise: that no mutation occurred; that exactly one store mutated; that both stores mutated as approved; that a reported success corresponds to the exact approved target; or that local evidence is complete and current. These outcomes must remain **UNPROVEN / IN_DOUBT** unless reconciled through a future independently trusted authority and read-back path.

The independent receipt authority, receipt cryptographic profile, trusted observation path, retention system, and crash-recovery protocol remain **UNRESOLVED / NOT IMPLEMENTED**. Founder provisioning remains **NOT AUTHORIZED**.

This is a bounded source/design audit. No runtime receipt was generated, no audit receiver or remote collector was contacted, and no host, process, clock, database, WAL/SHM file, backup, service, or production state was inspected. No key, token, approval artifact, credential, identity, or receipt was created. No runtime, source code, package, configuration, schema, ACL, service, workflow, or existing data was changed; this update is documentation-only.

#### 17.8.26 Independent read-back authenticity, state-to-audit binding, and freshness

This section distinguishes application-level read-back from independently authenticated evidence that the read-back represents the intended, current Founder credential and identity state. Parsing a record, validating its schema, verifying a supplied secret against a stored verifier, or recomputing a local audit hash chain does not establish that a privileged target-host actor has not substituted the record or rolled the store back.

**Current-main source evidence**

- `FileFounderCredentialStore.load()` opens the configured path, checks file type/size and the platform's available private-mode semantics, parses the content with ordinary `JSON.parse`, validates the resulting object shape and supported scrypt verifier format, and returns a copy. This is useful structural validation and rejects malformed JSON, unknown fields, unsupported verifier formats, and (on supported POSIX platforms) symlink/private-mode violations. It does not authenticate who created the record, bind it to a signed approval, compare it with an independently retained commitment, or establish freshness against a prior version.
- The credential JSON parser does not use the repository's duplicate-member-rejecting strict JSON parser. Ordinary `JSON.parse` collapses duplicate object member names before `isRecord()` checks the resulting keys. The inspected credential tests cover malformed JSON, unknown fields, unsupported legacy verifier format, and a POSIX symlink case; they do not establish duplicate-key rejection, authenticated record provenance, or resistance to a privileged actor replacing the file with a different structurally valid record.
- `isSupportedFounderSecretVerifier()` checks the serialized scrypt parameters, canonical base64url salt/key lengths, and supported format. `verifyFounderSecret()` proves that the supplied secret derives the stored verifier's key. Neither function authenticates the verifier's provenance. A host administrator able to replace the credential file can replace the verifier with another structurally valid verifier; knowledge of the corresponding replacement secret would then authenticate against the substituted local record. The existing create-once link invariant prevents normal overwrite through this API, not privileged replacement of the underlying file or its containing storage.
- `FounderCredentialAuthenticator.authenticateWithCredential()` returns a defensive snapshot of the record whose verifier matched. The snapshot prevents caller mutation of the returned object; it does not make the source file independently authentic. `FounderStepUpProofIssuer` performs repeated credential reads around identity resolution to detect an observed concurrent replacement during that request. Those reads all use the same target-controlled credential store and therefore do not defeat an attacker who controls the host, store, or process.
- `SqliteFounderIdentityRegistry.assertAuditChain()` hashes the audit-event fields and checks each event's previous hash. It does not include the corresponding `founder_identity_registry` row contents, a canonical registry snapshot digest, or an externally anchored checkpoint in the hash preimage.
- `resolve()` verifies the local audit chain and then separately reads the identity row, returning an identity when its row says type `FOUNDER`, status `ACTIVE`, and `verified = 1`. The identity row's current status and verification fields are not cryptographically bound to the audit chain by this read path. SQLite triggers constrain ordinary writes, but a privileged database administrator can drop or bypass triggers and edit the row while leaving the audit table unchanged. In that scenario the audit-chain check can still pass while the resolver trusts a substituted row. In particular, restoring an ACTIVE row after a prior revocation can make the row appear active while the retained audit event still records revocation; the chain check alone does not reconcile that contradiction.
- `getRecord()` reads and maps the registry row without calling `assertAuditChain()`. It is a local data-access method, not an authenticated verification API. `verifyAuditIntegrity()` returns whether the local event chain is internally consistent; it does not prove row-to-event consistency, completeness, latest-state freshness, or authenticity against a privileged administrator.
- `SqliteFounderIdentityRegistry.test.ts` tests ordinary trigger enforcement, persistence across a clean close/reopen, and detection of an audit-event alteration after dropping an audit trigger. It does not test a privileged edit to the identity row with the audit chain left intact, restoration of an older database snapshot after revocation, or comparison against an independently held state checkpoint.
- The existing Windows source audit records that POSIX mode-bit checks are skipped on Windows and that the Founder stores do not themselves establish or verify NTFS DACLs. No live Windows ACL, file owner, reparse-point state, database file, backup, or host was inspected for this section.

**Security consequences**

1. **Structural validity is not authenticity.** A syntactically valid credential record and supported scrypt verifier can still be attacker-substituted. Successful secret verification means the secret matches the verifier currently presented by the store; it does not prove that verifier is the one approved by the Owner.
2. **Repeated reads share one trust boundary.** Reading the credential before and after authentication or identity resolution detects some races, but cannot independently authenticate data when every read is served by the same compromised process, filesystem, or host.
3. **Audit-chain integrity is not registry-state integrity.** The local event chain may be internally valid while the identity row has been altered independently. SQLite triggers are defense-in-depth against ordinary application mistakes, not an authorization boundary against a privileged database administrator.
4. **Revocation can be rolled back at the state layer.** If an older ACTIVE registry snapshot is restored, or a privileged actor changes the current row while preserving a locally valid event chain, the resolver may observe ACTIVE state without proving that no later revocation occurred elsewhere.
5. **A read-back digest alone is insufficient.** A hash of bytes read from the target proves only consistency with that digest. If the target controls both the bytes and the digest, the attacker can replace both. The expected commitment and freshness checkpoint must be authenticated and retained outside the target's administrative domain.
6. **Host-reported attestation is not independent observation.** A signature made by a key or verifier controlled by the compromised host can authenticate a fabricated read-back statement. A trustworthy outcome claim requires a separately trusted observation/attestation path whose verifier, identity, freshness, and revocation state are not controlled by the target.
7. **Absence and presence are both ambiguous after recovery.** A missing credential or identity row may reflect legitimate absence, rollback, deletion, path substitution, or incomplete restore. A present row may be authentic, substituted, or stale. Local inspection alone cannot distinguish these cases under the privileged-host threat model.

**Required independent read-back contract before implementation**

1. **Bind approved state to an independent expectation.** Before mutation, establish an Owner-approved, operation-specific expected-state commitment outside the target host. It must bind the exact Founder ID, operation, device fingerprint where applicable, environment, destination/store identity, policy version, and approval identity without exposing the credential verifier or secret. Define canonical encoding and digest preimage explicitly.
2. **Authenticate credential provenance without exporting secrets.** Define how a verifier outside the target host confirms that the stored credential is the exact approved record. Candidate evidence may include a commitment over a canonical, non-secret record representation, but the expected commitment and its freshness must be authenticated independently. Never export plaintext Founder secrets, scrypt verifier material, derived keys, or reusable authentication data into audit receipts.
3. **Bind identity state and audit events together.** Define a canonical state commitment that covers the identity row's immutable identity fields, current status, verification provenance, provisioning/revocation metadata, and the corresponding ordered audit history. Require every state transition to produce a new commitment and externally acknowledged checkpoint. Verification must reject a row whose state conflicts with its audit events, including ACTIVE after a recorded revocation.
4. **Anchor monotonic freshness outside the target.** Keep a monotonic state version/epoch and latest accepted commitment in an independently administered authority. A valid local hash chain or valid record signature must be rejected if its version is older than the independently known state. Backup restore, clone, rollback, or loss of the external checkpoint must stop provisioning and authentication-dependent privileged operations until reconciliation is complete.
5. **Use an independent read-back observer.** Select and threat-model an observation path that does not trust the target's own report. Establish how it authenticates the target/store identity, reads the required state or obtains hardware-rooted attestation, validates verifier/build provenance, and reports uncertainty. No TPM, HSM, remote attestation provider, certificate authority, cloud service, or hardware medium is selected by this audit.
6. **Separate measured-host claims from data claims.** If hardware-rooted measured boot or remote attestation is later selected, define the measured components, reference values, verifier ownership, freshness challenge, firmware/boot/runtime coverage, recovery/rollback policy, and what the attestation does not cover. A valid platform quote alone does not prove the credential/identity contents are correct unless the read-back path and measured verifier are also bound.
7. **Verify the exact credential and identity as separate resources.** The credential observer must verify the approved credential commitment without revealing its verifier. The identity observer must verify the exact registry identity row, status, verification source, and event history. Neither result implies the other store is correct; the final provisioning disposition requires both independently verified outcomes and the receipts from Section 17.8.25.
8. **Make row-to-event consistency explicit.** Define allowed transitions and invariants for ACTIVE, REVOKED, verified status, provenance, and timestamps. Verification must derive or cross-check current row state from the complete authenticated event history, not merely validate the event chain in isolation. Unknown, missing, contradictory, truncated, or out-of-order events fail closed.
9. **Authenticate the verifier and its policy.** The independent verifier's executable, source/build provenance, trust roots, policy version, configuration, and update path must be independently authenticated before accepting its result. A target-host-supplied verifier, public key, expected digest, or policy is not a trust anchor.
10. **Bind read-back to the exact provisioning attempt.** Each read-back result must bind approval ID/digest, unique attempt ID, target environment, authenticated store identity, operation, expected commitment, observed commitment, state epoch, challenge/nonce, observer identity, observation time and uncertainty, verifier version, and independent receipt sequence. Reject stale, replayed, mismatched, or ambiguous observations.
11. **Define the compromise and recovery boundary.** If local Administrator/SYSTEM can replace the data, verifier, trust roots, or observation result, local read-back is diagnostic only. Quarantine the target, preserve external receipts, establish a clean trusted verifier/host, compare both stores against independent expectations and monotonic history, and keep the operation `IN_DOUBT` if any binding or state cannot be established.
12. **Test adversarial state substitution in disposable non-production environments.** Include valid-format credential verifier replacement; duplicate JSON keys; credential file replacement after a successful read; identity-row edit with audit chain unchanged; trigger removal; ACTIVE-state restoration after revocation; older DB/WAL/SHM restore; cloned store/path substitution; expected-digest replacement; verifier/config replacement; stale or replayed observer result; and unavailable external checkpoint. Confirm the system rejects each case or remains `IN_DOUBT`.
13. **Preserve trust-domain separation.** Do not reuse Zalo Step-up HMAC, Shared Notes keys/receipts, release signing keys, local OS username, local audit chain, or the target host's own credential/identity records as the independent authority. The Owner remains the single approval authority; the independent observer verifies state and does not become a second approver.

**Disposition**

Current source provides useful local structural checks, scrypt verification, defensive credential snapshots, repeat reads, SQLite transactions, triggers, and an event hash chain. These controls help detect malformed data, ordinary application-level mutation, some concurrent replacement, and certain audit-event tampering. They do not authenticate credential provenance against a privileged host, cryptographically bind the identity row to its audit history, or establish monotonic freshness after rollback.

A specific unresolved integrity gap is that the identity audit chain covers audit-event fields but not the current identity row. Consequently, a privileged row substitution can be invisible to `assertAuditChain()` unless separately reconciled. The existing tests demonstrate audit-event tamper detection, not this row-substitution scenario.

No independently trusted read-back observer, authenticated expected-state commitment, external monotonic state checkpoint, or measured-host verification path is implemented in the inspected Founder provisioning source. The ability to prove the exact approved credential and identity state after target-host compromise is therefore **NOT ESTABLISHED**. Any ambiguous or contradictory state remains **UNPROVEN / IN_DOUBT**. Founder provisioning remains **NOT AUTHORIZED**.

This is a bounded source and test-contract audit. No credential was read from a live store; no identity database, WAL/SHM, backup, ACL, host, process, hardware, attestation service, or external trust authority was inspected or changed. No secret, key, token, approval artifact, expected-state commitment, or receipt was created. No runtime, source code, package, configuration, schema, ACL, service, workflow, or existing data was changed; this update is documentation-only.

#### 17.8.27 Independent verifier authenticity, bootstrap trust roots, and update-channel integrity

This section evaluates whether a future Founder provisioning verifier could itself be trusted before it validates Owner approvals and protected mutations. A verifier cannot bootstrap its own authenticity by checking a digest or signature using a trust root, configuration, executable, or update channel that the same compromised target can replace.

**Current-main source evidence**

- Targeted Founder code searches for `FounderApprovalEnvelope`, `FounderTrustAnchor`, `FounderProvisioningApprovalVerifier`, and `FounderApprovalVerifier` did not identify an implementation. The Founder approval envelope, trust-anchor ceremony, and verifier remain documentation-only. No Founder-specific verifier executable, authenticated verifier manifest, trust-root bootstrap, protected update channel, or mandatory verification at both credential and identity mutation boundaries was found in the inspected source.
- `package.json` exposes the Founder provisioning commands as direct `tsx` execution of TypeScript entry points. The commands do not require a signed release artifact, independently authenticated verifier, or externally anchored source/build attestation before invoking the existing stores. The ordinary `build` command runs TypeScript/Vite, dist integrity/provenance checks, and `verify-provenance-trust-anchor.mjs`; it does not require the detached release-signature verifier.
- `verify-build-integrity.mjs` inventories and hashes regular files under `dist/`. Its manifest does not cover the provisioning TypeScript entry points, Founder Auth server modules, `tsx` loader, installed dependencies, package-manager lockfile, TypeScript/Vite toolchain, provenance generators, or verifier scripts themselves. A passing dist inventory therefore does not authenticate the code that performs Founder approval verification or provisioning.
- `generate-build-provenance.mjs` and the associated build provenance checks are designed around local Git HEAD and emitted dist metadata. The prior Section 17.8.14 audit found that provenance does not establish a clean working tree or bind uncommitted source/configuration changes. Comparing the recorded source revision with local HEAD establishes local consistency, not independent authenticity of the commit or the verifier executable.
- `provenance-trust-policy.mjs` accepts a caller-supplied SHA-256 pin. When no pin is supplied and strict mode is false, it returns `UNANCHORED`; `verify-provenance-trust-anchor.mjs` reads both strict-mode selection and expected digest from process environment. The ordinary build script does not set strict mode or require an independently authenticated pin. The helper authenticates neither the pin's origin nor the verifier, environment, configuration, or freshness of that pin.
- The provenance parser uses Node Buffer UTF-8 decoding and ordinary `JSON.parse`, followed by comparison with the generator's pretty-printed JSON serialization. This constrains accepted bytes but is not a general strict JSON parser with explicit fatal UTF-8 decoding and duplicate-member rejection. More importantly, canonical byte checks do not authenticate the code performing those checks.
- The detached release-signature path provides useful release-domain controls: Ed25519 verification, an externally supplied expected key ID/public key, source-revision comparison, dist-wide asset verification, key status/validity windows, and tests for signature/key mismatch and key lifecycle. However, `verify-release-provenance-signature.mjs` itself loads its keyring and strict-mode selection from process environment, and the ordinary build does not require this detached verification path.
- `release-keyring-policy.mjs` parses keyring JSON with ordinary `JSON.parse`, checks the resulting exact object fields and Ed25519 key type, and enforces key status/time-window policy. The keyring has no signature, authenticated version checkpoint, or anti-rollback counter in the inspected code; its trust depends on how the environment/configuration supplies and protects it. It evaluates validity with caller-provided `now`, defaulting to local `Date.now()`.
- The signed-release operations runbook and two-repository architecture explicitly state that the release private key is a Repo B repository-level Actions secret, available to any Repo B workflow that can reference it, and that this design is not HSM-equivalent or resistant to a malicious repository writer. The public keyring is intended to be maintained separately from candidate artifacts, but this documentation does not prove deployed Repo B settings, independent operator custody, or a currently verified release.
- The release attestation verifies the provenance digest and source revision against a release public key. That authenticates the release statement under the release trust assumptions; it does not automatically authenticate the local verifier binary/source, its Node runtime and dependencies, its keyring-delivery channel, or the Founder target host. The release signing domain is explicitly separate and must not be reused as Founder approval authority, Owner principal, trust anchor, custody ledger, or revocation state.
- Prior Section 17.8.14 recorded that the inspected GitHub `main` commit was unsigned and branch protection was disabled at that audit point. Those historical repository observations are not a fresh claim about current GitHub settings; this section did not inspect repository administration settings, branch rules, workflow execution, secrets, or CI.
- The repository documentation contains a separate Reality Proof trusted-verifier design that warns browser-serialized results are not trusted merely because they match a schema and that a result must originate from a trusted verifier boundary. That design is a useful conceptual precedent only; it is not Founder verifier implementation or authorization to reuse its trust roots, endpoints, keys, or principals.

**Security consequences**

1. **Self-verification loop:** if the target can replace the verifier and the expected pin/key/configuration, the substituted verifier can report success for attacker-selected approval claims. A verifier cannot authenticate itself using only artifacts it controls.
2. **Incomplete measurement scope:** dist integrity says nothing about the TypeScript provisioning entry points, server-only modules, Node/tsx runtime, dependencies, lockfile, build scripts, or verifier itself when those assets are outside the manifest.
3. **Unsigned or mutable source baseline:** a source revision string is an identifier, not proof that the commit was reviewed, authorized, or obtained through an authenticated source channel. A mutable branch reference alone does not establish a trusted verifier version.
4. **Environment-controlled strictness:** a local environment variable can select strict or unanchored mode. If the same target controls process launch and environment, a caller can omit the pin or disable the strict requirement unless the protected mutation boundary independently enforces policy.
5. **Trust-root substitution:** an externally supplied digest or public key is useful only if its delivery, identity, version, revocation, and freshness are independently authenticated. A keyring file or environment variable on the target is not an independent root merely because it contains a public key.
6. **Update rollback and downgrade:** without monotonic verifier version and trust-policy checkpoints outside the target, an attacker may restore an older verifier, older keyring, older policy, or previously accepted build and bypass later fixes or revocations.
7. **Dependency/toolchain substitution:** a verified dist bundle does not prove that the code executing the verifier is free from compromised Node binaries, package resolution, `node_modules`, loader hooks, startup scripts, environment injection, or writable parent directories.
8. **Release-domain overclaim:** a valid release attestation is not a Founder approval. Reusing release keys or Repo B controls would collapse separately governed trust domains and would inherit the documented Repo B malicious-writer and repository-secret limitations.
9. **False operational confidence:** a passing build or release verifier test proves behavior of the tested code in that test context. It does not prove the deployed verifier is the same bytes, that its trust roots are authentic, or that a compromised host executes those bytes.

**Required Founder-specific verifier trust contract before implementation**

1. **Define a verifier trust root independent of the target.** Establish the authoritative verifier publisher, source identity, public-key fingerprint, algorithm/profile, version, initial trust establishment record, and independent delivery channel. The target host must not be able to replace both verifier and expected trust root.
2. **Authenticate the complete execution closure.** Define a signed, versioned manifest covering the verifier executable and source/build provenance, Founder provisioning entry points, mutation-boundary adapters, runtime binary, loader, dependencies, lockfile, build toolchain, policy/configuration, and all code loaded before or during verification. Specify exact byte digests, canonical manifest format, platform-specific path handling, and exclusion rules. A dist-only inventory is insufficient.
3. **Build and verify independently.** Use a clean, controlled build environment and a verifier implementation whose source revision and build output are authenticated by an authority independent of the target. Define reproducibility or independently witnessed build evidence, compiler/toolchain pinning, dependency provenance, and how the verifier is bootstrapped before any target-controlled code executes.
4. **Separate verifier publisher from Founder approver.** Define whether the Owner or a separately governed software-release authority approves verifier releases, and ensure that this does not silently delegate Founder provisioning authority. A verifier publisher may attest to software bytes; only the Owner's separately authenticated Founder approval may authorize the exact provisioning operation.
5. **Pin policy and trust-root versions monotonically.** Bind verifier version, policy version, anchor ID/version, revocation epoch, and minimum accepted version into an independently retained checkpoint. Reject downgrade, rollback, stale keyring, revoked verifier release, or missing checkpoint. Define emergency verifier revocation and replacement without relying on the compromised verifier.
6. **Protect the update channel.** Require authenticated metadata, signed update manifests, independent source retrieval, staged verification before activation, atomic version switch, rollback prevention, and an independently acknowledged update receipt. Do not load plugins, scripts, packages, or configuration from writable/untrusted target paths into the verifier process.
7. **Enforce verification at the mutation boundary.** Both credential and identity store mutation APIs must require an unforgeable in-process authorization result bound to the exact operation and target, issued only by the independently authenticated verifier. Direct CLI callers, tests, scripts, alternate entry points, and future adapters must not bypass this boundary. The verifier must fail closed if trust material, revocation, freshness, or host-integrity evidence is unavailable.
8. **Establish execution isolation.** Define immutable verifier/runtime directories, owner and DACL policy, service/operator identities, reparse-point and parent-directory checks, process launch path, code-loading policy, and administrative threat model. If local Administrator/SYSTEM can replace the verifier or its trust roots, local execution cannot be treated as independently trusted without a separately authenticated host-attestation or external execution boundary.
9. **Use a separate independent verification channel.** Provide a clean verifier on a separate administration domain that can validate the signed verifier manifest, approval artifact, target identity, mutation receipts, read-back commitments, and revocation freshness. Its expected keys and policy must not be downloaded solely from the target being evaluated.
10. **Define verifier incident and recovery.** On suspected verifier/source/toolchain compromise, stop provisioning and treat results since the last independently trusted checkpoint as suspect. Revoke the affected verifier release/trust root, preserve external receipts, rebuild from independently authenticated source and toolchain, rotate only Founder-specific trust material through its own ceremony, and reconcile outstanding attempts. Do not use a compromised verifier to authorize its own replacement.
11. **Test the bootstrap and update adversarially in disposable non-production environments.** Include substituted verifier binary/source, modified package scripts, malicious loader/dependency, replaced lockfile/toolchain, altered expected digest/keyring, strict-mode downgrade, environment injection, writable-path/reparse-point substitution, stale or revoked verifier version, rollback to old manifest, interrupted update, compromised release publisher, and unavailable external trust service. Verify that no protected mutation proceeds.
12. **Keep all trust domains distinct.** Do not reuse Repo B release signing keys, Shared Notes device keys, Zalo Step-up HMAC, Reality Proof trust roots, local OS username, GitHub login, or target-host audit state as Founder verifier publisher, Owner identity, approval signer, independent observer, or revocation authority. Each role requires its own explicit governance and key lifecycle.

**Disposition**

No Founder-specific approval verifier or independently authenticated verifier bootstrap exists in the inspected source. The current build integrity manifest covers `dist/`, not the complete Founder provisioning/verifier execution closure. Ordinary build permits `UNANCHORED` provenance when no external pin is supplied, and the detached release-signature path is optional and belongs to a separate release trust domain. The release verifier and keyring controls do not authenticate themselves or establish a Founder trust root.

Accordingly, MysticOS cannot currently prove that a verifier used for Founder provisioning is the independently reviewed, current, uncompromised verifier, nor that its trust root and update policy resisted target-host substitution or rollback. Verifier authenticity and update-channel integrity are **NOT ESTABLISHED**. Founder provisioning remains **NOT AUTHORIZED**.

This is a bounded source/documentation audit. No release verifier was executed; no workflow, CI run, repository administration setting, secret, keyring deployment, private key, host, process, environment variable, or installed dependency was inspected. No key, token, approval artifact, trust root, or verifier package was created or changed. No runtime, source code, package, build configuration, workflow, ACL, service, or existing data was changed; this update is documentation-only.

#### 17.8.28 Separation of Owner approval, verifier authorization, and operator execution; mutation-path bypass audit

This section audits whether the current Founder provisioning entry points enforce three distinct roles: (1) the Owner approves a narrowly scoped first-enrollment operation; (2) an independently authenticated Founder verifier validates that approval and authorizes one exact mutation; and (3) a local operator executes the authorized mutation and is recorded as executor. These roles must not collapse into a TTY prompt, OS username, free-form ticket, or store API call.

**Current-main source evidence**

- `package.json` exposes three direct local commands: `founder:provision` runs `tsx tools/founder-auth-server/provision-founder.ts`; `founder:identity:provision` runs `tsx tools/founder-auth-server/provision-founder-identity.ts`; and `founder:identity:revoke` runs `tsx tools/founder-auth-server/revoke-founder-identity.ts`. The two first-enrollment commands are independent direct entry points; neither routes through an approval coordinator or verifier.
- `provision-founder.ts` rejects extra command-line arguments, requires a TTY for the hidden Founder secret, prompts for Founder ID and device fingerprint, validates their syntax, hashes the secret, and calls `FileFounderCredentialStore.provision()` directly. It then reloads the credential and checks the Founder ID. It does not collect an Owner principal, authenticated approval artifact, approval ID, target environment, verifier authorization, operator identity, or independently verified device claim. The read-back checks record consistency (Founder ID), not Owner authorization or authenticity of the persisted verifier.
- `FileFounderCredentialStore.provision()` accepts a credential record and enforces schema validation, private-directory checks, exclusive lock, create-once persistence, and atomic no-overwrite linking. Its source comment explicitly assigns trusted provisioning authorization to the caller. The method has no approval-verification input, no verifier-issued authorization parameter, no approval/nonce consumption, and no authenticated executor context. Any code path with access to construct the store and call this public method can request the create-once mutation without passing through an Owner approval check.
- `provision-founder-identity.ts` requires a local TTY, prompts for an identity ID, derives `operatorId` from `userInfo().username`, accepts a free-form reason/ticket, and asks the operator to type `PROVISION FOUNDER <identityId>`. It then directly calls `SqliteFounderIdentityRegistry.provisionFounder()`. No approval artifact is loaded, cryptographically verified, matched to the credential operation, or consumed. The ticket string is only reason text.
- `FounderIdentityRegistryOperator.getLocalOperatorId()` validates and returns the current OS username. This provides local audit attribution, not authenticated Owner identity, a verified OS SID, a role membership check, or a cryptographic operator principal. The TTY requirement establishes an interactive local terminal, not who is physically operating it or whether that person is the Owner.
- `SqliteFounderIdentityRegistry.provisionFounder()` is a public registry mutation method. It validates identity ID, operator ID, reason, timestamp, and exact typed confirmation; within one SQLite transaction it appends a local audit event and inserts an ACTIVE, verified FOUNDER record with source `LOCAL_OPERATOR_ATTESTATION`. It does not validate Owner approval, verifier authorization, a deployment environment, credential-store correspondence, or one-time approval consumption. Its local transaction/audit invariants are useful persistence controls, not an authorization boundary.
- The credential and identity mutations are separate commands and separate durability domains. There is no coordinator in the inspected source that requires two distinct, operation-specific Owner approvals bound to the same Founder ID, device claim, environment, and evidence package; verifies both before mutation; reserves/consumes each independently; and reconciles both outcomes. Either side can be provisioned without the other through its respective direct command/API.
- The identity registry's `verified=true` and `LOCAL_OPERATOR_ATTESTATION` describe what the local operator asserted during registry insertion. They do not prove Owner approval, independently verify the person's identity, establish the physical device, or authenticate the evidence cited in the free-form reason.
- `revoke-founder-identity.ts` is a separate direct local TTY command. It derives the same OS username, accepts a free-form incident/ticket reason, requires an exact typed revocation phrase, and calls `revokeFounder()`. The current source does not bind revocation to a Founder-specific emergency authority, independent revocation channel, or external revocation receipt. This is relevant to lifecycle completeness but does not change the first-enrollment single-Owner decision.
- The Zalo account-linking design explicitly describes the local OS account as an operator trust boundary and warns that the actor field is not a cryptographic operator credential. It also states that a compromised host administrator can alter the database and rewrite its unkeyed hash chain. This accurately limits the assurance provided by the local operator workflow.
- The inspected source contains no remote Founder provisioning HTTP endpoint; the existing Founder Auth service is an authentication/session service, not an approval or provisioning endpoint. This reduces the observed remote mutation surface but does not remove local CLI or direct store/registry API bypass paths.
- Repository searches also surfaced direct `provisionFounder()` calls in tests and test fixtures. Those are expected fixture/setup paths and are not themselves evidence of a production bypass. The production call-path conclusion above is based on the two package scripts and their direct CLI-to-store/registry calls; it is a bounded source review, not a proof that no dynamically loaded or future caller exists.
- No source implementation matching `FounderApprovalEnvelope` or `FounderProvisioningApprovalVerifier` was found in the targeted current-main searches. Sections 17.8.27 and earlier therefore remain design requirements, not enforcement in these commands or mutation APIs.

**Role separation required by the Owner's decision**

1. **Owner / approver:** the single Owner authority decides whether the exact first credential or identity operation is approved. The Owner is not replaced by the operator, OS account, ticket issuer, software publisher, test harness, verifier, or registry. The Owner's single-person authority remains the explicit governance choice; this audit does not introduce a second-person quorum.
2. **Verifier / authorization issuer:** a Founder-specific verifier independently authenticates the Owner-to-anchor binding, signed approval, exact operation, Founder ID, device claim where applicable, target environment, evidence digest, freshness, anchor/revocation state, and one-time use. It returns a narrowly scoped authorization that cannot be caller-forged, widened, reused for the other operation, or replayed after consumption. The verifier is not itself the Owner and cannot create Owner approval.
3. **Operator / executor:** a local operator may perform the mechanical mutation only after the verifier authorizes the exact operation. The operator's authenticated execution identity and action are recorded separately from the Owner approver principal. An operator cannot self-approve by entering a reason, typing a confirmation phrase, choosing an identity ID, or possessing local database access.
4. **Store / mutation boundary:** credential and identity stores enforce the authorization contract at the mutation boundary, not merely in a preferred CLI wrapper. A direct caller, alternate script, test-only export accidentally shipped to production, or future API cannot mutate protected state by omitting the verifier.
5. **Independent observer / evidence receiver:** records Owner decision, verifier result, operator execution, mutation attempt, resource-specific read-back, and final outcome as distinct linked events. Local audit fields must not conflate approver and executor, and a local success message must not substitute for an independently acknowledged receipt.

**Required controls before implementation**

- Remove the current implicit trust placed on caller discipline by placing authorization enforcement inside the credential and identity mutation boundaries. Do not rely on CLI-only checks.
- Require two separate, non-interchangeable approval envelopes for `CREDENTIAL_PROVISION` and `IDENTITY_PROVISION`, each independently signed by the Owner and bound to the same exact Founder subject and approved environment. A credential approval must not authorize identity insertion; an identity approval must not authorize credential creation.
- Define an explicit operation state machine: prepared, Owner-approved, verifier-authorized, reserved, executing, committed, read-back-verified, independently receipted, or `IN_DOUBT`. Any crash or ambiguous result after mutation begins requires reconciliation; never infer non-execution from a CLI error or retry blindly.
- Define an unforgeable verifier-to-store authorization interface, its exact claims, lifetime, operation binding, resource binding, replay protection, and failure semantics. A boolean such as `approved: true`, caller-provided operator ID, free-form ticket, environment variable, or exported helper result is not sufficient.
- Authenticate operator identity independently from Owner identity, define allowed execution roles and separation of duties, and bind the executor identity to the process/session that performs the mutation. Do not infer authorization from `userInfo().username`, TTY presence, local Administrator membership, or possession of a writable store path.
- Preserve the distinction between authorization and execution: the Owner's approval does not prove that the operator executed correctly; a successful store write does not prove that the Owner approved; a valid verifier result does not prove the intended target was mutated. Each claim needs its own evidence.
- Ensure all entry points are inventoried and tested: package scripts, exported functions, direct class APIs, server composition, maintenance/recovery tools, migration paths, test/build packaging, and future adapters. The store must reject calls that lack valid operation-specific authorization even if the caller bypasses the current CLI.
- Test bypass attempts in disposable non-production environments: call each store directly without approval; swap operation types; change Founder ID/device/environment after approval; reuse approval/nonce; execute with another operator; call through alternate imports/scripts; race two executors; interrupt after reservation and after mutation; restore stale state; and suppress or forge local success output. Verify that no unauthorized mutation commits and ambiguous outcomes remain `IN_DOUBT`.
- Keep emergency revocation distinct from first-enrollment approval. Revocation must have its own independent, fail-closed authority and receipt path; it must not silently reuse the provisioning approval purpose, Zalo Step-up proof, release signing key, or local registry audit chain.

**Disposition**

The current implementation has three different concepts but does not enforce their separation: local prompts and OS username provide operator interaction/attribution; store and registry methods perform mutations; and Owner approval/verifier authorization are absent from the actual mutation paths. The credential CLI calls the create-once store directly, the identity CLI calls the public registry mutation directly, and neither mutation boundary requires an authenticated approval. The two operations can therefore be performed independently without the Owner-specific approval contract described in this document.

The current TTY, exact confirmation phrase, free-form ticket, create-once file semantics, SQLite transaction, and local audit chain do not close this authorization gap. Owner approval, verifier authorization, and operator execution are **NOT ENFORCED AS DISTINCT ROLES**. Direct mutation-path bypass remains **PRESENT** in the inspected source. Founder provisioning remains **NOT AUTHORIZED** until the independent verifier and both mutation boundaries enforce the complete Founder-specific approval contract.

This is a bounded GitHub source audit and documentation-only update. No CLI, store, registry, server, test, or runtime code was executed or changed. No local host, OS account, ACL, database, credential, backup, service, environment variable, approval artifact, key, or token was inspected or modified. No workflow or CI run was triggered or inspected. No existing data was changed.

#### 17.8.29 Cross-store credential/identity consistency, partial provisioning, crash, retry, and restore audit

This section evaluates the lifecycle boundary between the Founder credential file and the SQLite identity registry. The intended binding is the exact same Founder ID across both stores, but they are separate persistence domains and the current commands do not provide one atomic operation spanning them.

**Current-main source evidence**

- `founder:provision` and `founder:identity:provision` are separate package scripts invoking separate TTY entry points. The credential command writes the file store; the identity command writes the SQLite registry. Neither invokes the other, and no cross-store coordinator, durable operation journal, shared transaction, or operation-status/reconciliation API was found in the inspected production source.
- `FileFounderCredentialStore.provision()` is create-once. It validates the credential record, snapshots it before its first await, obtains an exclusive `.lock` file, writes and syncs a temporary file, then publishes the target with atomic `link()` so an existing target is never overwritten. It removes the temporary file and calls `syncDirectory()`; on Windows, that method returns without a directory-handle flush. Lock and temporary-file cleanup are best-effort in `finally`.
- The credential store can publish the target successfully and then fail during a later cleanup or durability step. In that case the caller can receive an exception even though the credential file exists. A retry is not idempotent: create-once semantics reject the already-existing file. The CLI does not classify this as committed, failed-before-mutation, or `IN_DOUBT`, and it has no operation ID with which to query the prior attempt. A hard process interruption can also leave a stale lock; the store deliberately does not auto-recover it.
- After `provision()` returns, `provision-founder.ts` reloads the credential and checks only that a record exists and its `founderId` equals the requested ID. This is a useful narrow read-back but it does not bind the result to an approval ID, verifier authorization, target environment, device attestation, expected verifier digest, or independent receipt. It does not compare the full persisted record against the intended attempt.
- `SqliteFounderIdentityRegistry.provisionFounder()` performs audit append and identity insertion inside one `BEGIN IMMEDIATE` transaction. It checks the local audit chain first, appends an `IDENTITY_PROVISIONED` event, inserts the ACTIVE verified Founder row, reads it back, and commits. Duplicate identity IDs fail; registry triggers prevent ordinary deletion and reverse revocation. A transaction exception invokes `ROLLBACK`. This is an atomic transaction within the SQLite registry, not a transaction with the credential file, approval consumption, or independent evidence receiver.
- The registry schema contains identity ID/type/status/verified/source/operator/timestamps and revocation metadata. It does not store the credential verifier or device fingerprint, nor an immutable credential-record digest or cross-store operation ID. Consequently, the registry cannot prove that its row was created for the exact credential file version or device claim that the Owner reviewed.
- `preflight.ts` is read-only. It loads and schema-validates the credential, inspects the SQLite registry and its local audit hash chain, then queries by `credential.founderId`. It reports PASS only if the row is type FOUNDER, ACTIVE, verified, and sourced from `LOCAL_OPERATOR_ATTESTATION`; otherwise it reports FAIL. This detects a missing, revoked, unverified, or differently named identity at the time of the check. It does not repair either store, coordinate provisioning, prove that the two writes came from the same approved ceremony, compare device fingerprint to an independently verified device identity, bind the registry event to the credential bytes, or establish freshness against an external checkpoint.
- The preflight fixture provisions a credential and identity separately using temporary test stores, then asserts that the read-only preflight reports the binding PASS. The inspected preflight tests cover a valid matching pair, step-up configuration, a missing nonce database warning, and identical step-up keys. They do not cover a credential-only state, identity-only state, mismatched Founder IDs, crash after credential publication, interrupted SQLite commit, stale lock recovery, retry after an ambiguous credential write, cross-store concurrent attempts, or restore of one store without the other.
- Credential-store tests cover create-once behavior, one-winner concurrent writers, pre-existing lock refusal, malformed JSON, schema rejection, and path/permission checks. They do not inject process termination or failures at write, file sync, close, hard-link publication, temporary unlink, directory sync, or lock cleanup. They do not prove the outcome of a real power loss on Windows.
- Identity-registry tests cover one atomic provision transaction, duplicate rejection, permanent revocation, trigger behavior, reopen persistence, audit-chain tampering, and closed-registry fail-closed behavior. They do not inject process termination at transaction boundaries, test crash recovery across WAL/SHM states, or prove cross-store consistency after independent restore.
- The authentication session service provides a useful runtime safety check: it authenticates the credential, checks that the exact credential Founder ID resolves to an active verified Founder identity, re-reads the credential after the asynchronous identity lookup, and repeats the binding on each session resolution. This prevents an ordinary mismatched or missing identity from receiving a session and invalidates sessions when the credential/identity becomes unavailable. It does not make provisioning atomic or establish Owner approval, device provenance, or a trustworthy restore checkpoint.
- The session and Zalo Step-up flows are post-enrollment authentication mechanisms. Their credential re-reads and registry checks must not be represented as a first-enrollment coordinator, recovery authority, or authorization to reuse their HMAC purpose/key for Founder bootstrap.
- The historical handoff audit documents the preflight as read-only and notes that it checks credential-to-identity binding. The current source confirms that behavior. The handoff's Windows ACL WARN and local database/audit limitations remain separate constraints; no live preflight or host state was inspected in this audit.

**Partial-state and failure analysis**

1. **Credential committed, identity absent:** the credential file may exist while the registry row is missing. Preflight reports a binding failure; normal login/session issuance rejects the Founder because no active verified identity resolves. The credential is nevertheless already persisted and cannot be overwritten through the create-once API. The current system has no safe automatic compensation or attempt-status query.
2. **Identity committed, credential absent:** the registry may contain an ACTIVE verified local-operator-attested row while no matching credential file exists. Preflight reports credential missing and does not provision it. The identity ID is permanently non-reusable under the current registry rules, so an operator cannot simply repeat the same identity insert after the credential operation later fails.
3. **Different Founder IDs:** if the credential and registry IDs differ, preflight fails the lookup for the credential Founder ID and runtime identity resolution rejects login. This is a detection control, not a prevention mechanism; the two separate CLIs can accept different IDs.
4. **Credential publication followed by error:** a failure after the atomic hard link but before the operation returns can leave a valid credential while the CLI reports failure. Retrying produces an already-provisioned error. Without a durable attempt ID and authoritative read-back/receipt protocol, the operator cannot safely infer whether the first operation committed or whether a second action is allowed.
5. **Interrupted identity transaction:** SQLite's transaction groups the audit append and identity insert within that database. Source tests demonstrate normal transaction behavior and reopen persistence, but no injected process-kill evidence was found for every commit boundary. Even if SQLite recovery yields either the pre-transaction or post-transaction registry state, it cannot reconcile the separate credential file or an Owner approval reservation.
6. **Independent backup/restore:** restoring only the credential file or only the registry can produce missing/mismatched bindings; restoring an older registry can also roll back revocation as documented in Section 17.8.11. The local audit chain is stored in the same registry DB and cannot independently prove the latest state. There is no common snapshot manifest or off-host monotonic checkpoint binding both stores.
7. **Duplicate/retry/concurrency:** each store has its own local duplicate/concurrency controls. Credential locking serializes writers to one file path; SQLite serializes registry writes. There is no shared Founder enrollment attempt ID, cross-store lock, unique operation reservation, or idempotency key that ensures a retry refers to the same approved ceremony across both stores.
8. **Device and credential-version mismatch:** the credential file carries a device fingerprint, but the registry row does not. The current preflight compares Founder ID only. A matching ID therefore does not prove that the stored credential still corresponds to the reviewed device claim or that the credential verifier is the exact one authorized by the Owner.
9. **Audit mismatch:** the credential file has no linked registry event ID, and the registry audit event has no credential digest, approval ID, approval digest, or independent receipt ID. A local PASS establishes a current field match, not a cryptographically bound end-to-end provisioning record.

**Required cross-store lifecycle contract before implementation**

- Introduce one Founder-specific enrollment attempt identity, created before mutation and independently bound to the two distinct Owner approvals. The attempt must bind exact Founder ID, device claim, target environment, credential operation, identity operation, approved evidence digest, and policy/anchor versions. The two operations remain separately approved and separately executed; one approval must never authorize the other.
- Require an external, monotonic reservation/consumption protocol for each operation before its mutation. Reservations must be unique, durable, replay-resistant, and independently acknowledged. Do not treat a local SQLite row or credential lock as the independent approval-consumption authority.
- Define explicit per-resource outcomes: `NOT_STARTED`, `RESERVED`, `EXECUTING`, `COMMITTED`, `READ_BACK_VERIFIED`, `RECEIPTED`, `FAILED_BEFORE_MUTATION`, and `IN_DOUBT`. A process error after possible publication or commit must be reconciled against the exact attempt; it must not be retried as a new approval.
- Make the credential mutation return or expose a durable operation status keyed by the attempt ID without exposing verifier or secret material. It must distinguish target absent, exact intended record present, conflicting record present, and unreadable/ambiguous state. A create-once conflict is not proof that the prior operation succeeded.
- Bind the identity registry row and audit event to the same attempt ID, approval ID/digest, Founder ID, target environment, credential-record commitment, and device claim where policy requires it. Keep secret verifier material out of the identity database and audit stream; use a purpose-designed commitment whose privacy and threat properties are reviewed.
- Define ordering and compensation semantics. If credential is written first and identity fails, or identity is written first and credential fails, the state must remain non-authenticating and `IN_DOUBT` until independently reconciled. Do not automatically delete a credential, reactivate/recreate an identity, or reverse revocation as compensation.
- Require a final read-back from both stores, using independently authenticated expected commitments. The observer must verify exact Founder ID, credential-record version/commitment, device binding, active identity row, audit linkage, consumed approvals, target environment, and revocation freshness. Local preflight can remain a diagnostic but cannot be the independent observer.
- Bind the pair of stores to one authenticated deployment/environment identity and one approved destination manifest. Two absolute paths alone do not prove that the credential file and registry belong to the same target or host.
- Define a cross-store backup manifest and restore gate that binds both resource versions, audit heads, operation journal, approval-consumption state, trust-anchor/revocation epoch, and independent receipts. A partial, stale, cloned, or unverifiable restore must block authentication/provisioning until reconciled against off-host monotonic state.
- Add failure-injection and adversarial tests in disposable non-production environments: kill after temp write, file sync, hard link, temp unlink, directory sync, lock release; kill before/after SQLite audit insert, identity insert, and COMMIT; simulate error after successful publication; retry same attempt; race same/different Founder IDs; restore each store independently; roll back revocation; tamper device/credential after approval; lose the external receipt; and make one store unavailable. Verify no false success, no duplicate approval consumption, no cross-Founder binding, and `IN_DOUBT` whenever outcome cannot be proven.
- Preserve create-once and one-way-revocation semantics unless a separately approved migration/rotation design supersedes them. Do not introduce automatic deletion, overwrite, re-provisioning, or implicit recovery to make the two stores appear consistent.
- Keep the Owner as the single approval authority. The operator remains executor, the verifier remains authorization issuer, and the independent observer remains outcome witness; none can manufacture the other role's evidence.

**Disposition**

The current implementation has useful per-store controls: credential create-once publication with exclusive locking, SQLite transactional identity/audit insertion, read-only preflight matching credential Founder ID to an ACTIVE verified identity, and runtime session checks that fail closed when the binding is absent or changes. These controls reduce ordinary partial-state exposure at authentication time.

They do not provide atomicity, idempotency, shared attempt identity, device-to-registry binding, independent approval consumption, common backup/restore freshness, or end-to-end crash reconciliation across the two stores. A partial state can persist even when the CLI reports failure, and a later retry can be rejected without revealing whether the original attempt committed. Preflight can detect some resulting mismatches but cannot repair or authenticate the history of the pair.

Cross-store enrollment consistency and recovery are **NOT ESTABLISHED**. The current state machine cannot reliably distinguish all committed, failed-before-mutation, and ambiguous outcomes across credential and identity storage. Founder provisioning remains **NOT AUTHORIZED**.

This is a bounded GitHub source and test audit, documentation-only. No test suite, provisioning command, preflight, service, or runtime was executed. No credential, identity record, database, WAL/SHM file, backup, lock, secret, key, token, approval artifact, or receipt was created, read from a live host, or changed. No local filesystem, Windows ACL, process, service, or environment variable was inspected. No workflow or CI run was triggered or inspected. No runtime, source, package, schema, configuration, ACL, or existing data was changed.

#### 17.8.30 Founder identity revocation, credential lifecycle, session invalidation, and in-flight authentication race audit

This section audits the current identity-revocation path against Founder password login, linked-identity login, session resolution, logout, and Zalo Step-up proof issuance. It distinguishes rejection on a later request from proactive revocation of every persisted session and from serialization of in-flight authentication against the revocation commit.

**Current-main source evidence**

- `revoke-founder-identity.ts` is a separate interactive TTY command. It obtains an OS username for operator attribution, collects a free-form incident/ticket reason, requires the exact typed phrase `REVOKE FOUNDER <identityId>`, and calls `SqliteFounderIdentityRegistry.revokeFounder()`. It does not load the credential store, discover Founder Auth session databases, clear sessions, revoke credential material, publish a revocation epoch, or obtain an independent revocation receipt.
- `SqliteFounderIdentityRegistry.revokeFounder()` uses `BEGIN IMMEDIATE`, verifies the local audit chain, appends an `IDENTITY_REVOKED` audit event, changes exactly one ACTIVE row to REVOKED, and commits. The identity mutation and local audit event are atomic within this one SQLite database. Revocation is one-way; a missing/already-revoked row returns false. This transaction does not include the credential file, Founder session database, Step-up nonce database, or an independent revocation authority.
- `FileFounderCredentialStore` exposes create-once `provision()` and read-only `load()`; no credential revoke, replace, rotate, version-increment, or atomic credential-retirement API was found in the inspected source. Existing credential bytes remain present after identity revocation. The create-once guard prevents ordinary replacement through this API, but it is not a credential revocation mechanism and does not constrain a privileged filesystem actor.
- `FounderAuthenticationSessionService.login()` authenticates the secret, re-reads and compares the exact credential snapshot, resolves the same Founder ID to an ACTIVE verified FOUNDER identity, re-reads the credential after that asynchronous identity lookup, and then persists a session. `loginWithLinkedIdentity()` similarly checks the exact supplied Founder ID, current credential, active identity, and a final credential read before session creation.
- These login paths narrow credential replacement races, but the final identity check is not serialized with identity revocation. If revocation commits after `identities.resolve()` has returned ACTIVE and before session persistence/return, login can still return a newly created session token based on the earlier ACTIVE observation. A subsequent session-resolution request after the revocation will reject it, but the login operation itself has no shared identity epoch, transaction, lock, or post-persistence authoritative revocation check.
- `FounderAuthenticationSessionService.resolve()` reads the session, revalidates the credential binding, awaits authoritative identity resolution, re-reads the credential, re-reads the session row, checks expiry, touches the session, and returns an authenticated session. If identity revocation commits after the resolver observed ACTIVE but before the method completes, this request can still return an authenticated result from the stale observation. The identity resolver's SQLite work is synchronous inside its async method, which limits same-event-loop interleaving during that query, but does not serialize a separate process performing the revocation transaction with the remainder of session resolution. No shared lock/version check spans both processes.
- When a later resolution observes a revoked/missing/unavailable identity, `hasActiveFounderIdentity()` returns false and `clearSessions()` clears the configured session store (or the process-local map). The production composition uses `SqliteFounderAuthenticationSessionStore`, so this clear is shared by processes using the same session database. However, the revocation CLI itself does not invoke this clearing path. Persisted session rows can remain after the identity revocation until a later request encounters the failed identity check or normal expiry/pruning removes them. A row's presence/count is not proof that it remains authenticatable.
- The session store's `clear()` deletes all sessions in its database; it has no targeted `revokeFounder(founderId)`, identity epoch, or revocation watermark. Clearing is a reaction to a failed resolution, not an atomic side effect of the identity-registry commit. With multiple Founder identities in a future deployment, the current all-session clear is also broader than a Founder-specific targeted revocation.
- Existing session tests prove that a sequentially revoked identity is rejected on a subsequent resolve and that the failed resolve clears sessions. They prove logout racing a pending credential read cannot resurrect a deleted token, shared SQLite session-store visibility across service instances, and credential replacement invalidation. They do not coordinate an identity revocation exactly after an ACTIVE identity lookup but before session persistence, final session return, or Step-up proof construction.
- `FounderStepUpProofIssuer.issueForZaloAccountLink()` verifies the Founder secret, reloads the same credential, resolves an ACTIVE verified Founder identity, reloads the credential again, then creates and signs a short-lived purpose-bound assertion. Like session login, it does not re-check identity state or a revocation epoch after the asynchronous resolver result. A revocation committing in the interval after ACTIVE resolution can therefore race with proof construction. The downstream Step-up adapter has its own identity resolver check, but that is a later boundary and does not make proof issuance itself linearizable with revocation.
- Existing Step-up tests prove that an issuer refuses a proof when a prior revocation has already committed and that wrong/missing/inactive identities are rejected. They do not test a revocation interleaving after the issuer's resolver has returned ACTIVE and before signature creation.
- `FounderAuthenticationHttpHandler` delegates session checks to `sessions.resolve()`. A null result becomes HTTP 401. Logout deletes the presented token, then independently resolves that same token and returns success only when it no longer authenticates. These are useful request-boundary controls; neither creates an atomic relation with the separate identity-revocation CLI.
- The inspected source contains no credential rotation workflow or coordinated credential-plus-identity revocation coordinator. The separate identity revocation command therefore revokes registry eligibility, not the credential file itself. The existing create-once credential store has no supported replacement operation, and the identity ID cannot be re-provisioned after one-way revocation.
- The production session store uses a persistent local SQLite DB with WAL and synchronous FULL. This provides durable local session rows, not an independent revocation authority. Restoring an older session DB can restore rows deleted by a prior clear/logout; restoring an older identity DB can roll back the identity revocation as separately documented in Section 17.8.11. No monotonic off-host revocation epoch or session-store restore checkpoint was found.
- No live service, process, session database, identity database, credential file, backup, environment variable, or Windows ACL was inspected. The findings are limited to current-main source and test code.

**Race and lifecycle cases**

1. **Revocation commits before login begins:** the identity resolver returns null; password and linked-identity login fail closed and do not create a session.
2. **Revocation commits after login's ACTIVE lookup but before session persistence:** login may still persist and return a token based on the earlier ACTIVE observation. A later resolve after revocation rejects it. There is no shared transaction/epoch proving the login response itself was ordered before or after revocation.
3. **Revocation commits after resolve's ACTIVE lookup but before resolve returns:** the in-flight request may return an authenticated session from a stale ACTIVE observation. A later request should observe REVOKED and fail closed, but this does not retroactively cancel the in-flight response or any downstream work already authorized from it.
4. **Revocation commits before a new resolve starts:** the resolver returns null; the service clears the configured session store and returns unauthenticated. This is the sequential behavior covered by existing tests.
5. **Revocation commits while Step-up proof issuance is in progress:** the issuer may finish signing an assertion after its earlier ACTIVE observation. The downstream adapter's own identity check can reject use after revocation, but the issuer does not provide a revocation-linearized issuance result.
6. **Session database is unavailable during invalidation:** a failed resolution still returns null for that request, but `clearSessions()` suppresses clear errors. Other persisted session rows may remain and require subsequent checks; failure to clear is not surfaced as a durable revocation receipt.
7. **Identity revocation succeeds but session DB is not touched:** the registry audit/row transition is committed, while existing session rows remain physically present. Their next online resolution checks identity and rejects; offline consumers or code paths that trust a previously resolved context without revalidation are outside this local session boundary and must not assume immediate cancellation.
8. **Credential compromise without identity revocation:** there is no supported credential-only revoke/rotate operation in the inspected store API. Replacing the credential through privileged filesystem means is outside the create-once API's guarantees; session credential-binding checks reject a changed record on subsequent resolution, but there is no coordinated credential epoch or proactive session invalidation transaction.
9. **Restore/rollback:** restoring the identity DB can restore ACTIVE status; restoring the session DB can restore previously deleted session rows. Without independent monotonic revocation state, local DB state alone cannot prove that a session or identity has not been revoked after the restored snapshot.
10. **Multiple service processes:** the shared SQLite session DB makes explicit session deletion visible across processes, but identity revocation does not atomically delete rows there. The asynchronous gap between registry observation and session return is not protected by a cross-process lock, epoch comparison, or authoritative commit sequence.

**Required revocation and credential-lifecycle contract before implementation**

- Define one monotonic Founder identity security epoch/revocation version, independently authenticated and protected against rollback. Every session, login attempt, and Step-up issuance must bind the observed epoch and policy version.
- Establish a clear linearization rule: a session/proof may be accepted only if its identity epoch is still current at the final authorization boundary. The final check must be coordinated with revocation so no in-flight operation can commit an authenticated result using a pre-revocation observation after the revocation commit. A second ordinary read without a shared transaction/lease/epoch protocol is not sufficient.
- Design a revocation coordinator that commits the identity state transition and publishes an independently acknowledged revocation event/epoch. Session invalidation must be durable, observable, idempotent, and targeted to the exact Founder identity. If the session store or independent revocation authority is unavailable, report incomplete/IN_DOUBT and fail closed rather than claiming every session has been revoked.
- Decide whether revocation should delete targeted session rows, advance an identity epoch checked by every request, or combine both. Preserve audit history and avoid relying on a best-effort process-local map. Do not silently use global `clearSessions()` as a substitute for a Founder-scoped revocation contract.
- Require all consumers of Founder-authenticated context to revalidate or consume a bounded, authenticated authorization lease. A previously returned session snapshot must not be treated as indefinitely valid after revocation; define maximum propagation latency and what operations must re-check at commit time.
- Define credential compromise response separately from identity revocation: revoke existing credential verifier eligibility, rotate/re-enroll through an independently approved Founder-specific ceremony, invalidate sessions and outstanding proofs, and bind the replacement credential to the same authenticated Founder subject only under a new approved operation. Do not mutate the create-once credential file or invent a fallback rotation path under this documentation-only change.
- Bind Step-up proof issuance and consumption to the same current identity epoch. A proof issued before revocation must become unusable after the revocation epoch advances, even if its HMAC and nominal expiry remain valid. Do not change or broaden the existing Zalo Step-up purpose/key as part of Founder bootstrap.
- Define independent freshness and restore rules for identity, credential, session, Step-up nonce, and revocation state. A stale/partial restore must invalidate or quarantine sessions and proofs until reconciled against off-host monotonic state; local timestamps and local SQLite WAL durability are not sufficient freshness proof.
- Add deterministic concurrency tests with explicit barriers at: after identity ACTIVE lookup; before session create; after session row read; after final identity check; before touch/return; after Step-up identity lookup; before proof signature; and while revocation commits in another service process. Assert the defined linearization outcome, not merely that a later request fails.
- Add tests for revocation/session-store outage, partial session-clear failure, repeated revocation, multiple sessions/processes, credential replacement, stale session/identity backup restore, stale Step-up nonce restore, and replay of pre-revocation assertions. Verify that no API returns or accepts an authenticated result after the revocation commit under the specified consistency model.
- Keep owner approval, verifier authorization, operator execution, and independent outcome evidence distinct. The existing TTY revocation command and OS username are not independent emergency authority; do not infer that local revocation is resistant to a privileged host actor.

**Disposition**

The current system has meaningful sequential fail-closed behavior: a later session resolution rejects a revoked identity, clears the configured session store when that check fails, and the Step-up issuer rejects an identity already revoked before its lookup. Credential snapshot re-reads also narrow replacement races, and logout has a tested in-flight deletion guard.

The source does not establish atomic or linearizable coordination between identity revocation and in-flight login, session resolution, or Step-up issuance. The revocation command does not proactively invalidate the persistent session store; credential rotation/revocation is not implemented; and local backup rollback can restore older identity/session state. Sequential rejection is therefore not equivalent to immediate cancellation of all active or in-flight authorization.

Revocation propagation, in-flight race closure, credential lifecycle, and rollback-resistant session invalidation are **NOT ESTABLISHED**. Founder provisioning and any claim of immediate, globally effective Founder revocation remain **NOT AUTHORIZED / NOT ESTABLISHED** pending a separately reviewed design and adversarial verification.

This is a bounded GitHub source and test audit, documentation-only. No tests, provisioning/revocation command, preflight, service, or runtime was executed. No credential, identity, session, database, WAL/SHM file, backup, secret, key, token, proof, nonce, or receipt was created, read from a live host, or changed. No local filesystem, Windows ACL, process, service, or environment variable was inspected. No workflow or CI run was triggered or inspected. No runtime, source, package, schema, configuration, ACL, or existing data was changed.

#### 17.8.31 Founder session/context consumer inventory, server-authority propagation, and stale-context enforcement audit

This section traces the current Founder Auth server session into application SecurityContext consumers, Council/evidence execution, protected data, and command dispatch. The key distinction is between a server-validated HttpOnly Founder session and a mutable in-process `SecurityContext` object. A structurally valid context is not itself proof that the server session remains active or that the identity has not been revoked.

**Authoritative authentication and context construction**

- `FounderAuthenticationHttpHandler` exposes the server-side login/session/logout endpoints. The session endpoint reads the HttpOnly cookie and calls `options.sessions.resolve(token)`; it returns authenticated Founder session metadata only when that server-side resolver succeeds. This is the authoritative Founder Auth session boundary found in the inspected application.
- `ZaloLinkedFounderSessionSource.authenticate()` calls the Founder session endpoint and the Zalo session endpoint, requires both to be live, and converts the server response into a browser-side assertion containing Founder ID, provider, and authenticated timestamp. It does not return the server bearer cookie, server session ID, revocation epoch, or an independently signed authorization lease to application consumers.
- `FounderAuthenticationActivation.activateFromAuthentication()` checks that the supplied identity is a verified FOUNDER and exactly matches the assertion's Founder ID. It then constructs an application SecurityContext with only `EVIDENCE_READ`. `AuthenticationSessionBinding` creates/binds the application's local session state; that local session is not the server's SQLite-backed Founder Auth session.
- `SecurityContextManager.setContext()` is a public in-memory setter. It accepts a caller-supplied object without invoking Founder Auth, checking a server session, validating an authenticated assertion, or pinning a revocation epoch. `getContext()` returns the same in-memory authority object; subscriptions are notifications, not authentication.
- `SecurityContextValidator`, `SecurityContextIntegrityGate`, and `DefaultDenyEnforcementService` inspect fields on the supplied object: context status, identity presence, authentication status, active session status, timestamps, and whether the requested capability appears in the context's capability array. They do not call the Founder Auth server, validate the HttpOnly cookie, resolve an authoritative identity registry row, or compare an off-host revocation version.
- `SecurityEnforcementChain` composes those local integrity and capability checks. It therefore enforces the claims contained in the current context object, not the continuing validity of the server-side Founder session.

**Revalidation cadence and cold-start ordering**

- `ZaloLoginControl` creates a `FounderAuthenticationRuntime` using `ZaloLinkedFounderSessionSource` after the Founder session is active. It schedules `runtime.revalidate()` every 30 seconds and on browser focus. This is a UI lifecycle poll, not a per-operation or server-side authorization check. The source can detect a revoked server session on the next poll/focus, but there can be a propagation interval before the local context is cleared.
- The poll exists only while the component's `founderSessionActive` state is true. Other modules consuming `SecurityContextManager` do not subscribe to this component's polling result or independently query the server.
- `FounderAuthenticationRuntime.revalidate()` compares the returned assertion's Founder ID, provider, and authenticated timestamp with the current context, then refreshes local session activity. A failed result deactivates the local context. It has generation protection against stale concurrent local login/logout operations, but it does not turn every context read into a server-side session check.
- In `MysticOSApplicationBootstrap()`, `LocalFounderAuthenticationSource` is activated only under `import.meta.env.DEV`. The non-DEV path does not activate `ZaloLinkedFounderSessionSource` or an injected `ProductionFounderAuthenticationSource` before `GenesisActivation()`.
- `GenesisActivation()` reads `securityContextManager.getContext()` and requires VALID, AUTHENTICATED, ACTIVE, and EVIDENCE_READ before starting the Council runtime. The Zalo login control is rendered only after application bootstrap resolves; its later login action cannot supply the context required by the earlier Genesis activation in that same cold-start path. The inspected composition therefore has a production cold-start ordering gap unless an external context preload exists outside the repository. No such preload/injection path was established in the inspected source. This is a source-level composition finding, not a claim about uninspected deployment-side integrations.

**Consumer inventory and trust boundaries**

1. **Genesis / Council runtime activation:** `BootSequence.GenesisActivation()` and `CouncilAutonomousActivation.getValidatedSecurityContext()` inspect the current context fields and EVIDENCE_READ capability. They do not resolve the server session. The autonomous activation re-reads the current in-memory context after asynchronous intent claim acquisition, which helps catch local context replacement/clearing before a new work item starts; it does not detect server-side revocation while the object remains unchanged.
2. **Council autonomous work already in flight:** `CouncilAutonomousWorkRuntime` subscribes to SecurityContext changes. Its listener schedules checkpoint preparation only when the new context is non-null; it does not stop/drain active work when the context becomes null, REVOKED, EXPIRED, or unauthenticated. `CouncilAutonomousActivation` validates before consuming/starting an intent, but once `workLoop.invoke()` is in flight the claim lease and lifecycle fencing do not represent Founder authorization freshness. A local context clear or server-side revocation is not wired as a cancellation/fencing signal for that already-running work.
3. **Council decision-demand runtime:** `CouncilDecisionDemandRuntime` obtains a context from its provider, validates its local fields, then awaits `demandSource.getNextDemand()` and passes the previously captured object to evidence work and authorization. The inspected path does not repeat context/server-session validation after that await or before handling the result. It can therefore continue using a stale object after a concurrent context/session change.
4. **Council consultation UI and browser bridge:** `CouncilConsultationSurface` reads the global manager context and passes it to the consultation runtime. `bootCommunication()` exposes a browser bridge that similarly reads the manager context. These paths avoid accepting a context parameter directly from the browser bridge caller, but the resulting context remains a client-side object. The consultation channel and its evidence/autonomous-work methods pass request context into `SecurityEnforcementChain`; the chain validates object fields, not the server session.
5. **Request-scoped QueryBus/evidence handlers:** several handlers require a `securityContext` in their request payload and pass it to local enforcement. This makes the context explicit at the request boundary, but does not authenticate its origin or freshness. A request-supplied context object must not be equated with a server-issued Founder session.
6. **ExecutionRuntimeCommandProvider:** this provider obtains context from `SecurityContextManager` rather than from the caller and enforces the requested capability before calling its handler. This is a stronger source-selection boundary than a request-supplied context, but still trusts the mutable in-memory context and does not revalidate Founder Auth or a revocation epoch.
7. **RuntimeSelfHealingEngine:** for RESTART it passes the current manager context to `SecurityEnforcementChain` and checks MACHINE_INTERVENTION plus governance decision. The context is locally checked only; this path has no Founder Auth server session resolution at the action boundary.
8. **ProtectedDataVault:** the read API supports both manager-resolved context and an overload accepting an explicit `SecurityContext`. The integrity gate validates the object fields, then the vault checks context ID, identity ID, owner binding, and an allowed read capability. The explicit-context overload does not prove that the supplied object is the current manager context or a server-validated Founder session. Its store method also accepts a context object and applies the same structural integrity gate.
9. **SecurityGuard:** `authenticate()` checks its local ACTIVE flag and the context's VALID/AUTHENTICATED/ACTIVE fields. It does not resolve the server session or verify revocation freshness.
10. **Founder command integration:** `FounderSovereigntyCommandKernel.execute()` trusts caller-supplied `founderAuthorized: boolean`; translator and router trust the resulting accepted decision/intent; packet fields `source: "FOUNDER"` and `authority: "FOUNDER"` are data labels. No Founder Auth session or capability check exists in this chain. The composition calls `startFounderCommandBinding()` but discards the returned binding, and the inspected source search did not establish a production caller of `FounderExperienceCommandBinding.bind()` / `FounderRuntimeCommandIntegration.process()`. Thus the integration chain is a direct-call trust-boundary defect if invoked, not proof that this binding is currently an active production UI route.
11. **Generic runtime command dispatch:** `RuntimeCommandBus.dispatch()` calls `RuntimeCommandRegistry.execute()` and registered handlers without a central Founder Auth session, principal, capability, or revocation check. The bus constructor hardcodes `actorId: "FOUNDER-001"` for command execution. The registry invokes handlers by command ID with no authorization parameter. `FounderCommandPanel` dispatches commands directly to the bus. Other direct dispatch callers also exist. The inspected code therefore has command execution paths outside the Founder Auth context-consumer chain; whether each UI component is mounted/reachable in a particular deployment was not established here.
12. **Credential/session server boundary:** the server-side Founder Auth HTTP handler does re-resolve its own persistent session for each session endpoint request. That protection does not automatically propagate to browser-side consumers, local command bus handlers, already-running Council work, or code that retains a previously returned context.

**Revocation propagation consequences**

- Server-side identity revocation becomes visible to a browser context only when a consumer invokes the Zalo-linked source again (the UI timer/focus path or a new explicit activation). The current application does not broadcast the server revocation event into all context consumers.
- A local `securityContextManager.clearContext()` emits a null notification, but not every subscriber treats null as a stop signal. The Council autonomous runtime's subscription does not stop/drain active work on null, and consumers that retained a prior context object can continue to present its still-VALID fields.
- The 30-second UI poll bounds only the intended UI revalidation schedule under normal browser timer operation; it is not a guaranteed maximum revocation propagation latency. Background tab throttling, suspended browser execution, lost focus, unavailable endpoints, or in-flight work can extend exposure.
- Even after the manager context is cleared, work already authorized and running may have performed side effects before another local enforcement call. A request-level context check cannot retroactively cancel downstream operations already accepted.
- Local `SessionManager` state and server SQLite session state are separate. Revoking/deleting one does not itself atomically invalidate the other. The UI runtime bridges them through repeated authentication-source calls, not a shared transaction or revocation epoch.
- The local SecurityContext capability list currently grants only EVIDENCE_READ during the verified Founder activation path. That least-privilege grant is useful, but it does not cure stale-context acceptance or unauthenticated generic command dispatch paths.
- The production boot sequence and the Founder command integration reachability findings are bounded to inspected current-main composition and call sites. No claim is made about external deployment injection, uninspected browser extensions, or every dynamically loaded consumer.

**Required consumer contract before implementation**

- Replace SecurityContext-as-proof with a server-verifiable, Founder-specific authorization lease or opaque session handle bound to the exact server session, Founder identity, capability, policy version, and monotonic revocation epoch. Browser-visible fields must not be accepted as authority by themselves.
- Define one authoritative server-side authorization boundary for every protected operation. It must resolve the current session/identity/epoch and bind the decision to the exact action/resource. For operations with irreversible side effects, revalidate or reserve authorization at the commit boundary, not only at UI entry.
- Propagate revocation as a monotonic event/epoch through all service instances and consumers. A consumer must fail closed when freshness cannot be established; local context clearing is a usability signal, not the authoritative revocation mechanism.
- Make context-null, REVOKED, EXPIRED, or failed revalidation stop new work, cancel/fence in-flight work where safe, drain operations that cannot be safely cancelled, and record an explicit IN_DOUBT outcome when a side effect may have committed.
- Revalidate after every security-relevant asynchronous boundary (queue claim, demand read, evidence fetch, approval lookup, external call) and immediately before side effects. A second local read of the same mutable object is not sufficient; the check must consult the authoritative epoch/lease.
- Remove explicit caller-supplied SecurityContext as an authorization source from protected APIs, or require an unforgeable server-issued handle that the server resolves. Keep identity/capability/resource checks but make them subordinate to the authoritative session decision.
- Route every command bus/registry execution through a mandatory authorization boundary. Derive actor identity from authenticated server state; never hardcode `FOUNDER-001`, trust `founderAuthorized` booleans, or accept `source/authority: "FOUNDER"` labels as proof. Inventory and classify every direct dispatch caller and registered handler before implementation.
- Resolve production bootstrap ordering so a server-validated Founder session can be established before any Founder-gated startup action, without using DEV local identity bootstrap as production authority. If no valid session exists, keep Founder-dependent runtimes stopped and provide a separate unauthenticated bootstrap/login path that does not itself require Founder authorization.
- Add a machine-readable consumer inventory and deterministic tests for server revoke during UI poll, background-tab delay, manager clear during active Council work, null-context subscriber behavior, demand read crossing revocation, evidence fetch crossing revocation, vault explicit-context forgery, command bus direct dispatch, Founder kernel boolean spoofing, multiple service instances, stale context after logout, and server/session restore rollback.
- Tests must assert both denial of new work and safe handling of already-started side effects; do not treat a UI logout indicator or local context clear as proof that all downstream work stopped.
- Preserve the current EVIDENCE_READ-only capability grant unless a separately approved policy changes it. This audit does not authorize new capabilities or broader Founder command access.

**Disposition**

The server-side Founder Auth session endpoint is a real authority check, and the Zalo-linked browser source uses it when explicitly invoked. The UI has periodic/focus revalidation and the local runtime has stale-login generation protection. Council activation rechecks the in-memory context around asynchronous claim acquisition, and several consumers enforce capability/owner fields.

However, these controls do not form a mandatory server-authoritative boundary for every consumer. Most enforcement paths trust a mutable SecurityContext object; revalidation is UI-triggered rather than universal; long-running Council work is not stopped by a null context notification; some async consumers retain a context across awaits; ProtectedDataVault accepts an explicit context; and generic command dispatch bypasses Founder Auth enforcement. The inspected production composition also has a cold-start ordering gap: it reaches Genesis before the post-bootstrap Zalo login control can create the context.

Founder session authority propagation, consumer-wide revocation enforcement, in-flight work fencing, production bootstrap authentication ordering, and universal command authorization are **NOT ESTABLISHED**. The current source does not justify treating a successful Founder login or local context validation as proof that every runtime consumer remains authorized after revocation.

This is a bounded current-main source and call-site audit, documentation-only. No test, build, application bootstrap, browser session, server endpoint, service, command, or runtime was executed. No credential, identity, session, database, WAL/SHM file, backup, secret, key, token, proof, nonce, or receipt was created, read from a live host, or changed. No local filesystem, Windows ACL, process, service, or environment variable was inspected. No workflow or CI run was triggered or inspected. No runtime, source, package, schema, configuration, ACL, or existing data was changed.

## 17.8.32. Runtime command dispatch, handler registration, and authorization-boundary audit

**Audit scope:** current `main` source for the RuntimeCommandBus / RuntimeCommandRegistry execution path, registration modules, representative handlers, ActionExecutor, and CommandExecutor. This is a bounded source audit; it does not claim every command producer or every dynamically registered handler in the repository has been enumerated.

### 17.8.32.1. Sources inspected

- `src/core/commands/RuntimeCommandBus.ts`
- `src/core/commands/RuntimeCommandRegistry.ts`
- `src/core/commands/registerCommands.ts`
- `src/core/commands/handlers/RuntimeCommandHandlers.ts`
- `src/core/commands/handlers/RuntimeHealingCommandHandlers.ts`
- `src/core/commands/RuntimeCommandService.ts`
- `src/core/commands/CommandExecutor.ts`
- `src/core/commands/RuntimeCommand.ts`
- `src/core/commands/index.ts`
- `src/core/autonomy/ActionExecutor.ts`
- `package.json` command-center scripts

### 17.8.32.2. Direct dispatch findings

1. `RuntimeCommandBus.dispatch(command)` invokes `runtimeCommandRegistry.execute(command.type, command.payload)` before iterating registered bus handlers. The dispatch boundary does not receive an authenticated Founder principal, server-session proof, authorization decision, capability grant, or revocation generation.
2. `RuntimeCommandRegistry.execute(id, payload)` resolves a handler from an in-memory `Map`, invokes it directly, and returns a boolean indicating whether a handler existed. It has no authorization callback, identity/session resolver, policy evaluation, or audit receipt requirement.
3. `RuntimeCommandRegistry.register()` is a public method on the exported singleton. The inspected implementation does not bind a registration to a verified principal, signed manifest, capability, or policy scope.
4. `RuntimeCommandBus` constructor registers a handler that calls `commandExecutor.execute()` with the hard-coded `actorId: "FOUNDER-001"`. That constant is not authenticated caller identity and cannot prove that the actual dispatcher is the Founder.
5. `CommandExecutor.execute()` looks up a command in a separate `commandRegistry`. If it exists, it records `access_granted` and returns success; the inspected method does not evaluate Founder authorization or execute the registered command handler. Its audit label therefore represents lookup/acceptance in this code path, not proof of authorized side-effect completion.
6. `RuntimeCommandService` adds an activity log after bus dispatch. Activity logging is not an authorization control or independent security receipt.
7. `ActionExecutor.execute()` generates a runtime command and dispatches it through the same bus. It returns `success: true` after dispatch without receiving a structured authorization or handler-completion result from the bus.

### 17.8.32.3. Registered handler impact

- `RuntimeCommandHandlers.ts` registers `REFRESH_RUNTIME`, `CLEAR_EVENTS`, `INITIALIZE_SPATIAL`, and `ACTIVATE_COMPANION`; the handlers emit runtime activity events.
- `RuntimeHealingCommandHandlers.ts` registers status, analyze, and execute handlers. The execute handler obtains the runtime-healing service from the Kernel and calls `service.command.execute()`; no Founder session or capability check appears at this registry boundary.
- `registerCommands.ts` imports handler modules for registration and calls `registerRuntimeCommandService()`. The registration guard prevents repeated initialization; it does not authorize dispatch.
- The separate `src/core/command/registerCommands.ts` registers another command set, including `AUTONOMOUS_OPERATION` and `COUNCIL_WORK`. Its existence demonstrates a second command abstraction; this section does not conflate that registry with `RuntimeCommandRegistry` or claim their handlers share the same authorization semantics.

### 17.8.32.4. Async execution and result semantics

The runtime handler type is declared as returning `void`, while an inspected healing handler is `async`. Registry execution calls the handler without awaiting or propagating a completion result. The bus then runs its own handlers and does not return a structured outcome. Consequently, dispatch completion is not evidence that an asynchronous side effect completed, failed, or was durably recorded. A caller such as `ActionExecutor` can report success even though the bus does not establish handler completion.

### 17.8.32.5. Security consequences

- A caller able to reach the exported runtime bus/registry can invoke registered handlers without the inspected path proving a current Founder session.
- A stale or fabricated UI SecurityContext is not needed to exploit a registry path that accepts only command type and payload; the registry itself has no identity parameter.
- Hard-coded `FOUNDER-001` attribution can make activity appear Founder-originated without authenticating the actual caller.
- `access_granted` in `CommandExecutor` must not be interpreted as a policy decision or proof of successful execution.
- Async side effects can outlive the dispatch call; a later revocation cannot retroactively stop a handler already invoked. No cancellation, generation check, or in-flight drain protocol is present in the inspected path.
- This audit does not prove that every registered handler is destructive or that every exported path is reachable from an untrusted remote caller. It establishes that the inspected central registry/bus boundary itself does not enforce Founder authorization.

### 17.8.32.6. Required design before implementation

1. Inventory every command producer, registry registration, handler, dynamic import, and direct handler invocation; classify read-only, state-mutating, external side-effect, and privileged operations.
2. Establish one mandatory authorization boundary at or below the handler invocation point. It must resolve the current server-authenticated Founder identity and current revocation state; caller-supplied context, actor strings, command payload claims, and UI state are not authority.
3. Bind each command to an explicit operation/capability policy and exact resource scope. Unknown commands and unclassified handlers fail closed.
4. Replace hard-coded actor attribution with a verified principal plus separately recorded initiating component/operator; reject missing or mismatched identity rather than assigning a default Founder.
5. Make dispatch result semantics explicit: await asynchronous handlers, propagate failure, and distinguish accepted, authorized, started, completed, failed, and indeterminate outcomes.
6. Define in-flight revocation behavior: authorization generation/lease, cancellation where safe, checks immediately before irreversible side effects, and bounded drain/abort semantics. Do not claim that revocation can undo an already committed external effect.
7. Produce audit evidence that binds principal, session/revocation generation, command ID/type, payload digest, policy decision, handler identity/version, side-effect target, start/end state, and independent receipt where required. Do not treat local activity logs as independent evidence.
8. Add adversarial tests for direct registry invocation, direct bus dispatch, forged actor IDs, stale context, revoke-before-dispatch, revoke-after-authorization/before-side-effect, async rejection, handler timeout, duplicate dispatch, unknown command, and partial side-effect failure.
9. Keep this authorization domain separate from Founder first-enrollment approval, Zalo Step-up HMAC, Shared Notes keys, and release-provenance signing.

### 17.8.32.7. Disposition

**Runtime command registry authorization: NOT ENFORCED at the inspected dispatch boundary.**  
**Hard-coded Founder actor attribution: PRESENT.**  
**Async completion/result integrity: NOT ESTABLISHED.**  
**In-flight revocation/cancellation: NOT ESTABLISHED.**  
**Universal command inventory: INCOMPLETE; bounded source audit only.**  
**Founder provisioning and runtime authorization implementation: NOT AUTHORIZED by this documentation audit.**

Documentation-only change. No runtime handler, registry, bus, command, security context, session, credential, key, token, database, service, configuration, or existing data was changed. No command handler was executed, no provisioning/revocation operation was run, and no GitHub Actions workflow or CI run was triggered or inspected.

### 17.8.32.8. Current-main reachability and operational-effect addendum

This addendum narrows the impact statement using the current default application composition and direct-call search. It does not replace the authorization-boundary findings above.

**Standard composition and exact handler behavior**

- The active composition root calls the plural `core/commands/registerCommands()`. That function side-effect imports both registration modules. The exact seven current registered IDs are `REFRESH_RUNTIME`, `CLEAR_EVENTS`, `INITIALIZE_SPATIAL`, `ACTIVATE_COMPANION`, `RUNTIME_HEALING_STATUS`, `RUNTIME_HEALING_ANALYZE`, and `RUNTIME_HEALING_EXECUTE`.
- The first four handler bodies call only `logRuntimeActivity()`. The `CLEAR_EVENTS` handler does not call `runtimeEventStore.clear()` or an equivalent delete operation; the other three do not call a runtime refresh, spatial initializer, or companion activation service. Their current impact is activity logging, not the action implied by their names.
- The three Runtime Healing handlers resolve `Kernel.getInstance().get("runtime-healing")`. The inspected standard Kernel bootstrap registers only WorldService, NavigationService, and RuntimeService. No RuntimeHealingKernelService is imported, constructed, or registered there.
- The Runtime Healing service factory is referenced by the factory itself and architecture-test code; no production composition-root registration was found in the bounded search. The integration architecture test constructs the service directly via the factory and does not prove that the application Kernel contains it. The boot-sequence architecture script expects a registered service after ordinary bootstrap, but this conflicts with the current Bootstrap source and was not executed here.
- Consequently, normal dispatch of a Runtime Healing command in the reviewed standard composition reaches a registered handler but fails during Kernel service lookup. Because the handler is async, that failure becomes a rejected Promise; the registry returns its immediate handler-found boolean without awaiting it, and the bus cannot report the failure. A service manually registered by some separately composed caller would change operational reachability, but no such production registration was established in this audit.
- Even with a service supplied, the command handler itself has no Founder Auth gate. The deeper healing path uses a governance rule result and, for RESTART, a `MACHINE_INTERVENTION` check against the local SecurityContext. Neither is a server-side Founder session check or independent revocation-epoch validation.

**Dispatch outcome and misleading observability**

- For an unknown command ID, `RuntimeCommandRegistry.execute()` returns false. `RuntimeCommandBus.dispatch()` ignores false and still calls bus observers. The registered RuntimeCommandService observer records `Executed <command.type>`; this can be emitted even when no handler exists.
- For an async handler, the registry invokes it but does not await the Promise. A rejected Promise is not converted to a structured FAILED/IN_DOUBT result at the bus boundary. The bus still runs the observers and returns void.
- The default audit observer passes `command.id` (a generated per-dispatch instance ID) as the metadata `commandId`, rather than `command.type`, and supplies the fixed actor `FOUNDER-001`. The plural `core/commands/CommandRegistry` metadata Map is distinct from `RuntimeCommandRegistry`; no registration into that plural metadata Map was found in this bounded search. The separate singular `core/command/CommandRegistry` and registration module cannot fill it because they are different module singletons.
- The bus's audit/activity observers must therefore not be treated as proof of the actual command type's authorization, handler start, successful completion, or real actor identity.

**Current dispatch call sites and reachability qualification**

- `FounderRuntimeCommandBusBridge` is reachable in source only through `FounderRuntimeCommandIntegration.process()` in the inspected chain. The application calls `startFounderCommandBinding()` but discards its return value, and no production caller of the binding's `bind()` or integration's `process()` was found. This is a latent callable bypass, not a confirmed active UI dispatch path.
- The legacy `src/founder/FounderCommandPanel.tsx` dispatches four generic IDs. Its parent `FounderChamber` imports it, but no active application import/mount of that parent was found; the active Founder reality surface does not render it. These buttons are not established as reachable from the current application surface.
- `ActionExecutor` dispatches a generated command and unconditionally returns `success: true` after the void bus call. The UI-temple `defaultExecution.ts` triggers `ANALYZE` at module evaluation only if imported; no production import of that module/barrel was found. `GovernanceExecutionEngine` exposes another wrapper, but no production caller of its `run()` method was found. Neither was established as a live application dispatch source.
- The sole direct caller found for `RuntimeEnforcementBridge.dispatchAction()` is `SecurityRuntimeCoordinator.process()`. That coordinator constructs a `DEFERRED` decision, which yields `responsePlan.approved === false` and enforcement status `BLOCKED`. The existing coordinator test explicitly verifies no dispatch. Therefore that coordinator path currently does not reach the bus. The bridge method's status/approved checks are still caller-supplied object fields, not Founder Auth authentication.
- The bridge maps security actions to `SECURITY_FREEZE_RESOURCE`, `SECURITY_LIMIT_ACCESS`, `SECURITY_REQUEST_REVIEW`, or `SECURITY_LOG`; none of those IDs appears in the seven currently registered handlers. A direct call that passes the local status/approved checks would therefore find no handler in the current registration set, although the bus observer could still write an "Executed" activity entry.
- The `RuntimeCommandBus` test registers a temporary test handler and proves map dispatch only. It does not prove a production UI route, authorization, handler completion, or a revocation-aware execution contract.
- Separately, `workspaces/founder/FounderCommands.tsx` uses the plural metadata `commandExecutor`, not `RuntimeCommandBus`. Its four command IDs were not found in the plural metadata registry in the inspected source search, and no active mount of `FounderWorkspace` was established. It must not be counted as a RuntimeCommandRegistry route or confused with the singular legacy `core/command` catalog.

**Refined impact disposition**

The current source confirms a structurally unauthenticated RuntimeCommandBus/RuntimeCommandRegistry boundary and unreliable command outcome/audit semantics. However, the standard seven-handler inventory does not establish seven currently functional side-effect routes: four handlers only append activity logs; three Runtime Healing handlers lack their required service in the standard Kernel composition. The identified direct dispatch sources are either not established as mounted/called, not imported into the active application, or blocked by the coordinator's current DEFERRED decision. No active production path to a destructive effect through the seven handlers was established in this bounded audit.

This qualification does not close the security defect. The exported bus/registry still do not enforce Founder Auth, any alternate/current caller that reaches a registered handler is not required to supply a valid server session, and the boundary has no execution receipt or in-flight revocation contract. The correct conclusion remains: authorization is absent at the dispatch boundary, while presently reachable operational impact of each handler is limited/unproven by the current composition.

This addendum is documentation-only. No command, handler, Kernel service, UI component, coordinator, test, build, or runtime was executed. No source/runtime/package/schema/configuration/service/credential/session/database/ACL or existing data was changed. No workflow or CI was triggered or inspected.

## 17.8.33. QueryBus, Council decision handoff, Council Work, and direct service execution audit

**Scope:** bounded read-only audit of the current-main QueryBus implementation, all 23 query registrations in bootCommunication, the separately registered Council Knowledge Graph query bridge, Council decision authorization/handoff/consumption, Council Work persistence, and the singular core/command executor. This section distinguishes an in-process API from an externally exposed HTTP endpoint; no direct external HTTP exposure was established by this review.

### 17.8.33.1. QueryBus is a routing mechanism, not a security boundary

The current QueryBus singleton exports register, registerAsync, execute, and executeAsync. It stores handler functions in Maps and invokes the selected handler. It does not apply a common identity resolver, session validation, capability policy, payload schema, or authorization decision. register/registerAsync use Map.set, so a later registration under the same name replaces the existing handler; there is no duplicate-registration rejection, signed registration manifest, or trust policy in this class.

The communication barrel exports QueryBus to other application modules. Therefore any in-process component with access to this module can invoke registered handlers directly. This source-level fact does not prove that arbitrary remote users can call QueryBus over HTTP; no such external exposure is asserted here.

bootCommunication registers 23 named query routes. A separate CouncilKnowledgeGraphLiveBridge registers the bicanh.council.knowledge.query route when CouncilKnowledgeGraphRuntime starts. Route-level controls are inconsistent:

| Query route | Current control observed at the route or delegated service |
|---|---|
| GET_CONTENT | SecurityEnforcementChain with EVIDENCE_READ |
| GET_FOUNDER_COUNCIL_DECISION_CONTEXT | No request SecurityContext; direct read of FounderCouncilRuntime decision projection |
| GET_DASHBOARD_SNAPSHOT | SecurityEnforcementChain with EVIDENCE_READ |
| GET_RUNTIME | Requires SecurityContext and applies EVIDENCE_READ |
| GET_FILE_EVIDENCE | Delegates to CouncilBicanhEvidenceRetrievalService, which applies EVIDENCE_READ |
| GET_EVIDENCE_BUNDLE | Requires context presence; obtains content/runtime/file through the gated child paths |
| GET_BICANH_REALITY_ASSESSMENT | No independent server-session check; supplied bundle is treated as external input and requires configured proof verification; acquisition path delegates to evidence bundle |
| INSPECT_REALITY | Requires context; invocation applies EVIDENCE_READ |
| GET_EVIDENCE_MANIFEST | Requires context; delegates to evidence bundle and its gated child paths |
| GET_COUNCIL_WORKING_MEMORY | SecurityEnforcementChain with MEMORY_READ |
| GET_BICANH_EVIDENCE_DECISION_CONTEXT | Requires non-null request; delegates to assessment and dashboard/evidence paths; no single outer authorization decision |
| GET_BICANH_KNOWLEDGE_DECISION_CONTEXT | Requires context presence; delegates to Knowledge Graph bridge, which applies KNOWLEDGE_READ |
| GET_BICANH_KNOWLEDGE_DECISION_CONTEXT_PROVENANCE | Requires context presence; recursively calls the knowledge decision context route |
| GET_BICANH_EVIDENCE_DECISION_CONTEXT_PROVENANCE | Applies EVIDENCE_READ and then delegates to evidence decision context |
| REQUEST_COUNCIL_DECISION | Forms a request from caller fields; no authorization gate in this formation-only route |
| GET_BICANH_EVIDENCE_DECISION_CONTEXT_WORKING_MEMORY | Requires context presence; performs nested evidence assessment and then durable working-memory writes without a separate MEMORY_WRITE check |
| AUTHORIZE_COUNCIL_DECISION | Uses SecurityContextIntegrityGate and caller-supplied decision/evidence claims; does not resolve a current server-authenticated Founder session |
| CONSUME_COUNCIL_DECISION_HANDOFF | Requires a handoff payload only; no SecurityContext or Founder authorization check at this route |
| GET_BICANH_EVIDENCE_DECISION_CONTEXT_WORKING_MEMORY_RECALL | SecurityEnforcementChain with MEMORY_READ |
| GET_BICANH_AUTONOMOUS_EVIDENCE_WORK | No outer authorization gate; evidence acquisition delegates to the bundle and gated evidence-read children, then writes working-memory state |
| GET_BICANH_DAILY_WORK | No outer authorization gate; delegates to autonomous evidence work and its working-memory path |
| GET_BICANH_COUNCIL_WORK | Requires SecurityContextIntegrityGate to pass, but does not independently verify the current Founder server session or apply a separate MEMORY_WRITE capability before checkpoint/working-state writes |
| GET_BICANH_AUTONOMOUS_EVIDENCE_WORK_PROVENANCE | No independent outer authorization gate; recursively invokes autonomous evidence work |

This inventory describes where checks occur; a route that delegates to a gated child is not equivalent to a direct bypass of that child's resource read. Conversely, passing a local object-integrity check is not proof that the Founder server session remains valid or unrevoked.

### 17.8.33.2. Critical handoff-consumption boundary

The most direct authorization defect in this audit is CONSUME_COUNCIL_DECISION_HANDOFF:

1. The query handler checks only that payload is non-null, then forwards request.handoff and request.answer to CouncilDecisionExecution. It does not require or resolve SecurityContext.
2. CouncilDecisionHandoffConsumer.consume checks only that handoff.authorization.state is AUTHORIZED and handoff.authorization.authorized is true.
3. CouncilDecisionProducer repeats those same two boolean checks and validates that requester, question, and answer are non-empty. It does not independently authenticate the issuer or validate provenance of decisionContext/evidenceAuthority.
4. The handoff contract is a plain object containing decisionRequest, decisionContext, evidenceAuthority, authorization, and handedOffAt. It carries no cryptographic signature, issuer binding, nonce, one-time consumption record, trusted timestamp, or independent receipt.
5. CouncilDecisionExecution then creates a DECIDED outcome, records it in CouncilDecisionMemoryStore, and refreshes CouncilKnowledgeGraphRuntime.

The test source CONSUME_COUNCIL_DECISION_HANDOFF.test.ts explicitly constructs a handoff with empty placeholder decisionContext/evidenceAuthority objects, sets authorization to AUTHORIZED/true, and invokes the production QueryBus route without supplying SecurityContext. The test expects a DECIDED outcome and verifies its memory record. This test file was inspected, not executed during this audit.

The decision memory store in the inspected composition is an in-memory array. CouncilKnowledgeGraphRuntime subscribes to that same store and rebuilds its graph from the records. The store is also supplied to FounderCouncilRuntime, whose GET_FOUNDER_COUNCIL_DECISION_CONTEXT projection has no request SecurityContext check in bootCommunication. Thus a fabricated handoff can poison the shared in-memory decision projection and be read through that unguarded Founder Council projection by other in-process callers. The graph query path itself does apply KNOWLEDGE_READ; that does not repair the missing authorization at decision consumption or the separate unguarded projection.

**Disposition for this route: direct authorization bypass is PRESENT at the in-process QueryBus consumption boundary.** This conclusion is limited to code that can invoke the QueryBus in-process. It does not claim an unauthenticated public HTTP route exists.

### 17.8.33.3. Authorization creation is also based on caller-provided claims

AUTHORIZE_COUNCIL_DECISION passes the supplied SecurityContext to SecurityContextIntegrityGate, then checks local fields such as VALID, AUTHENTICATED, and ACTIVE. It also trusts caller-supplied decisionContext.decisionReady and evidenceAuthority state/authoritative/complete/available flags. No independent query to the Founder Auth server or verifier binds these claims to the currently authenticated Founder or to independently verified evidence at this authorization step.

CouncilAuthorizedDecisionHandoffService checks that required objects are present and the authorization object says AUTHORIZED/true. These structural checks do not authenticate the authorizer. More importantly, the consume route does not require the handoff to have been created by AUTHORIZE_COUNCIL_DECISION; a caller can submit a hand-constructed object directly.

### 17.8.33.4. Council Work and memory writes

GET_BICANH_COUNCIL_WORK checks SecurityContextIntegrityGate, then calls CouncilWorkLoop.invoke. That gate validates the supplied object's local fields; it does not perform a live server session lookup, check a revocation generation, or prove that the object originated from FounderAuthenticationRuntime.

The downstream evidence bundle still reaches EVIDENCE_READ-protected child operations, so this audit does not claim that Council Work can freely read protected evidence without a valid capability object. However:

- CouncilWorkLoop writes a RUNNING checkpoint and continuity state before invoking Daily Work. In a browser composition its default checkpoint store uses localStorage. The checkpoint path uses saveFenced only when an intentClaim is supplied; otherwise it calls ordinary save.
- assertExecutionLease and intentClaim are optional on CouncilWorkRequest. The QueryBus handler does not require either field.
- Daily Work and Autonomous Evidence Work call the working-memory invocation, which calls rememberDurably and can call recordFindingDurably. These writes are not preceded by a distinct MEMORY_WRITE capability check in the invocation shown.
- The working-memory invocation calls request.assertExecutionLease?.() around operations, but this callback is optional caller input, not a substitute for authenticated identity or a server authorization decision.
- GET_BICANH_EVIDENCE_DECISION_CONTEXT_WORKING_MEMORY similarly writes durable decision-context metadata without a separate MEMORY_WRITE check at its route.

Therefore the Council Work/evidence routes have meaningful downstream evidence-read checks, but their request-level Founder freshness and memory-write authorization are not established. The audit does not claim every persisted working-memory field is stored in plaintext; the persistence implementation separately documents an allowlisted/hashed metadata projection.

### 17.8.33.5. Other no-gate read and formation paths

GET_FOUNDER_COUNCIL_DECISION_CONTEXT accepts a payload or empty object and projects records from FounderCouncilRuntime without SecurityContext. It is a read path rather than a decision mutation, but it shares the decision store that CONSUME_COUNCIL_DECISION_HANDOFF can populate. The missing read gate therefore compounds the handoff-poisoning risk.

REQUEST_COUNCIL_DECISION only forms a request object in the inspected handler; no persistent decision execution is performed there. It remains a request-formation endpoint, not proof of authorization or approval.

### 17.8.33.6. Separate singular command executor remains a second, latent path

The singular core/command subsystem has a different CommandRegistry and CommandExecutor from plural core/commands and RuntimeCommandRegistry. Its executor calls command.handler(payload) directly and has no authorization boundary. It catches synchronous exceptions but does not await Promise-returning handlers; it can record SUCCESS while an async handler is still pending or later rejects.

Its registration module includes AUTONOMOUS_OPERATION and COUNCIL_WORK. The inspected application composition imports the plural core/commands/registerCommands module, not the singular core/command/registerCommands module. The singular registration module is therefore not established as part of the active application bootstrap by this audit. QuickCommandButton and CommandPalette directly call the singular executor, but active mounting/reachability was not established here. Treat these as latent callable surfaces, not confirmed active production entry points.

### 17.8.33.7. Required controls before implementation

1. Authenticate every QueryBus mutation at the handler boundary using the current server-authenticated Founder identity and current revocation state; a caller-supplied SecurityContext or boolean authorization object is not authority.
2. Replace the handoff booleans with an authenticated, operation-scoped authorization record bound to exact decision request, evidence package/digest, Founder identity, policy version, expiry, nonce, and one-time consumption. Verify it again at CONSUME_COUNCIL_DECISION_HANDOFF, not only when a handoff is created.
3. Enforce distinct capabilities for evidence reads, memory reads, memory writes, Council decision authorization, and decision consumption. Re-check immediately before state mutation and define in-flight revocation behavior.
4. Make QueryBus registration immutable or explicitly allowlisted after bootstrap; reject unexpected duplicate names and prevent untrusted components from replacing security-bearing handlers.
5. Require a durable queue claim/lease for Council Work mutations or explicitly classify non-queue invocations as a different authorized operation. Do not accept optional caller callbacks as proof of authorization.
6. Bind audit records to authenticated principal, request/decision/handoff digest, route, policy decision, state mutation, and outcome; prevent duplicate or replayed decision consumption.
7. Make async command execution await handler completion and propagate failure instead of reporting early SUCCESS.
8. Test forged handoffs, absent/stale/revoked Founder sessions, caller-forged SecurityContext fields, direct QueryBus invocation, duplicate handoff consumption, duplicate query registration, memory-write denial, missing/stale execution lease, async rejection, and partial state mutation.

### 17.8.33.8. Disposition

**QueryBus central authorization: NOT PRESENT.**  
**Route-level authorization: INCONSISTENT; several routes rely on local SecurityContext structure or delegated child gates.**  
**Council handoff consumption: DIRECT AUTHORIZATION BYPASS PRESENT at the in-process handler boundary.**  
**Handoff authenticity, provenance, freshness, replay protection: NOT ESTABLISHED.**  
**Council Work request freshness and separate memory-write authorization: NOT ESTABLISHED.**  
**Founder Council decision projection read gate: NOT PRESENT in the inspected route.**  
**Singular core/command executor: UNAUTHENTICATED and async completion semantics unsafe; active production registration not established.**  
**External HTTP exposure: NOT ESTABLISHED by this source audit.**

Documentation-only change. No QueryBus handler, Council decision, memory store, Knowledge Graph, command executor, runtime, test, session, credential, key, token, database, service, configuration, or existing data was changed. No query or command handler was executed and no test/build/gate or GitHub Actions workflow was run or inspected.

## 17.8.34. Founder identity bootstrap, authentication assertion provenance, and SecurityContext activation audit

**Scope:** bounded read-only review of current-main Founder identity construction, pre-authentication SecurityContext initialization, local development authentication, the active Zalo-linked browser authentication source, Founder Auth server session issuance/resolution, activation/revalidation, and the security enforcement path. No service or runtime was started, no authentication request was made, and no live cookie, secret, key, session, or host state was inspected.

### 17.8.34.1. Founder identity bootstrap is a local identity projection, not identity proof

The current source chain is:

`IdentityService.getIdentity()` → `FounderIdentityBootstrap.bootstrap()` → `SecurityContextBootstrap.bootstrapFounderSecurityContext()`.

- `core/security/IdentityService.ts` initializes an in-memory Founder identity with ID `FOUNDER-001`, name `Founder`, role `System Founder`, level `Root`, and status `active`. Its public `updateIdentity(Partial<FounderIdentity>)` replaces fields in that in-memory object without consulting the authoritative Founder identity registry.
- `FounderIdentityBootstrap.bootstrap()` reads that object, hardcodes type `FOUNDER`, source `system-founder-bootstrap`, and `verified: true`. It does not query the server, credential store, SQLite Founder identity registry, Zalo link, device authority, or authentication source. It also does not check the source identity's `status`; an in-memory identity marked inactive would still be projected as `verified: true`.
- Therefore `IdentityContext.verified` from this bootstrap is a local assertion/compatibility field. It is not independent proof that the person is Founder, that the registry record is active, or that the current browser session is authenticated.

The server's authoritative Founder registry is a separate source of truth. The current client bootstrap does not itself read that registry. The production Zalo-linked authentication path later receives a server assertion and requires the asserted identity ID to match the local projected identity ID; that equality check binds two IDs but does not make the bootstrap's local `verified` flag independently authoritative.

### 17.8.34.2. Pre-authentication SecurityContext creation does not itself grant access

`createSecurityContext(identity)` initializes these states:

- authentication: `UNAUTHENTICATED`;
- session: `INACTIVE`, with no session ID;
- capabilities: empty;
- context status: `INVALID`.

`bootstrapFounderSecurityContext()` installs that context in `SecurityContextManager` and returns `success: true` with reason `Founder security context bootstrapped`. The success field means that the context object was created and installed; it is not an authentication-success result.

The current `SecurityContextBootstrap.test.ts` explicitly expects the identity projection to exist while authentication remains `UNAUTHENTICATED`, session remains `INACTIVE`, capabilities remain empty, and overall context remains `INVALID`. Thus **context creation precedes authentication by design, but the inspected bootstrap does not mark the context VALID or authenticated**.

### 17.8.34.3. Local development authentication can activate a valid context without secret or device proof

`LocalFounderAuthenticationSource.authenticate()` calls `FounderIdentityBootstrap.bootstrap()`, checks only `identity.verified`, then returns an assertion with:

- `authenticated: true`;
- provider `SECONDARY`;
- the locally projected identity ID;
- a client-generated `Date.now()` timestamp.

It does not require a Founder secret, device fingerprint, server cookie, server session, or lookup against the authoritative identity registry. Because the identity bootstrap unconditionally supplies `verified: true`, this source can produce a successful assertion from the default local identity without proving possession of a Founder credential.

The current `MysticOSApplicationBootstrap.ts` constructs this source only inside `if (import.meta.env.DEV)`. That branch is a development convenience and can set the SecurityContext to `VALID` with `EVIDENCE_READ`; it is not a production authentication authority and must not be reused or treated as Founder identity proof. The bounded current-source search found no other production construction of `LocalFounderAuthenticationSource`.

### 17.8.34.4. Active application production path uses the server-backed Zalo-linked session source

`App.tsx` mounts `ZaloLoginControl`. Its Founder login and revalidation flows instantiate `FounderAuthenticationRuntime(new ZaloLinkedFounderSessionSource())`. The current production browser path is therefore not the generic `ProductionFounderAuthenticationSource` class.

The Zalo-linked source calls two same-origin endpoints and fails closed unless both succeed:

1. `POST /__mysticos/founder-auth/session` resolves the HttpOnly Founder session cookie on the Founder Auth server.
2. `GET /__mysticos/zalo/session` resolves the Zalo session cookie and confirms the account remains linked to a Founder identity.

It checks both authenticated flags, the Zalo `founderLinked` flag, a bounded Founder ID, and positive safe-integer authentication/activity timestamps. It does not accept a Founder ID supplied by the browser. It maps the server-returned Founder ID to a `ZALO` authentication assertion.

The inspected server flow has meaningful source-level checks:

- `FounderAuthenticationSessionService.login(secret, trustedSourceKey)` verifies the secret through `FounderCredentialAuthenticator`, re-reads the provisioned credential to bind the session to the exact verified credential record, checks the authoritative identity resolver for the same active, verified `FOUNDER`, then re-reads the credential after the asynchronous registry lookup.
- `loginWithLinkedIdentity(founderId)` is not an unauthenticated browser shortcut. It is called by the Founder Auth HTTP handler only after the Zalo service-to-service route verifies the signed request, timestamp/nonce, exact body and one-time nonce consumption. The session service independently checks that the provisioned credential belongs to the same Founder ID, resolves the active verified Founder identity, and re-reads the credential before issuing the session.
- `resolve(token)` checks the opaque cookie token, persisted session, credential binding, current active verified identity, credential binding again after the registry lookup, expiration, and successful session touch. `start.ts` composes the Founder Auth service with the configured credential file, SQLite identity registry, and durable SQLite session store.
- The Zalo linked-login handler requires a current Zalo session and durable Zalo-to-Founder mapping, calls the authenticated server-to-server Founder login exchange, then rechecks that the Zalo session and mapping still exist before setting the HttpOnly Founder cookie.
- The Zalo link-establishment route requires the Founder step-up exchange and verifies the resulting proof before storing the durable Zalo-to-Founder mapping. This remains the fixed Zalo account-linking purpose; it is not a general first-Founder provisioning approval mechanism.

These source checks support a server-backed production authentication design. They do not establish that production services, proxy, secret custody, database ACLs, or deployment configuration are currently running or correctly configured; no live deployment was inspected.

### 17.8.34.5. Generic ProductionFounderAuthenticationSource is not wired into the active application composition

`ProductionFounderAuthenticationSource` accepts an injected `FounderAuthenticationAuthority` and returns null when the authority, secret, or device fingerprint is absent. It accepts a positive-looking assertion after checking `authenticated`, non-empty `identityId`, and a truthy `authenticatedAt`.

The bounded current-main code search found construction of this generic source in `FounderAuthenticationProductionIntegration.test.ts` only, not in the application composition. Its authority implementation and deployment wiring are not established by this source review. It must not be described as the live production provider; the mounted Zalo control uses `ZaloLinkedFounderSessionSource`.

There is also a validation-strength distinction: the Zalo-linked source checks that server timestamps are safe positive integers, but the generic source, `FounderAuthenticationGateway`, and `FounderAuthenticationActivation` primarily check timestamp truthiness on initial activation. Initial activation should apply the same strict runtime schema validation regardless of which source is injected; TypeScript interface types alone do not validate untrusted runtime values.

### 17.8.34.6. Activation marks the context VALID only after an accepted assertion, but the assertion boundary is structurally callable

The normal runtime path is:

`FounderAuthenticationRuntime.activate()` → `FounderAuthenticationGateway.authenticate()` → `FounderAuthenticationActivation.activateFromAuthentication()` → authentication bridge → local session binding → capability assignment → context status `VALID`.

The gateway checks that an assertion exists, is authenticated, has an identity ID and timestamp, and exactly matches the bootstrapped Founder identity ID. The activation step checks the identity type and local `verified` flag, matches the assertion ID, applies authenticated state, binds a local `SessionManager` session, and only then sets `status: VALID` and `EVIDENCE_READ`.

The following boundaries remain structural rather than unforgeable:

- `FounderAuthenticationAssertion` is a TypeScript interface, not a runtime-verified signature or opaque unforgeable object.
- `FounderAuthenticationActivation.activateFromAuthentication()` is a public method accepting a caller-constructed `AuthenticationResult`. A caller able to invoke that method directly can supply `authenticated: true`, a matching ID, and a truthy timestamp without going through the configured source or gateway.
- `SecurityContextManager.setContext()` is public and assigns the supplied object without authenticating or validating it.
- `src/test/browser/bootstrapFounderSecurityContext.ts` explicitly constructs a successful `SECONDARY` assertion from the local bootstrap identity and calls `activateFromAuthentication()`. This file is a test helper; no active production import was identified in the bounded search. It demonstrates why direct activation must not be treated as proof of a production authentication flow.
- The legacy `FounderAuthenticationActivation.activate(context, mfa, founderId, secret, deviceFingerprint)` path remains public for historical compatibility. Its direct caller found in this review was a test, not the active application production path.

These are in-process callable surfaces and trust assumptions. The bounded search did not establish that an unauthenticated remote HTTP caller can directly invoke these TypeScript methods.

### 17.8.34.7. Server revocation is not checked centrally at each authorization/enforcement operation

`FounderAuthenticationRuntime.revalidate()` calls the configured source again and rejects a missing assertion, identity mismatch, provider mismatch, changed authentication timestamp, or invalid local session. `ZaloLoginControl` starts this revalidation while the Founder session is active, on a 30-second interval and when the browser tab regains focus. A failed revalidation deactivates the local session and clears the SecurityContext.

However, the current enforcement path does not invoke that revalidation:

- `SecurityContextIntegrityGate.check()` checks fields on the supplied context object: context status, authentication status/provider/timestamp, session status/ID/timestamps, identity presence, and basic timestamp ordering.
- It does not call `FounderAuthenticationRuntime.revalidate()`, contact the Founder Auth server, resolve the HttpOnly cookie, check a server revocation generation, or even look up the local `SessionManager` session.
- `SecurityEnforcementChain.enforce()` delegates to that integrity gate and then capability policy. It does not independently resolve the current server session.
- Other callers can pass a request-scoped SecurityContext directly; its structural validity is not proof that the server session is still live at the moment of the protected operation.

Therefore a server-side Founder/Zalo revocation can leave an already VALID in-memory context accepted by local integrity/capability checks until the UI's next successful revalidation or another explicit deactivation. The 30-second UI interval is a refresh mechanism, not an enforcement-time revocation guarantee. Suspended tabs, direct in-process callers, and operations that do not pass through the mounted UI revalidation lifecycle are not bounded by that timer.

The browser source also does not expose a stable non-bearer server-session incarnation or revocation version in the assertion. The runtime's same-session comparison uses Founder ID, provider, and `authenticatedAt`; those fields are not a dedicated session-generation binding. The current server endpoint deliberately does not expose the bearer token or internal session ID. Any stronger continuity check should use a separately designed non-bearer session reference or monotonic revocation generation, not disclose the cookie/token.

### 17.8.34.8. Synchronous legacy provider remains fail-closed

The separate synchronous `AuthenticationService` returns unauthenticated when no provider is registered. The current `ZaloAuthenticationProvider.authenticate()` returns `authenticated: false` even when a credential string is present; its reason explicitly identifies a boundary that is ready but not an active authenticator.

No successful authentication bypass was established through that synchronous legacy provider path. It must not be confused with the active asynchronous Zalo-linked Founder session source.

### 17.8.34.9. Required controls before further implementation

1. Separate local identity display/bootstrap data from authoritative identity verification. The local bootstrap must not assign an authoritative `verified: true` value or imply registry status; the server assertion must bind to an independently resolved active Founder identity.
2. Keep pre-authentication context explicitly invalid, unauthenticated, inactive, and capability-free. Rename or document the bootstrap `success` field so it cannot be interpreted as authentication success.
3. Keep `LocalFounderAuthenticationSource` isolated to explicitly local development and prevent its assertion from being accepted by any production composition or deployment mode.
4. Give each authentication source a strict runtime assertion schema: allowed provider, exact canonical Founder ID, positive safe-integer timestamp, issuer/source identity, and current session/revocation binding. Do not rely on TypeScript structural types or truthy timestamps.
5. Make authenticated activation non-public to arbitrary in-process callers, or require an unforgeable verifier-issued authorization object that the store/enforcement boundary can validate. Do not let caller-supplied `AuthenticationResult` or direct `setContext()` establish production trust.
6. Revalidate authoritative server session/revocation state at the protected operation boundary, or use a short-lived authenticated lease with a monotonic server revocation generation and fail-closed freshness rules. UI polling alone is insufficient.
7. Bind revalidation to the same server-session incarnation or a non-bearer monotonic session generation. Preserve the rule that bearer cookies and token material never enter the client assertion or audit output.
8. Add adversarial tests for an inactive local IdentityService record, arbitrary `updateIdentity()`, LocalFounderAuthenticationSource outside DEV, forged source assertions, malformed timestamps/providers, direct activation, direct `setContext()`, revocation immediately before a protected operation, revocation between UI polls, tab suspension, cookie replacement, and same-timestamp session replacement.
9. Keep the Zalo account-linking purpose and its service keys isolated from first-Founder Owner bootstrap approval, Founder-specific trust-anchor custody, Shared Notes, and release-provenance signing.

### 17.8.34.10. Disposition

**Pre-authentication SecurityContext creation:** PRESENT, but remains `INVALID / UNAUTHENTICATED / INACTIVE` with no capabilities.  
**Local Founder identity `verified: true` provenance:** NOT AUTHORITATIVE; generated from mutable in-memory identity data.  
**Development LocalFounderAuthenticationSource:** CAN activate a VALID `EVIDENCE_READ` context without Founder secret/device proof; gated by `import.meta.env.DEV` in the inspected application bootstrap.  
**Active production browser authentication source:** ZALO-LINKED SERVER SESSION SOURCE; source code validates both Founder and Zalo sessions and the Founder server independently revalidates credential/registry state.  
**Generic ProductionFounderAuthenticationSource wiring:** NOT ESTABLISHED; bounded search found test construction only.  
**Public structural activation/context mutation APIs:** PRESENT; direct production call path not established, but in-process trust boundary is not unforgeable.  
**Enforcement-time server revocation check:** NOT PRESENT in SecurityContextIntegrityGate/SecurityEnforcementChain.  
**Same-server-session incarnation binding:** NOT ESTABLISHED by the client assertion contract.  
**Live production deployment/secret/proxy/ACL correctness:** NOT VERIFIED by this source audit.

Documentation-only change. No source code, runtime, package, configuration, test, session, credential, key, token, database, host, service, ACL, or existing data was changed. No authentication request, service, handler, test, build, gate, or GitHub Actions workflow was executed or started. Founder provisioning and authentication architecture implementation remain outside the authorization of this documentation audit.

## 17.8.35. Revocation propagation, stale SecurityContext references, operation-time freshness, and autonomous-work drain audit

**Scope:** bounded read-only current-main audit of Founder runtime deactivation/revalidation, SecurityContextManager, SessionManager, local RevocationService, integrity/capability enforcement, Council autonomous lifecycle, Council decision demand processing, execution command provider, consultation channel, RuntimeSelfHealingEngine, and ProtectedDataVault. This review inspects source and existing tests only. It does not run services, invoke logout/revocation, execute commands, or inspect live sessions.

### 17.8.35.1. Three distinct revocation mechanisms must not be conflated

The source contains three separate mechanisms with different effects:

| Mechanism | Effect established by source | What it does not establish |
|---|---|---|
| Founder Auth server revoke / identity-registry revoke | Server session is deleted or no longer resolves; the authoritative identity resolver rejects inactive/revoked Founder identities | Immediate cancellation of browser work already holding a previously accepted context |
| `FounderAuthenticationRuntime.deactivate()` | Increments local activation generation, marks the current local `SessionManager` record revoked when a session ID exists, and clears the manager's current-context pointer | Mutation of the old context object, revocation of a server cookie/session, or stopping/draining Council work |
| `RevocationService.revoke(context)` | Mutates the particular object passed by the caller: marks context/auth/session revoked and empties its capability list | Confirmation against Founder Auth server, invalidation of the local SessionManager record, clearing the manager pointer, or invalidation of other copies/references |

`SecurityContextManager.clearContext()` assigns its private reference to `null` and notifies listeners. It does not mutate the previous SecurityContext object. Therefore code that captured the old object before clear retains its original `status: VALID`, `authentication.status: AUTHENTICATED`, `session.status: ACTIVE`, and capability array unless some other code explicitly mutates that same object.

`FounderAuthenticationRuntime.deactivate()` calls `sessionManager.revokeSession(sessionId)`, but that operation changes the separate local SessionManager record. It does not set `context.session.status = REVOKED`, does not set `context.status = REVOKED`, and does not clear the capability array on the previously returned object. The old object therefore remains structurally valid to code that still holds it.

### 17.8.35.2. Central enforcement validates a context snapshot, not current session authority

The actual enforcement chain is:

`SecurityEnforcementChain.enforce()` → `SecurityContextIntegrityGate.check()` → `SecurityContextValidator.validate()` → `CapabilityGate.enforce()` → `DefaultDenyEnforcementService.evaluate()`.

The checks establish local object conditions: context exists; state fields say VALID/AUTHENTICATED/ACTIVE; identity and provider are present; authentication/session timestamps are non-null; basic context timestamp ordering is consistent; and the requested capability appears in the context's capability list.

The inspected gates do **not**:

- call `FounderAuthenticationRuntime.revalidate()`;
- call `FounderAuthenticationSource.authenticate()`;
- resolve the HttpOnly Founder cookie through `/__mysticos/founder-auth/session`;
- check the linked Zalo session;
- query the authoritative Founder identity registry;
- look up the session ID in `SessionManager`;
- compare a session/revocation generation, lease, or freshness deadline;
- reject an otherwise structurally valid context merely because its server session was revoked after the assertion was issued.

A focused current-main search found `FounderAuthenticationRuntime.revalidate()` invoked by the mounted `ZaloLoginControl` polling/focus lifecycle and its tests, but not by `SecurityEnforcementChain`, `CapabilityGate`, `SecurityContextIntegrityGate`, the execution provider, or the inspected side-effect handlers. The UI starts a 30-second interval and also revalidates on browser focus. This is a refresh mechanism, not a maximum revocation-propagation guarantee: suspended/background tabs and in-flight operations are not bounded by that polling interval.

`SecurityGuard.authenticate()` is also a local field check only. The inspected `MysticKernel.boot()` calls it during kernel boot; it is not an operation-time Founder server-session check.

### 17.8.35.3. Concrete stale-reference path after logout or local deactivation

The source-level sequence is:

1. A long-running operation reads `SecurityContextManager.getContext()` and retains the returned object in a local variable or request.
2. Founder logout or another local deactivation calls `FounderAuthenticationRuntime.deactivate()`.
3. The local SessionManager record becomes revoked and `SecurityContextManager.clearContext()` sets the manager pointer to null.
4. The in-flight operation still holds the old SecurityContext object. Its local fields were not changed.
5. A downstream `SecurityEnforcementChain` call that receives that old object can still pass the integrity and capability checks because those gates do not consult SessionManager or the Founder Auth server.

The path is not limited to a UI component retaining a value: Council work and consultation APIs explicitly carry a SecurityContext through asynchronous invocations. Clearing the global pointer prevents future manager lookups from returning the old value, but it does not revoke copies already passed into functions or closures.

This proves an in-process stale-reference acceptance condition in the inspected architecture. It does not prove that every such path is reachable by an unauthenticated remote HTTP caller.

### 17.8.35.4. Council autonomous runtime does not drain on SecurityContext removal

`CouncilAutonomousWorkRuntime.start()` subscribes to SecurityContext changes. Its listener calls checkpoint-resume preparation only when the new context is non-null. A `null` context from `FounderAuthenticationRuntime.deactivate()` is ignored; a non-null context with status REVOKED/EXPIRED also triggers preparation rather than `stopAndDrain()`.

The runtime continues to own its intent-source subscription, processing state, and retry lifecycle until explicitly stopped. `stopAndDrain()` is available and correctly fences the runtime generation while waiting for current processing/checkpoint preparation to settle. However, current-main call-site search found its application calls in `BootSequence.ts` for Genesis activation failure and `GenesisDeactivation()`; no logout/deactivate call from `ZaloLoginControl` or `FounderAuthenticationRuntime` invokes it.

`CouncilAutonomousActivation` checks the current SecurityContext before activation and rechecks after an asynchronous durable intent claim. Once it enters `workLoop.invoke()`, that request carries the captured context; the activation code does not re-resolve Founder Auth server state at each subsequent work iteration or before each side effect. Its optional execution-lease callback protects durable queue-claim ownership, not Founder session freshness.

Existing `CouncilAutonomousWorkRuntime.test.ts` cases cover missing context, new context installation, denied activation, and explicit stop/drain generation fencing. They do not cover automatic stop/drain on context removal, server-side revocation while activation is in flight, or stale context use after manager clear.

### 17.8.35.5. Other asynchronous enforcement boundaries

- **CouncilDecisionDemandRuntime:** obtains a context snapshot, awaits `demandSource.getNextDemand()`, and then passes the captured context into evidence work and decision authorization. The shown loop does not reacquire the context after that await. A context clear during demand retrieval does not alter the captured object.
- **CouncilConsultationChannel:** applies `SecurityEnforcementChain` at the channel entry, then awaits evidence/autonomous-work invocation using the same request context. It does not establish a second server-session check immediately before each downstream operation.
- **ExecutionRuntimeCommandProvider:** correctly ignores caller-supplied identity and reads the current manager context, then applies SecurityEnforcementChain before dispatching to its asynchronous handler. This blocks a missing/cleared context at initial entry, but it does not close revocation occurring after authorization and before a later asynchronous side effect.
- **RuntimeSelfHealingEngine:** applies `MACHINE_INTERVENTION` enforcement before a restart recovery attempt. The gate checks the current local context snapshot only; no Founder session/revocation revalidation is part of the later recovery execution.
- **FounderAuthenticationRuntime.revalidate():** correctly rejects a failed/mismatched server assertion and checks the local SessionManager record after the asynchronous call. It protects the context it revalidated, but it is not inserted as a mandatory dependency of the other operation boundaries.

These are operation-entry checks against local context state. None provides a general cancellation or freshness fence that makes server revocation atomic with later side effects.

### 17.8.35.6. RevocationService is object mutation, not an authoritative revocation coordinator

`RevocationService.revoke()` accepts any caller-supplied SecurityContext with a non-empty context ID, then mutates that object. It does not require object identity equality with `SecurityContextManager.getContext()`, does not revoke a matching `SessionManager` entry, and does not call Founder Auth or Zalo logout/revoke endpoints.

The bounded current-main search found direct production call sites for `revocationService.revoke()` only in tests. Its integration tests prove that when the *same object reference* is mutated and then supplied to the integrity/capability gates, those gates deny it. They do not prove that revoking a detached copy invalidates the manager's active context, an already-captured request object, the local SessionManager record, or the server cookie/session.

Therefore the local revocation integration tests establish object-state denial, not distributed/server revocation propagation.

### 17.8.35.7. ProtectedDataVault has direct-context and capability-enforcement gaps

The ProtectedDataVault has two read overloads: `read(request)` resolves the current manager context, while `read(context, request)` accepts a caller-supplied context. Both pass the supplied/resolved object through the structural integrity gate. The explicit-context overload does not require that the object is the current manager context.

Further, the read path checks whether the **request's capability label** is one of IDENTITY_READ, MEMORY_READ, or EVIDENCE_READ, but does not check that the SecurityContext's own `authorization.capabilities` actually contains that capability. The store path validates structural integrity and identity presence but does not enforce a separate MEMORY_WRITE capability. Thus a structurally valid caller-supplied context can be accepted independently of current server session freshness, and the vault's capability label check is not equivalent to verifying an actual grant.

This is a separate direct service-boundary weakness and should be addressed alongside stale-context enforcement, not treated as solved by UI revalidation.

### 17.8.35.8. Existing tests validate local object state, not server revocation freshness

The inspected tests provide meaningful coverage for:
- rejecting missing, unauthenticated, inactive, or locally REVOKED SecurityContext objects;
- revoking the same in-memory object and observing later integrity/capability denial;
- preventing ExecutionRuntimeCommandProvider from forwarding a context whose `status` field has already been set to REVOKED;
- explicit Council runtime stop/drain and stale lifecycle-generation fencing;
- Founder authentication revalidation failure and local session deactivation.

The reviewed tests do not establish:
- server-side Founder session revocation being observed synchronously at every protected operation;
- an old captured SecurityContext being rejected after `clearContext()`;
- local SessionManager revocation being checked by IntegrityGate/CapabilityGate;
- Council runtime automatically stopping/draining on logout or null/revoked context;
- cancellation/fencing immediately before irreversible side effects;
- a stale context passed to ProtectedDataVault being rejected by manager identity or actual capability membership.

### 17.8.35.9. Required controls before implementation

1. Introduce a mandatory, narrowly scoped server-session freshness authority at every protected operation boundary. Use a server-authenticated short-lived lease or monotonic session/revocation generation; UI polling must not be the authority.
2. Bind every SecurityContext to a non-bearer server session incarnation and revocation generation. Never expose the HttpOnly cookie, bearer token, or internal server session ID to application payloads or audit logs.
3. Make stale references fail closed. Clearing/replacing the active context must revoke the old context generation or all validation must resolve an opaque context/session handle against authoritative current state; merely setting the manager pointer to null is insufficient.
4. Couple local deactivation to a deterministic application lifecycle transition: stop accepting new autonomous work, stop retry timers, cancel where safe, and await a bounded drain before reporting local shutdown complete. Define what happens when an external side effect is already committed.
5. Recheck authorization/freshness after asynchronous waits and immediately before every irreversible side effect. Queue lease ownership and Founder authentication freshness are separate controls and must both be checked.
6. Make RevocationService operate on an authoritative context/session handle, invalidate the active manager reference and local session, and require an explicit server revocation result where server authorization is involved. Detached object mutation must not be reported as global revocation.
7. Remove the caller-supplied SecurityContext overload from ProtectedDataVault or require an unforgeable verified context handle. Check actual capability membership at read time and require a dedicated write capability for store operations.
8. Add adversarial tests for remote revoke while a channel call is awaiting, clearContext while Council holds a captured context, local SessionManager revoke with unchanged object fields, Council runtime null/revoked context subscription, stale retry timer, authorization followed by revoke before handler side effect, vault detached-context substitution, missing MEMORY_WRITE, and exact drain behavior.
9. Preserve the separation between Founder first-enrollment Owner approval, Zalo account-linking Step-up, runtime Founder authentication, and application authorization. Do not reuse Zalo service keys or Step-up purpose to implement a generic runtime freshness protocol.

### 17.8.35.10. Disposition

**Founder Auth server session validation:** PRESENT in the server resolver and Zalo-linked session source.  
**UI refresh cadence:** 30-second interval plus browser-focus revalidation; not an operation-time guarantee.  
**Central enforcement-time server/session freshness:** NOT PRESENT in the inspected integrity/capability chain.  
**Stale SecurityContext reference after manager clear:** REMAINS STRUCTURALLY VALID unless separately mutated; local SessionManager revoke is not consulted by enforcement gates.  
**Council autonomous stop/drain on Founder logout/context removal:** NOT WIRED in the inspected application path.  
**In-flight Council/command/service side-effect cancellation on server revocation:** NOT ESTABLISHED.  
**RevocationService:** local caller-object mutation; authoritative/global revocation semantics NOT ESTABLISHED.  
**ProtectedDataVault actual capability verification:** INCOMPLETE; explicit context overload and absent MEMORY_WRITE check remain.  
**Live deployment behavior and real-time revocation latency:** NOT VERIFIED; no live service or deployment was exercised.

Documentation-only change. No runtime, command, Council job, handler, authentication endpoint, session, credential, key, token, database, service, configuration, ACL, or existing data was changed. No logout/revocation call, test, build, gate, or GitHub Actions workflow was executed or started. Founder runtime authorization implementation remains NOT AUTHORIZED by this audit.

