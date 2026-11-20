# MysticOS Shared Notes — UX & Cross-Machine Acceptance Review 40.18.5

- Status: **READ-ONLY UX REVIEW COMPLETE — IMPLEMENTED UI IS LOCAL-ONLY — TWO-MACHINE ACCEPTANCE NOT RUN — PHASE 1 EXIT BLOCKED**
- Date: 2026-11-20
- Branch: `main`
- Scope: inspect current Shared Notes UI, its CSS, UI tests, Temple mounting point and governing UX/API/security documents; define the evidence needed on both Windows Pilot machines.
- Inputs: [Phase 1 Baseline](./SHARED_NOTES_PHASE1_EXIT_READINESS_BASELINE_40_18.md), [UX/UI Specification](./SHARED_NOTES_UI_UX_SPEC.md), [Wireframes](./SHARED_NOTES_WIREFRAMES.md), [API Contract](./SHARED_NOTES_API_CONTRACT.md), [Enrollment Protocol](./SHARED_NOTES_DEVICE_ENROLLMENT_PROTOCOL.md), [E2EE Lifecycle](./SHARED_NOTES_E2EE_KEY_LIFECYCLE.md), [40.18.1-R proposal](./SHARED_NOTES_API_CRYPTO_CONTRACT_RECONCILIATION_PROPOSAL_40_18_1_R.md), [40.18.1-V vector specification](./SHARED_NOTES_API_CRYPTO_VECTOR_SPECIFICATION_40_18_1_V.md), [40.18.2 proof plan](./SHARED_NOTES_E2EE_LIFECYCLE_PROOF_PLAN_40_18_2.md), [40.18.3 threat review](./SHARED_NOTES_TWO_ADMIN_ENROLLMENT_THREAT_REVIEW_40_18_3.md), [40.18.4 edge/privacy/operator preflight](./SHARED_NOTES_EDGE_PRIVACY_OPERATOR_TRUST_PREFLIGHT_40_18_4.md).
- Boundary: documentation and read-only source review only. No source, CSS, test, contract, route, flag, D1 migration, secret, key, trust anchor, infrastructure or deployment was changed.

## 1. Gate decision

**40.18.5: UX SOURCE REVIEW COMPLETE — CURRENT FEATURE IS A LOCAL-ONLY NOTE WORKSPACE, NOT A TWO-MACHINE SHARED-NOTES RELEASE — CROSS-MACHINE / ACCESSIBILITY / RESPONSIVE EVIDENCE NOT PROVIDED — PHASE 1 EXIT BLOCKED.**

The inspected implementation mounts a Vietnamese “Ghi Chú Chung” launcher in the Temple shell and opens a full-screen note workspace. It supports local note CRUD, soft delete/restore, local image attachments and a local conflict-review surface. Its own visible status says the Hub is not connected and explicitly warns that content/images are not synchronized between machines. This is consistent with the current synthetic/local boundary, but it is not evidence of Push/Pull, device enrollment, E2EE, key rotation or cross-machine behavior.

No actual screenshots, viewport/zoom measurements, browser versions, keyboard/screen-reader results, contrast measurements or Machine 1 ↔ Machine 2 execution records were available in the inspected repository inputs for this review. The owner's earlier report that Machine 2 resembles the supplied Temple screenshot is not a substitute for per-machine measurements or an acceptance run.

No acceptance test in this document is marked PASS merely because a source component or unit test exists. Existing test files were inspected as source; this review did not execute the test suite.

## 2. Evidence inspected

