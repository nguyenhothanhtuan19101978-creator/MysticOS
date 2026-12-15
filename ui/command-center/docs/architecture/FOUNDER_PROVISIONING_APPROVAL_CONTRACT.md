# Founder Provisioning Approval Contract

**Status: PROPOSED — NON-NORMATIVE — NOT AN AUTHORIZATION SOURCE**

This document records a bounded design proposal for Founder credential and identity provisioning. It does not authorize provisioning, establish a new Founder, grant operator authority, or activate any service. Existing provisioning behavior remains unchanged until a separate implementation decision is approved.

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

Before implementation, the owner must explicitly define:

- Who or what is the out-of-band authority for the first Founder enrollment.
- How that authority is authenticated independently of the machine being provisioned.
- Where the trusted public-key anchor comes from and how its integrity is verified on the target machine.
- How emergency revocation and key rotation work.
- Whether later Founder provisioning uses the same approver key or a verified, already-active Founder session with a separately reviewed step-up ceremony.

Until these decisions are made, the approval verifier has no trustworthy root and must not be implemented as if a locally supplied artifact were authoritative.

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

## 10. Decision required before implementation

The remaining blocker is an owner/governance decision, not a missing TypeScript interface. The owner must nominate and approve the out-of-band first-Founder authority and its independent trust-anchor custody. The decision must specify the accountable approver, the authenticated delivery/verification ceremony, key custody and recovery, and how the approval is bound to the exact Founder ID, device fingerprint, and permitted provisioning operations.

Until that decision is recorded, stop at this design boundary. Do not generate bootstrap tokens, keys, approval artifacts, or synthetic authority records; do not wire provisioning commands; do not change production authentication composition.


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

The repository contains a mature *post-enrollment* step-up pattern but still lacks a defined first-enrollment authority. Before implementation, the owner/governance decision must identify both (a) the accountable authority approving the first Founder enrollment and (b) the independently authenticated channel and custody process that delivers the trust anchor to the target host. The two must not be conflated with the operator who runs the provisioning command or the service secret manager that stores runtime keys.

Until that decision exists, no approval issuer, verifier, key generation, token generation, or provisioning integration should be implemented.


## 13. Cross-domain trust-governance precedent review

A targeted repository search found two Shared Notes design documents with more explicit trust-anchor governance requirements:

- `SHARED_NOTES_EDGE_PRIVACY_OPERATOR_TRUST_PREFLIGHT_40_18_4.md` requires key administration to be separate from signer invocation; key create/activate/disable/rotate/revoke must use an audited operator workflow and two-person operational approval. It also requires independent trust-anchor delivery, pinned key metadata, documented custodian/resource/version/access policy, rotation and revocation contacts, recovery constraints, and independent test-signature verification.
- `SIGNER_BROKER_BOUNDARY_DESIGN_40_17_23.md` separates runtime signing permission from key administration, pins the exact key and algorithm, rejects caller-selected key/algorithm, and requires explicit owner approval before disposable non-production proof.

These are useful governance patterns, not an existing Founder Auth authority. They belong to the Shared Notes/Hub signing boundary, refer to different principals and resources, and do not establish that the same custodians, approval policy, KMS/HSM, certificate authority, or independently authenticated release channel exist for Founder provisioning. Do not reuse their keys, principals, bootstrap capabilities, endpoints, or trust anchors.

The targeted repository searches in this continuation did not identify a documented MysticOS-wide PKI/certificate authority, cloud secret-manager deployment, enterprise identity-provider integration, or Windows device-management channel that is designated as the Founder first-enrollment authority. Search results are not an exhaustive proof that no such external organizational control exists.

### Decision-ready disposition

The repository provides a *governance pattern* (separation of duties, two-person key administration, independently delivered pinned trust anchor, auditable custody and tested rotation/revocation), but not the organizational authority or deployment channel needed to apply it to Founder Auth.

No further repository-only source change can resolve that missing external decision. The next actionable input must come from the owner/governance authority: either designate an existing independently authenticated organizational mechanism and its accountable custodians, or explicitly commission a new Founder-specific bootstrap ceremony. Until then, retain the current BLOCKED state and make no implementation or provisioning changes.
