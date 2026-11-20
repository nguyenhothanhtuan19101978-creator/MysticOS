# MysticOS Shared Notes — Two-Administrator & Enrollment Threat Review 40.18.3

- Status: **READ-ONLY THREAT REVIEW COMPLETE — HIGH-RISK RESIDUALS / CONTRACT QUESTIONS RECORDED — SECURITY AND OWNER DECISIONS PENDING**
- Date: 2026-11-20
- Branch: main
- Scope: equal workspace administrators, bootstrap, pairing, fingerprint confirmation, approval/rejection, pending status, revocation, replacement enrollment, concurrency and auditability.
- Inputs: [API Contract](./SHARED_NOTES_API_CONTRACT.md), [Enrollment Protocol](./SHARED_NOTES_DEVICE_ENROLLMENT_PROTOCOL.md), [E2EE Lifecycle](./SHARED_NOTES_E2EE_KEY_LIFECYCLE.md), [40.18.1 Review](./SHARED_NOTES_API_CRYPTO_CONTRACT_REVIEW_40_18_1.md), [40.18.1-R](./SHARED_NOTES_API_CRYPTO_CONTRACT_RECONCILIATION_PROPOSAL_40_18_1_R.md), [40.18.1-V](./SHARED_NOTES_API_CRYPTO_VECTOR_SPECIFICATION_40_18_1_V.md), [40.18.2](./SHARED_NOTES_E2EE_LIFECYCLE_PROOF_PLAN_40_18_2.md).
- Boundary: documentation/read-only review only. No source edits, route activation, D1 migration, live enrollment, key generation, secret provisioning, deployment or real-data use.

## 1. Gate decision

**40.18.3: REVIEW COMPLETE — TWO-ADMIN COMPROMISE RISK IS AN EXPLICIT ACCEPTED DESIGN TRADE-OFF, NOT A MITIGATED QUORUM — ADDITIONAL CONTRACT / IMPLEMENTATION EVIDENCE REQUIRED — PHASE 1 EXIT BLOCKED.**

The design grants both approved Pilot devices equal administrator authority. Either can approve or revoke devices and initiate key rotation. There is no two-person quorum and no permanent owner-only administrator. Compromise of either approved administrator can therefore change workspace membership, including admitting an attacker-controlled device or revoking the other device. This is an inherent policy consequence, not a defect eliminated by fingerprint comparison or request signatures.

The review does not reverse the previously recorded owner policy. It requires the residual risk to remain prominent, independently acknowledged, and covered by auditable actor/target events. No third device is authorized.

## 2. Assets, principals and trust boundaries

**Assets:** workspace membership and administrator authority; device signing/ECDH key bindings and fingerprints; bootstrap/pairing capabilities and sessions; Hub trust anchor and signed receipts; future workspace DEKs, ciphertext, retained versions and backups; and audit history.

**Principals:** bootstrap operator; first device/admin A; second device/admin B; Hub/Worker and D1; and attackers who may control a capability, network path, pending device, approved admin device, same-origin script or Hub/database operator. These compromise levels are distinct.

**Trust boundaries:**
- Manual pairing-bundle transfer is an out-of-band channel; arbitrary chat or clipboard transport is not automatically safe.
- A device signature proves possession of its signing key and binds request bytes; it does not prove human intent or truthful UI display.
- A signed Hub receipt proves the pinned Hub key signed claims; it does not prove current authorization or correct policy enforcement.
- Local enrollment state is only a cache. The Hub must re-check current device/workspace state for every protected action.
- Non-extractable browser keys do not stop malicious same-origin JavaScript from invoking them while the application is unlocked.

## 3. Threat findings