| Evidence | What source establishes | What it does not establish |
|---|---|---|
| `src/features/shared-notes/components/SharedNotesFeature.tsx` | Launcher, overlay, local note list/editor, image attachment/viewer, local conflict review, explicit Hub-disconnected notice | Hub transport, enrollment UI, signed status, E2EE, two-machine sync, no-recovery/admin disclosures |
| `src/features/shared-notes/components/shared-notes.css` | Three-column desktop grid, 980px and 680px responsive breakpoints, reduced-motion media query, visible focus styles | Actual behavior at either machine's viewport/zoom, screen-reader usability, measured contrast, clipping/hit testing |
| `src/features/shared-notes/components/SharedNotesFeature.test.tsx` | Unit/UI cases exist for launcher open/Escape close, local note/image restore, image viewer, soft restore and explicit local conflict choice | Real browser/OS behavior, focus trap, screen reader, cross-machine network, cryptographic or D1 behavior |
| `src/features/shared-notes/components/SharedNotesConflictReview.tsx` | Displays local and Hub candidates and offers KEEP_LOCAL / ACCEPT_REMOTE / MANUAL_MERGE choices | Contract-approved remote conflict transaction, idempotency, durable Hub acknowledgment or atomic remote Change Log |
| `src/ui/mystic-space/layout/SpatialTempleShellSurface.tsx` | Shared Notes feature is mounted as a sibling of the command and Council layers; outer shell is pointer-transparent | Correct hit-testing and overlay stacking on both actual machines under all shell states |
| UX spec / wireframes | Product intent for local-first behavior, security disclosures, device administration and future sync UX | Implemented parity or owner acceptance of all screens |

The UI test file includes the launcher and Escape-close cases, but it does not include a keyboard focus-trap or focus-return assertion, nor any two-machine acceptance. No test execution result is claimed.

## 3. Source-to-spec discrepancies requiring decisions

### UX-01 — Local-only boundary is real and correctly disclosed, but no shared sync UI exists
- Observed: the sync pane states “Hub đồng bộ chưa được kết nối”, “Lưu cục bộ” and says notes/images are not synchronized between two machines.
- Required: retain truthful local-only language until an independently approved Hub route and complete E2EE/sync release gate exists. Never display “Đã đồng bộ” from connectivity alone; only a durable Hub acknowledgment may promote an operation to synced.
- Acceptance: on each machine, create/edit while offline, reload and verify local persistence; confirm no network request and no “Đã đồng bộ” state. A later sync test must use synthetic fixtures and exact persisted operation IDs/ciphertext.

### UX-02 — Device administration and pairing screens are absent from the inspected feature
- Observed: the inspected feature has no device-management entry, pending enrollment list, pairing-code flow, full fingerprint comparison, signed receipt state, approve/revoke action or third-device capacity message.
- Required: do not represent a device as approved from a bare status response. Approval UI must bind the pending record, device/session context and complete fingerprint; a verified receipt under an independently pinned trust anchor is required before local promotion.
- Acceptance: test matching and mismatching full fingerprints on both physical screens; mismatch is a hard stop with no override. Test forged, stale, replayed and cross-device status; only a verified receipt can show Approved. These screens and protocol changes remain blocked by 40.18.1-R owner/security approval and 40.18.4 trust provisioning evidence.

### UX-03 — No-recovery disclosure and destructive-key-store warnings are absent
- Observed: the main feature contains no workspace initialization acknowledgement or warning before browser-profile/key-store destruction. The current feature is local-only and does not implement the E2EE workspace key flow.
- Required: before any future E2EE workspace initialization, require an unchecked explicit acknowledgement that loss of all authorized device key stores means permanent data loss. Repeat the warning before destructive profile/database reset and state whether another approved device is known to hold the key. A ciphertext-only backup is not a recovery path.
- Acceptance: verify acknowledgement is not pre-checked, keyboard reachable, screen-reader announced and cannot be bypassed by closing/reopening. Test the last-key-store-loss path with synthetic data only.

### UX-04 — Equal-admin/no-quorum risk disclosure is absent
- Observed: no admin/device management UI or persistent warning is present in the inspected component.
- Required: clearly state that both approved machines have equal admin rights and either admin can independently approve/revoke devices and initiate rotation; there is no two-person quorum. Confirm actor and target before sensitive actions. Do not imply the threat is mitigated technically.
- Acceptance: show the warning at enrollment/admin-action entry points and verify it remains understandable at narrow width and high zoom. Security/owner must explicitly re-acknowledge the residual risk before real-data release.

