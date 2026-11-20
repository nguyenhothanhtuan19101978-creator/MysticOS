# MysticOS Shared Notes — Owner / Security Decision Packet 40.18.7

- Status: **DECISION PACKET PREPARED — OWNER DECISIONS PENDING — SECURITY REVIEW PENDING — NO NORMATIVE CONTRACT CHANGE**
- Date: 2026-11-20
- Branch: `main`
- Parent gate: [Phase 1 Exit Review 40.18.6](./SHARED_NOTES_PHASE1_EXIT_REVIEW_40_18_6.md)
- Proposal under decision: [40.18.1-R API/Crypto Reconciliation Proposal](./SHARED_NOTES_API_CRYPTO_CONTRACT_RECONCILIATION_PROPOSAL_40_18_1_R.md)
- Vector plan: [40.18.1-V Vector Specification](./SHARED_NOTES_API_CRYPTO_VECTOR_SPECIFICATION_40_18_1_V.md)
- Governing contracts: [API Contract](./SHARED_NOTES_API_CONTRACT.md), [Enrollment Protocol](./SHARED_NOTES_DEVICE_ENROLLMENT_PROTOCOL.md)
- Scope: prepare explicit, auditable decisions for C-01 through C-07 and cross-cutting policy items. This packet records recommendations and decision fields; it does not assert that any person has approved them.

## 1. Gate and effect

**40.18.7: DECISION PACKET READY — ALL OWNER/SECURITY DECISIONS UNRECORDED — 40.18.1-R REMAINS NON-NORMATIVE.**

The repository contains a complete proposal for C-01 through C-07, but no signed/attributed owner decision or independent security decision was supplied for this work. The command to proceed with the workstream is not treated as an approval of cryptographic protocol details, authorization policy, residual risks or production release.

Until the decision record in §7 is completed by the actual accountable reviewers:
- the existing API Contract and Enrollment Protocol remain the governing baseline;
- 40.18.1-R remains a proposal and MUST NOT be implemented as if normative;
- no route, schema, migration, client behavior, feature flag or key lifecycle behavior is changed;
- Phase 1 remains BLOCKED.

## 2. Decision register — C-01 through C-07

Each row includes the recommended disposition from 40.18.1-R. The recommendation is not an approval.

| ID | Decision requested | Recommended disposition | Owner decision | Security decision |
|---|---|---|---|---|
| C-01 | Canonical approval route and signed target binding | ACCEPT proposal: `POST /v1/devices/{pendingDeviceId}/approve`; forbid target ID in body; bind exact method/path/query to signature | **PENDING** | **PENDING** |
| C-02 | Push transport digest vs semantic idempotency digest | ACCEPT proposal: exact raw-body SHA-256 for challenge binding; versioned RFC 8785 JCS semantic digest; strict duplicate-key rejection and explicit schema/Unicode/number rules | **PENDING** | **PENDING** |
| C-03 | Pending-status signed identifier tuple | ACCEPT proposal: exact ordered query `deviceId`, `pairingRequestId`, `pairingSessionId`; bind exact request target | **PENDING** | **PENDING** |
| C-04 | Push authenticated-principal binding | ACCEPT proposal: envelope and every operation workspace/device must match authenticated principal; reject whole batch before mutation on mismatch | **PENDING** | **PENDING** |
| C-05 | Cursor error taxonomy | ACCEPT proposal: invalid/unknown/wrong-scope `400 CURSOR_INVALID`; only genuinely expired cursor may use `410 CURSOR_EXPIRED`; current no-expiry Pilot keeps 410 dormant | **PENDING** | **PENDING** |
| C-06 | Conflict-resolution idempotency and atomicity | ACCEPT proposal: stable request ID, expected server version, choice-specific operation ID; atomically commit resolution, note, idempotency and Change Log | **PENDING** | **PENDING** |
| C-07 | Four separate state machines | ACCEPT proposal: distinct pairing-session, Hub-device, local-enrollment-request and local-identity-cache states with explicit terminal transitions | **PENDING** | **PENDING** |

Allowed decision values: `ACCEPT`, `ACCEPT_WITH_AMENDMENTS`, `REJECT`, `DEFER`. A blank or missing decision is PENDING. If amended/rejected, record exact replacement text, rationale and affected contract sections; do not silently edit the proposal.

## 3. Cross-cutting policy decisions