### T-01 — Compromise of either equal administrator
- Severity: **CRITICAL residual / accepted by current owner policy**.
- Attack: malware, profile compromise, malicious same-origin script or physical access controls one approved admin. The attacker uses its valid key to approve an attacker-controlled device, revoke the other admin or initiate key rotation.
- Existing controls: challenge-bound signatures, explicit approval, fingerprint confirmation, conditional state transitions, audit requirement and two-device cap.
- Residual: controls authenticate the compromised admin, not the human's intent. There is no quorum or independent recovery authority.
- Required: persistent UI disclosure before admin actions; actor/target confirmation; audit coverage; independent security review; owner re-acknowledgment before real-data release. Any quorum/role separation requires a separate policy decision.

### T-02 — Malicious or substituted recipient key / fingerprint mismatch
- Severity: **HIGH**.
- Attack: joining device, compromised Hub response or intermediary substitutes a public key; the approving admin compares the wrong device/session or is socially engineered to ignore a mismatch.
- Existing controls: local fingerprint computation; full digest comparison on both machines; Hub recomputation; expected-fingerprint approval field; receipt binding to local keys; independently release-pinned Hub trust.
- Residual: human comparison can be spoofed or bypassed. A Hub-returned digest is not independent proof.
- Required: compare full fingerprint plus device/session context on both screens; mismatch is a hard stop; no override; test substitution and stale pending-record changes.

### T-03 — Pairing capability leakage, replay and brute force
- Severity: **HIGH**.
- Attack: leaked bundle is replayed, guessed or raced; creator's display/clipboard is exposed.
- Existing controls: 32-byte random code, 10-minute expiry, single-use hash, pairing nonce, proof-of-possession, attempt limits, TLS, no code logging and explicit approval.
- Residual: a code holder may claim the pending slot or cause denial of service/social engineering, although the code alone grants no membership.
- Required: immediate cancellation on suspected leakage; edge/IP and per-session limits before activation; generic failure responses; safe clipboard/display lifecycle; privacy-safe failed-attempt audit. Confirm the proposed five-attempt limit and reset semantics.

### T-04 — Pending-device privilege escalation or false approval display
- Severity: **HIGH**.
- Attack: pending device attempts protected actions, or a client treats a local cache/unsigned status field as approval.
- Existing controls: pending devices cannot request protected challenges; local promotion requires a verified Enrollment Receipt v2 and durable trust anchor; Worker remains authoritative.
- Open issue: the pending-status request is signed by the device, but the returned status body's cryptographic authenticity/freshness is not clearly defined. A signed request does not authenticate the response.
- Required: specify authenticated response envelope, freshness/sequence, replay and cache semantics. Approval must require the signed receipt. Test forged, stale and cross-device responses.

### T-05 — Approval/revocation races and stale administrator authority
- Severity: **HIGH**.
- Attack: approval races actor revocation, target revocation, session cancellation/expiry or another approval.
- Existing controls: approval is intended to re-check actor admin status, target pending state, session validity, fingerprint and device cap in one transaction; revoked is terminal; D1 constraints are described.
- Residual: design prose is not proof of D1 atomicity. The serialization/winner rules are not backed by executable concurrency evidence.
- Required: atomic conditional transaction; stale actor loses if revocation commits first; revoked target cannot be resurrected; two approvals cannot exceed capacity. Test on isolated disposable D1, not only mocks.

### T-06 — Revocation does not erase offline access
- Severity: **HIGH residual / inherent**.
- Attack: offline revoked device retains cached plaintext, old keys, screenshots, exports or ciphertext; it attempts Hub access after reconnect.
- Existing controls: deny future protected requests and future envelope delivery; replacement uses fresh device ID/keys; mandatory full DEK rotation/re-encryption.
- Residual: Hub revocation cannot erase local copies. No remote-wipe claim is valid.
- Required: disclose at revocation; test online/offline transitions; deny every protected endpoint after revocation; verify all active notes and retained versions before old-key retirement.