### UX-05 — Image attachments conflict with the documented Pilot scope and sync contract
- Observed: the current React feature supports local image add/remove/preview, while the UX spec §13 and Pilot/API scope exclude attachments/images; the UI itself says images are not uploaded to the Hub.
- Required decision: either remove/disable attachments for the Pilot, or separately amend product scope, data model, E2EE envelope, size/cardinality rules, backup/restore, conflict and sync contracts before any attachment synchronization. Do not silently upload local images or imply they are shared.
- Acceptance: until a coordinated approved amendment exists, image controls must remain explicitly local-only and excluded from Hub sync. A cross-machine test must prove that no image is silently lost, uploaded or treated as synchronized.

### UX-06 — Conflict UI exists, but current remote resolution is not proven contract-compatible
- Observed: the UI presents local and Hub versions and choices to keep local, accept remote or manually merge. It calls the local conflict repository directly.
- Required: align any remote conflict resolution with the unresolved C-06 proposal: stable request/idempotency identity, expected server version and atomic relationship among conflict state, note projection, idempotency record and Change Log. The proposal is not normative until approved.
- Acceptance: synthetic stale-version race; duplicate submit; timeout then same-request retry; altered choice with reused request ID; verify one durable outcome and no lost candidate. Every error must preserve local note, Outbox, conflict and last-known-good cursor.

### UX-07 — Responsive structure exists, but status visibility degrades on narrow screens
- Observed: at max-width 980px the sync pane is hidden; at max-width 680px the layout becomes a single column and the list pane is capped in height. The header's local-state text is hidden on narrow screens.
- Required: provide an accessible, persistent route to connectivity/local-save/pending/conflict/revoked/error state when the sync pane is hidden. Do not rely on color alone. Confirm list/editor navigation is discoverable on mobile-sized layouts.
- Acceptance: test actual 1440×900, 1366×768 and each target machine's real viewport at 100%, 125%, 150% and 200% zoom (record actual values rather than assuming them). Check no horizontal overflow, clipped action, obscured editor or inaccessible status.

### UX-08 — Focus return exists in component logic; modal focus containment is not evidenced
- Observed: when the overlay closes, the component calls focus on the launcher. The overlay has `role="dialog"` and `aria-modal="true"`; no focus-trap implementation or focus-trap test was found in the inspected feature/test file. Escape closes the overlay whenever it is open, except while the image viewer is active.
- Required: initial focus, Tab/Shift+Tab containment, focus restoration, background inertness, nested dialog ownership and Escape rules must be explicit. Escape must not silently abandon an unsaved/destructive flow if future flows add one.
- Acceptance: keyboard-only run with first/last focusable element, Shift+Tab wrap, launcher return, nested image viewer and future confirmation dialog. Verify with at least one screen reader on each supported browser/OS configuration.

### UX-09 — Reduced motion and focus indicators are present in CSS; visual accessibility is not measured
- Observed: CSS includes focus-visible outlines and a prefers-reduced-motion rule; critical status also uses text, not only a dot.
- Required: measure foreground/background contrast for normal/large text, focus ring visibility, disabled states, error states and selected states. Verify browser/OS reduced-motion settings suppress nonessential movement throughout nested overlays.
- Acceptance: attach measured contrast results and screen-reader/keyboard evidence; do not infer WCAG conformance from CSS declarations.

### UX-10 — Local save and conflict feedback require race/failure acceptance
- Observed: title/content save on blur; error text is rendered; conflict resolution disables controls while its async action is running. The UI can show local-save status but no durable Hub state.
- Required: verify blur-triggered save completes before selection/close/reload, failed local transaction does not falsely report saved, duplicate action is disabled or idempotent, and local edits are not lost when changing filters or opening a conflict.
- Acceptance: inject IndexedDB quota/transaction failures, rapid note switching, close/reopen and reload while save is pending. Confirm the UI never claims success when the transaction fails and never discards the last local candidate.