| ID | Explicit decision required | Recommendation | Decision |
|---|---|---|---|
| POL-01 | Two equal administrators; either can independently approve/revoke and initiate rotation; no two-person quorum | Retain only with explicit owner/security residual-risk acceptance and visible UI disclosure; otherwise revise product authorization model before implementation | **PENDING** |
| POL-02 | No recovery escrow; loss of all authorized key stores means permanent data loss | Retain no-escrow policy; require explicit user acknowledgement and destructive-action warnings | **PENDING** |
| POL-03 | Pilot image/attachment scope: current local UI supports images, while Pilot contract excludes attachments and current UI says images are not Hub-synced | Keep attachments local-only and explicitly excluded from Pilot sync until product/API/E2EE/backup/conflict scope is jointly amended | **PENDING** |
| POL-04 | Synthetic-only boundary and no production/real-data use | Retain strict synthetic-only boundary until a separate security-reviewed release decision | **PENDING** |
| POL-05 | Revocation cannot erase plaintext/keys already cached on offline devices | Require clear disclosure; do not promise remote wipe | **PENDING** |

## 4. Required reviewers and evidence

The actual accountable individuals must complete this section. Names/identities are intentionally not invented.

| Role | Required evidence | Status |
|---|---|---|
| Product / system owner | Decision for C-01, C-05, C-07 and POL-01..POL-05; accept/reject scope and compatibility impact | **NOT PROVIDED** |
| Independent security reviewer | C-02..C-04, C-06, C-07; crypto/canonicalization, principal binding, transaction atomicity and residual-risk review | **NOT PROVIDED** |
| API/Worker maintainer | Confirm feasibility and compatibility plan; enumerate contract sections, error codes, migrations and rollout/rollback dependencies | **NOT PROVIDED** |
| Client maintainer | Confirm exact request signing, retries, state mapping, conflict UX and compatibility strategy | **NOT PROVIDED** |
| Data/operations reviewer | Confirm D1 transaction constraints, retention behavior, audit atomicity and no-expiry cursor behavior | **NOT PROVIDED** |

A reviewer must use an attributable repository identity or approved organizational record and provide a date and evidence reference. A Git commit authored by an automation identity is not a substitute for human approval.

## 5. Approval consequences and sequencing

If and only if all required decisions are recorded as ACCEPT (or explicitly resolved ACCEPT_WITH_AMENDMENTS):
1. Publish coordinated amendments to API Contract and Enrollment Protocol in one reviewed change set, with a version/change history entry.
2. Update the 40.18.1-R proposal to mark each item accepted and point to the normative sections; preserve the original decision history.
3. Generate the 40.18.1-V deterministic fixture package, including exact UTF-8 byte hex, expected SHA-256 values, P-256/P1363 signature fixtures and negative cases.
4. Verify the same fixtures independently in browser WebCrypto and the actual Worker/server runtime.
5. Only then propose a separate, exact source implementation slice and request its explicit approval.

If any item is REJECT, DEFER or unresolved, amend the proposal and repeat the affected review; do not implement the disputed behavior.

Even complete approval of C-01..C-07 does not authorize E2EE activation, production key provisioning, route activation, remote D1 migration, edge deployment or real-data synchronization. Those remain separate gates.

## 6. Required evidence before this packet can be marked complete

- Attributed owner decision for each C-01..C-07 and POL-01..POL-05.
- Independent security decision for each security-sensitive item.
- Rationale and exact amendment text for every ACCEPT_WITH_AMENDMENTS or REJECT.
- Maintainer compatibility statements for both clients and Worker.
- Immutable evidence references (commit SHA, test artifact, review record).
- Confirmation that the two normative contracts will be changed together.
- No secrets, private keys, pairing codes, production identifiers or real user data in this record.

## 7. Human decision record — intentionally blank

Complete one record per decision. Do not fill this section from inference or on behalf of a reviewer.

| Decision ID | Value (ACCEPT / ACCEPT_WITH_AMENDMENTS / REJECT / DEFER) | Reviewer role and attributable identity | Date (UTC) | Rationale / amendment / evidence link |
|---|---|---|---|---|
| C-01 | PENDING | PENDING | PENDING | PENDING |
| C-02 | PENDING | PENDING | PENDING | PENDING |
| C-03 | PENDING | PENDING | PENDING | PENDING |
| C-04 | PENDING | PENDING | PENDING | PENDING |
| C-05 | PENDING | PENDING | PENDING | PENDING |
| C-06 | PENDING | PENDING | PENDING | PENDING |
| C-07 | PENDING | PENDING | PENDING | PENDING |
| POL-01 | PENDING | PENDING | PENDING | PENDING |
| POL-02 | PENDING | PENDING | PENDING | PENDING |
| POL-03 | PENDING | PENDING | PENDING | PENDING |
| POL-04 | PENDING | PENDING | PENDING | PENDING |
| POL-05 | PENDING | PENDING | PENDING | PENDING |

## 8. Final disposition

**40.18.7: DECISION PACKET PREPARED — OWNER AND SECURITY APPROVALS PENDING — NO CONTRACT AMENDMENT OR SOURCE IMPLEMENTATION AUTHORIZED.**

This packet is ready for the accountable reviewers. The next safe engineering action after approvals is coordinated normative contract closure and executable interoperability fixtures. Until then, Phase 1 remains BLOCKED and the synthetic-only/no-deployment boundary remains unchanged.