### T-07 — Replacement enrollment and surviving-admin loss
- Severity: **CRITICAL availability / unrecoverable-data risk**.
- Attack/failure: one device is lost and the survivor is compromised, unavailable or loses its key store before replacement and re-encryption; or both devices are lost.
- Existing controls: revoked ID is terminal; replacement uses fresh keys/new ID; no recovery secret or escrow; mandatory full re-encryption.
- Residual: loss of every authorized key store means permanent data loss. Bootstrap is not recovery for an existing workspace.
- Required: no-recovery warning before destructive actions; synthetic replacement-flow proof; do not retire old epoch until inventory, per-item integrity, cross-device decrypt and backup-restore gates pass.

### T-08 — Third-device admission and capacity race
- Severity: **HIGH**.
- Attack: future UI/API grants a third device admin rights, or concurrent pairing bypasses the two-device cap.
- Existing controls: one workspace, at most two approved devices, one pending enrollment, capacity checks and a described D1 trigger.
- Residual: capacity language must consistently account for pending reservations as well as approved devices.
- Required: freeze one capacity predicate across pairing/approval/database constraints; reject third enrollment before issuing a capability where possible; test concurrent claims/approvals; no default admin inheritance.

### T-09 — Missing or insufficient audit trail
- Severity: **HIGH**.
- Attack/failure: after compromise or dispute, owner cannot determine which admin approved/revoked whom, what fingerprint was confirmed or whether a state change committed.
- Existing controls: protocol requires actor, target, event and timestamp, but explicitly defers audit persistence to a later migration.
- Residual: requirement is not an implemented durable ledger. A non-atomic audit row may diverge from the state transition.
- Required: define taxonomy, retention and privacy boundary; atomically commit successful mutation and audit event; add append-only/integrity and concurrent-write tests.

### T-10 — Same-origin compromise and UI deception
- Severity: **CRITICAL residual**.
- Attack: XSS, malicious dependency or compromised release reads plaintext, invokes non-extractable keys, alters fingerprint display or submits admin actions.
- Existing controls: CSP, dependency hygiene, output encoding, minimal third-party scripts and independently authenticated release pin are release requirements.
- Residual: non-extractability does not protect against active same-origin code. A valid signature can sign an action the user did not intend.
- Required: release/dependency review, strict CSP, safe rendering, explicit target/fingerprint/action confirmation and no unsupported hardware-backed custody claims.

### T-11 — Hub signing-key compromise or trust rollback
- Severity: **HIGH**.
- Attack: attacker controls Hub receipt key or attempts replacement via network response, stale local state or rollback.
- Existing controls: release-pinned anchor, no TOFU, signed hubKeyId, monotonic rotation sequence and independent release update for emergency compromise.
- Residual: compromised release pin or active Hub key undermines receipt authenticity. The bundled anchor is currently null and live enrollment is unavailable.
- Required: preserve independent pinning; test rollback, unknown predecessor and revoked key; no live key provisioning without separate approval.

## 4. State-transition and race matrix

| Operation | Preconditions to re-check atomically | Losing-race behavior |
|---|---|---|
| Bootstrap | Unexpired unused capability, valid proof, no workspace, unique request ID/hash | Exactly one workspace/device; other attempts have zero effect |
| Create pairing session | Caller still approved admin; capacity; no conflicting session; stable request identity | No duplicate live session; exact retry returns same result |
| Claim pairing code | Session issued/unexpired; code/nonce/proof valid; attempt budget and capacity | One claim only; replay/different request ID has no effect |
| Approve target | Actor approved admin; target pending; session valid; exact fingerprint; capacity; stable request ID | One approval; stale actor/target/session fails; no cap overflow |
| Reject/cancel | Actor authorized; target/session in allowed state; stable request ID | Terminal state cannot reopen |
| Revoke target | Actor still approved admin; target revocable; stable request ID | Revoked is terminal; receipt replay cannot reactivate |
| Pending-status read | Exact device/session/request tuple; proof; rate limit and freshness | No workspace privilege or mutation; forged/stale response rejected |
| Receipt acceptance | Local key binding; valid receipt; eligible pinned key; unchanged trust version | Atomic receipt+identity commit or zero mutation |