## 4. UX acceptance matrix — two Windows machines

All cases below are **PENDING** until a dated evidence record exists. Use synthetic, fabricated notes only. Record browser name/version, Windows version, viewport in CSS pixels, device scale factor, zoom, display scaling, operator, build/commit and screenshot/test artifact references. Do not record plaintext secrets or key material.

| ID | Machine 1 | Machine 2 | Expected result / evidence |
|---|---|---|---|
| X-01 Launcher / overlay | Open/close from Temple; test hitbox over scene | Repeat independently | Launcher visible at approved lower-left position; overlay owns input; closing restores prior Temple state and focus |
| X-02 Viewport / zoom | Record viewport and test 100–200% | Record separately; do not assume parity | No clipping/overlap; launcher safe-area and z-index correct; responsive layout remains usable |
| X-03 Local persistence | Synthetic create/edit/delete/restore; reload/restart | Repeat with separate local profile | Each local DB persists; no claim of shared data |
| X-04 Offline / reconnect | Disconnect network during edits; reconnect | Repeat independently | Local edits survive; no false synced state; retry behavior is explicit |
| X-05 Pairing / fingerprint | Display joining-device full digest and context | Approving screen independently compares full digest and context | Match permits explicit approval only after signed receipt/trust checks; mismatch hard-stops; no screenshots containing pairing codes |
| X-06 Enrollment status | Pending/rejected/expired/revoked and stale response | Repeat against same synthetic enrollment fixture | Bare/unsigned/stale response cannot promote to approved; receipt and freshness verified |
| X-07 Push / Pull | Push, page Pull, restart and cursor replay | Receive same synthetic operations and verify projection | Stable operation IDs, per-operation outcomes, atomic cursor commit, no duplicate/lost notes |
| X-08 Conflict | Create stale-base conflict and choose each resolution | Verify counterpart and duplicate/retry outcome | Both candidates preserved; no LWW; resolution request idempotent and atomic after contract approval |
| X-09 Revocation / offline | Revoke the other synthetic device; keep it offline | Attempt protected access before and after reconnect | No future Hub access after revocation; explicitly state cached plaintext/keys cannot be remotely erased |
| X-10 Full rotation | Pause/resume after batch boundaries and restart | Decrypt all in-scope notes/retained versions with new epoch | Verified counts, integrity and backup restore pass before old-key retirement; no false 100%/complete state |
| X-11 No recovery | Test warning and loss of last local key store using disposable fixture | Repeat clean-profile behavior | Permanent-loss warning accurate; no hidden escrow or recovery bypass |
| X-12 Accessibility | Keyboard, screen reader, contrast, reduced motion | Repeat supported configuration | Evidence attached; no color-only security state; focus containment and return proven |
| X-13 Privacy | Search, errors, retries, telemetry/log canaries | Repeat | No note plaintext, pairing code, signature, private key, DEK or full request body in logs/telemetry |
| X-14 Failure recovery | Quota, offline, timeout, malformed response, browser restart | Repeat and compare outcomes | Local data and Outbox preserved; errors actionable; retry does not mint a new operation ID |

A cross-machine PASS requires both columns completed and independently evidenced. A screenshot of the same visual scene is not proof of matching viewport, browser version, key persistence, encryption or synchronization.

## 5. Security and lifecycle UX gates carried forward

The UX must not hide or soften these already-recorded conditions:

