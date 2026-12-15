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