Required concurrency cases: two admins approve the same target; two admins approve different targets; actor revocation racing approval; target revocation racing approval; cancel/expire racing claim; duplicate retry racing original commit; pairing creation racing pending reservation; simultaneous bootstrap; trust rotation racing receipt acceptance.

## 5. Minimum audit event contract (review requirement, not an existing schema)

| Field | Requirement |
|---|---|
| eventId | Unique immutable identifier |
| workspaceId | Action scope |
| actorDeviceId | Authenticated initiating device |
| targetDeviceId | Affected device; nullable only for bootstrap |
| action | BOOTSTRAP, PAIR_SESSION_CREATE, PAIR_CLAIM, APPROVE, REJECT, CANCEL, EXPIRE, REVOKE |
| priorState / newState | Exact transition where applicable |
| requestId | Stable idempotency identity |
| pairingSessionId | Session reference where applicable |
| fingerprintSha256 | Expected/observed digest for key-binding decisions |
| outcomeCode | Stable result, including denied/conflict outcomes |
| serverTimestamp | Server-assigned UTC timestamp |
| policyVersion | Authorization/capacity policy version |

Successful security-state mutation and audit event must commit atomically. Never store raw capabilities, signatures, private keys, DEKs, plaintext notes or full authorization headers. Define append-only protection, retention, export and access controls before route activation.

## 6. Required owner/security decisions

1. Reaffirm equal-admin risk: either admin can independently add/revoke devices and initiate rotation; no two-person quorum.
2. Define authenticated and freshness-bound pending-status responses. A signed request alone is insufficient.
3. Approve audit event schema, atomicity, append-only/retention and privacy boundary; provide a migration/implementation/test gate.
4. Freeze capacity semantics: whether pending enrollment reserves the second slot, and one predicate across pairing, approval and D1.
5. Define revocation deny-list across every endpoint, challenge and envelope retrieval, including outstanding challenge invalidation.
6. Approve mandatory full fingerprint comparison, hard-stop mismatch behavior and persistent warning text.
7. Keep third-device enrollment blocked until a separate explicit owner decision.

No decision is inferred beyond the already recorded equal-admin/no-quorum choice. These are approval requests, not silently adopted changes.

## 7. Evidence plan

- Resolve C-01 through C-07 in 40.18.1-R before endpoint implementation.
- Add positive/negative vectors for approval target binding, pending-status tuple and response authentication, fingerprint substitution and receipt replay.
- Build disposable-D1 concurrency tests for all races in §4; prove zero mutation or exactly one atomic transition.
- Re-check current actor authorization in the same transaction as every admin mutation.
- Prove pending/revoked devices cannot obtain protected challenges, Push, Pull, key envelopes or admin actions.
- Test third-device and concurrent pending enrollment at application and durable database layers.
- Verify audit completeness, atomicity, privacy and restart durability.
- Exercise mismatch, leaked code, compromised-admin warning, revocation, offline device and no-recovery UX on both target machines.
- Keep fixtures synthetic and routes disabled throughout.

## 8. Explicit non-authorization

This review does not authorize changing the equal-admin policy, admitting a third device, implementing/enabling enrollment routes, adding an audit migration, generating/provisioning keys or capabilities, enabling E2EE, distributing DEKs, running re-encryption, deploying infrastructure, applying remote migrations or using real data.

## 9. Gate disposition

**40.18.3: DOCUMENTATION REVIEW COMPLETE — SECURITY / OWNER DECISIONS AND EXECUTABLE D1 / CROSS-MACHINE EVIDENCE PENDING — PHASE 1 EXIT NOT MET.**

The next safe work is documentation/read-only preflight for 40.18.4 (edge, privacy and operator trust). No implementation gate is opened by this review.