- The two approved administrators are equal; either can independently approve/revoke and rotate keys. No quorum exists.
- Revocation blocks future Hub access but cannot erase downloaded plaintext, keys, exports or screenshots from an offline/previously authorized device.
- No recovery secret or Hub escrow exists. Loss of every authorized key store means permanent data loss.
- Full re-encryption includes all active notes and retained versions in scope, is resumable and integrity-checked, and must include encrypted-backup restore verification before old-key retirement.
- A pending enrollment response is not an approval receipt; receipt verification requires the independent release-pinned trust anchor. The currently documented bundled anchor is null.
- 40.18.1-R contract amendments are proposals, not normative changes, until owner/security approval and coordinated contract publication.
- Edge/IP abuse controls, privacy-log canary proof and operator bootstrap/signer custody are not verified. No live enrollment or sync route should be implied.

## 6. File-level change map — for a future separately approved implementation slice

This is a planning map, not permission to edit. Exact files must be re-fetched at the time of approval and the change set narrowed to the accepted scope.

| Area | Candidate files | Future change boundary |
|---|---|---|
| Temple launcher / overlay | `src/features/shared-notes/components/SharedNotesFeature.tsx`; `src/features/shared-notes/components/shared-notes.css`; `src/ui/mystic-space/layout/SpatialTempleShellSurface.tsx` | Preserve shell pointer transparency and current lower-left placement; add only approved UX surfaces |
| UI tests | `src/features/shared-notes/components/SharedNotesFeature.test.tsx`; new focused tests beside relevant components | Add focus trap/return, dirty-save, responsive-state, disclosure and keyboard/screen-reader automation where tooling permits |
| Conflict review | `src/features/shared-notes/components/SharedNotesConflictReview.tsx`; `src/features/shared-notes/local/sharedNotesConflictRepository.ts` | Only after C-06 approval; align client request identity and atomic server contract |
| Device enrollment UI | New components under `src/features/shared-notes/components/`; existing `sync/security/enrollmentCoordinator.ts`, `enrollmentReceipt.ts`, `hubTrustAnchor.ts` | No UI may claim Approved without verified receipt and provisioned independent trust; do not alter crypto primitives in a UX-only change |
| Sync status / Push-Pull | Existing `sync/` and `local/` repositories plus a separately approved orchestration surface | Do not connect routes or change endpoint flags in this UX workstream |
| E2EE / rotation | Existing local key repository and lifecycle modules; new focused tests and proof artifacts | Separate security-reviewed implementation only; no real data until all 40.18.2 proof obligations pass |
| Product/API scope | UX spec, wireframes, API contract, Pilot spec and E2EE lifecycle docs | Resolve image/attachment scope and all cross-document semantics together before implementation |

## 7. Owner / security acceptance record template

No approval is inferred by this review. Before closing UX acceptance, append a dated record containing:

- Owner reviewer and explicit decision: ACCEPT / REJECT / DEFER.
- Independent security reviewer and explicit decision.
- Exact commit/build reviewed on each machine.
- Machine 1 and Machine 2 Windows/browser versions, viewport, display scale and zoom.
- Evidence links for X-01 through X-14, including screenshots and machine-readable test outputs.
- Accessibility review configuration and findings.
- Explicit resolution of UX-05 image/attachment scope.
- Explicit acknowledgement of equal-admin/no-quorum and no-recovery residual risks.
- Approved file-level change map and the separately authorized implementation slice, if any.

## 8. Final disposition

**40.18.5: DOCUMENTATION / SOURCE REVIEW COMPLETE — UX GAPS AND ACCEPTANCE MATRIX RECORDED — MACHINE EVIDENCE, OWNER/SECURITY SIGN-OFF AND IMPLEMENTATION GATES PENDING — PHASE 1 EXIT BLOCKED.**

No source or test files were modified. No test command was run. No browser was opened on Machine 1 or Machine 2. No screenshot, viewport measurement, screen-reader result, cryptographic test, cross-machine sync result, live endpoint or deployment is claimed.

The next formal subgate remains **40.18.6 — Phase 1 Exit Review**. It must review P1-01 through P1-14 and all evidence from 40.18.1–40.18.5; it is not an automatic approval to implement, activate routes, provision secrets, migrate remote D1, deploy or use real data.
