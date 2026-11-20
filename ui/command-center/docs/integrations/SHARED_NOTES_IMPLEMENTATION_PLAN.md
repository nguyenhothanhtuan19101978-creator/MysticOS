# MysticOS Ghi Chú Chung Pilot — Implementation Plan

- Status: Phase 3 security foundation in progress on main; no infrastructure deployment or real-data use authorized
- Date: 2026-11-18
- Target branch: `main`
- Governing specification: [SHARED_NOTES_PILOT_SPEC.md](./SHARED_NOTES_PILOT_SPEC.md)

## 1. Implementation principles

- Build a new, isolated Ghi Chú Chung feature; do not extend Excel Center, Knowledge or Council Work.
- Local-first on Machine 1 and Machine 2; neither machine is the other's server.
- Hub is an intermediary and must not be required for local operation.
- No real data in the Pilot; synthetic test data only.
- Do not reuse Founder Auth or Zalo Auth sessions for Hub device identity.
- No branch creation; work on `main` under the repository owner's established workflow.
- Before every source-file update, fetch the latest `main` version and blob SHA.
- Never stage or commit unrelated files.
- Do not deploy, provision secrets, configure DNS, or start production services as part of implementation without separate approval.

## 2. Repository reconnaissance findings

Repository snapshot inspected: `main` at `afa27ff87914dda07d384509e7e58915393b93f0`.

Confirmed:
- Application entry point: `ui/command-center/src/main.tsx`.
- React root component: `ui/command-center/src/App.tsx`.
- `App.tsx` renders `MysticOSSpatialCompositionRoot` and `ZaloLoginControl`.
- Spatial root: `src/ui/mystic-space/layout/MysticOSSpatialCompositionRoot.tsx`; it composes `MysticOSWorldComposition` and conditionally renders `SpatialTempleShellSurface`.
- Bootstrap: `src/composition/MysticOSApplicationBootstrap.ts`.
- Bootstrap calls `registerScenes()` from `src/scenes/registerScenes.ts` and separately calls `registerSceneComponents()`.
- Typed navigation registry exists at `src/core/navigation/SceneRegistry.ts`, with `SceneLoader.tsx`.
- A separate runtime/spatial scene registry also exists under `src/core/runtime` and `src/core/spatial`.
- Two Sidebar implementations exist: `src/ui/shell/Sidebar.tsx` and `src/layout/Sidebar.tsx`. Their presence alone does not prove either is the active navigation surface.
- Package scripts include build, test, lint and architecture scan. Package expects Node `24.18.x` and npm `11.16.0`.

Integration conclusion:
- Do not add a menu item to either Sidebar yet.
- Before implementation, trace the actual active scene/navigation path from the spatial composition root through the rendered shell, scene transitions and registries.
- Prefer the established active scene mechanism if it is confirmed to be the correct user entry point. Avoid registering the same feature in multiple legacy registries without evidence.
- The exact route/menu/component integration file remains an explicit reconnaissance deliverable, not an assumed path.

## 3. Proposed work breakdown

### Phase 0 — Confirm runtime integration point

Tasks:
- Trace `MysticOSSpatialCompositionRoot` -> `MysticOSWorldComposition` -> `SpatialTempleShellSurface` and active navigation controls.
- Determine which Sidebar/navigation surface is actually rendered.
- Determine whether the typed scene registry, scene component registry, spatial registry, or another route mechanism owns active navigation.
- Inspect current feature conventions, styling, test setup and IndexedDB usage.
- Record exact source files to add/change and dependency boundaries.

Exit criteria:
- One verified UI entry point and navigation integration strategy.
- No duplicate or dead registry path selected.
- A file-level change map is reviewed before source edits.

### Phase 1 — Finalize design contracts

Status: API/data contract and the four owner-approved E2EE policy decisions are documented; detailed cryptographic/security review and UI review remain open.

Tasks:
- Review the normative [API and Data Contract](./SHARED_NOTES_API_CONTRACT.md), including discriminated CREATE/UPDATE/DELETE/RESTORE payloads, Push/Pull, idempotency, conflict and error semantics.
- Finalize IndexedDB indexes, migrations and transaction boundaries against the atomicity requirements.
- Review device bootstrap, administrator approval, signing/key-agreement algorithms, challenge canonicalization, replay protection and revocation.
- Enforce the approved no-recovery policy: no Recovery Secret, recovery envelope or Hub escrow. Disclose permanent data loss if every authorized device key store is lost.
- Enforce equal administrator rights for the two approved Pilot machines. Either can approve/revoke devices and initiate rotation; a compromised administrator can alter workspace membership. Future third devices require a separate policy decision.
- Enforce mandatory full DEK rotation and full re-encryption of all active notes and retained versions in scope after device loss. Verify migration integrity and encrypted backup before retiring old key material. Disclose that previously copied plaintext, keys and ciphertext cannot be remotely erased.
- Preserve the accepted metadata boundary: Hub may see identifiers, ciphertext sizes, versions, timestamps, operation types and sync frequency; plaintext title/content must remain encrypted.
- Finalize encrypted backup/export/restore behavior under the no-recovery policy. A ciphertext backup is not independently recoverable without a surviving authorized device key.

Exit criteria:
- Technical specification, API contract and E2EE lifecycle documents consistently reflect all four owner-approved decisions.
- Cryptographic interoperability vectors and independent security/key-lifecycle review are complete.
- Full-rotation process is resumable, integrity-checked and tested before old key retirement.
- No-recovery consequences and administrator-compromise risks are visible in the UI.
- UI placement and responsive behavior are reviewed before source changes.
- No implementation-critical ambiguity remains.

### Phase 2 — Local-first Ghi Chú Chung

Candidate feature boundary (subject to Phase 0):
```text
src/features/shared-notes/
  components/
  domain/
  local/
  sync/
  ui/
  tests/
```

Tasks:
- Domain types and validation.
- IndexedDB schema/versioning and migration.
- Repository operations and transaction-safe writes.
- Outbox/Inbox abstractions.
- Note list, search, plain-text editor.
- Soft delete, deleted list and restore.
- Local status indicators.

Exit criteria:
- Create/edit/search/delete/restore work with network disabled.
- Data survives reload/restart.
- Outbox and note writes are atomic.
- Local tests pass; no Hub required.

### Phase 3 — Hub service

Candidate service boundary (subject to repository conventions and separate infrastructure approval):
```text
cloud/shared-notes-sync/
  src/
    handlers/
    services/
    repositories/
    security/
  migrations/
  tests/
  wrangler.toml
```

Tasks:
- Worker routing and request validation.
- D1 schema/migrations.
- Workspace and device records.
- Pairing, administrator approval and revocation.
- Device challenge/signature verification.
- Push idempotency and base-version enforcement.
- Durable Change Log and cursor-based Pull.
- Conflict persistence and per-operation result contract.

Exit criteria:
- Local/test environment tests prove authorization, idempotency, version checks, pagination and transaction behavior.
- No production secrets, DNS or deployment changes.

### Phase 4 — Client Sync Agent

Tasks:
- Push Outbox in bounded batches.
- Remove Outbox entries only after durable acknowledgements.
- Pull by cursor and atomically apply page plus cursor.
- Retry with backoff while preserving operation IDs.
- Resume after restart.
- Handle partial batch results, network loss, revoked devices and schema incompatibility.
- Surface conflict details and user resolution choices.

Exit criteria:
- Two test clients synchronize through a test Hub.
- Offline and retry scenarios preserve data.
- No false Synced state.

### Phase 5 — Integration and quality

Tasks:
- Integrate through the Phase 0 verified navigation mechanism.
- Add unit, repository, API contract and browser integration tests.
- Run relevant tests, lint, TypeScript build and architecture checks.
- Review bundle impact and ensure no accidental dependency on unrelated features.
- Verify no secrets or real user data are present in test fixtures/logs.

Exit criteria:
- Build and relevant tests pass with recorded command/output evidence.
- Existing features remain unaffected.
- Only intended files are committed.

### Phase 6 — Pilot verification

Tasks:
- Use synthetic notes only.
- Test Machine 1 with Machine 2 powered off.
- Test Machine 2 with Machine 1 powered off.
- Test network outage, Hub outage, restart, retry, duplicate Push, Pull pagination, conflict, delete/restore, revoke and backup/restore.
- Record defects and recovery evidence.

Exit criteria:
- Every acceptance criterion in the specification is demonstrated.
- Pilot is explicitly accepted before any real-data consideration.

### Phase 7 — Real-data readiness (not part of this Pilot)

Mandatory future gate:
- Implement AES-256-GCM E2EE and workspace-key lifecycle.
- Review device pairing, lost-device handling, revocation limitations and backup encryption.
- Review privacy-safe logging, retention, abuse controls and operational recovery.
- Complete security review and obtain explicit approval before real data is enabled.

## 4. Test matrix

| Area | Scenario | Expected result |
|---|---|---|
| Local | Create/edit/search | Correct local state |
| Offline | Network disabled | Read/write remains available |
| Restart | Reload after edit | No data loss |
| Atomicity | Crash during local mutation | Note and Outbox remain consistent |
| Push | Timeout after server acceptance | Retry returns same outcome |
| Idempotency | Duplicate operation ID | No duplicate logical mutation |
| Conflict | Two clients update same base version | Both versions preserved |
| Pull | Multiple pages and repeated page | No missing or duplicate changes |
| Cursor | Interrupted page apply | Cursor does not advance prematurely |
| Delete | Remote delete while other client offline | Tombstone is applied |
| Restore | Restore deleted note | Restore operation synchronizes |
| Hub outage | Hub unavailable | Local feature remains usable |
| Revocation | Revoked device Push/Pull | Request denied |
| Migration | Upgrade local schema | Data preserved |
| Recovery | Backup/restore | Notes and sync metadata recover safely |

## 5. Risk register

| Risk | Mitigation |
|---|---|
| Wrong navigation integration point | Phase 0 trace before code changes |
| Duplicate/legacy scene registries | Select one verified active mechanism |
| Lost local edits | Atomic note + Outbox transaction |
| Cursor skips unapplied changes | Atomic Inbox apply + cursor update |
| Duplicate operations | Stable operation IDs and server idempotency |
| Silent conflict overwrite | Base-version checks; no LWW |
| Deleted note reappears | Tombstones and version-checked RESTORE |
| Device compromise | Device revocation; E2EE before real data |
| Hub outage | Local-first operation and durable Outbox |
| Schema evolution breaks offline clients | Versioned schemas and compatibility policy |

## 6. Change control and implementation boundaries

- This plan does not authorize source-code changes by itself.
- No Cloudflare Worker/D1 resources are created by this plan.
- No domain, DNS, certificate, firewall or production setting is changed.
- No deployment or production service startup is included.
- Before each source-file update, fetch the latest file from `main` and use its current blob SHA.
- Commit only files explicitly included in the approved change set.
- Preserve unrelated and untracked files.
- Record exact test commands and results; never report tests as passing without execution evidence.

## 7. Phase 1 progress and immediate next action

Completed on `main` as documentation:
1. Added [SHARED_NOTES_API_CONTRACT.md](./SHARED_NOTES_API_CONTRACT.md) with versioned note/operation contracts, Push/Pull semantics, idempotency, conflict resolution, stable errors, device enrollment/signature flow, E2EE boundary and client transaction rules.
2. Added [SHARED_NOTES_E2EE_KEY_LIFECYCLE.md](./SHARED_NOTES_E2EE_KEY_LIFECYCLE.md) and applied the four owner-approved decisions: no recovery secret; both approved Pilot machines are administrators; mandatory full re-encryption after device loss; operational metadata exposure accepted.
3. Linked the API and E2EE contracts from the governing Pilot Specification.

Still required before Phase 1 can exit:
1. Complete detailed review of API semantics and cryptographic interoperability test vectors.
2. Review the two-administrator model, including the risk that compromise of either administrator can add or revoke devices.
3. Validate mandatory full re-encryption, resumability, integrity verification and old-key retirement behavior.
4. Confirm no-recovery backup/restore behavior and permanent-loss warning.
5. Confirm UI placement/responsive behavior and record the final file-level change map.

Do not begin source implementation or create Hub infrastructure until the Phase 1 exit criteria are met and implementation is separately authorized.

## 8. Phase 0 results — verified integration path (read-only)

Repository snapshot for this trace: `main` at `afa27ff87914dda07d384509e7e58915393b93f0`.

### 8.1 Active application path

The current application entry path is:

```text
src/main.tsx
  -> MysticOSApplicationBootstrap()
  -> createRoot(...).render(<App />)
      -> MysticOSSpatialCompositionRoot
          -> MysticOSWorldComposition
          -> SpatialTempleShellSurface (when temple placement is visible)
              -> MysticCommandSurface
              -> CouncilConsultationSurface
```

Evidence from source:
- `src/main.tsx` dynamically imports App and bootstrap, awaits bootstrap, then renders App.
- `src/App.tsx` renders `MysticOSSpatialCompositionRoot` and `ZaloLoginControl`.
- `MysticOSSpatialCompositionRoot.tsx` composes the world and lazy-loads `SpatialTempleShellSurface` when the temple placement is visible.
- `MysticOSWorldComposition.tsx` explicitly documents that it does not own/render a second Temple shell.
- `SpatialTempleShellSurface.tsx` is the active owner of the command surface and Council consultation overlay.

### 8.2 Navigation conclusion

The legacy typed navigation path exists:
`NavigationProvider -> useNavigation -> SceneLoader -> sceneRegistry`.
However, the current `App.tsx` tree does not render `MainLayout`, `Workspace`, `NavigationProvider`, or either Sidebar. The bootstrap registers scenes, but registration alone does not make that navigation path active.

There are two Sidebar implementations:
- `src/ui/shell/Sidebar.tsx` (workspace-provider based)
- `src/layout/Sidebar.tsx` (legacy portal menu)

Neither is mounted by the current `App.tsx` composition path inspected. Do not add Ghi Chú Chung to either Sidebar or to the legacy SceneRegistry for this Pilot.

### 8.3 Recommended integration point

Recommended:
- Add a dedicated Ghi Chú Chung launch control and lazy-loaded overlay as a sibling layer owned by `SpatialTempleShellSurface`.
- Keep note domain, persistence, and sync logic entirely inside `src/features/shared-notes/`.
- Do not put note logic inside `MysticCommandSurface`.
- Preserve the existing Reality Canvas, pointer ownership, command surface and Council consultation behavior.
- Ensure the overlay's interactive descendants explicitly opt into pointer events, consistent with the existing shell's pointer-transparent outer layers.

This is the best-supported integration point from the current render tree. Exact placement and responsive behavior should be confirmed with a UI review before coding.

### 8.4 IndexedDB and test conventions observed

- The repository uses native IndexedDB directly in existing modules; no Dexie or `idb` dependency was found in the package manifest.
- Existing examples include `src/features/excel-center/workbookArchiveStore.ts`, `src/core/council/work/IndexedDbCouncilWorkIntentQueue.ts`, and `src/core/council/work/CouncilContinuationOperationLedger.ts`.
- Ghi Chú Chung should implement its own database name, schema version and stores. Reuse patterns and test techniques only; do not reuse Excel Center or Council Work stores.
- The package scripts include `build`, `test`, `lint`, and `architecture:scan`. The package declares Node `24.18.x` and npm `11.16.x`.
- No build or test was run as part of this read-only repository trace.

### 8.5 Proposed file-level change map

All paths below are proposed and subject to final design/API contract review.

Create:
```text
src/features/shared-notes/
  domain/
    note.ts
    operations.ts
    validation.ts
  local/
    sharedNotesDatabase.ts
    sharedNotesRepository.ts
    outboxRepository.ts
    inboxRepository.ts
    conflictRepository.ts
  sync/
    sharedNotesApiClient.ts
    sharedNotesSyncAgent.ts
    syncContracts.ts
  components/
    SharedNotesLauncher.tsx
    SharedNotesOverlay.tsx
    SharedNotesList.tsx
    PlainTextNoteEditor.tsx
    SharedNotesSyncStatus.tsx
    SharedNotesConflictResolver.tsx
  tests/
    domain/
    local/
    sync/
    components/
```

Modify:
- `src/ui/mystic-space/layout/SpatialTempleShellSurface.tsx`: add the independent launch control and lazy overlay integration only.
- Potentially add a feature-local barrel/export file if required by existing conventions; avoid central registry edits unless Phase 1 proves one is required.

Create separately for the Hub, after infrastructure approval:
```text
cloud/shared-notes-sync/
  src/handlers/
  src/services/
  src/repositories/
  src/security/
  migrations/
  tests/
  wrangler.toml
```

Do not modify in the initial feature integration:
- `src/App.tsx`
- `src/ui/command-center/surfaces/MysticCommandSurface.tsx`
- `src/core/navigation/NavigationContext.tsx`
- `src/core/navigation/SceneRegistry.ts`
- either Sidebar
- Excel Center, Knowledge, Council Work, Founder Auth or Zalo Auth modules

### 8.6 Integration risks and controls

| Risk | Control |
|---|---|
| Temple surface is conditionally mounted | Launcher is available only when the current Temple surface is visible; confirm desired discoverability with owner |
| Pointer event layering can block interaction | Keep outer shell transparent and explicitly enable pointer events only on launcher/overlay controls |
| Existing command surface is sensitive to layout changes | Integrate as sibling layer; do not edit command-surface internals |
| Legacy scene registries can cause duplicate/dead routes | Do not register this feature there |
| Lazy loading may fail | Provide a visible loading and error fallback; preserve rest of MysticOS |
| Local database migration risk | Isolated database name, explicit schema version, migration tests |
| Hub/security scope expands too early | Keep synthetic data only; no real data until E2EE and security gate pass |

### 8.7 Phase 0 exit assessment

- Verified active render path: complete.
- Verified that legacy Sidebars/navigation are not mounted by current App path: complete for inspected source tree.
- Recommended integration point: identified.
- Candidate file-level change map: prepared.
- UI placement review, cryptographic interoperability/security review, and full-rotation test design remain Phase 1 gates. The four owner security decisions are recorded; implementation and real-data use are not yet approved.
- Source code, Cloudflare resources and deployment: unchanged.


## 9. Visual polish and interaction design workstream

This workstream is part of the UI implementation phase. It does not change the approved plain-text editor, one-workspace model, Local-first behavior or security boundaries.

### Design tasks
- Inspect MysticOS theme tokens, typography, surface materials, spacing and existing motion conventions before adding new styles.
- Design Ghi Chú Chung as a full-screen overlay launched from the independent Temple-shell control.
- Use a restrained MysticOS visual treatment: layered surfaces, subtle translucency/depth, fine borders and low-intensity ambient highlights.
- Keep note navigation, editor and synchronization status visually separate and easy to scan.
- Ensure the editor remains a quiet, high-contrast writing surface.

### Interaction motion
- Overlay open/close: short fade and subtle scale/translate.
- Note selection: brief selection highlight.
- Local save: unobtrusive status transition.
- Sync: restrained progress indication and explicit final state.
- Conflict: calm but unmistakable visual state, supported by text and iconography.
- Delete/restore: brief transition without hiding undo/restore affordances.

### Accessibility and performance gates
- Honor `prefers-reduced-motion`.
- Target approximately 140–220 ms for primary transitions.
- Prefer opacity/transform; avoid layout-thrashing animation.
- No continuous ambient animation while the user is writing.
- No animation on every keystroke or caret movement.
- Verify keyboard focus, Escape/close behavior, screen-reader announcements and pointer event ownership.
- Verify animations do not interfere with the Reality Canvas or command-surface interaction.

Exit criteria:
- Visual review confirms the overlay fits MysticOS.
- Reduced-motion mode is usable.
- Motion remains smooth on the lower-capability of the two target machines.
- Core note operations remain responsive while transitions are active.


## 10. Vietnamese UX/UI specification workstream

Added [SHARED_NOTES_UI_UX_SPEC.md](./SHARED_NOTES_UI_UX_SPEC.md) on `main`. It defines the Vietnamese-first **Ghi Chú Chung** interface, full-screen Temple-shell overlay, desktop three-region workspace, responsive behavior, exact sync-state labels, two-administrator device management, no-recovery disclosure, pairing fingerprint confirmation, mandatory full re-encryption flow, conflicts, soft-delete/restore, accessibility and reduced-motion requirements.

Before implementation, review the UX checklist in that document against the current Temple shell and actual MysticOS theme tokens. Confirm the irreversible no-recovery warning and the two-administrator compromise warning. Validate that full re-encryption can pause/resume safely and that old keys are retained until all in-scope content and encrypted backup pass integrity verification.

This workstream is documentation only. No source files, Cloudflare resources, deployment settings or real data were changed.


## 11. Wireframe review progress

Added [SHARED_NOTES_WIREFRAMES.md](./SHARED_NOTES_WIREFRAMES.md) on `main`. It records structural screens and flows for the three-region workspace, Temple launcher, two-admin device management, pairing fingerprint, irreversible no-recovery acknowledgment, mandatory full re-encryption and conflict resolution. This is a text wireframe only; runtime screenshot review, launcher placement, responsive breakpoints, visual tokens and final owner approval remain open. No source code or infrastructure changes were made.


## 12. Runtime visual review update — 2026-11-18

The owner supplied a screenshot of the running MysticOS Temple composition. The screenshot was reviewed and the launcher zone is now selected:
- Place **Ghi Chú Chung** as a compact, independent pill in the lower-left corner.
- Keep the upper-right System Memory / Excel Center / Evidence controls untouched.
- Keep the Living Command Surface content on the left and the central MysticOS orb unobstructed.
- Balance the existing lower-right **Activate** control without overlapping it.
- Preserve the Temple outer shell's pointer-transparent behavior; only the launcher hitbox is interactive.
- Opening the launcher presents the existing planned full-screen overlay; closing returns to the unchanged scene.

The screenshot confirms the placement zone only. Exact pixel offsets, control dimensions, safe-area behavior, responsive breakpoints, z-index and two-machine performance still require runtime verification at the actual viewport sizes.

Phase 1 UI placement subtask: placement zone selected from owner-provided screenshot; pixel-level validation remains open. This is documentation only. No source code, Cloudflare resources, deployment settings or real data were changed. The implementation plan still does not authorize source-code changes.


## 13. Machine 2 visual parity confirmation — 2026-11-18

The owner clarified that the Temple composition on Machine 2 is also the same as the supplied screenshot. The current design can therefore use one shared Temple composition reference for both Pilot machines. This confirmation is based on the owner's statement; no separate Machine 2 screenshot or independent runtime inspection was supplied. Keep exact viewport size, browser zoom, safe-area and pixel-level launcher measurements as validation tasks for both devices. No source code or infrastructure changes are authorized by this documentation update.


## 14. Phase 2 implementation started — 2026-11-18

The first local-only vertical slice has been added directly to `main`:

Created:
- `src/features/shared-notes/domain/note.ts` — local note model and create/update/soft-delete transformations.
- `src/features/shared-notes/local/sharedNotesRepository.ts` — isolated IndexedDB database `mysticos-shared-notes`, list/create/update/soft-delete/restore operations.
- `src/features/shared-notes/components/SharedNotesFeature.tsx` — Vietnamese launcher, full-screen overlay, note list/search, plain-text editor, deleted filter and local-only status.
- `src/features/shared-notes/components/shared-notes.css` — MysticOS glass treatment, responsive layout and reduced-motion rules.
- `src/features/shared-notes/components/SharedNotesFeature.test.tsx` — launcher open and Escape-close UI tests.

Modified:
- `src/ui/mystic-space/layout/SpatialTempleShellSurface.tsx` — mounts the independent feature as a sibling of the existing command and Council layers.
- `src/ui/mystic-space/layout/__tests__/SpatialTempleShellSurface.test.tsx` — asserts the launcher is mounted while preserving the existing pointer-layer assertions.

Current scope and limitations:
- This is a local-only first slice. Browser IndexedDB is scoped to each browser profile; this code does not synchronize Machine 1 and Machine 2.
- The status explicitly says the Hub is not connected. No false Synced state is shown.
- No attachments or image-reference import are implemented yet; the Temple screenshot remains in the ChatGPT file library, not in this feature.
- No encryption, device pairing, Cloudflare Worker/D1, API credentials, production data or deployment was added.
- Soft delete is reversible; no physical purge operation is exposed.
- The launcher uses the screenshot-selected lower-left zone. Exact offsets and responsive behavior still require visual verification on both machines.

Verification:
- Tests were authored but have not been executed in the repository runtime in this session.
- TypeScript build, lint, architecture scan, browser interaction, keyboard focus return and two-machine viewport checks remain outstanding.
- Do not mark Phase 2 complete or enable real/sensitive data until these checks and the previously documented security gates pass.

## 15. Phase 3 implementation scaffold — 2026-11-18

The owner explicitly authorized beginning Phase 3 implementation on `main`. The first isolated, non-deployed scaffold is now committed:

Created:
- `cloud/shared-notes-sync/src/index.ts` — minimal Worker entry point. It exposes only a D1-backed health check; all device, Push and Pull routes fail closed with `503 HUB_ENDPOINT_NOT_ENABLED`.
- `cloud/shared-notes-sync/wrangler.toml` — local Worker/D1 binding template. The D1 ID is an intentionally nonfunctional placeholder; no Cloudflare database or account resource was created.
- `cloud/shared-notes-sync/migrations/0001_initial_schema.sql` — isolated tables for workspaces, devices, one-time challenges, encrypted note payload storage, idempotency outcomes, durable changes and conflicts.
- `cloud/shared-notes-sync/src/index.test.ts` — health, database failure, disabled routes, preflight and 404 tests.
- `src/features/shared-notes/sync/security/canonicalRequest.ts` — strict v1 canonical request-string construction and SHA-256 helper.
- `src/features/shared-notes/sync/security/canonicalRequest.test.ts` — canonical string, deterministic hash, SHA-256 known-answer and malformed-field tests.

Safety state:
- No Cloudflare resource, D1 database, account, credential, secret, DNS record or deployment was provisioned.
- No sync endpoint accepts data. Health reports `syncEnabled: false`; all `/v1/*` operations other than health remain disabled.
- The Worker contains no note plaintext handling and no unauthenticated write path.
- Only fabricated test fixtures are permitted. Existing local Ghi Chú Chung data remains local and is not transmitted.
- The schema stores an opaque encrypted payload field for the future E2EE boundary; this scaffold does not implement or claim E2EE.

Not yet implemented or verified:
- ECDSA P-256 signature generation/verification and cross-runtime P1363 test vectors.
- Device bootstrap, pairing, administrator approval, challenge issuance/consumption and revocation handlers.
- Transactional D1 Push, idempotency replay, base-version conflicts, Change Log pagination and cursor validation.
- Client Outbox/Inbox, Sync Agent, retry/backoff, and two-machine integration.
- Cryptographic interoperability review, key-lifecycle review and mandatory full-re-encryption tests.
- Worker dependency/toolchain installation, local D1 migration execution, build and test execution.

The canonicalization tests are protocol groundwork only; they do not constitute cryptographic verification or a security audit. Do not enable sync routes, deploy the Worker, or use real data until the remaining authentication, E2EE and review gates are complete and separately approved.


## 16. Phase 3 device-signature verification foundation — 2026-11-18

The isolated Worker now has a first device-request signature verification primitive:

Created:
- `cloud/shared-notes-sync/src/security/deviceRequestSignature.ts` — Worker-side v1 canonical request construction, strict public-only P-256 JWK validation, strict 64-byte base64url P1363 signature decoding, and Web Crypto ECDSA P-256/SHA-256 verification.
- `cloud/shared-notes-sync/src/security/deviceRequestSignature.test.ts` — checks client/Worker canonical-string parity, valid signatures, signed-field tampering, signature tampering, invalid signature length and invalid key material.

Implementation commits:
- Worker verifier: `0881667f496f7f55d7971e330d49c1dec5a570db`
- Initial tests: `744493419b89119f2c786115047d47d9c05cb1f8`
- Signature-tamper test hardening: `88a04a26b5d53e6dad4a47a7a8a62c39cdbc2a82`

Verification status:
- Existing client canonicalization tests: 9/9 passed on Machine 2.
- Existing Worker scaffold tests: 5/5 passed on Machine 2.
- The new signature-verification tests have been added but have not yet been executed on Machine 2.
- No claim of cryptographic interoperability certification or security audit is made.

Boundaries remain unchanged:
- No device challenge, pairing, approval, revocation, Push or Pull endpoint is enabled.
- No D1 resource, secret, account configuration or deployment was created.
- Synthetic fixtures only; no real or sensitive note data may be transmitted.
- Before protected routes are implemented, add and verify challenge persistence/one-time consumption, timestamp-skew enforcement, device-status checks, request-body binding, rate limiting and atomic authorization/operation behavior. Complete cross-runtime test vectors and independent security review before any real-data gate.


## 17. Phase 3 challenge lifecycle foundation — 2026-11-18

Added isolated data-layer primitives; no HTTP handler calls them yet:

Created:
- `cloud/shared-notes-sync/src/security/challengeStore.ts` — issues 32-byte cryptographically random nonces with a 60-second lifetime; stores only the SHA-256 hash of the nonce; binds each challenge to device, normalized method, exact path/query and body SHA-256; issues only for an approved device in an active workspace.
- Challenge consumption uses one conditional SQL `UPDATE ... RETURNING` statement. It checks every binding, expiry, unused state and current approved-device status in the same atomic database statement, preventing replay and closing the revoke-vs-consume gap at the database operation.
- `cloud/shared-notes-sync/src/security/requestTimestamp.ts` — validates signed request timestamps within the contract's ±300-second clock-skew window.
- Tests cover issuance, non-approved device rejection, one-time consumption/replay, changed request binding, expiry, mismatched nonce, malformed identifiers and timestamp boundaries.

Implementation commits:
- Challenge store: `bbe6e7d9a9078c562db00b6681094f42b94eb95b`
- Timestamp validator: `7d2b9f486e4bd138317a81e5db856ec86e0088d8`
- Challenge tests: `2c9afec20ba46ece6c2bd05713579ab2a6ba3fd9`
- Timestamp tests: `ab0e044ae27e60ddea4be4556ba964385b374fff`
- Challenge test fake hardened to model stored bindings/expiry: `7c03278e7d22d88da6cd206b64d26677cc5b7e26`
- Expiry and nonce mismatch tests: `b74e6872b1bb9f3eab4f6d3b25011bff5d8b8cb7`

Verification:
- Before this addition, Machine 2 reported 11/11 Worker tests and 9/9 client canonicalization tests.
- New challenge and timestamp tests are authored but have not yet been executed by the owner.
- The challenge test uses a deterministic D1 test double; actual Cloudflare D1 migration/SQL behavior still requires a local D1 integration test before endpoint use.

Remaining security controls before any protected endpoint:
- Add per-device challenge issuance rate limiting with an atomic policy (not yet implemented).
- Validate the signed timestamp in the protected-request pipeline.
- Compose challenge consumption, device key lookup, signature verification and protected operation authorization in a carefully ordered request flow.
- Add real D1 integration tests for conditional UPDATE/RETURNING, concurrent replay attempts, revocation races and migration execution.
- Keep every API route disabled until the full pipeline and security review are complete.


## 18. Phase 3 composed device authentication and challenge abuse control — 2026-11-18

Added the next isolated security layer; no HTTP route is enabled:

Created:
- `cloud/shared-notes-sync/src/security/authenticateDeviceRequest.ts` — composes the signed-request flow. It checks the ±300-second timestamp window, loads the signing public JWK from the Hub database for an approved device in an active workspace, verifies the canonical ECDSA P-256/SHA-256 signature, then atomically consumes the exact matching one-time challenge. Invalid signatures do not consume challenges.
- `cloud/shared-notes-sync/src/security/authenticateDeviceRequest.test.ts` — covers valid authentication, invalid signature without challenge consumption, stale timestamp rejection, non-approved device rejection and replay rejection.

Challenge issuance abuse control:
- `challengeStore.ts` now enforces an atomic per-device limit of fewer than 20 challenge records created in the preceding 60 seconds as part of the same conditional INSERT.
- The challenge test asserts the SQL rate-limit predicate and all bound parameters.

Implementation commits:
- Atomic challenge issuance rate limit: `7717b22b31a03d3627f53099dc943b8452f51190`
- Rate-limit SQL test: `35f866eb944b09cafb48c96e156fa1096b3d2a49`
- Composed authentication helper: `8b6fb338b56f2a2b0324df4a46a71c8823b23800`
- Authentication tests: `ab74c0cf7aed6064529bc42dcf3e5e22bddb275b`
- Test base64url normalization fix: `f2130bc91ceb4af9f47af00e278be7f50823d820`
- Rate-limit binding assertion correction: `857ca424745511935125775cdda50a7b1622672b`

Important limits:
- The rate limit is a per-device issuance cap, not an IP/global abuse shield. A future unauthenticated challenge handler needs additional edge-level/IP abuse controls and request-size/rate controls before exposure.
- The composed helper receives already-parsed request fields. A future HTTP adapter must derive method/path/query from the actual Request and hash the exact raw body bytes itself; it must never trust a client-supplied body hash or path.
- D1 fake tests do not establish real D1 concurrency, SQL migration or transaction behavior. Local D1 integration tests remain required.
- The helper is not wired into Worker routing. All non-health API routes remain disabled.
- No Cloudflare resource, credential, deployment, E2EE implementation or real-data path was added.

Verification:
- Prior Machine 2 evidence: 21/21 Worker tests and 9/9 client canonicalization tests passed before this addition.
- The new Worker test suite has not yet been run by the owner. Expected new Worker count: 26 tests across 5 files; this expectation is not a test result.
- Next gate: run the Worker suite and client canonicalization suite on Machine 2, then add actual D1 integration coverage for rate-limit atomicity, challenge consume races and device revocation races before exposing even the challenge endpoint.


## 19. Phase 3 SQLite integration gate — 2026-11-18

Added a local SQLite integration suite for the challenge lifecycle:

- `cloud/shared-notes-sync/src/security/challengeStore.sqlite.test.ts` loads and applies the actual `0001_initial_schema.sql` migration to an in-memory SQLite database through Node's built-in `node:sqlite`.
- Exercises real SQL for approved-device challenge issuance and nonce-hash persistence.
- Exercises the 20-per-device rolling issuance cap against the SQLite database.
- Runs two competing consume attempts and asserts exactly one succeeds.
- Revokes a device between challenge issuance and consumption and asserts consumption fails.

Implementation commit:
- SQLite challenge lifecycle integration tests: `35577d7445d59f585c2b03340436f5dd89cc151a`

Verification and limits:
- This suite has been authored but has not yet been executed on Machine 2.
- This is a local SQLite integration test using the repository's actual migration and SQL statements. It is stronger than the prior D1 test double, but it is not a Cloudflare D1 remote/local-runtime certification. D1-specific behavior, deployment migration execution and concurrent request behavior must still be verified with Wrangler/D1 before any endpoint is enabled.
- The concurrent consume test validates the conditional SQL update under two competing calls in this local process; it is not a distributed multi-isolate load test.
- All Worker HTTP routes remain disabled except health. No endpoint, Cloudflare resource, credential, deployment or real-data path was enabled.

## 20. Phase 3 local Cloudflare D1 runtime test harness — 2026-11-18

Added a separate Cloudflare Workers Vitest test project under `cloud/shared-notes-sync/` so the application package and its dependencies remain isolated.

Created:
- `cloud/shared-notes-sync/package.json` — isolated test scripts and development dependencies for Vitest 4.1+ and the current `@cloudflare/vitest-plugin`.
- `cloud/shared-notes-sync/vitest.d1.config.ts` — runs only `*.d1.test.ts` files inside the local Workers runtime and reads the actual SQL migration files.
- `cloud/shared-notes-sync/test/apply-migrations.ts` — applies the repository migrations to the test D1 binding before tests.
- `cloud/shared-notes-sync/src/security/challengeStore.d1.test.ts` — exercises the challenge store against the D1 binding with six cases: migration-backed issuance and nonce-hash storage; concurrent issuance rate cap; concurrent one-time consume; post-revocation rejection; request-body binding mismatch; and expiry.
- Updated `vitest.config.ts` to exclude `*.d1.test.ts` from the existing Node test suite so Node-only SQLite tests and Workers-runtime tests execute in their correct environments.

Implementation commits:
- Isolated D1 test package: `283d9720f16152a24c0ba5a1e49130039604cd46`
- Workers runtime D1 configuration: `50e5311643647cb3182cc01a8aaa80dfb3cc6f3b`
- Migration setup: `895ae3a6a7cd53b67112aec7d4cfecb0e483e13d`
- D1 challenge integration tests: `a42bb77d746dba8c36d83a8a5ed82cbdc0a642ea`
- Separate Node and D1 test discovery: `0d7943fe02c40ffe34b737e8f2a2bab76985bd67`

Verification status:
- Harness and tests are authored but have not yet been executed on Machine 2.
- Expected local suite: 30 Node tests plus 6 Workers-runtime D1 tests. This is an expectation, not a passing test result.
- The D1 suite uses the local Workers runtime/Miniflare and a local D1 database binding; it does not contact a Cloudflare account or create a remote D1 resource. It is still not a distributed multi-isolate production concurrency certification.
- Run `npm install` once inside `cloud/shared-notes-sync`, then `npm test` there. This isolated install will create a package lockfile in that directory; retain it as a project dependency artifact.
- Existing UI client canonicalization tests remain a separate command in `ui/command-center`.

Security boundaries:
- All non-health Worker HTTP routes remain disabled.
- The Wrangler D1 ID remains a placeholder.
- No Cloudflare resource, secret, account configuration, DNS change, deployment or real-data path was created or enabled.
- Do not expose the challenge endpoint until D1 test results, HTTP request binding, edge abuse controls, full authentication flow and security review are complete.

## 21. D1 test harness import compatibility fix — 2026-11-18

Machine 2 executed the Node suite successfully (30/30) and the client canonicalization suite successfully (9/9). The D1 test command failed before test discovery because the installed `@cloudflare/vitest-plugin` package did not resolve the `@cloudflare/vitest-plugin/config` subpath.

Corrected `vitest.d1.config.ts` to import both `cloudflareTest` and `readD1Migrations` from the package root, matching Cloudflare's current Workers Vitest configuration examples.

Fix commit:
- `864b330a95ccb758ca1f7be7bf00ea209f3e6d43`

The D1 suite has not yet been rerun after this correction. The 30 Node and 9 client results remain confirmed; the six D1 tests remain pending. No D1 endpoint or cloud resource has been enabled.

## 22. Local Cloudflare D1 runtime verification — 2026-11-18

Machine 2 reran the D1 suite after the import compatibility fix:

- `npm run test:d1`: 1 test file passed, 6/6 tests passed in the local Cloudflare Workers runtime.
- Previously reported in the same verification cycle: Node Worker suite 30/30 passed; client canonical request suite 9/9 passed.
- Combined confirmed result: 45/45 tests across Node, local D1 runtime and client canonicalization.

The six D1 cases exercised migration-backed challenge issuance and nonce-hash persistence, concurrent issuance rate limiting, competing one-time consumes, post-revocation rejection, body-binding mismatch and expiry.

This is local Workers-runtime/D1 test evidence only. It is not a distributed multi-isolate production load test, external security audit or authorization to enable endpoints. All non-health HTTP routes remain disabled; no remote Cloudflare resource, deployment or real-data path was enabled.

## 23. Challenge HTTP handler scaffold — 2026-11-18

Added a narrowly scoped HTTP adapter for `POST /v1/devices/challenge`:

- Parses the actual incoming body as bounded UTF-8 JSON (4 KiB maximum), requires `application/json`, rejects malformed JSON, unknown fields and unsupported schema versions.
- Validates the device UUID, SHA-256 format, exact request target and allowed method/path combinations. Only the documented `POST /v1/sync/push` and `GET /v1/sync/pull` targets are accepted for challenge binding.
- The client-supplied `bodySha256` represents the intended protected request body; the later protected-request handler MUST hash its own actual raw body bytes and compare that digest before signature verification/consumption. It must never trust a client-supplied digest on the protected request itself.
- Uses the existing D1 challenge issuer, returns the nonce once, and stores only its hash. Device-not-approved and per-device rate-limit outcomes now map to distinct 403 and 429 responses.
- The per-device cap remains 20 issuance attempts per rolling minute. It is not an IP/global abuse control.

Safety gate:
- The handler is behind `PILOT_MODE=synthetic` AND `CHALLENGE_ENDPOINT_ENABLED=true`.
- The enable flag is intentionally absent from `wrangler.toml`; therefore the deployed configuration remains disabled by default.
- No edge/IP rate limiting has been configured or verified. Do not set the flag or expose the route until edge abuse controls, request-size platform limits, origin policy and security review are complete.
- Push, Pull, pairing, bootstrap, approval and revocation routes remain disabled. No Cloudflare resource or deployment was created.

Tests added:
- Worker unit coverage for disabled-by-default behavior, synthetic-mode guard, 4 KiB request cap, strict schema/target validation, success response, 403 device rejection and 429 rate limiting.
- Local Workers-runtime/D1 integration coverage for nonce-hash persistence, real D1 challenge insertion, 20/60-second issuance cap and pending-device rejection.
- New tests have been authored but have not yet been run by the owner. Record actual Machine 2 results before marking this step verified.

## 24. Follow-up fixes from Machine 2 test run — 2026-11-18

Machine 2 reported 34/36 unit tests passing, with two test expectation defects (not a production-handler failure):

1. `src/index.test.ts` expected a hard-coded challenge UUID, while the implementation correctly generates a fresh cryptographically random UUID. Updated the assertion to validate the UUID v4 format.
2. `src/security/challengeStore.sqlite.test.ts` still expected the old `DeviceNotApprovedError` for an exhausted issuance quota. Updated it to expect the newly introduced `ChallengeRateLimitError`.

Fix commits:
- `963d6c9` — correct SQLite rate-limit expectation.
- `16e0827` — assert generated challenge UUID format.

The reported run did not reach the D1 integration suite because the unit suite failed first. Re-run `npm test` in `cloud/shared-notes-sync` and `npm run test:shared-notes-hub` from `ui/command-center` on Machine 2. Do not mark this step verified until the fresh run passes.


## 25. Protected-request authentication adapter scaffold — 2026-11-19

Machine 2 confirmed the complete pre-existing Worker + D1 test command:
- `npm run test:unit`: 36/36 tests passed across 6 files.
- `npm run test:d1`: 10/10 tests passed across 2 files.
- Combined baseline: 46/46 tests passed. This is user-supplied Machine 2 execution evidence.

Added a non-mounted protected-request authentication adapter:
- `cloud/shared-notes-sync/src/security/protectedRequest.ts`
- Derives method and exact path/query from the actual incoming Request.
- Accepts only `POST /v1/sync/push` and `GET /v1/sync/pull`.
- Enforces the contract's 256 KiB maximum using both declared Content-Length and streamed-byte counting.
- Hashes the actual raw request bytes with SHA-256; it never accepts a client-supplied body hash on the protected request.
- Requires the v1 device/challenge/timestamp/nonce/signature headers and verifies the canonical ECDSA signature through the existing composed authentication helper.
- Returns the exact authenticated raw bytes for a future downstream handler to parse; it does not dispatch or process note operations.
- Challenge consumption remains atomic and is performed only after signature verification by the existing authentication path.
- Authentication failure is fail-closed; infrastructure errors map to retryable `503 HUB_UNAVAILABLE`.

Added tests:
- `protectedRequest.test.ts`: signed raw-body acceptance, body tampering, one-time replay rejection, unsupported path/missing headers and body-size limit.
- `protectedRequest.d1.test.ts`: local Cloudflare D1 runtime tests for actual raw-body authentication, challenge replay, changed-body rejection without consuming the original challenge, and revocation after challenge issuance.

Updated `SHARED_NOTES_API_CONTRACT.md` with the exact v1 protected-request header names, raw-byte hashing rule, Push/Pull body rules and failure semantics.

Verification status:
- The new unit and D1 tests are authored but have NOT yet been run on Machine 2.
- The previously confirmed 46/46 baseline does not include these new tests.
- Do not claim the adapter is verified until Machine 2 runs `npm test` and reports the results.

Safety boundary:
- The adapter is not mounted in `index.ts`; Push/Pull and challenge routes remain disabled by default.
- No edge/IP/global abuse control has been added. Challenge issuance remains disabled pending that control and a separate security review.
- No Cloudflare resource, secret, deployment or real-data path has been enabled.
- The adapter is an authentication scaffold, not an external security audit or production authorization.


## 26. Protected-request adapter verification — 2026-11-19

Machine 2 executed the complete `npm test` command after pulling the protected-request adapter scaffold. The owner supplied the following successful results:

- Worker unit suite: 41/41 tests passed across 7 files.
- Cloudflare Workers + D1 runtime suite: 13/13 tests passed across 3 files.
- Combined: **54/54 tests passed**.

New unit coverage passed:
- Valid signed request hashes and returns the exact raw body bytes.
- Body tampering is rejected before challenge consumption.
- One-time challenge replay is rejected.
- Unsupported paths and missing authentication headers are rejected.
- The 256 KiB request-body limit is enforced before database access.

New D1 runtime coverage passed:
- Valid signed raw-body request authenticates and consumes the challenge once.
- Changed raw body is rejected without consuming the original challenge.
- A device revoked after challenge issuance is rejected.

Scope of evidence:
- This verifies the current adapter and its tests in the local Worker/D1 test runtime.
- It does not certify distributed production concurrency, edge abuse protection, cryptographic interoperability across the actual two machines, or an independent security audit.
- The adapter remains unmounted. Challenge, Push and Pull routes remain disabled by default.
- No Cloudflare resources, credentials, deployment or real-data transmission were enabled.

Next implementation gate: before adding any Push/Pull data handler, review the API contract and add explicit adapter tests for GET Pull's empty-body signature, exact query-string binding, malformed/duplicate headers, and authentication error mapping. Keep all routes fail-closed and unmounted until separate security review and owner authorization.


## 27. Protected-request edge-case coverage — 2026-11-19

Extended the non-mounted adapter and its unit tests before beginning Push/Pull data handling.

Code hardening:
- Validate required authentication headers before reading the request body, so malformed or unauthenticated requests do not incur unnecessary body-read work.
- Convert request-body stream read failures into a controlled `400 INVALID_REQUEST_BODY` result rather than allowing an unhandled exception to escape.
- Preserve the 256 KiB streamed-byte cap and existing fail-closed authentication behavior.

New unit tests authored:
- GET Pull signs and verifies the SHA-256 hash of the empty body.
- The exact encoded query string is included in the signature; changing a query parameter fails authentication before challenge consumption.
- Duplicate and malformed authentication headers are rejected before database access.
- Authentication database failure maps to retryable `503 HUB_UNAVAILABLE`.
- Unsupported Push media type maps to `415 UNSUPPORTED_MEDIA_TYPE` before database access.

Expected next unit total: 45 tests (previous 41 plus 4 new tests). The D1 suite remains 13 tests. These additions have been committed but are NOT yet verified on Machine 2. Run `npm test` in `cloud/shared-notes-sync` before marking them verified.

Safety boundary unchanged:
- The protected adapter remains unmounted; no Push/Pull operation handler is enabled.
- No Worker deployment, Cloudflare resource provisioning, credentials, or real-data transmission.


## 28. Protected-request edge-case verification — 2026-11-19

Machine 2 reran the complete `npm test` command after the request-body size test fixture was corrected to include syntactically valid authentication headers. The owner supplied successful results:

- Worker unit suite: **45/45 tests passed** across 7 files.
- Cloudflare Workers + D1 runtime suite: **13/13 tests passed** across 3 files.
- Combined: **58/58 tests passed**.

This run verifies the edge cases added in Section 27, including GET Pull empty-body signing and exact query-string binding, malformed/duplicate header rejection, authentication infrastructure error mapping, unsupported media-type handling, and the 256 KiB request-body limit. The D1 suite also passed all existing challenge issuance, replay/consume and protected-request integration cases.

Scope and safety boundary:
- This is owner-supplied Machine 2 evidence from the local Worker and local D1 test runtimes.
- It is not a distributed multi-isolate production test, external security audit, or cryptographic interoperability verification between the two physical machines.
- The protected-request adapter remains unmounted; challenge, Push and Pull endpoints remain disabled by default.
- No remote Cloudflare resource, secret, deployment or real-data path was enabled.

Next gate: review and implement the Push/Pull operation contract and persistence semantics as isolated, testable handlers. Keep routing disabled and do not enable challenge or protected endpoints until edge/IP abuse controls, origin policy and the remaining security review are complete.


## 29. Push operation schema validation foundation — 2026-11-19

Added an isolated, side-effect-free Push payload validator under `cloud/shared-notes-sync/src/sync/`:

- Validates the exact v1 batch and operation object shapes; rejects unknown fields and unsupported schema versions.
- Binds batch and operation workspace/device identifiers to the authenticated request context supplied by the future handler.
- Supports the four documented discriminated note operations: CREATE, UPDATE, DELETE and RESTORE.
- Enforces UUIDv4 identifiers, UTC RFC 3339 timestamps with millisecond precision, positive base versions for non-CREATE operations, CREATE's null base version, and matching operation/payload discriminants.
- Enforces title length by Unicode code points, content size by UTF-8 bytes, 1–50 operations per batch, and unique operation IDs within a batch.
- Performs no database writes, note mutation, idempotency handling or routing. It is not mounted in the Worker.

Added unit tests for valid operation variants, schema/unknown-field rejection, authenticated workspace/device binding, duplicate IDs, batch bounds, title/content limits, base-version rules and timestamp/payload validation.

Commits:
- Validator: `2fe0f6a0ef517f63c0f565967d6d8a7d4b9f1c82`
- Unit tests: `d067690e418a2865c70409a24e82e8a485a5ac21`

Verification status:
- The validator and its new tests are authored but have NOT yet been run on Machine 2. Run `npm test` in `cloud/shared-notes-sync`; the expected Node unit suite increases by 9 tests. The D1 suite is unchanged.
- The SQL schema's persistence behavior, transactional idempotency, base-version enforcement, conflict preservation and Change Log writes are not implemented by this validator and remain separate work.

Safety boundary:
- Push/Pull and challenge routes remain disabled by default; the protected-request adapter remains unmounted.
- No Cloudflare resource, credential, deployment, or real-data transmission was enabled.


## 30. Push operation schema validator verification — 2026-11-19

Machine 2 reran both suites after correcting the UTC timestamp regular expression in `src/sync/operationContract.ts`. The owner supplied successful output:

- Worker Node unit suite: **54/54 tests passed** across 8 files, including all 9 operation-contract validator tests.
- Cloudflare Workers + D1 runtime suite: **13/13 tests passed** across 3 files.
- Combined: **67/67 tests passed**.

The earlier two validator failures were caused by an over-escaped timestamp regular expression that matched literal backslash characters rather than timestamp digits. The regex was corrected; the valid CREATE and four-operation discriminant cases now pass.

Scope of evidence:
- This is owner-supplied Machine 2 execution evidence for the Node unit suite and local Workers/D1 runtime suite.
- It verifies schema validation and the existing security/D1 foundations only.
- It does not verify transactional Push persistence, idempotency, base-version enforcement, conflict persistence, Change Log writes, Pull pagination, or cross-device synchronization. Those behaviors are not implemented yet.
- No production endpoint was enabled; no Cloudflare resource, secret, deployment or real-data path was enabled.

Next implementation gate: review the current API contract and D1 migration together, then design a transaction-safe Push persistence service covering operation idempotency, version checks, conflict preservation, durable per-operation outcomes and Change Log insertion. Keep it isolated from routing and fail-closed until its D1 integration tests and security gates are complete.


## 31. Synthetic-only Push persistence foundation — 2026-11-19

Implemented on `main`; local execution evidence is pending.

### Explicit data boundary
- D1 workspace rows now require `data_mode = 'synthetic-plaintext-v1'`; the initial schema cannot represent a real-data or E2EE workspace.
- Replaced misleading encrypted column names with explicit synthetic names: `synthetic_payload_json`, `synthetic_snapshot_json`, `synthetic_hub_snapshot_json`, and `synthetic_candidate_json`.
- Added a strict synthetic payload codec with discriminator `protection: "synthetic-plaintext-v1"`. It rejects malformed, unknown-field and non-synthetic envelopes.
- Push persistence independently requires `pilotMode === "synthetic"` and checks the active workspace mode plus approved device in its transactional reservation SQL.
- The synthetic payload is plaintext and is only for fabricated, non-sensitive fixtures. No E2EE or real-data path exists in this migration.

### Transactional Push service
- Added isolated `persistPushBatch` service; it is not connected to an HTTP route.
- Each operation is processed in its own D1 `batch()` transaction: reserve idempotency key, conditionally mutate note projection, write a full synthetic snapshot to Change Log or preserve a stale-version conflict, and persist a terminal per-operation outcome.
- Operation replay with the same canonical operation hash returns the stored outcome as `duplicate`; same ID with a different hash raises `IdempotencyKeyReuseError`.
- CREATE, UPDATE, DELETE and RESTORE are represented with version increments; CREATE cannot reuse a tombstoned ID. Stale base versions preserve both Hub snapshot and submitted candidate without mutating the note.
- Accepted outcomes use a random durable `cursor_token`, not the internal integer sequence.
- Added local D1 integration coverage for acceptance, replay, key reuse, update, stale conflict, delete/restore, duplicate create, suspended workspace and synthetic-mode fail-closed behavior.

### Safety and current limits
- The Push HTTP endpoint remains disabled. The service is callable only by a future reviewed adapter after request authentication and schema validation.
- Pull pagination, conflict resolution, endpoint wiring, edge/IP abuse controls, CORS origin policy, device pairing/bootstrap, E2EE and cross-machine synchronization are not implemented.
- Tests are authored but not yet verified on Machine 2. Do not treat this commit as production-ready or permission to use real data.


### 31a. UPDATE JSON mutation correction — 2026-11-19

Machine 2 D1 execution found one defect in the new Push persistence test suite: when a single UPDATE changed both title and content, the content changed but the title remained unchanged. Root cause: the generated SQL emitted two assignments to `synthetic_payload_json`; SQLite evaluates both against the original row value, so the later assignment overwrote the earlier JSON change.

Corrected on `main` in commit `342a4ae1971c57e4840038a1d11b3069ef38e4a3`: collect all requested JSON paths and values and apply them in one `json_set()` expression and one column assignment. The existing D1 integration case already changes both title and content and is the regression test.

Verification status: **pending Machine 2 rerun**. The supplied run had 23/24 D1 tests pass; this correction is not yet verified. Do not mark the Push persistence suite complete until both unit and D1 suites pass.


### 31b. Machine 2 verification — 2026-11-19

Owner supplied successful Machine 2 test output after the UPDATE JSON correction (`342a4ae1971c57e4840038a1d11b3069ef38e4a3`):

- Node/unit suite: 9 files, **63/63 tests passed**.
- Local Cloudflare Workers/D1 suite: 4 files, **24/24 tests passed**.
- Combined: **87/87 tests passed**.
- The regression case changing both title and content now passes.

This verifies the current unit and local D1 integration tests only. It does not certify production Cloudflare D1 concurrency, deployability, endpoint activation, real-data security, pairing, Pull, or cross-machine synchronization. Push HTTP remains disabled and the persistence service remains isolated.


## 32. Synthetic Pull pagination foundation — 2026-11-19

Implemented on `main`; Machine 2 verification is pending.

### Design
- Added `sync_cursors` to the initial D1 schema. Each random cursor token is bound to one workspace and one approved device and stores the last consumed server sequence. Clients must treat tokens as opaque.
- Pull reads the append-only Change Log in strictly increasing server sequence order, returns complete synthetic note snapshots, and caps pages at 200 changes (default 100).
- Initial Pull without a cursor starts at sequence zero. An empty initial stream receives a durable sequence-zero cursor. An empty subsequent page reuses the supplied cursor.
- Each change exposes its own opaque Change Log cursor token; `nextCursor` is a separate device-scoped continuation token.
- Cursor lookup rejects unknown tokens and tokens issued to another device/workspace. Access checks require active synthetic workspace and approved device.
- The service validates stored snapshot shape and version before returning it.
- Added local D1 tests for ordered pages, continuation, full snapshots including tombstone state, device-scoped cursor rejection, malformed cursors, 200-row clamp, empty-stream cursor behavior and fail-closed mode/access checks.

### Safety and limits
- Pull remains an isolated persistence service; no HTTP route is connected or enabled.
- Cursor retention/expiry cleanup is not implemented; current policy is durable retention.
- This is local D1 integration coverage, not production Cloudflare concurrency certification.
- Client IndexedDB page-apply + cursor advancement transaction is not implemented here.
- No real data, E2EE, device enrollment or cross-machine sync is enabled.

Verification: pending owner-run `npm run test:unit` and `npm run test:d1` on Machine 2.


### 32a. Machine 2 D1 verification — 2026-11-19

Owner supplied the Machine 2 local D1 test output for the Pull pagination foundation:

- D1 suite: 5 files, **31/31 tests passed**.
- Pull pagination: 7/7 passed, including the 200-row cap case.
- Push persistence: 11/11 passed.
- Challenge endpoint: 4/4; challenge store: 6/6; protected request: 3/3.

The earlier estimate of 30 D1 tests was one short; the actual current suite contains 31. The corresponding unit-suite output was not included in this report, so overall combined verification remains pending. This is local Workers/D1 test evidence only, not production deployment or Cloudflare production concurrency certification.


### 32b. Machine 2 full verification — 2026-11-19

Owner supplied the matching Machine 2 unit-suite output:

- Unit: 9 files, **63/63 passed**.
- Local D1 integration: 5 files, **31/31 passed** (recorded in §32a).
- Combined current suite: **94/94 passed**.

This is the full current automated unit + local Workers/D1 test evidence. It does not certify deployed Worker behavior, production D1 concurrency, abuse controls, endpoint activation, E2EE, or cross-machine sync.


### 33. Protected Push/Pull HTTP adapter scaffold — 2026-11-19

Implemented a thin HTTP adapter in `cloud/shared-notes-sync/src/sync/httpHandlers.ts` and mounted it from the Worker:

- Both handlers call the existing protected-request guard first. The guard hashes exact raw bytes, validates the actual method/path/query and consumes the one-time challenge only after signature verification.
- Push parses only the authenticated raw byte array, resolves the active approved device workspace, validates the v1 batch, then invokes synthetic-only Push persistence. It returns per-operation outcomes and maps idempotency reuse to HTTP 409.
- Pull accepts only the documented `cursor` and `limit` query parameters, rejects duplicates/unknown parameters, resolves the approved device workspace, then invokes the cursor-bound Pull persistence. The response now includes the effective clamped `limit`.
- Cursor invalid/unavailable maps to 410 `CURSOR_EXPIRED`; auth, validation, approval and retryable infrastructure failures use stable response codes.
- Push and Pull have separate explicit environment gates `PUSH_ENDPOINT_ENABLED` and `PULL_ENDPOINT_ENABLED`, and each also requires `PILOT_MODE=synthetic`. These flags are intentionally absent from `wrangler.toml`, so routes remain disabled by default. Challenge issuance remains separately gated.
- Added Worker route-gate tests and a local D1 end-to-end test file exercising signed Push, signed Pull, and idempotency-key reuse through the HTTP adapter.

Security boundaries retained: no CORS allow-origin headers; no edge/IP/global abuse shield yet; no deployment; no real data; no E2EE; no device pairing/bootstrap routes. Local D1 test execution and type/build verification are pending owner run. The new adapter is not a production release.


#### 33a. Additional fail-closed gate

A follow-up review tightened the route gates: each Push/Pull endpoint now also requires `CHALLENGE_ENDPOINT_ENABLED=true`, in addition to its own endpoint flag and `PILOT_MODE=synthetic`. This prevents a sync route from being independently opened while challenge issuance remains closed. Added Worker tests for this condition. All three flags remain absent from `wrangler.toml`.


### 33b. Machine 2 HTTP adapter verification — 2026-11-19

Owner supplied the complete latest `npm test` output from Machine 2:

- Unit suite: 9 files, **67/67 passed**.
- Local Cloudflare Workers/D1 suite: 6 files, **34/34 passed**.
- Combined: **101/101 passed**.

Compared with §32b, the new HTTP adapter coverage adds four unit tests and three D1 runtime tests. The D1 integration tests exercise signed Push, signed Pull, durable persistence, Pull response metadata and idempotency-key reuse through the HTTP adapter.

This is owner-supplied local test evidence. It is not a deployed Worker test, production D1 concurrency certification, cross-machine cryptographic interoperability test, or independent security audit. All challenge/Push/Pull activation flags remain absent from `wrangler.toml`; no deployment or real-data path was enabled.

### 34. HTTP adapter and persistence review — 2026-11-19

Read-only review of the current `httpHandlers.ts`, `pushPersistence.ts`, `pullPersistence.ts`, Worker routing and initial D1 schema identified the following before client integration:

Confirmed from code:
- Protected Push/Pull handlers authenticate the actual method, path/query and raw body before parsing or persistence.
- Push revalidates the operation batch at the persistence boundary. Each operation is committed in its own D1 batch transaction, so a multi-operation batch can return durable per-operation outcomes rather than one all-or-nothing batch result.
- Pull continuation cursors are opaque and bound to workspace + device. The selected page advances only through the last returned sequence; the extra look-ahead row is not skipped.
- Worker routes require synthetic mode plus challenge and endpoint-specific gates; these gates are not configured in `wrangler.toml`.

Status update — 2026-11-20 (retention and recovery review):
- **Pull cursor retention is an explicit Pilot decision, not an unresolved implementation defect.** Pull cursors are stable and unique for `(workspace_id, device_id, sequence)`; repeated reads of the same position reuse the same cursor. Pull cursor rows and Change Log history do not expire or get pruned automatically in the synthetic Pilot. Storage grows with distinct consumed positions per device; do not add TTL deletion or Change Log pruning without a separately reviewed compaction/recovery protocol.
- Unknown, malformed and cross-device Pull cursors fail closed. The existing `410 CURSOR_EXPIRED` response means that a supplied cursor is unusable; it does not mean the Hub currently applies time-based expiry.
- **Snapshot retention is also indefinite in the synthetic Pilot.** Snapshot sessions, immutable items and page cursors are not automatically expired or deleted. Abandoned staging cleanup is not implemented; when added, it must be bounded and restricted to staging namespaces proven inactive, never the active snapshot or Pull/Change Log history.
- The staged resync persistence layer and client IndexedDB staging/activation core have been implemented and verified (see 37a and 37c). The protected Hub HTTP resync route and Sync Agent integration remain disabled/not implemented; do not infer that the end-to-end recovery path is active.

Open issues before Client Sync Agent integration:
- The client must treat Push as per-operation partial success; acknowledge/remove only operations with durable accepted/duplicate outcomes and retain/reconcile conflict/rejected outcomes.
- Client Inbox application and Pull cursor advancement must be one IndexedDB transaction. This remains a client-side integration requirement and is not proven by the Hub tests.

No code activation, deployment, credentials, CORS policy, edge/IP abuse control, device pairing or real-data use was performed in this review. Keep all endpoints disabled while these open gates are addressed.


### 35. Stable Pull cursor retry behavior — 2026-11-19

Implemented on `main`:

- Added a unique D1 index on `(workspace_id, device_id, sequence)`, enforcing one continuation cursor for each device position.
- Pull now uses `INSERT OR IGNORE` followed by a scoped lookup, so repeated requests for the same page position reuse the existing opaque cursor token, including the initial empty-stream position.
- Added D1 tests proving repeated initial reads and repeated continuation-page reads return the same token and do not create duplicate cursor rows.
- Updated the normative API contract: Pilot cursors and Change Log history do not auto-expire; cursor rows are retained. Storage grows with distinct consumed positions per device. Unknown/malformed/cross-device cursors fail closed and must not cause the client to clear local data or reset to sequence zero. Full snapshot resync is explicitly future work until a snapshot endpoint and atomic client staging/swap are implemented.

Commits:
- Pull persistence: `7a88a649175cc8206f4e96c4db29595e0b3f859e`
- Unique cursor index: `5c559e881e4638f94eaf5550461fc657b31cff80`
- D1 retry tests: `e65673b8e98150bb75046e932a11db48d2f41f09`
- API contract: `226e0dc8855a67ad4510e816bec3cb375a244cb2`

Verification is pending Machine 2. Do not claim the new unique-index migration or cursor retry tests pass until `npm test` is run. This remains local synthetic Pilot code; no deployment, endpoint activation or real-data use is authorized.


### 35a. Machine 2 verification — 2026-11-19

Owner supplied the complete latest `npm test` output after the stable-cursor changes:

- Unit: 9 files, **67/67 passed**.
- Local Cloudflare Workers/D1: 6 files, **34/34 passed**.
- Combined: **101/101 passed**.

This run includes the two new Pull cursor retry cases and executes the updated initial D1 migration with its unique `(workspace_id, device_id, sequence)` index. The cursor stability change is now verified by the local Machine 2 test environment.

Evidence limits remain: local Workers/D1 runtime only; not deployed Worker behavior, production D1 concurrency, external security audit, cross-machine cryptographic interoperability, or a full snapshot-resync implementation. The Pilot deliberately retains cursor and Change Log rows without automatic expiry; storage growth remains an accepted, documented limitation until a separately reviewed compaction protocol exists. No route flags were enabled and no real data was used.


### 36. Mixed-result Push contract regression test — 2026-11-19

Added a local Workers/D1 HTTP integration test in `src/sync/httpHandlers.d1.test.ts`:

- Creates a synthetic note through a signed Push request.
- Sends one signed batch containing two operations against the same base version.
- The first UPDATE is accepted and advances the note to server version 2.
- The second UPDATE uses the now-stale base version and returns a durable conflict preserving both the version-2 Hub snapshot and the submitted candidate.
- Asserts HTTP 200 with independent ordered per-operation outcomes and verifies the final note projection remains at version 2 with the accepted title.

This test documents and exercises the API rule that HTTP 200 means the batch was processed, not that every operation was accepted. Clients must inspect and persist each result independently. A later operation's conflict does not roll back an earlier committed operation.

Commit: `f2e0c6403d1942622e1b3cbfd621321f6fd9d3a0`.

Verification is pending Machine 2 `npm test`. Do not mark this new case passed until the D1 integration suite confirms it. No runtime flags, deployment, credentials or real-data path were changed.


### 36a. Machine 2 verification — stable Pull cursors and mixed Push outcomes — 2026-11-19

Owner supplied the complete latest `npm test` output after syncing the new HTTP/D1 mixed-result regression test:

- Unit: 9 files, **67/67 passed**.
- Local Workers/D1: 6 files, **37/37 passed**.
- Combined: **104/104 passed**.
- `pullPersistence.d1.test.ts`: 9/9, including stable initial and continuation cursor retry tests.
- `httpHandlers.d1.test.ts`: 4/4, including the mixed accepted/conflict Push batch.

The mixed Push test confirms that the first UPDATE is durably accepted at version 2, the subsequent stale UPDATE returns a conflict preserving the version-2 Hub snapshot and submitted candidate, and the final note projection remains at version 2. HTTP 200 is therefore a processed-batch response, not an all-operations-accepted guarantee; clients must inspect each operation result independently.

This is local Machine 2 test evidence only. It does not certify production D1 concurrency, deployed Worker behavior, full snapshot resync, client Inbox atomicity, or cross-device cryptographic interoperability. No endpoint flags were enabled, no deployment occurred, and no real data was used.


## 37. Full Snapshot Resync — protocol design approved for synthetic implementation

Read-only review found that the current local IndexedDB database is version 2 and has only the `notes` object store. It has no durable Outbox, Inbox, sync metadata, remote projection or staging namespace yet. The current note model also keeps local-only image Blobs. Therefore a resync must not replace or clear the existing `notes` store.

The API contract now defines a staged recovery protocol:

1. A signed, idempotent `POST /v1/sync/resync` starts an immutable workspace snapshot using a client-persisted request UUID.
2. Snapshot captures all note projections, including tombstones, and the Change Log high-water sequence in one D1 transaction.
3. Signed `GET /v1/sync/resync?cursor=...&limit=...` pages through deterministic immutable snapshot rows with stable opaque cursors.
4. Start/page responses carry a normal Pull cursor at the snapshot watermark. Incremental Pull after activation therefore receives changes committed during snapshot download.
5. Client stages remote records separately; each page and its next page cursor are atomic in IndexedDB.
6. After count/schema/duplicate validation, one IndexedDB transaction flips the active remote-snapshot pointer and installs the watermark Pull cursor.
7. Existing editable local notes, image Blobs, local-only notes, pending Outbox entries and conflicts remain untouched. The remote snapshot is only the server baseline.

Implementation sequence:
- 37a: add D1 snapshot session/item/page-cursor schema and synthetic persistence service with local D1 tests.
- 37b: add protected HTTP routes and request-target/challenge support with signed integration tests; keep route flags absent from Wrangler config.
- 37c: implement separate client staging/active-snapshot IndexedDB stores and atomic pointer activation; preserve existing `notes` store and local attachments.
- 37d: add recovery/resume/abandon tests and only then design Inbox application against the active remote baseline.

No snapshot endpoint is enabled or deployed by this design. No real data or E2EE is introduced. D1 snapshot retention is indefinite in this synthetic Pilot until a separate retention/cleanup policy is reviewed.


### 37a. Synthetic D1 snapshot persistence scaffold — verification pending

Added:
- D1 tables for idempotent resync sessions, immutable note snapshot rows and stable per-snapshot page cursors.
- `src/sync/resyncPersistence.ts`:
  - synthetic-mode and approved-device/workspace enforcement;
  - UUIDv4 request identity, idempotent replay of the same snapshot session;
  - captures current note projections including tombstones and the Change Log high-water sequence in one D1 batch;
  - stable opaque page cursors, deterministic note-ID ordering and 1–200 page limits;
  - stable normal Pull cursor at the snapshot watermark, so changes committed during download can be pulled afterward;
  - validates stored snapshot JSON and note/version/workspace binding before returning it.
- `src/sync/resyncPersistence.d1.test.ts`: nine D1 tests for tombstones/watermark, immutable idempotent replay, retry-stable pages, cross-device/unknown cursor rejection, 200-item clamp, empty snapshot, invalid request ID, synthetic-mode and revoked-device fail-closed behavior.

The new persistence service is not mounted to an HTTP route. No client IndexedDB stores have been changed yet. Existing local notes and image Blobs remain untouched. HTTP challenge/protected-request allowlists and route activation gates remain unchanged. Test execution on Machine 2 is pending; do not mark this scaffold verified until the user supplies the full `npm test` output.


### 37a.1. Template literal syntax correction — verification pending

Machine 2's first run could not transform `resyncPersistence.d1.test.ts`: the source contained literal backslashes before TypeScript template-literal delimiters and interpolation markers. The same escaping defect was present in `resyncPersistence.ts`. Both files were corrected on `main` by restoring native backticks and `${...}` interpolation. This was a source-generation escaping error, not a failing D1 assertion. The nine resync D1 tests have not yet executed; rerun the complete `npm test` before recording verification.


### 37a.2. Machine 2 verification — passed

User supplied the complete `npm test` output from Machine 2 after the template-literal correction:
- Node/unit suite: 9 files, **67/67 tests passed**.
- Cloudflare local D1 suite: 7 files, **46/46 tests passed**.
- New `resyncPersistence.d1.test.ts`: **9/9 passed**.
- Combined: **113/113 passed**.

This confirms the synthetic snapshot persistence tests under the local Workers/D1 test runtime. It is not production D1 certification, endpoint activation, deployment, E2EE validation, or authorization to sync real data.


## 37c. Client-side staged snapshot storage — initial implementation, verification pending

The local Shared Notes IndexedDB database is upgraded from version 2 to version 3 without changing or rewriting the existing `notes` store or its image Blobs. Four isolated stores are added:
- `syncMetadata`: durable pending resync request ID and active remote snapshot/Pull watermark.
- `resyncSessions`: resumable session state and expected page cursor.
- `resyncStaging`: remote note snapshots keyed by snapshot ID + note ID.
- `resyncPageReceipts`: idempotent page receipts keyed by snapshot ID + request cursor.

Added `local/sharedNotesResyncRepository.ts`:
1. `prepareRequest` persists an idempotency request ID before network I/O and reuses a pending ID after interruption.
2. `beginSnapshot` durably records the Hub session before page retrieval.
3. `stagePage` atomically adds all page items, records the receipt and advances the expected cursor in one IndexedDB transaction. A byte-for-byte equivalent logical retry is a no-op; changed replay content is rejected.
4. `activateSnapshot` verifies completion, exact item count, workspace binding and duplicate IDs, then atomically writes the active remote snapshot pointer and Pull watermark. It never writes to or clears the existing `notes` store.
5. `abandonSnapshot` marks incomplete staging inactive; cleanup is intentionally not implemented yet.

Added six unit tests for note/start boundary validation. Important limitation: these tests do not yet exercise a real IndexedDB transaction implementation. Machine 2 build/test verification is pending. No HTTP resync route or Sync Agent is enabled; no local note, image, Outbox or conflict data is synchronized or overwritten.


### 37c.1. Machine 2 verification — boundary tests and build passed

User supplied Machine 2 output:
- `sharedNotesResyncRepository.test.ts`: **6/6 passed**.
- `npm run build`: TypeScript build and Vite production bundle completed successfully (1,191 modules transformed).
- Vite emitted the existing large-chunk advisory (>500 kB); it did not fail the build.

Scope qualification:
- The six tests exercise pure boundary validation only. They do not yet execute IndexedDB transactions, migration preservation, page-retry idempotency, incomplete-snapshot activation rejection, or atomic active-pointer/Pull-cursor switching.
- Therefore 37c remains in progress. Add a real IndexedDB-backed repository test harness and verify migration from the existing v2 database before declaring the client staging layer complete.
- No Hub endpoint or Sync Agent is enabled; no local notes or image Blobs were uploaded or overwritten.


### 37c.2. Native IndexedDB browser verification harness — awaiting Machine 2

Added `tools/shared-notes/verify-resync-indexeddb-browser.ts` and npm script `test:shared-notes-resync:browser`. The harness launches Chromium through Playwright and uses a uniquely named temporary database; it does not open the default `mysticos-shared-notes` database.

The harness creates a version-2 database containing a synthetic local note and image Blob, then opens the production repositories to trigger the v3 upgrade. It checks:
- v2 note and image Blob survive migration;
- request UUID is persisted and cleared only after the Hub session is recorded;
- page staging and cursor advancement commit together;
- identical page retry is idempotent and changed retry content is rejected;
- incomplete snapshot activation is rejected;
- final activation exposes the snapshot pointer and Pull watermark together;
- local note and image Blob remain unchanged after activation.

This harness uses native Chromium IndexedDB rather than an IndexedDB mock. It is an owner-run verification harness and has not yet been executed on Machine 2. Any failure must be fixed before marking 37c complete. No default user database is opened or modified, no network request is sent to the Hub, and no endpoint flag or deployment setting is changed.


### 37c.3. Machine 2 native IndexedDB verification — passed

User supplied Machine 2 output for `npm run test:shared-notes-resync:browser`:
- `SHARED_NOTES_RESYNC_INDEXEDDB_BROWSER=PASS`
- `migrationV2ToV3: true`
- `localNotePreserved: true`
- `imageBlobPreserved: true`
- `requestIdDurable: true`
- `pageAndCursorAtomic: true`
- `identicalPageRetryIdempotent: true`
- `changedPageRetryRejected: true`
- `incompleteActivationRejected: true`
- `activeSnapshotAndPullCursorCommitted: true`
- `localDataUntouchedAfterActivation: true`

The user also reran the six boundary unit tests: **6/6 passed**, and `npm run build` completed successfully (1,191 modules transformed). Vite reported a large-chunk advisory for bundles above 500 kB; this was a warning, not a build failure.

This verifies the v2→v3 migration and the tested staging/activation transaction behavior in native Chromium IndexedDB against a uniquely named synthetic database. It does not verify interruption/restart recovery, abandon semantics, Sync Agent integration, Hub HTTP resync routes, production deployment, or real-data synchronization. 37c core storage and activation checks are verified; 37d recovery tests remain before integrating Inbox application.


## 37d. Resync interruption recovery and abandonment — implementation pending verification

Added `getResumeState(snapshotId)` to the local resync repository. It returns the durable expected page cursor, received/item counts and session status without exposing or mutating staged note data.

Extended the native Chromium IndexedDB harness to simulate:
- a committed first page followed by closing the original repository instance;
- constructing a fresh repository instance and recovering the durable next-page cursor;
- replaying the last committed page after restart without duplicate staging;
- downloading the remaining page and activating the resumed snapshot;
- abandoning a separate incomplete session and verifying that both later page staging and activation are rejected.

Machine 2 execution is pending. Do not mark 37d verified until the browser harness and build pass. No Hub requests, Sync Agent, default user database, or real note data are involved.


### 37d.1. Machine 2 native IndexedDB recovery verification — passed

Owner supplied Machine 2 output for the updated `npm run test:shared-notes-resync:browser` harness:

- `SHARED_NOTES_RESYNC_INDEXEDDB_BROWSER=PASS`.
- All 14 reported assertions were `true`, including the ten 37c migration/staging/activation checks and four recovery checks:
  - `restartResumeFromDurableCursor`: a fresh repository instance recovered the durable next-page cursor and counts after the prior instance closed.
  - `committedPageRetryAfterRestartIdempotent`: replaying the committed page after restart did not duplicate staging.
  - `resumedSnapshotActivated`: the remaining page completed the snapshot and activation succeeded.
  - `abandonedSessionRejectsPagesAndActivation`: an abandoned session rejected subsequent page staging and activation.
- `npm run build`: TypeScript and Vite production build completed successfully; 1,191 modules transformed. Vite emitted a large-chunk advisory (>500 kB), not a build failure.

This verifies the tested interruption/restart and abandonment behavior in native Chromium IndexedDB using the harness's uniquely named synthetic database. The build output is owner-supplied evidence. It does not establish Sync Agent integration, Inbox application atomicity, Hub HTTP resync route behavior, deployed/production behavior, cross-machine sync, E2EE, or real-data readiness. No Hub request, endpoint activation, deployment, or default user database access occurred.

37d's tested repository recovery/abandonment scope is verified. The next work must first review and specify how the active remote snapshot is applied through Inbox without overwriting local-only notes, image Blobs, pending Outbox operations, or conflicts; do not enable sync or deploy the Hub as part of that work.


## 38. Inbox and local-note reconciliation boundary — design recorded

Read-only review of the current client source established the following facts:

- `domain/note.ts` defines `SharedNote` with title, content, local image Blobs and timestamps only. It has no workspace ID, local revision, server version or sync association.
- `local/sharedNotesRepository.ts` opens IndexedDB v3. The existing editable `notes` store is preserved by the resync migration; the other stores currently cover sync metadata, resync sessions, staged snapshot rows and resync page receipts.
- No Outbox, Inbox, conflict repository or Sync Agent is implemented in the current client feature.
- `SharedNotesResyncRepository.activateSnapshot()` changes the active remote snapshot pointer and Pull watermark; it does not populate or mutate editable local notes.

Decision recorded in the API contract §5.3:

1. Keep the active immutable snapshot as the remote baseline. Store subsequent Pull changes as per-note overrides scoped to that snapshot generation; do not mix overrides from an older generation after a new resync activation.
2. Apply each Pull page's validated remote overrides, replay receipt and next cursor in one IndexedDB transaction. Identical replay is a no-op; changed replay or a cursor that is not the currently committed position fails closed. Remote versions may never regress.
3. Inbox writes only to remote projection state. It never writes/clears/deletes the editable `notes` store.
4. Existing v3 notes have no durable workspace/server association and are treated as local-only. Do not infer association by matching IDs. Do not silently upload, overwrite or delete them.
5. Images remain local-only. A later explicit reconciliation of remote text/deletion state must preserve the local image Blob array.
6. A remote-bound note may be reconciled only when no Outbox operation or unresolved conflict exists. Otherwise preserve local candidate and remote snapshot separately and require explicit conflict resolution. No Last Write Wins.
7. Absence from a full snapshot is not permission to delete local data; preserve the note and surface an integrity/reconciliation issue if a prior remote association exists.

Implementation sequence before any Sync Agent activation:
- Add a versioned IndexedDB migration for remote projection overrides and Inbox page receipts.
- Implement and test a remote-only Inbox repository with atomic page + cursor commit, replay protection, workspace/version validation and tombstone handling.
- Implement durable note-to-workspace/server association and Outbox atomicity separately.
- Add a pure reconciliation planner and tests for local-only, clean remote-bound, pending-Outbox, unresolved-conflict, remote tombstone, remote-only and missing-from-snapshot cases.
- Only after those foundations are proven should the client merge eligible remote state into editable notes while preserving images.

No source code, endpoint flag, Hub deployment or real-data path was changed in this design step. The next coding slice is the isolated remote-projection/Inbox repository and its IndexedDB/browser tests; it must not modify the current `notes` records.


### 38a. Isolated remote Inbox repository — implementation pending Machine 2 verification

Implemented on `main`:

- Added `local/sharedNotesInboxRepository.ts`. It validates Pull page schema, workspace binding, change IDs/cursors, note IDs, server versions and operation/tombstone consistency. It treats the per-change cursor and page-level next cursor as distinct opaque values, matching the Hub implementation.
- `applyPullPage()` writes only to remote projection overrides, Inbox page receipts and active snapshot cursor metadata. It does not open or write the editable `notes` store.
- Remote overrides are scoped to the active snapshot generation. Effective remote reads prefer the override and otherwise read the immutable staged snapshot item. Tombstones remain remote records.
- Each Pull page's remote overrides, idempotency receipt and next cursor commit in one IndexedDB transaction. Identical replay is a no-op; changed replay, out-of-position cursor, version regression and equal-version/different-content fail closed.
- Added IndexedDB v4 stores `remoteProjectionOverrides` and `inboxPageReceipts`. Both the local-note and resync repositories open the same v4 schema; the migration leaves existing note records and image Blobs unchanged.
- Added six unit tests for Pull boundary validation.
- Extended the native Chromium harness to exercise v2→v4 migration, remote snapshot tombstone visibility, incremental Pull projection, identical and changed replay, stale-version rejection, cursor rollback on rejected input, and preservation of the local note/image Blob.

Files changed:
- `src/features/shared-notes/local/sharedNotesInboxRepository.ts` (new)
- `src/features/shared-notes/local/sharedNotesInboxRepository.test.ts` (new)
- `src/features/shared-notes/local/sharedNotesRepository.ts` (v4 migration)
- `src/features/shared-notes/local/sharedNotesResyncRepository.ts` (v4 migration)
- `tools/shared-notes/verify-resync-indexeddb-browser.ts` (native browser coverage)

Verification is pending Machine 2. Run the focused Inbox unit test, the native IndexedDB browser harness and the production build before marking this slice complete. The repository intentionally does not reconcile remote projections into editable notes, does not add Outbox or conflict stores, and does not activate a Sync Agent. No Hub request, endpoint flag, deployment or real-data path is involved.


## 38b. Explicit local-note association and Outbox — implementation slice

Design and implementation boundary:

1. Existing notes remain local-only after the v5 IndexedDB migration. No workspace association is inferred from note IDs, timestamps, title/content similarity or the active remote snapshot.
2. A dedicated explicit association action links one local note to one workspace. It creates a CREATE operation draft using the existing note UUID as the remote note UUID; only title and text content are included. Images remain local-only.
3. For an associated note, every logical text mutation and soft-delete/restore mutation writes the updated note and its Outbox draft in one IndexedDB readwrite transaction spanning `notes`, `noteSyncMetadata` and `syncOutbox`.
4. Image add/remove operations do not create remote operations because image Blobs are local-only and are not part of the wire note contract.
5. Outbox operation IDs and payloads are immutable. Per-note local sequence preserves order; later operations are based on the expected version after preceding queued operations. A future sender must stop at the first non-terminal operation and never send later operations past a conflict/rejection.
6. The local draft does not contain a device ID. A future authenticated Push adapter binds the approved device ID when building the wire request.
7. No Push sender, Sync Agent, Hub request, endpoint flag, deployment, device credential, E2EE implementation or real-data support is introduced.

Implementation is staged:
- 38b.1: versioned stores and repository-level explicit association/atomic mutation/outbox operations.
- 38b.2: native Chromium IndexedDB tests for migration preservation, local-only isolation, atomic rollback, operation order/base versions, image exclusion and replay-safe immutable IDs.
- 38b.3: user verification on Machine 2, then record evidence. Only after this may the reconciliation planner be designed.

The Outbox remains dormant. This slice creates durable local intent only; it does not transmit any note data.


### 38b.1. Local association and Outbox repository — Machine 2 verification passed

Implemented on `main`:

- IndexedDB schema v5 adds `noteSyncMetadata` (keyed by local note ID) and `syncOutbox` (keyed by operation ID). A unique compound index `byNoteSequence` prevents two Outbox operations from claiming the same per-note local sequence.
- All three repositories that can open the shared database (local notes, resync, Inbox) use schema version 5 and create the same stores/index during upgrade.
- `SharedNotesRepository.associateWithWorkspace(noteId, workspaceId)` is an explicit action. It requires valid UUIDv4 workspace/note IDs, an existing active unassociated note, then atomically writes association metadata and a CREATE operation draft. Existing local notes are not auto-associated.
- The CREATE draft carries only note title/content; image Blobs are excluded. The local note UUID is the remote note UUID for this explicit association.
- Text updates and soft-delete/restore mutations on associated notes write the local note, immutable Outbox operation and incremented per-note sequence/base-version metadata in one IndexedDB transaction. Local image add/remove does not enqueue an operation.
- `getNoteSyncMetadata` and `listOutbox` expose read-only local inspection. No API to send, acknowledge, delete or mutate Outbox records is added.
- The UUID fallback now produces RFC 4122 UUIDv4 formatting. Deleted notes must be restored before explicit association.

The Chromium harness now exercises v2→v5 migration, legacy local-only isolation, explicit CREATE association, duplicate association rejection, CREATE/UPDATE/DELETE/RESTORE sequence and base-version progression, image exclusion, and transaction rollback when the Outbox unique index rejects both an association write and a local text mutation (verifying the note and sequence metadata remain unchanged).

Machine 2 verification supplied by the user: SHARED_NOTES_RESYNC_INDEXEDDB_BROWSER=PASS; all 28 result flags were true, including v2→v5 migration, legacy local-only isolation, explicit association, operation ordering/base versions, image exclusion, unique sequence index and both association/mutation rollback checks. The user also confirmed the focused Inbox/Resync unit tests passed 12/12 and the TypeScript/Vite production build completed successfully (large-chunk warning only). The earlier full Vitest run was 609 files / 1,853 tests passed with 2 skipped; the 10 discovered failures were third-party officecrypto-tool Jest tests incorrectly included by Vitest and were excluded by the subsequent test configuration, after which the full suite passed.

38b.1 is complete for the local synthetic IndexedDB boundary only. Do not enable a sender, Sync Agent, Hub request, endpoint flag, deployment or real-data path.


## 38c. Reconciliation Planner — design only, implementation not yet started

Purpose: decide whether a local editable note can safely adopt a newer remote note projection, must remain pending, or needs explicit conflict resolution. The planner is a pure decision function; it must not mutate IndexedDB, enqueue network work, discard content or merge images.

Inputs:
- Local note (title/content plus its local images and deleted state).
- Explicit local association metadata (workspace ID, remote note ID, acknowledged server version and acknowledged text baseline).
- Ordered Outbox operations for that note, including terminal/pending status.
- Current Inbox remote projection (server version, title/content and tombstone).
- Any unresolved conflict marker for the note.

Required metadata refinement before automatic fast-forward: persist the last acknowledged server title/content baseline alongside its server version. Without this baseline, the client cannot prove that the editable local text still represents the last acknowledged state. The baseline is text-only; images remain local.

Deterministic planner outcomes:
1. LOCAL_ONLY: no explicit association. Never infer association from IDs or matching content.
2. REMOTE_UNBOUND: remote projection exists but there is no explicit local note association. Do not create or overwrite an editable local note automatically.
3. NO_CHANGE: local acknowledged server version and remote version match, text baseline agrees, and no conflict exists.
4. FAST_FORWARD: association is valid, remote version is newer, local text exactly matches the last acknowledged baseline, there are no pending/non-terminal Outbox operations and no unresolved conflict. Update only title/content and remote sync metadata; preserve local image Blobs and local-only fields.
5. LOCAL_PENDING: one or more local Outbox operations are not durably terminal. Preserve the editable local note and remote projection separately; do not apply remote text.
6. CONFLICT_REQUIRED: local text differs from its acknowledged baseline while remote also advanced, server version regressed, equal server versions carry different text, or a prior conflict remains unresolved. Preserve both candidates and block later operations for that note.
7. REMOTE_TOMBSTONE: remote deletion is a remote state, not permission to erase the local note. If local edits are pending or diverged, require explicit conflict resolution; otherwise surface a remote-deleted state and retain local content until an explicit user decision.
8. REMOTE_MISSING: a note previously associated with a workspace is absent from a completed snapshot. Absence alone never deletes the local note; surface an integrity/reconciliation issue.

Safety invariants:
- Never Last Write Wins, automatic rebase, silent merge, or physical deletion.
- A remote fast-forward is permitted only with a proven clean local baseline and no pending operation/conflict.
- Every fast-forward later must update editable text, acknowledged baseline/version and Inbox generation in one IndexedDB transaction; preserve image Blobs.
- Conflict creation must atomically preserve local candidate, remote candidate, reason and server version; it must block subsequent Push for that note.
- Accepted/duplicate Push acknowledgements must atomically advance acknowledged baseline/version and retire only the exact acknowledged Outbox operation. Conflict/rejected outcomes remain durable.
- A Pull page cursor/receipt and remote projection update remain one transaction; planner execution must not weaken that boundary.
- Planner output must be exhaustively tested as a pure function before any application/writer is implemented.

Implementation sequence after design review:
- 38c.1 add acknowledged baseline metadata and pure planner types/function with table-driven tests only.
- 38c.2 add durable conflict repository and tests; no automatic merge writer yet.
- 38c.3 add explicit fast-forward application transaction, only after planner/conflict tests pass.
- 38d later: durable per-operation Push acknowledgement and Outbox retirement semantics.
No Sync Agent, HTTP sender, endpoint activation, deployment, real data or Hub credentials are authorized by this plan.


### 38c.1. Pure reconciliation planner — Machine 2 verification passed

Implemented on main:
- Added pure `planNoteReconciliation()` and typed decisions for LOCAL_ONLY, REMOTE_UNBOUND, NO_CHANGE, FAST_FORWARD, LOCAL_PENDING, CONFLICT_REQUIRED, REMOTE_TOMBSTONE and REMOTE_MISSING.
- The planner checks explicit note/workspace association, ordered pending Outbox operations, acknowledged server version and text baseline, remote snapshot version/content/tombstone and unresolved conflict state.
- Added `acknowledgedBaseline` to local note sync metadata; new associations initialize it to null. It must be populated only by a future durable accepted/duplicate Push acknowledgement, never inferred from current local text.
- Added 15 table-style unit tests for safe fast-forward, local-only isolation, pending operations, divergent local edits, missing baseline, unresolved conflict, version regression/equality mismatch, tombstone and completed/incomplete snapshot absence.
- The planner is decision-only: no IndexedDB writer, note mutation, Outbox mutation, HTTP sender or conflict auto-resolution is included.

Machine 2 verification supplied by the user: planner 15/15, Inbox 6/6, Resync 6/6 (27/27 focused tests total); native Chromium IndexedDB harness PASS with all 28 result flags true; TypeScript and Vite production build succeeded. Vite emitted only the existing large-chunk warning (>500 KB). No network sync or real-data path was enabled.


### 38c.2. Durable conflict repository — implementation pending review

Design boundary:
- A conflict is a durable record keyed by a new conflict UUID and uniquely associated with workspace + remote note ID + unresolved state. Multiple historical resolved conflicts may be retained; at most one unresolved conflict per note/workspace.
- Preserve both candidates independently: local candidate (title/content/deletedAt/local note ID/local sequence) and remote candidate (full validated remote note snapshot/server version). Keep local images only in the editable local note; never copy image Blobs into the conflict record or Hub payload.
- Store a reason code, detected time, remote version, acknowledged baseline version, and references to blocking Outbox operation IDs. Conflict records are local-only IndexedDB data.
- Creating a conflict must be idempotent for the same workspace/note/reason/remote version/local sequence fingerprint. A changed candidate must not silently overwrite an existing unresolved conflict; return a conflict-state error and preserve the previous record until explicit review.
- Conflict creation and the local sync metadata conflict marker must be committed in one IndexedDB readwrite transaction. A failed write leaves neither half committed. The planner must see unresolved conflict state and block fast-forward / later Push.
- Resolution is not implemented in this slice. No “keep local”, “accept remote”, manual merge, rebase, Outbox retirement or editable-note mutation API is exposed yet.
- The repository must validate UUIDs, workspace/note binding, server version, reason enum, payload bounds and exact schema. No generic object spreading of untrusted data into stored records.

Implementation and tests must cover v5→v6 migration without touching notes/Blobs/Inbox/Outbox, uniqueness of unresolved conflict, idempotent duplicate create, changed candidate rejection, transaction rollback, and query/list of unresolved records. No Sync Agent, sender, endpoint activation, deployment or real-data support.


### 38c.2. Durable local conflict repository — implementation pending Machine 2 verification

Implemented on `main`:
- IndexedDB schema v6 adds `syncConflicts`; all repositories that open the shared database (notes, Inbox, Resync, Conflict) use the same version and create the same conflict store/indexes.
- `noteSyncMetadata` now carries `unresolvedConflictId`; new explicit associations initialize it to null. The pure planner blocks when either its explicit conflict input or this durable marker indicates an unresolved conflict.
- `SharedNotesConflictRepository.createConflict()` validates workspace/note association, UUIDs, remote snapshot binding/version, reason code, text bounds and blocking operation IDs.
- A conflict record preserves local text/deleted-state candidate and full remote snapshot separately, plus reason, versions, local sequence, blocking operation IDs, timestamp and deterministic fingerprint. Local image Blobs are deliberately excluded.
- Conflict record insertion and `unresolvedConflictId` update occur in one IndexedDB readwrite transaction. Identical retry is idempotent; a different candidate cannot overwrite an unresolved conflict. Read APIs expose one unresolved conflict or the unresolved workspace list.
- No resolution API, editable-note writer, Outbox retirement, Push sender or automatic merge is included.
- Added repository tests for candidate preservation, idempotent replay, changed-candidate rejection and input validation. Browser harness now asserts v2→v6 migration and presence of the conflict store.

Machine 2 verification is pending. Run conflict repository tests, planner/Inbox/Resync tests, browser harness and build. No Sync Agent, network sender, endpoint activation, deployment or real-data path.


### 38c.2 verification adjustment — conflict persistence moved to real-browser IndexedDB harness

Machine 2 initially reported two verification setup defects:
- The new Vitest file imported `fake-indexeddb`, which is not a project dependency. Rather than adding a new test-only package and lockfile churn, that test file was removed; actual IndexedDB persistence behavior is now exercised in the existing Playwright Chromium harness using the browser's native IndexedDB implementation.
- The harness assertion still referenced `migrationV2ToV5` although its result key had advanced to `migrationV2ToV6`; corrected.

The browser harness now additionally verifies separate local/remote candidates, image exclusion, identical retry idempotency, changed-candidate rejection, durable unresolved marker and unresolved workspace query. This is the intended verification path; there is no `sharedNotesConflictRepository.test.ts` Vitest file in this slice.

Machine 2 must pull the latest main and rerun the three remaining focused unit suites (planner, Inbox, Resync), browser harness and build before 38c.2 can be marked verified. No dependency was added.


#### 38c.2 Machine 2 verification — PASS

Machine 2 pulled the corrected browser-based verification commit and reported:
- Focused unit suites: 3 files passed, 27/27 tests (Reconciliation Planner 15, Inbox 6, Resync 6).
- Native Chromium IndexedDB harness: `SHARED_NOTES_RESYNC_INDEXEDDB_BROWSER=PASS`; all 34 reported assertions were true, including v2→v6 migration, conflict candidate separation, local image exclusion, idempotent identical retry, rejection of changed candidate, durable unresolved marker/query, plus the existing association/Outbox, resync, restart, Inbox and local-data-preservation checks.
- `npm run build`: TypeScript and Vite build completed successfully. Vite emitted only the existing large-chunk warning (>500 kB); no build error was reported.

38c.2 is verified for local persistence and browser behavior on Machine 2. This does not implement conflict resolution, automatic merge, Push sender/acknowledgment, Sync Agent, network synchronization, production deployment or real-data operation.


## 38d. Explicit conflict resolution workflow

### 38d.1 Local resolution transaction and review UI — verified on Machine 2

Implemented directly on main:

- IndexedDB schema v7 adds syncOutboxSupersessions; all repositories that open the shared database use the same v7 schema and create this store during migration. Existing notes, images, Inbox, Resync, conflicts and Outbox records are retained.
- SharedNotesRepository.listSendableOutbox() returns only operations not superseded by a resolution and excludes notes with an unresolved conflict marker. The existing listOutbox() remains an audit view of immutable records.
- Local text/delete/restore mutation is rejected while a note has an unresolved conflict. Image-only local changes remain permitted and do not enqueue remote operations.
- SharedNotesConflictRepository.resolveConflict() implements KEEP_LOCAL, ACCEPT_REMOTE and MANUAL_MERGE in one IndexedDB transaction across notes, conflict records, sync metadata, Outbox and supersession ledger.
- The transaction validates that the current local candidate/sequence, association marker and exact active blocking Outbox IDs still match the conflict evidence. It refuses stale or replayed resolutions.
- Existing Outbox drafts are never modified or deleted. The supersession ledger marks only the exact blocking operation IDs. New operations use fresh UUIDs, ordered local sequences and base versions starting from the remote server version.
- Tombstone-aware operation chains are generated: RESTORE before editing a remote tombstone; RESTORE→UPDATE→DELETE when retaining a deleted result whose text differs from a remote tombstone; UPDATE before DELETE when deleting an active remote note.
- ACCEPT_REMOTE updates only local title/content/deleted state and the acknowledged remote baseline/version, preserving the local images array. KEEP_LOCAL and MANUAL_MERGE preserve the selected local text and enqueue the necessary fresh operation sequence.
- Added SharedNotesConflictReview UI to compare local and Hub candidates and explicitly choose local, remote or manually merged title/content. The manual merge keeps the local candidate's active/deleted state. The unresolved list is visible in Ghi Chú Chung.
- Added a UI interaction test and extended the native Chromium IndexedDB harness for v2→v7 migration, unresolved mutation/send blocking, KEEP_LOCAL rebase, ACCEPT_REMOTE with image preservation, MANUAL_MERGE against a remote tombstone, and rejection of duplicate resolution.

Machine 2 verification is pending. Run the focused Shared Notes tests, native Chromium harness and production build. No sender, Sync Agent, Hub request, endpoint activation, deployment, E2EE or real-data path is included.


### 38d.2 Machine 2 verification evidence

User supplied Machine 2 verification on 2026-11-19:

- Focused Vitest run: 4 files passed, 34/34 tests passed (SharedNotesFeature, reconciliation planner, Inbox repository and Resync repository).
- Native Chromium IndexedDB harness: `SHARED_NOTES_RESYNC_INDEXEDDB_BROWSER=PASS`; all 38 result flags true, including v2→v7 migration, unresolved conflict mutation/send blocking, KEEP_LOCAL rebase, ACCEPT_REMOTE image preservation, MANUAL_MERGE RESTORE→UPDATE against a remote tombstone, and duplicate-resolution rejection.
- Production build: TypeScript project build and Vite production build completed successfully. Vite emitted only the existing >500 kB chunk-size advisory; no compilation/build failure.

Section 38d.1 is verified on Machine 2. This does not enable network synchronization or change the synthetic-only/endpoint-disabled deployment boundary.


## 39. Durable client Push acknowledgement repository

### 39.1 Local acknowledgement boundary — verified on Machine 2

Implemented directly on main:

- IndexedDB schema v8 adds `syncPushReceipts`; all repositories opening the shared database use the same v8 schema and create the receipt store during migration.
- New `SharedNotesPushAckRepository` accepts only strict `accepted` or `duplicate` outcomes. It rejects unknown fields, malformed IDs, invalid versions/cursors, duplicate operation IDs, and more than one new acknowledgement for the same note in a batch.
- Only the earliest non-superseded Outbox operation for each note can be acknowledged. It verifies workspace/note association, no unresolved conflict, current baseVersion and exact next serverVersion.
- In one IndexedDB transaction, it updates the acknowledged baseline and serverVersion, deletes only the exact acknowledged Outbox operation, and writes an immutable replay receipt. The editable note and image Blobs are not touched.
- Identical acknowledgement replay is a no-op. A changed replay, late acknowledgement for a superseded operation, missing Outbox operation, or out-of-order acknowledgement fails closed.
- Native Chromium harness covers v2→v8 migration, accepted CREATE, duplicate UPDATE, DELETE/RESTORE tombstone progression, baseline progression, receipt replay after repository close/reopen, accepted↔duplicate replay equivalence, changed replay rejection, out-of-order rejection, superseded-operation rejection and Outbox draining in version order.

Machine 2 verification is pending. This is not a sender or Sync Agent: no HTTP, request signing, retries, Hub endpoint activation, deployment, E2EE or real data are enabled.


### 39.2 Machine 2 verification evidence

User supplied Machine 2 verification on 2026-11-19:

- Focused Vitest run: 4 files passed, 34/34 tests passed.
- Native Chromium IndexedDB harness: `SHARED_NOTES_RESYNC_INDEXEDDB_BROWSER=PASS`; all 48 result flags true. This includes v2→v8 migration; accepted CREATE and duplicate UPDATE; DELETE/RESTORE tombstone baseline progression; acknowledgement receipt persistence across repository close/reopen; accepted↔duplicate replay equivalence; changed replay, out-of-order and superseded-operation rejection; and all previously verified conflict, Outbox, Inbox, resync, image-preservation and restart-resume invariants.
- Production build: TypeScript project build and Vite production build completed successfully. Only the Vite >500 kB chunk-size advisory remains.

The client acknowledgement persistence boundary is verified. No HTTP sender, Sync Agent, network synchronization, endpoint activation, deployment or real-data Pilot is enabled by this verification.


## 40. Local device signing-key persistence

### 40.1 ECDSA signing-key repository — implementation pending Machine 2 verification

Implemented directly on main:

- Added `SharedNotesDeviceKeyRepository` and IndexedDB schema v9 store `deviceKeys`; all existing shared-note repositories that open the common database use schema v9 and create this store during upgrade.
- Generates an ECDSA P-256/SHA-256 signing key pair using Web Crypto with a non-extractable private `CryptoKey`. Only the public JWK is exported; private key bytes are never exported.
- Stores the private CryptoKey via IndexedDB structured clone. The repository signs canonical request strings and can verify signatures against the stored public JWK; tampered input must fail verification.
- Key creation is outside the IndexedDB transaction, then a serialized readwrite transaction selects the first persisted candidate so competing tabs do not overwrite an existing device signing key.
- Browser harness covers v2→v9 migration, non-extractability, 64-byte P1363 signature, valid/tampered verification, and signing again after repository close/reopen.

This is only local signing-key persistence. It does not implement ECDH keys, DEK/E2EE, device enrollment/pairing, device ID assignment, key recovery, HTTP challenge exchange, network transmission or a Sync Agent. Machine 2 verification is pending.

### 40.2 Machine 2 verification evidence

User supplied Machine 2 verification on 2026-11-19:
- Native Chromium IndexedDB harness: `SHARED_NOTES_RESYNC_INDEXEDDB_BROWSER=PASS`; all 50 result flags true, including v2→v9 migration, private-key non-extractability, ECDSA sign/verify, tampered-request rejection and key persistence across repository restart, plus the existing Push ACK, conflict, Outbox, Inbox, resync and image-preservation checks.
- Production build: TypeScript project build and Vite production build completed successfully after the Web Crypto `BufferSource` ownership fix. Only the existing >500 kB chunk-size advisory remains.
- The preceding focused unit run was 34/34 across four files and remained green.

The local device signing-key repository is verified on Machine 2. No device enrollment/pairing, challenge exchange, HTTP transport, Sync Agent, ECDH/DEK, E2EE, endpoint activation, deployment or real-data synchronization is enabled.

### 40.3 Stable local Device Identity — implementation pending Machine 2 verification

Implemented on main:
- Extended the existing `deviceKeys` store without a database-version bump; no new store or migration is required.
- `getOrCreateLocalIdentity()` creates one cryptographically random local installation UUID and binds it to the persisted signing-key ID in a serialized IndexedDB readwrite transaction.
- The record is explicitly marked `enrollmentState: "unpaired"`. It is a local installation identifier, not a Hub-issued `deviceId`, and cannot be used to request a challenge or authorize a sync request.
- Repeated calls return the same identity. If the stored identity references a different signing key, the repository fails closed instead of silently rebinding it.
- `getLocalIdentity()` validates and reads the persisted identity. Browser harness covers stable repeat calls, key binding, unpaired state and persistence across repository restart.

Machine 2 verification is pending. This slice deliberately does not create or assign a Hub device ID, register a public key, pair devices, request challenges, perform HTTP, or start a Sync Agent. Challenge requests require a separately approved Hub device identity; the current Worker challenge endpoint remains disabled by default.

### 40.4 Machine 2 verification evidence for 40.3

User supplied Machine 2 verification on 2026-11-19:

- Native Chromium IndexedDB harness: `SHARED_NOTES_RESYNC_INDEXEDDB_BROWSER=PASS`; all 55 reported result flags true, including stable local identity creation, binding to the persisted signing key, explicit unpaired state and persistence across repository restart, alongside all previously covered signing-key, Push ACK, conflict resolution, Outbox, Inbox, resync, restart and local image-preservation checks.
- Focused unit run: 3 files passed, 27/27 tests (Reconciliation Planner 15, Inbox repository 6, Resync repository 6).
- Production build: TypeScript project build and Vite production build completed successfully. Vite emitted chunk-size advisories for bundles over 500 kB; no build failure was reported.
- `git pull --ff-only origin main` fast-forwarded successfully to the implementation and test commits.

Stable local Device Identity (40.3) is verified on Machine 2. It remains a local installation identity only and explicitly unpaired. No Hub-issued device ID, public-key registration, pairing, challenge exchange, HTTP transport, Sync Agent, ECDH/DEK, E2EE, endpoint activation, deployment or real-data synchronization is enabled.

### 40.5 Signed challenge/protected-request builder — implementation pending Machine 2 verification

Implemented on main:

- Added a client-side request builder that creates the exact v1 challenge request payload from a Hub-issued approved `deviceId`, the intended Push/Pull method and path/query, and the exact raw protected-request body bytes.
- The challenge payload's `bodySha256` is computed from those exact bytes. Push and Pull targets are restricted to the documented endpoints; Pull must have an empty body and the body limit is 256 KiB.
- Added a protected-request header builder that accepts a previously issued challenge, checks its UUID/nonce/expiry fields, recomputes the raw-body digest, canonicalizes the method/path/query/timestamp/challenge/nonce/body hash, and signs through an injected local signer.
- The builder requires a 64-byte P1363 signature and emits only the five documented authentication headers. It does not call `fetch`, obtain a challenge, persist a Hub device ID, or transmit data.
- The input is explicitly a Hub-issued device ID; the local installation identity from 40.3 is not accepted as a substitute. No pairing/enrollment flow is present.
- Added unit tests for challenge payload construction, empty-body Pull hashing, canonical signing/header output, query binding, invalid local-only IDs/targets, expiry and malformed signature rejection.

Machine 2 verification is pending. This is request construction only: no challenge HTTP request, protected Push/Pull transport, Sync Agent, endpoint activation, deployment, E2EE or real-data synchronization is enabled.

#### 40.5.1 Cross-realm byte-array validation correction

Machine 2's first focused run reported 2 failures in the new builder tests: the runtime `instanceof Uint8Array` check rejected the `TextEncoder` output in the Vitest environment, while the other 13 tests passed. The production build succeeded. Replaced the realm-sensitive check with the built-in typed-array brand check `Object.prototype.toString.call(body) === "[object Uint8Array]"`; the 256 KiB bound and GET-empty-body rule are unchanged. Fix commit: `90792e11579f87b2b2d18a2ad5cff485ff4b0413`. Machine 2 rerun is pending; 40.5 remains unverified until the focused tests pass.

#### 40.5.2 Machine 2 verification

User supplied Machine 2 rerun on 2026-11-19 after the cross-realm Uint8Array fix:

- Focused Vitest run: 2 files passed, 15/15 tests (signed request builder 6; canonical request 9).
- TypeScript project build and Vite production build completed successfully.
- Vite emitted only the existing large-chunk advisory for bundles over 500 kB; no build failure was reported.

The signed challenge/protected-request builder is verified at the unit/build level. It remains a pure request-construction layer: no network request, pairing, enrollment, endpoint activation, deployment, Sync Agent or real-data sync has been enabled.

## 40.6 Device bootstrap, pairing and administrator approval protocol — design completed

Added [SHARED_NOTES_DEVICE_ENROLLMENT_PROTOCOL.md](./SHARED_NOTES_DEVICE_ENROLLMENT_PROTOCOL.md) and linked it from the API contract. The design defines:

- One-time out-of-band bootstrap capability and atomic creation of the sole workspace plus the first approved administrator.
- Explicit separation of local installation ID and Hub-issued device ID.
- Separate signing and ECDH public keys, strict P-256 JWK validation, proof-of-possession and a canonical device fingerprint.
- Client-generated 32-byte pairing code; Hub stores only its SHA-256 hash. Hub-issued pairing nonce, 10-minute expiry, one-time claim and idempotent request retry.
- Pending device state cannot request a challenge or use Push/Pull. Approval requires an already-approved administrator and manual full-fingerprint comparison across both machines.
- Both approved Pilot devices become equal administrators. At most two devices may be approved simultaneously; third-device enrollment is blocked pending a separate owner decision.
- Explicit local/Hub state machines, authorization matrix, reject/cancel/expiry behavior, revocation and replacement-device rules.
- Proposed D1 persistence additions and endpoint request/response boundaries, without editing the existing initial migration.

Design review findings and implementation gates:
- The current client persists only a signing key and an `unpaired` local identity. ECDH key persistence and a validated local identity-state migration are prerequisites.
- The current D1 `devices` schema expects signing and ECDH public JWKs, but has no bootstrap-token or pairing-session tables. A new numbered migration is required; do not rewrite migration 0001.
- Enrollment endpoints do not exist. Worker challenge and Push/Pull routes remain gated off; no new route or environment flag was added.
- Bootstrap capability provisioning remains a separately controlled operator prerequisite. No real code, secret or Cloudflare resource was created.
- Edge/IP rate limiting, body limits, reviewed CORS/origin policy, D1 concurrency proofs, fingerprint UI and security review are required before any endpoint can be enabled.

No source code, database migration, secret, Cloudflare resource, deployment, network request, Sync Agent, E2EE implementation or real-data path was added in this design slice. Next implementation slice should be the isolated ECDH key repository and cross-browser persistence tests, not the enrollment HTTP handlers.

### 40.6.1 Separate ECDH key repository — implementation pending Machine 2 verification

Implemented locally on `main`:
- Extended the existing IndexedDB `deviceKeys` store without a database-version bump.
- Added a separate ECDH P-256 key pair with a non-extractable private `CryptoKey`; its public JWK and key ID are stored separately from the ECDSA signing key.
- Key creation occurs outside the IndexedDB transaction, then a serialized readwrite transaction selects the first persisted candidate so competing tabs do not replace the key.
- Added strict ECDH public-JWK validation, rejecting private/unknown members and malformed P-256 coordinates.
- Added `deriveWrappingKey()`: ECDH shared bits are imported as HKDF-SHA-256 material, a non-extractable AES-256-GCM key is derived with caller-supplied 32-byte salt and versioned context, and the temporary shared-byte buffer is cleared. No raw shared secret or DEK is returned or persisted.
- Extended the native Chromium IndexedDB harness to verify non-extractability, separation from the signing key, peer ECDH/HKDF interoperability using a synthetic test payload, rejection of malformed/unknown JWK fields, and persistence across repository restart.

Machine 2 verification is pending. This is cryptographic storage/derivation groundwork only. It does not create a workspace DEK, encrypt notes, create key envelopes, enroll a device, call the network, or enable any Hub endpoint. Local identity remains explicitly `unpaired`; binding both key IDs into an enrollment identity requires a later validated local-identity schema migration.

#### 40.6.2 Machine 2 verification pending

The ECDH key repository and Chromium harness are committed on `main`, including strict public-JWK member validation and the HKDF context newline-validation correction. No local test runner was available in this GitHub-only implementation session, so the code is not marked verified.

Machine 2 verification commands:

```powershell
git pull --ff-only origin main

npm run test:shared-notes-resync:browser

npx vitest run src/features/shared-notes/sync/security/canonicalRequest.test.ts src/features/shared-notes/sync/security/signedRequestBuilder.test.ts src/features/shared-notes/local/sharedNotesReconciliationPlanner.test.ts src/features/shared-notes/local/sharedNotesInboxRepository.test.ts src/features/shared-notes/local/sharedNotesResyncRepository.test.ts

npm run build
```

Expected browser harness additions: `ecdhPrivateKeyNonExtractable`, `ecdhKeyAgreementWithPeerSucceeds`, `ecdhKeyPersistsAcrossRepositoryRestart`, `ecdhRejectsMalformedPublicKey`, `ecdhRejectsUnknownJwkMembers`, and `ecdhKeySeparateFromSigningKey`, all true. The harness also retains all previously verified IndexedDB, conflict, Outbox, Inbox, resync, signing-key and local identity checks.

Do not proceed to enrollment HTTP handlers until Machine 2 verification passes. Even after this slice passes, there is still no workspace DEK, note encryption, key envelope, device pairing, Sync Agent, endpoint activation, deployment or real-data sync.

#### 40.6.3 Browser harness serialization fix — pending rerun

Machine 2 reported the browser harness failed before executing its IndexedDB assertions with `ReferenceError: __name is not defined` inside the serialized `page.evaluate` callback. The five focused Vitest files passed (42/42), and TypeScript/Vite build completed; neither result proves the browser ECDH checks.

Root cause: tsx/esbuild preserves inferred function names by emitting a `__name(...)` helper around the callback source. Playwright serializes that transformed callback and evaluates it in the Chromium page realm, where the helper was not defined.

Fix committed: the harness now installs a minimal identity implementation for `globalThis.__name` via Playwright's string-form `addInitScript` before navigation. This supports the transformed callback and cleanup callback without changing application code or crypto behavior.

Machine 2 must rerun:

```powershell
git pull --ff-only origin main
npm run test:shared-notes-resync:browser
```

If the browser harness passes, retain the already-observed 42/42 focused Vitest and successful build evidence. If it fails at a later assertion, diagnose that separately; do not mark ECDH persistence verified until all ECDH flags are true.

#### 40.6.4 Machine 2 verification passed

Machine 2 pulled commit `1dad0768a` and reran `npm run test:shared-notes-resync:browser`. User-provided output: `SHARED_NOTES_RESYNC_INDEXEDDB_BROWSER=PASS`.

All six ECDH-specific assertions passed:
- `ecdhPrivateKeyNonExtractable`
- `ecdhKeyAgreementWithPeerSucceeds`
- `ecdhKeyPersistsAcrossRepositoryRestart`
- `ecdhRejectsMalformedPublicKey`
- `ecdhRejectsUnknownJwkMembers`
- `ecdhKeySeparateFromSigningKey`

The same run also passed the existing IndexedDB v2→v9 migration, signing-key, local identity, Outbox/ACK, conflict, association, Inbox and resync regression assertions. Earlier in this verification cycle, Machine 2 reported 42/42 focused Vitest tests passing and a successful TypeScript/Vite build. The initial browser failure was isolated to the Playwright callback's missing esbuild `__name` helper; after the harness-only fix, the full browser harness passed.

Status: separate local ECDH key persistence and peer ECDH/HKDF interoperability are verified on Machine 2. This does not establish an audited key-wrapping protocol, create or store a workspace DEK, encrypt notes, implement key envelopes or device pairing, enable any Hub endpoint, deploy infrastructure, or authorize real-data synchronization. The local identity remains `unpaired`.

## 40.7 Versioned Local Device Identity and enrollment-state persistence — implementation pending Machine 2 verification

Implemented directly on `main`:

### Identity schema v2 and migration
- `LocalDeviceIdentity` schema v2 binds one stable local installation UUID to both independent key IDs: `signingKeyId` (ECDSA) and `ecdhKeyId` (ECDH).
- Adds validated local metadata: `enrollmentState` (`unpaired | pending | approved | revoked`), nullable `hubDeviceId` and `workspaceId`, plus `updatedAt`.
- Existing schema v1 identity records are migrated in place. The migration preserves `localDeviceId`, `signingKeyId` and `createdAt`; it safely ensures an ECDH key exists, binds its key ID and initializes the state as `unpaired`.
- No IndexedDB database-version bump or object-store change is required; the migration is a versioned record-shape migration inside the existing `deviceKeys` store.
- Malformed legacy records, missing/mismatched signing keys, invalid current records, missing ECDH keys and key-ID drift fail closed. Reads and state transitions validate both persisted key references.
- Concurrent legacy migration is guarded by a readwrite transaction and verifies the same local ID and both key IDs before accepting another tab's completed migration.

### Local state machine
- Allowed transitions: `unpaired → pending → approved → revoked`; `pending → unpaired` supports cancellation/rejection/expiry. Revoked identity is terminal.
- Direct `unpaired → approved`, arbitrary transitions and reactivation from `revoked` are rejected.
- Pending/approved/revoked states require valid Hub device and workspace UUIDs; unpaired requires both to be null.
- Repository methods persist local state only. They do not verify Hub signatures and are not an authorization boundary. The local receipt-acceptance orchestration is implemented in 40.13; the Worker remains authoritative for all protected requests and no Hub enrollment transport is enabled.

### Browser harness additions
- Seed and migrate a schema v1 identity; verify stable local ID, signing key ID and creation timestamp survive, ECDH key ID is bound, and state remains unpaired.
- Verify current identity binds both key IDs and survives repository restart.
- Verify direct approval is rejected; pending cancellation resets to unpaired; pending→approved→revoked succeeds; revoked cannot be reactivated; state survives restart.
- Tamper with the stored ECDH key reference and verify identity read fails closed.
- Existing v2→v9 regression harness remains unchanged at the IndexedDB database-version level.

Machine 2 verification is pending. Run:

```powershell
git pull --ff-only origin main

npm run test:shared-notes-resync:browser

npx vitest run src/features/shared-notes/sync/security/canonicalRequest.test.ts src/features/shared-notes/sync/security/signedRequestBuilder.test.ts src/features/shared-notes/local/sharedNotesReconciliationPlanner.test.ts src/features/shared-notes/local/sharedNotesInboxRepository.test.ts src/features/shared-notes/local/sharedNotesResyncRepository.test.ts

npm run build
```

Expected new browser flags, all `true`:
- `localIdentityBoundToSigningAndEcdhKeys`
- `legacyIdentityV1MigratesWithoutChangingLocalId`
- `directApprovalFromUnpairedRejected`
- `pendingEnrollmentCancellationResetsToUnpaired`
- `enrollmentPendingToApprovedToRevoked`
- `revokedIdentityCannotBeReactivated`
- `enrollmentStatePersistsAcrossRepositoryRestart`
- `mismatchedIdentityKeyBindingRejected`

This slice does not implement bootstrap, pairing requests, Hub-issued IDs, fingerprint UI, signed enrollment receipts, ECDH key envelopes, workspace DEK, note encryption, Sync Agent, HTTP transport, endpoint activation, deployment or real-data synchronization. Local enrollment status is cached metadata only.


#### 40.7.1 Machine 2 verification passed

Machine 2 pulled the 40.7 implementation and supplied successful verification on 2026-11-19:

- Native Chromium IndexedDB harness: `SHARED_NOTES_RESYNC_INDEXEDDB_BROWSER=PASS`. All reported flags were true, including schema v1 identity migration without changing the local ID, binding to both signing and ECDH key IDs, the enrollment-state transition rules, cancellation, terminal revocation, restart persistence and rejection of mismatched key bindings. Existing signing/ECDH, Push ACK, conflict, Outbox, Inbox, resync and local-data-preservation assertions also remained green.
- Focused Vitest run: 5 files passed, 42/42 tests (signed request builder 6, canonical request 9, resync repository 6, reconciliation planner 15, Inbox repository 6).
- TypeScript project build and Vite production build completed successfully. Vite emitted the existing advisory for chunks larger than 500 kB; no build failure was reported.

Status: 40.7 versioned Local Device Identity and local enrollment-state persistence are verified on Machine 2. This is client-side persisted metadata, not proof of Hub enrollment or authorization. No bootstrap, pairing HTTP, Hub-issued identity, fingerprint UI, signed enrollment receipt, key envelope, workspace DEK, note encryption, Sync Agent, endpoint activation, deployment or real-data synchronization is enabled. The identity remains unpaired unless a future verified enrollment coordinator records a Hub-validated state.


## 40.8 Signed Hub enrollment receipt verification — implementation pending Machine 2 verification

Implemented on `main` as an isolated client-side verification primitive:

- Added `sync/security/enrollmentReceipt.ts` with strict v1 receipt schema validation and exact unknown-field rejection.
- Canonical receipt signing input is versioned and LF-delimited with no trailing newline. Verification uses ECDSA P-256/SHA-256 and requires a 64-byte P1363 signature encoded as 86-character unpadded base64url.
- Requires an independently trusted Hub public signing JWK. The verifier rejects private/unknown JWK members and does not fetch, discover or bootstrap its own trust anchor.
- Binds receipt device ID, workspace ID, signing key ID, ECDH key ID and expected fingerprint to the caller's already-persisted `pending` enrollment attempt. The expected fingerprint must have been independently computed from the local public keys; the receipt cannot supply its own comparison baseline.
- Enforces expiry, issue-time future skew (maximum five minutes), positive validity interval and maximum 15-minute receipt lifetime.
- Returns a typed verified receipt only after signature and binding checks. It performs no network request, IndexedDB write, state transition or authorization decision.
- Added unit tests for valid signature, changed fields, untrusted signer, device/key/fingerprint mismatch, expiry/future/overlong windows, unknown fields and malformed JWKs.
- Updated the normative enrollment protocol with the exact receipt fields, canonical signing string, pinned-key trust requirement, client acceptance checks and durable replay-ledger requirements.

Security boundary and remaining work:
- The Hub signing public key must be pinned/provisioned through a separately reviewed trust-anchor process; no key or secret was provisioned in this slice.
- Durable receipt replay ledger, enrollment coordinator and atomic verified-receipt + local-approved transition remain future work. Do not call `markEnrollmentApproved` from unverified response data.
- This verifier does not establish Hub-side approval policy correctness or current authorization; the Worker remains authoritative on every protected request.
- No enrollment endpoint, bootstrap, pairing transport, Hub signing-key provisioning, Sync Agent, endpoint activation, deployment, E2EE, workspace DEK or real-data synchronization was enabled.

Machine 2 verification is pending. Run:

```powershell
git pull --ff-only origin main
npx vitest run src/features/shared-notes/sync/security/enrollmentReceipt.test.ts
npm run build
```

Expected: all enrollment receipt unit tests pass and TypeScript/Vite build completes. Do not proceed to the durable coordinator or live enrollment endpoints until this slice is verified and the Hub trust-anchor lifecycle has been reviewed.


#### 40.8.1 Receipt validation hardening

Before Machine 2 verification, tightened the verifier to require canonical UTC RFC 3339 timestamps with exactly millisecond precision and a trailing `Z`, in addition to the expiry/skew/lifetime checks. The pending binding now includes the independently computed expected fingerprint, and the verifier rejects any Hub receipt whose fingerprint differs. Added a focused malformed-timestamp test. This remains a pure verifier; no state transition or replay ledger was added.


#### 40.8.2 Machine 2 first verification failure and correction

Machine 2 reported 4/6 receipt tests failing because the canonical timestamp booleans were referenced before being declared; the TypeScript build also identified the same missing declarations. One negative-state test fixture additionally conflicted with the intentionally narrow `PendingEnrollmentBinding` type at compile time. Fixed on `main` by defining both canonical timestamp checks before use and explicitly casting the deliberately invalid runtime fixture through `unknown` for the rejection test. No verifier acceptance rule was weakened. Awaiting Machine 2 rerun; 40.8 remains unverified.


#### 40.8.3 Machine 2 verification passed

Machine 2 pulled commit `bcb3b5847` and supplied successful verification on 2026-11-19:

- `enrollmentReceipt.test.ts`: 1 file passed, 6/6 tests.
- `npm run build`: TypeScript project build and Vite production build completed successfully (1,193 modules transformed).
- Vite emitted only the existing advisory for chunks larger than 500 kB; the build completed.

Status: 40.8 signed Hub enrollment receipt verification is verified on Machine 2 as a pure client-side validation primitive. The earlier 4/6 failure was corrected and the rerun is green.

This does not authorize live enrollment. The independently trusted Hub signing-key pin/provisioning process, durable replay ledger, enrollment coordinator, and atomic verified-receipt plus local-approved transition remain outstanding. No enrollment endpoint, pairing transport, endpoint activation, deployment, E2EE, workspace DEK or real-data synchronization is enabled.


## 40.9 Durable enrollment receipt replay protection — VERIFIED on Machine 2

Implemented on `main` using the existing IndexedDB v9 `deviceKeys` store; no database-version bump or new store is required.

### Implementation

- The 40.8 verifier now returns a frozen `VerifiedEnrollmentReceipt` carrying a SHA-256 digest over the canonical unsigned receipt, LF, and exact signature string. A module-private `WeakSet` marks the exact returned object as cryptographically verified; copied/fabricated structural objects do not carry this runtime proof.
- Added `getPendingEnrollmentBinding()`, which reads the persisted pending identity and both persisted public keys, then independently computes the device fingerprint.
- Defined Device Fingerprint v1 over the exact canonical signing and ECDH public JWK members (`kty, crv, x, y`), with a versioned LF-delimited input and lowercase SHA-256 hex output. No private key material is included.
- Added `acceptVerifiedEnrollmentReceipt()`:
  - Requires the exact in-memory verifier-produced object.
  - Revalidates local device/workspace/key IDs and independently recomputes the current public-key fingerprint.
  - Starts one IndexedDB readwrite transaction, rereads identity and key records, and checks their IDs/public JWKs have not changed since the fingerprint was calculated.
  - Enforces uniqueness of both receipt ID and request ID by scanning the existing ledger inside the serialized readwrite transaction.
  - Stores a durable immutable receipt record and changes `pending → approved` in the same transaction.
  - Identical accepted receipt replay returns the already-approved identity without another write; changed receipt content or ID collisions reject.
- Disabled direct `markEnrollmentApproved()`; it always rejects. A pending identity can only become approved through receipt acceptance.
- Extended the real Chromium IndexedDB harness with synthetic Hub signing keys/receipts only:
  - valid receipt acceptance;
  - direct and structurally forged approval rejection;
  - same receipt replay idempotency;
  - changed content under same receipt ID rejection;
  - forced receipt-ledger key collision proves receipt insertion and identity update roll back together;
  - durable receipt ledger survives repository restart;
  - existing cancellation and terminal revocation checks remain.
- Updated the enrollment protocol with the exact fingerprint canonicalization and replay/atomicity rules.

### Security boundaries

- The runtime proof prevents ordinary callers from fabricating a TypeScript-shaped receipt object inside the same running JS realm; it is not a defense against malicious same-origin script execution or a compromised browser profile.
- The local receipt ledger is not a substitute for Hub-side state. Worker authorization remains authoritative on every protected request.
- No Hub signing key was provisioned, no enrollment HTTP endpoint or pairing transport was added, and no endpoint activation, deployment, E2EE, workspace DEK, Sync Agent or real-data sync was enabled.
- Machine 2 verification completed successfully after the harness-only syntax repair.
- User-confirmed Chromium output: `SHARED_NOTES_RESYNC_INDEXEDDB_BROWSER=PASS`; all reported flags were `true`, including receipt acceptance, identical replay idempotency, changed receipt rejection, request ID reuse rejection, forged object rejection, atomic rollback on receipt-ledger collision, durable ledger after restart, and fingerprint binding to persisted public keys.
- User-confirmed focused Vitest suite: 6 files, 48/48 tests passed (from the run immediately before the harness-only syntax repair; no production source or test logic changed by the final repair).
- User-confirmed TypeScript + Vite production build completed successfully in that same run. The existing advisory about chunks larger than 500 kB remains; it is not a build failure.


### 40.9.1 Browser harness syntax correction

Machine 2 verification found two TypeScript/esbuild parse errors in the newly extended Chromium harness before any browser assertions ran: a duplicate local identifier `signature` in the enclosing callback and an accidentally literal escaped newline between two result flags. Renamed the receipt signature variable to `receiptSignature` and restored the result object as two ordinary source lines. No production behavior or acceptance rule changed. Focused Vitest tests (48/48) and the TypeScript/Vite build had already passed on Machine 2; the browser harness must be rerun after this correction before 40.9 can be marked verified.


### 40.9.2 Exact newline repair

A second Machine 2 run showed the result-object separator was still stored as the two literal characters backslash+n. The previous patch had not matched the exact source representation. Replaced that exact sequence with a real source newline and verified the fetched file now has separate property lines. This is a test-harness-only syntax correction; the browser harness still requires a successful rerun.


### 40.9.3 Machine 2 verification evidence

The user reran `npm run test:shared-notes-resync:browser` after pulling the exact-newline correction. Chromium reported `SHARED_NOTES_RESYNC_INDEXEDDB_BROWSER=PASS`; every result flag was true, including all new enrollment receipt checks. The previously run focused Vitest suite passed 48/48 across six files, and `npm run build` completed successfully with only the existing large-chunk advisory. The final syntax-only correction touched only the browser harness result object; no runtime implementation or unit-test logic changed. Status: 40.9 verified.


## 40.10 Hub Trust Anchor and Trust Pinning — implementation pending Machine 2 verification

### Implemented on `main`

- Added `sync/security/hubTrustAnchor.ts`:
  - strict schema-v1 manifest validation for a P-256 ECDSA verification key;
  - rejects private JWK material, unknown members, unsupported algorithms/curves, malformed coordinates and noncanonical validity timestamps;
  - canonical LF-delimited manifest and SHA-256 fingerprint;
  - verifies the manifest against an independently supplied expected SHA-256 release pin;
  - enforces `notBefore` / `notAfter`;
  - returns a frozen module-branded `VerifiedHubTrustAnchor`; copied or fabricated objects are rejected.
- `enrollmentReceipt.ts` now requires a branded verified trust anchor rather than accepting an arbitrary raw JWK. This removes the raw-key trust path.
- Added unit tests for valid release pin, changed key/manifest, private or unknown JWK members, wrong curve, validity window, branded-object copy rejection, and the no-pin fail-closed state.
- Extended the real Chromium IndexedDB harness to verify a synthetic trust anchor before it verifies the synthetic enrollment receipt; it also checks modified-manifest and copied-anchor rejection.
- Documented release distribution, canonicalization, runtime acceptance, key rotation and compromise boundaries in the device enrollment protocol.

### Explicit no-key boundary

- `BUNDLED_HUB_TRUST_ANCHOR` is intentionally `null`. No actual Hub public key or independently authenticated release fingerprint has been supplied or approved.
- The verifier accepts a candidate only when its complete canonical manifest matches a separately supplied pin. The production caller must bind both values to reviewed application release configuration; neither may be populated from Hub HTTP responses.
- There is no Trust On First Use, server key discovery, silent key replacement, runtime rotation, endpoint activation, deployment or real-data enrollment.
- Synthetic test keys exist only inside tests/browser harness and are not production trust material.
- This protects against a malicious or misconfigured Hub response only while the application release/build pipeline and same-origin code remain trustworthy.

### Machine 2 verification attempt 1 — fixes applied, verification pending

Machine 2 reported the focused security tests passing **22/22**, but two independent verification issues remained:

- The browser harness intentionally corrupted the trust-state sequence to test rollback detection, then continued into coordinator replay without restoring the valid synthetic trust record. The fail-closed repository correctly rejected the corrupted state. The harness now snapshots the valid record, asserts corruption rejection, restores the exact record, and verifies it can be read before continuing. This keeps the rollback test isolated.
- TypeScript did not narrow IndexedDB values typed as `unknown` through the custom timestamp predicate; explicit string casts are now applied only after the predicate validates canonical timestamps.
- The coordinator constructor used TypeScript parameter properties, which are disallowed by this project's `erasableSyntaxOnly` setting. It now declares fields and assigns them in the constructor body.

These are harness/type-compatibility corrections; no trust validation has been weakened. Re-run all 3 verification commands below before marking 40.13 verified.

### Machine 2 verification — PASS (40.13 VERIFIED)

Machine 2 pulled commit `7bb82caa0` and confirmed:

- Focused security unit tests: **22/22 passed across 4 files** (`enrollmentCoordinator` 5, `enrollmentReceipt` 7, `hubTrustAnchorRotation` 5, `hubTrustAnchor` 5).
- Chromium IndexedDB harness: `SHARED_NOTES_RESYNC_INDEXEDDB_BROWSER=PASS`.
- Coordinator/trust-specific assertions all true:
  - `receiptAcceptanceRejectsStaleTrustState`
  - `verifiedReceiptAcceptedAtomically`
  - `enrollmentCoordinatorReplaysDurableReceipt`
  - `identicalEnrollmentReceiptReplayIdempotent`
  - `expiredEnrollmentReceiptReplayIdempotent`
  - `changedEnrollmentReceiptReplayRejected`
  - `reusedEnrollmentRequestIdRejected`
  - `unverifiedReceiptObjectRejected`
  - `receiptAcceptanceRollbackAtomic`
  - `trustSequenceRollbackFailsClosed`
- TypeScript project build and Vite production build completed successfully. Vite emitted the existing advisory for chunks larger than 500 kB; it did not fail the build.

The coordinator now verifies receipts against the active durable trust state and supplies the captured trust `stateVersion` and Hub key ID to the atomic receipt-acceptance transaction. A stale trust state is rejected; durable receipt replay remains idempotent, including replay after receipt expiry only for an already-approved identity. No network transport or endpoint activation was introduced.

**Scope boundary remains:** no production trust root/release pin is provisioned; no live Hub enrollment, pairing transport, E2EE/DEK, Sync Agent, endpoint activation, deployment, or real-data sync is enabled.

### 40.10.1 Machine 2 failure analysis and correction

The first Machine 2 run exposed a source-level timestamp-regex defect in `hubTrustAnchor.ts`: the UTC millisecond timestamp regular expression was double-escaped, so valid timestamps were rejected before fingerprint comparison. This caused the trust-anchor fixture to fail at its initial manifest validation, cascading into the enrollment-receipt tests and Chromium harness. Corrected the expression to use the intended regular-expression digit and decimal escapes. Also removed an unused `base64Url` helper from `hubTrustAnchor.test.ts` that caused TypeScript TS6133 during build. No trust policy was weakened: malformed input still fails closed, independently supplied pin matching remains mandatory, and `BUNDLED_HUB_TRUST_ANCHOR` remains null. Machine 2 must rerun the focused tests, Chromium harness, and build after pulling these corrections; 40.10 remains unverified until those results pass.

### 40.10.2 Chromium harness trust-anchor argument correction

Machine 2 confirmed the focused Trust Anchor and Enrollment Receipt tests pass (11/11) and the TypeScript/Vite production build succeeds. The Chromium harness then failed because one secondary receipt-replay fixture still passed the raw synthetic Hub JWK to `verifyEnrollmentReceipt()`, while the production verifier correctly requires the branded `VerifiedHubTrustAnchor`. Updated that fixture to pass the same independently pinned and runtime-verified anchor used by the primary receipt path. This is a harness-only correction; the verifier's trust requirement is unchanged. Rerun the Chromium harness on Machine 2 before marking 40.10 verified.

### 40.10.3 Machine 2 verification — PASS

Machine 2 verified 40.10 after the harness fixture correction. Focused Vitest: `hubTrustAnchor.test.ts` 5/5 and `enrollmentReceipt.test.ts` 6/6 (11/11 total). Chromium IndexedDB harness returned `SHARED_NOTES_RESYNC_INDEXEDDB_BROWSER=PASS`; all reported flags were true, including independently pinned Trust Anchor before receipt verification, modified-manifest rejection, and runtime-copy rejection. The preceding Machine 2 run also completed `npm run build` successfully (Vite emitted only the existing large-chunk advisory). The initial harness failure was solely the stale fixture argument; the production verifier's requirement for a branded `VerifiedHubTrustAnchor` was retained. 40.10 is verified at the client/test level. It does not provision a real release trust pin: `BUNDLED_HUB_TRUST_ANCHOR` remains null, so live enrollment remains fail-closed. No Hub production key, Cloudflare resource, endpoint activation, deployment, or real-data sync was introduced.

## 40.11 Hub Trust Anchor Rotation and Key Lifecycle — verifier implemented; Machine 2 verification pending

### Implemented on `main`

- Added `sync/security/hubTrustAnchorRotation.ts` with a pure verifier for a successor transition signed by the exact currently trusted, module-branded Hub anchor.
- The v1 transition binds the previous key ID and SHA-256 fingerprint, requires exactly the next monotonic sequence, carries the complete successor manifest and digest, and signs all transition fields using canonical LF-delimited bytes.
- The verifier independently validates the successor manifest digest and P-256 public JWK, rejects unknown fields and malformed/noncanonical timestamps, and enforces:
  - current anchor valid at verification time;
  - issuance no more than five minutes in the future and within the current anchor validity;
  - activation from now through 30 days;
  - positive overlap no longer than seven days;
  - old anchor validity through retirement;
  - successor validity at activation and beyond retirement.
- Returns a frozen module-branded staged rotation. It cannot be activated before `activateAt`; copied/fabricated rotation objects are not accepted by the activation predicate.
- Added `hubTrustAnchorRotation.test.ts` for valid old-key-signed transition, staged/active timing, sequence rollback/skip, wrong predecessor, invalid signature, modified successor manifest, overlap/expiry/lead-time violations, and copied current-anchor rejection.
- Added protocol §13 covering canonical transition, durable monotonic state requirements, historical receipt verification, and emergency compromise.

### Explicit boundaries

This slice is a pure verification primitive, not a complete durable key lifecycle. It does not persist the highest sequence, atomically activate keys, retain historical anchors, revoke compromised keys, or change the currently bundled trust pin. Those are required before live rotation and must be implemented in a later repository/coordinator slice. `BUNDLED_HUB_TRUST_ANCHOR` remains null; no production key, endpoint, deployment, or real-data sync is enabled.

### Machine 2 verification pending

Run:

```powershell
git pull --ff-only origin main
npx vitest run src/features/shared-notes/sync/security/hubTrustAnchorRotation.test.ts src/features/shared-notes/sync/security/hubTrustAnchor.test.ts src/features/shared-notes/sync/security/enrollmentReceipt.test.ts
npm run test:shared-notes-resync:browser
npm run build
```

Expected focused unit tests: 5 rotation + 5 anchor + 6 receipt = 16/16. The Chromium harness should continue to pass unchanged. Build must complete; the existing >500 kB chunk advisory may remain. Do not mark 40.11 verified until Machine 2 supplies these results.

### 40.11.1 Machine 2 focused verification — PASS

Machine 2 pulled the test-fixture correction `cba661c` and reran the focused suites. Results: 3 test files passed, 16/16 tests passed (`hubTrustAnchorRotation.test.ts` 5/5, `hubTrustAnchor.test.ts` 5/5, `enrollmentReceipt.test.ts` 6/6). The earlier Chromium IndexedDB harness and TypeScript/Vite build had also passed on Machine 2 before this test-only fixture correction; the correction changes no production source. The original failing tamper test had accidentally substituted the same successor public key, so the signed manifest was unchanged. It now substitutes a genuinely unrelated generated public key while retaining the original signature. No production verifier acceptance rule was weakened.

Status: 40.11 pure rotation-verifier slice is verified on Machine 2. Durable monotonic trust-state persistence, atomic activation, historical key retention and compromise revocation remain unimplemented and are mandatory before live rotation. `BUNDLED_HUB_TRUST_ANCHOR` remains null; no production key, endpoint activation, deployment or real-data sync is enabled.

## 40.12 Durable Hub Trust State Repository — implemented; Machine 2 verification pending

### Implementation on `main`

- Added `local/sharedNotesHubTrustStateRepository.ts`, using the existing IndexedDB v9 `deviceKeys` object store; no database-version bump or new object store is required.
- Stores one public-only `hub-trust-state` record with schema version, compare-and-swap `stateVersion`, monotonic `highestSequence`, active anchor, one staged successor, and retired-key history. No private keys or secrets are stored.
- Initial trust root can only be initialized from the exact module-branded `VerifiedHubTrustAnchor`; reinitializing with a different root is rejected.
- Rotation staging requires the exact branded `VerifiedHubTrustAnchorRotation`, predecessor ID/fingerprint match, next sequence, and non-revoked active key. Identical staging is idempotent; a different staged transition is rejected.
- Staging advances the durable highest sequence before activation, preventing restart-time rollback or alternate sequence acceptance.
- Activation verifies the persisted successor manifest again and atomically promotes it, moves the old active key into history with its retirement cutoff, and clears the staged slot. A not-yet-due rotation leaves the current anchor active.
- Historical anchor lookup uses key ID and signed issuance time; retired keys are eligible only for receipts issued before retirement, and revoked records fail closed.
- Every read validates the state shape, sequence relationships, unique key IDs/sequences, timestamps and SHA-256 manifest fingerprints. Compare-and-swap writes reject stale concurrent state.
- Enrollment Receipt was advanced to schema v2 with signed `hubKeyId`; canonical prefix is `MYSTICOS-SHARED-NOTES-ENROLLMENT-RECEIPT-V2`. The verifier rejects a receipt if its signed key ID does not match the selected trusted anchor. Receipt v1 is not accepted by the v2 verifier; no live v1 receipts exist for this unactivated Pilot.
- Extended the Chromium IndexedDB harness to exercise initialization, staging/idempotent replay, pre-activation behavior, restart recovery, atomic activation, historical receipt key lookup, retired-key rejection, root replacement rejection and sequence rollback/corruption fail-closed behavior.

### Security boundary

The repository reserves a `revokedAt` marker but deliberately exposes no caller-controlled revocation method. Emergency compromise revocation must be authorized by an independently authenticated application release, never by the key being revoked; that release-authorization verifier/coordinator remains outstanding. No production Hub key or release pin has been provisioned, `BUNDLED_HUB_TRUST_ANCHOR` remains null, and no endpoint activation, deployment or real-data synchronization is enabled.

### Machine 2 verification pending

Run:

```powershell
git pull --ff-only origin main
npx vitest run src/features/shared-notes/sync/security/enrollmentReceipt.test.ts src/features/shared-notes/sync/security/hubTrustAnchorRotation.test.ts src/features/shared-notes/sync/security/hubTrustAnchor.test.ts
npm run test:shared-notes-resync:browser
npm run build
```

Expected focused unit tests: 17/17 (receipt v2: 7, rotation: 5, trust anchor: 5). Chromium harness must report PASS with all new `hubTrustState*` and historical-key flags true. Build must complete; existing large-chunk advisories may remain. Do not mark 40.12 verified until Machine 2 supplies the results.

### 40.12.1 Receipt key identity and trust-state hardening

- Promoted the enrollment approval receipt contract to schema v2 because historical verification cannot safely select a signing key unless the receipt itself signs its Hub key ID. The canonical V2 string includes `hubKeyId`; the verifier rejects V1 and rejects any key ID that differs from the selected branded anchor.
- The durable repository validates successor records as well as active/history records, requires a contiguous sequence history, checks activation/retirement timestamps against each key's validity window, and re-verifies persisted manifest fingerprints on every state read.
- `getActiveAnchor(now)` performs due activation before returning a key. If a staged successor cannot be activated, the old key is not silently used after its scheduled retirement cutoff.
- Historical lookup applies a staged retirement cutoff even before activation has been committed, so the predecessor cannot verify a receipt issued at or after its retirement time.
- Chromium harness now drives activation through `getActiveAnchor`, simulates repository restart, checks pre-activation behavior, validates historical predecessor selection, rejects post-retirement use, rejects root replacement, and corrupts the persisted sequence to prove fail-closed rollback detection.
- No caller-controlled key revocation method was added. `revokedAt` remains a fail-closed state field; emergency revocation still requires a separately authenticated application-release authorization flow.

The rotation verifier also rejects a successor that reuses the predecessor's actual P-256 public coordinates under a new key ID or validity window. The focused rotation suite now includes a correctly signed same-key/new-ID negative case; this is required to ensure a key-ID change cannot masquerade as cryptographic key rotation.

### 40.12.2 Machine 2 verification fixes

- Machine 2 confirmed the Chromium IndexedDB harness passed, including trust-state rotation, restart recovery, historical receipt key retention, retirement rejection, root replacement rejection, and rollback detection.
- The focused unit suite exposed a test-only variable mismatch in the same-key rotation negative case: the fixture destructured `nextPair` but the test correctly needs the predecessor signing key `oldPair`. Corrected the destructuring; production rotation verification was not weakened.
- TypeScript build exposed unknown-property narrowing on persisted manifest timestamps. Added explicit post-validation string locals before `Date.parse`; persisted data still must pass the strict canonical timestamp validator first.
- Re-run focused tests and build on Machine 2 before marking 40.12 verified. Browser harness already passed before these type/test-only corrections; rerun it with the focused checks for final evidence.

### 40.12.3 Machine 2 verification — PASS

Machine 2 pulled commit `84b107fd9` and supplied the following verification evidence:

- Focused trust/enrollment unit tests: **17/17 passed**, 3 test files passed.
- Chromium IndexedDB harness: `SHARED_NOTES_RESYNC_INDEXEDDB_BROWSER=PASS`; trust-state initialization/monotonicity, idempotent staging, restart persistence, atomic activation, historical receipt key retention, retirement rejection, root replacement rejection, and sequence rollback detection all reported true.
- `npm run build`: TypeScript project build and Vite production build completed successfully.
- Remaining build output is the existing advisory for chunks larger than 500 kB; it did not fail the build.

40.12 is verified on Machine 2. This is local trust-state persistence and synthetic cryptographic verification only. No production Hub trust root is provisioned, no enrollment transport or sync endpoint is enabled, and no deployment or real-data synchronization has occurred.

## 40.13 Local Enrollment Coordinator — VERIFIED on Machine 2 (2026-11-20)

### Implementation on `main`

- Added `sync/security/enrollmentCoordinator.ts` as the orchestration boundary for local approval-receipt acceptance. It has no fetch/network dependency and cannot bootstrap, pair, approve on the Hub, or enable endpoints.
- Coordinator reads the receipt's signed `hubKeyId` and `issuedAt` only as selectors, obtains the eligible branded anchor from durable trust history, reads the trust-state revision, verifies the receipt against the selected anchor and independently recomputed local device fingerprint, then delegates atomic acceptance.
- Device-key repository now exposes a receipt binding for pending and already-approved identities. Unpaired and revoked identities remain ineligible. The pending-only accessor remains available for enrollment initiation.
- `acceptVerifiedEnrollmentReceipt` now requires an `EnrollmentTrustGuard`. In the same IndexedDB readwrite transaction that writes the immutable receipt ledger and promotes pending→approved, it checks the expected Hub trust `stateVersion`, exact signed Hub key ID, non-revocation, activation/manifest validity, and staged/retired cutoffs. A concurrent rotation or trust-state change causes rejection with no identity/ledger mutation.
- Receipt verification permits an expired receipt only when the binding is already approved and the coordinator is attempting an exact ledger replay. The repository still requires identical receipt ID, request ID and digest; an expired new receipt cannot approve an identity.
- Added coordinator unit tests for valid flow, invalid signature, missing trust state, malformed key selector, and expired exact-replay path.
- Extended the Chromium IndexedDB harness to exercise the coordinator against real IndexedDB repositories, assert an obsolete trust-state version is rejected, and ensure the approval receipt is replayed through the coordinator after the first durable acceptance.
- Updated the enrollment protocol with the orchestration sequence, same-transaction trust-version race protection and explicit non-scope.

### Security boundaries retained

- The coordinator trusts only the local durable release-pinned trust repository. It never trusts a key supplied by the receipt or Hub response.
- Trust selection and receipt persistence are tied by a compare-and-swap trust revision and a second key-eligibility check inside the identity/receipt transaction.
- This is still client-side orchestration. The Hub remains authoritative for current device/workspace authorization on every future protected request.
- `BUNDLED_HUB_TRUST_ANCHOR` remains null. No production trust root, enrollment HTTP route, pairing/bootstrap endpoint, transport, endpoint activation, deployment, E2EE/DEK or real-data sync is enabled.

### Machine 2 verification — PASS (2026-11-20)

Owner-supplied results from Machine 2 at local `main` HEAD `885e75bf5101c99c27789ea3f6ff6fc8acc85167`:

- Focused security tests: **4 files / 22 tests passed** — Enrollment Coordinator 5, Enrollment Receipt 7, Hub Trust Rotation 5, Hub Trust Anchor 5.
- Native Chromium IndexedDB harness: `SHARED_NOTES_RESYNC_INDEXEDDB_BROWSER=PASS`; all assertions passed, including coordinator receipt replay, stale trust-state rejection, trust-state/receipt persistence and the associated enrollment lifecycle checks.
- Production build: executed through a robust `Start-Process` invocation; **process exit code 0** and Vite reported a successful build. The existing advisory about chunks larger than 500 kB is non-fatal.

40.13 is verified on Machine 2 for the local coordinator, focused tests, native IndexedDB browser integration and production build at the exact local HEAD above. This does not verify the newer GitHub `main` HEAD, Machine 1, Hub interoperability or production deployment.


## 40.14 Durable Local Enrollment Request Repository and Pending Workflow

Implemented directly on `main`:

- Added `sharedNotesEnrollmentRequestRepository.ts` in the existing `deviceKeys` IndexedDB store; database schema remains v9.
- Persists immutable request ID, SHA-256 of the canonical proof string (excluding randomized ECDSA signature and containing only the capability digest), kind, local identity/key bindings, lifecycle state and timestamps. The exact body and all bearer secrets (bootstrap capability/pairing code), private keys and signatures are intentionally not stored.
- `prepare` is idempotent for the same request ID/kind/hash, rejects changed content and prevents multiple unresolved requests for one local installation.
- Exact semantic retry requires the caller to reconstruct the same canonical proof and present the matching SHA-256 hash. Web Crypto ECDSA may generate a different signature for the same proof; the Hub must key enrollment idempotency by canonical proof digest, not raw JSON body bytes. Unknown outcomes retain the same request ID/hash.
- Confirmed pending response updates request metadata and local identity to pending with Hub device/workspace IDs in one IndexedDB transaction.
- Cancellation remains an intent until a confirmed Hub terminal status; late pending responses preserve cancellation intent. Confirmed cancelled/rejected/expired status atomically resets pending identity to unpaired while retaining local installation and key IDs.
- Approval is not exposed by this repository and remains exclusively controlled by the 40.13 signed-receipt coordinator. No network transport or Hub status trust is implemented here.
- Extended Chromium IndexedDB harness with checks for durable prepare, identical replay, changed request-ID reuse rejection, exact retry after unknown outcome, atomic pending identity association, cancellation intent, terminal cancellation reset and terminal retry rejection.

Commits:
- `436d9de` — request repository
- `7da8cf5` — lifecycle/terminal-state hardening
- `2fdc6f0` — Chromium workflow assertions
- `9d8ebeb` — preserve cancellation intent after a late pending response
- `06c4cd5` — reject corrupt stored request records and reconcile terminal status after an unknown outcome
- `3ea9cb1` — add browser assertions for unknown-outcome expiry and corrupt-record fail-closed behavior
- `4bafef7` — preserve exact prepare replay after pending transition and allow terminal reconciliation after unknown outcomes
- `53056c3` — align browser harness dynamic import bindings
- `9ee9a85` — revalidate both persisted device-key IDs in the pending-response transaction
- `f69b2f3` — bind idempotent prepare replay to the original signing/ECDH key IDs

**Machine 2 verification: VERIFIED (2026-11-19).**

User-provided evidence after fast-forward to `885e75bf5`:
- Chromium IndexedDB harness: `SHARED_NOTES_RESYNC_INDEXEDDB_BROWSER=PASS`; all emitted checks true, including durable prepare, identical replay, changed request-ID reuse rejection, exact retry after unknown outcome, atomic pending identity association, cancellation intent, terminal cancellation reset, terminal retry rejection, unknown-outcome terminal reconciliation, and corrupt-record fail-closed.
- Focused security tests: 4 files passed, 22/22 tests (Enrollment Coordinator 5, Enrollment Receipt 7, Hub Trust Rotation 5, Hub Trust Anchor 5).
- Production build: executed through a robust `Start-Process` invocation; **process exit code 0** and Vite reported a successful build. The existing advisory about chunks larger than 500 kB is non-fatal.

40.14 is verified for the local IndexedDB repository and browser-tested state transitions only. This slice does not activate enrollment endpoints, create bootstrap/pairing secrets, add network calls, provision production trust, deploy, or enable real-data synchronization. Hub status authenticity must be supplied by a future authenticated adapter before terminal reconciliation is called.


## 40.15 Enrollment HTTPS Transport Client — verified on Machine 1

Implemented directly on `main`:

- `enrollmentProof.ts`: strict bootstrap/pair proof canonicalization, P-256 public JWK validation, safe NFC device labels, capability hashing, and ECDSA proof construction.
- Stable request idempotency digest is SHA-256 of the canonical proof string, excluding randomized ECDSA signature and containing only the capability hash. This corrects the 40.14 exact-serialized-body assumption: Web Crypto ECDSA can produce a different signature on a retry after restart, while the same canonical request remains identical. Hub idempotency must use this canonical digest.
- `enrollmentTransportResponse.ts`: strict signed Hub response envelope verification against the durable active trust anchor, exact request ID/hash, expected status, local key IDs/fingerprint, ±5-minute timestamp, and embedded Enrollment Receipt v2 for bootstrap.
- `enrollmentTransportClient.ts`: explicit HTTPS-only fetch adapter for bootstrap and pair; redirect/credentials/cache/referrer disabled; 15-second default bounded timeout; 16 KiB response cap; request metadata persisted before fetch; response verifier is mandatory; pair pending response is recorded atomically; bootstrap is first recorded pending then promoted only through the existing signed-receipt coordinator.
- Network/timeout/5xx/malformed or unverifiable responses preserve local authorization and mark an eligible request outcome-unknown. Unsigned 4xx never cause a local terminal transition. Previously pending state is not downgraded.
- Exact pending retries are bound to the stored request kind, local installation ID and both key IDs. Bootstrap recovery also supports the crash window after the signed receipt transaction committed: the same request can be replayed against an already-approved identity without rewriting it to pending.
- No raw capability, pairing code, request body, signature or private key is persisted by the transport. The caller supplies capability again for an exact retry; canonical digest ensures re-signing does not change idempotency.
- Added unit tests for canonical proof builders, signature-independent retry digest, signed pending/approved response verification, fingerprint/request binding, HTTPS restrictions, safe HTTP options, unknown outcomes, and bootstrap receipt coordination.

Files:
- `sync/security/enrollmentProof.ts`
- `sync/security/enrollmentProof.test.ts`
- `sync/security/enrollmentTransportResponse.ts`
- `sync/security/enrollmentTransportResponse.test.ts`
- `sync/security/enrollmentTransportClient.ts`
- `sync/security/enrollmentTransportClient.test.ts`

### Machine 1 verification — PASS (2026-11-19)

The owner supplied Machine 1 results from `D:\\MysticOs-Máy 1\\ui\\command-center` after pulling the latest `main`:

- Focused enrollment proof, signed response and HTTPS transport suites: **20/20 tests passed** across 3 files.
- Native Chromium IndexedDB browser harness: `SHARED_NOTES_RESYNC_INDEXEDDB_BROWSER=PASS`; all reported assertions passed.
- Production TypeScript/Vite build: passed.
- The Worker enrollment routes remain unimplemented and disabled. This verification covers only the client transport adapter and existing local persistence.

40.15 is verified on Machine 1. This does not constitute Machine 2 verification or Hub interoperability certification.



**Important deployment gate:** This is a client adapter only. It is not wired to the UI and does not make requests unless explicitly invoked by a caller. No production Hub origin or trust pin exists; `BUNDLED_HUB_TRUST_ANCHOR` remains null. No Worker enrollment route, D1 migration/handler, bootstrap secret, pairing code, edge/IP abuse control, deployment, E2EE/DEK, Sync Agent or real-data sync is enabled. The Hub must implement and pass interoperability tests for the canonical proof digest and signed response envelope before any live request is attempted.


## 40.16 Hub-side Enrollment Proof Verification Foundation — implemented; Machine 1 verification pending

Implemented directly on `main` as a pure Worker security layer:

- Added `cloud/shared-notes-sync/src/security/enrollmentProof.ts` with strict UUIDv4, 32-byte canonical base64url capability/nonce, NFC device-label and public P-256 JWK validation, including Web Crypto import checks that reject off-curve public points.
- Added bootstrap and pair canonical proof builders matching the client field order, capability SHA-256 digest and LF/no-trailing-newline rules.
- Added signature-independent canonical request hashing and ECDSA P-256/SHA-256 verification for 64-byte IEEE P1363 signatures.
- Added Hub-side device fingerprint v1 computation using the canonical public-JWK JSON lines defined in protocol §11.4.
- Added fixed bootstrap/pair canonicalization and SHA-256 vectors, client/Worker parity tests, fingerprint parity and generated-key signature verification in `enrollmentProof.test.ts`.
- Reconciled protocol §2.3 with §11.4. Fingerprint v1 hashes exactly two canonical public JWK lines; key IDs are separately bound by the enrollment proof and signed receipt, not included in the fingerprint.

Verification on Machine 1 is pending. From the current command-center PowerShell prompt, run:

```powershell
cd "D:\\MysticOs-Máy 1\\cloud\\shared-notes-sync"
npm run test:unit
npm run test:d1
cd "D:\\MysticOs-Máy 1\\ui\\command-center"
npm run build
```

Do not mark 40.16 verified until the Worker unit tests, existing Worker regression tests, D1 suite and production build pass on Machine 1.

Security boundary: this slice adds no HTTP route, D1 migration or write, bootstrap/pairing secret, endpoint flag, network request, deployment, E2EE/DEK, Sync Agent or real-data path. Enrollment remains unreachable from the Worker and all current endpoint gates remain unchanged.


### 40.15.1 Machine 2 verification — PASS (2026-11-20)

Owner-supplied results from Machine 2 at local main HEAD 74d916d00348b5f9ae941028f4838aa3cd373558:

- enrollmentProof.test.ts, enrollmentTransportResponse.test.ts, enrollmentTransportClient.test.ts: **3 files / 20 tests passed**.
- Chromium IndexedDB resync/enrollment harness: SHARED_NOTES_RESYNC_INDEXEDDB_BROWSER=PASS; all emitted assertions were true, including durable request lifecycle, exact retry, pending/approved/revoked transitions, receipt replay, trust pinning/rotation, historical-key handling, rollback rejection and preservation of local notes/images.
- Production npm run build: TypeScript and Vite build completed successfully. Vite emitted the existing advisory for chunks larger than 500 kB; no build failure was shown. A separate process exit code was not captured in the supplied output.

40.15 is now verified on both Machine 1 and Machine 2 for the client proof/response/HTTPS transport modules and local browser persistence. It still does not establish Hub interoperability or production readiness.

### 40.16.1 Machine 2 verification — PASS (2026-11-20)

Owner-supplied results from Machine 2 at local main HEAD 74d916d00348b5f9ae941028f4838aa3cd373558:

- Worker unit suite: **10 files / 75 tests passed**, including the 8 enrollment-proof tests and existing security/sync regressions.
- Worker D1 suite: **7 files / 46 tests passed**.
- The production build completed successfully as recorded in 40.15.1.

40.16 is verified on Machine 2 for the pure Worker proof-verification foundation and existing Worker unit/D1 regression suites. Machine 1 verification remains pending. These tests do not cover live enrollment HTTP handlers, because those handlers do not yet exist.

## 40.17 Enrollment security preflight — in progress; documentation/source audit only

### Current main audit at 74d916d00348b5f9ae941028f4838aa3cd373558

Read-only inspection of cloud/shared-notes-sync/src/index.ts, wrangler.toml, the enrollment protocol, API contract and current implementation plan found:

- Worker routing currently exposes health, challenge, Push and Pull only. Other /v1/* paths return 503 HUB_ENDPOINT_NOT_ENABLED; no bootstrap, pairing, enrollment-status, approval, rejection, cancellation or revocation handler is present.
- Env has no enrollment-specific feature flags or Hub receipt-signing key binding. wrangler.toml contains only the synthetic pilot mode and D1 binding; its database ID remains the all-zero placeholder. No secret or resource was provisioned.
- The current OPTIONS branch returns an unconditional 204 without an explicit reviewed origin allowlist/preflight policy. Edge/IP abuse controls are not represented in this Worker entry point. These are blockers, not permission to add permissive CORS or application-only rate limiting as substitutes.
- The existing initial D1 schema must remain immutable. Protocol §7 requires a new numbered migration for hashed bootstrap capabilities, pairing sessions, durable enrollment request idempotency and audit events.
- The client requires a separately release-pinned Hub signing trust anchor. BUNDLED_HUB_TRUST_ANCHOR remains null; no key may be learned from the enrollment response or ordinary TLS connection.
- The API contract still limits stored note payloads to synthetic-plaintext-v1. No real notes, production deployment, E2EE claim or live sync may be enabled by enrollment work.

### Pre-implementation checklist

1. Complete the independent cryptographic/interoperability review of the client and Worker canonical proof vectors, signature format, capability hashing and request-hash idempotency.
2. Review and approve the two-admin threat model, two-device concurrency limit, pending-device fingerprint comparison and terminal revocation behavior.
3. Review no-recovery disclosure, encrypted backup behavior, mandatory full DEK rotation/re-encryption, resumability, integrity checks and old-key retirement before any E2EE implementation.
4. Finish UI placement/responsive review on both target machines, including explicit fingerprint confirmation and irreversible-loss/admin-compromise disclosures.
5. Obtain a reviewed edge abuse-control design: origin/CORS allowlist, explicit preflight behavior, IP and capability/actor rate limits, request-size/time limits, and safe logging/redaction.
6. Approve operator-controlled bootstrap provisioning and independent Hub signing-key pin/release process. Do not create or store a real bootstrap capability or signing secret in source, repository history or browser assets.
7. Produce a final file-level change map and D1 transaction/concurrency test plan. New schema changes must use a numbered migration; never rewrite the initial migration.

### 40.17 exit rule

This audit does not close Phase 1. Until every Phase 1 exit criterion and the protocol's enrollment implementation gates are reviewed and approved, do not add enrollment HTTP handlers, D1 migrations, secret bindings, endpoint enablement or deployment changes. The next implementation slice may begin only after the security review, UI review, key lifecycle/rotation review and operator trust-provisioning plan are complete. Existing local tests passing is not a substitute for these gates.


## 40.17.1 Cryptographic interoperability review — source audit complete; hardening items open

Reviewed current main at the Client and Worker enrollment proof modules, their tests, the signed transport response/receipt verifiers and protocol §§3–5, 11–12. This was a source audit; no runtime cryptographic test was executed in this review and no source implementation was changed.

### Confirmed parity

- Bootstrap proof canonicalization matches byte-for-byte: domain separator, request ID, NFC/trimmed device label, signing key ID/algorithm/x/y, ECDH key ID/algorithm/x/y and SHA-256 of the decoded 32-byte bootstrap capability; LF separators and no trailing LF.
- Pair proof canonicalization matches byte-for-byte: domain separator, pairing session ID, 32-byte nonce, pairing request ID, normalized label, both key bindings and SHA-256 of the decoded 32-byte pairing capability.
- Both sides calculate requestHash as SHA-256 over UTF-8 canonical proof bytes. The proof signature is excluded intentionally, allowing a fresh randomized ECDSA signature for an identical semantic retry while capability and all canonical fields remain bound.
- Fingerprint v1 matches: canonical JSON for signing public key followed by ECDH public key, each reconstructed in kty/crv/x/y order. Key IDs are excluded from the fingerprint but bound separately by proof and signed receipt.
- Worker imports submitted signing and ECDH public JWKs with Web Crypto ECDSA/ECDH P-256, which validates curve points; it enforces canonical 64-byte P1363 signature encoding and verifies ECDSA/SHA-256. Client performs strict syntax/metadata checks before building a request; Worker validation remains authoritative.
- The transport response verifier binds request ID/hash, request kind/status, trusted Hub key ID, both local key IDs and independently recomputed local fingerprint. Bootstrap approval additionally verifies the inner v2 signed approval receipt against the pinned trust anchor before coordinator acceptance.

### Hardening and test gaps before endpoint implementation

1. UUID canonical form: UUID validation is case-insensitive and the original string is included in canonical proof/request IDs. Define one server-side canonical storage representation (prefer lowercase UUID text) or reject non-lowercase input before idempotency lookup. Apply consistently to request/session/key/device/workspace/receipt IDs so case variants cannot create duplicate textual identities in a case-sensitive store.
2. Device-label display safety: current control-character filtering does not reject Unicode bidirectional formatting/isolate controls. Decide and document a display-safe policy (at minimum reject bidi override/embedding/isolate controls) and add tests so a joining device cannot make its label visually impersonate another device in the admin approval list. Keep labels as untrusted display metadata; fingerprint confirmation remains mandatory.
3. Signature-path coverage: Worker tests verify a generated bootstrap P-256 signature and tamper rejection, but do not exercise a generated pair proof signature through the same verification path. Add pair-signature positive and tamper-negative cases.
4. Real cross-runtime signature vector: canonicalization parity and browser-generated Worker verification are covered, but add a deterministic fixture/vector for P1363 encoding and a browser-to-Worker interoperability test that explicitly checks exactly 64 decoded bytes, canonical unpadded base64url and tamper rejection. Do not assert ECDSA signature byte determinism across separate signing operations.
5. Canonical/body binding: endpoint parsing must reconstruct proof inputs from strictly validated request fields, recompute canonical proof and requestHash on the Worker, and never trust a client-supplied requestHash. Reject unknown JSON members, duplicate/ambiguous fields and oversized bodies before expensive crypto. Ensure stored public JWKs are reconstructed from validated canonical members rather than persisting arbitrary input metadata.
6. Client curve validation: the browser builder currently checks JWK coordinate encoding and metadata but does not import the keys to prove they are on P-256; the Worker does. Keep Worker validation mandatory. Consider importing the locally persisted public keys in the client verifier as defense in depth and test corrupted/off-curve local key records fail closed.
7. Add explicit negative tests for changed capability with same request ID, changed nonce/session/key/label with same request ID, uppercase UUID aliases, unknown JWK members, extra body members and receipt/request cross-binding.

### 40.17.1 assessment

Canonical proof, request hash, fingerprint and signature algorithm definitions are aligned across the inspected Client and Worker source. No canonicalization mismatch was found. The above hardening items are implementation gates for a future Hub handler and its tests; they are not evidence of a currently exploitable live endpoint because enrollment routes remain absent. Phase 1 remains open. Do not implement or enable enrollment HTTP routes until the independent security review and the remaining Phase 1 exit criteria are explicitly closed.


## 40.17.2 Enrollment proof hardening — verified on Machine 2 (2026-11-20)

Implemented on main after the 40.17.1 review:

- Client and Worker UUIDv4 validators now require canonical lowercase UUID text. Uppercase aliases are rejected before they can enter canonical proof bytes or request-id idempotency keys. This applies to bootstrap request IDs, pairing session/request IDs and signing/ECDH key IDs through the shared key validator.
- Client and Worker device-label validators now reject Unicode bidi formatting controls U+061C, U+200E, U+200F, U+202A–U+202E and U+2066–U+2069 in addition to C0/C1 controls. This reduces visual spoofing risk in approval interfaces; labels remain untrusted metadata and must never replace fingerprint confirmation.
- Client tests cover uppercase UUID alias rejection and bidi-control rejection.
- Worker tests cover uppercase UUID alias rejection and bidi-control rejection, and now exercise a real generated P-256 pair-proof signature through the Worker P1363 verifier, including tampered-message rejection.

Files changed:

- ui/command-center/src/features/shared-notes/sync/security/enrollmentProof.ts
- ui/command-center/src/features/shared-notes/sync/security/enrollmentProof.test.ts
- cloud/shared-notes-sync/src/security/enrollmentProof.ts
- cloud/shared-notes-sync/src/security/enrollmentProof.test.ts

### Machine 2 verification — PASS (2026-11-20)

Owner-supplied results after fast-forwarding the updated main source:
- Client enrollment proof suite: **10/10 tests passed**.
- Worker enrollment proof suite: **12/12 tests passed**.
- Full Worker regression suite: **10 files / 79 tests passed**.

The uppercase-UUID tests now use alphabetic hexadecimal UUID segments, so uppercasing changes the actual input and exercises the lowercase-only validator. Client digest-mutation fixtures use canonical 32-byte base64url values for the changed public-key coordinates; the previous repeated-character fixtures were malformed and failed validation before the digest-binding assertion. No production validation was weakened.

This verifies the proof hardening and digest-binding test suites on Machine 2. It does not verify a live Hub handler, D1 enrollment idempotency, D1 suite, browser harness or production build for this slice. Do not infer endpoint replay protection from proof-construction tests.

Remaining items: strict endpoint JSON/body parsing and server-side recomputation of request hashes; review and complete independent security, UI, key-lifecycle and operator trust-provisioning gates before any enrollment handler implementation. Changed capability, nonce/session, key-ID, public-key and label digest mutations under the same logical request flow are now covered by 40.17.3. No enrollment endpoint, migration, secret binding or deployment was added.

## 40.17.3 Enrollment proof request-ID field-binding regression tests — verified on Machine 2 (2026-11-20)

The Client and Worker proof suites now include mutation matrices that hold the logical request flow constant while changing one signed field at a time. The tests assert that the canonical request digest changes for each mutation.

Bootstrap coverage includes request ID, device label, bootstrap capability, signing key ID and public key, plus ECDH key ID and public key. Pair coverage includes pairing session ID, nonce, pairing request ID, device label, pairing capability, signing key ID and public key, plus ECDH key ID and public key. Worker cases use separately generated valid P-256 key pairs when changing public-key material, so rejection cannot be explained merely by malformed curve points.

These are proof-construction and digest-binding tests only. They do not exercise a Hub idempotency database, concurrent requests, capability consumption, or endpoint handlers because those server-side enrollment components do not yet exist.

Machine 2 verification — **PASS** (2026-11-20):
- Client proof suite: **10/10 passed**.
- Worker proof suite: **12/12 passed**.
- Full Worker regression: **10 files / 79 tests passed**.

Commands executed on Machine 2:
- `npx vitest run src/features/shared-notes/sync/security/enrollmentProof.test.ts`
- `npm run test:shared-notes-hub -- src/security/enrollmentProof.test.ts`
- `npm run test:shared-notes-hub`

Do not interpret these tests as proof of server-side request-ID replay protection. The future Hub repository/handler must independently reconstruct the canonical proof, compute its digest, and atomically enforce same-ID/same-digest idempotency while rejecting same-ID/changed-digest requests.

## 40.17.4 Deterministic P-256/P1363 interoperability vector — PASS — verified on Machine 2

Added a published RFC 6979 Appendix A.2.5 P-256/SHA-256 known-answer vector to the Worker verifier tests. The Worker must verify the exact `sample` message and reject a changed message. The Client builder test checks that the same 64-byte raw P1363 value is encoded as the exact canonical unpadded base64url string.

Added a direct Client-builder-to-Worker-verifier test: the Client request builder signs its canonical bootstrap proof with Web Crypto, serializes the proof signature into its request body, and the Worker reconstructs the canonical proof, checks the request hash, and verifies that exact emitted signature. The tests intentionally do not compare signatures produced by separate ECDSA signing operations byte-for-byte because Web Crypto ECDSA signing is randomized.

Updated the normative enrollment protocol with the RFC vector, its public test-only JWK, exact signature encoding and explicit scope limitations.

Files changed:
- `cloud/shared-notes-sync/src/security/enrollmentProof.test.ts`
- `ui/command-center/src/features/shared-notes/sync/security/enrollmentProof.test.ts`
- `ui/command-center/docs/integrations/SHARED_NOTES_DEVICE_ENROLLMENT_PROTOCOL.md`

Commits on `main`:
- `b297eb5b1794ae982c4aa46c53dca74a4af544fb` — Worker known-answer and Client-to-Worker verification tests
- `1bb4aff94c0a9e86a7774a930363efd6e0f8c427` — Client canonical P1363 encoding test
- `cf3222c3066e5c5eca9c296e3aa15da61c637748` — corrected RFC vector public-key base64url fixture
- `a62620f759b0be4a6a1e3017a7e9dec2bd8ae60f` — protocol vector documentation

**Machine 2 verification — PASS (2026-11-20).** Owner-supplied results: Client proof suite 1 file / 11 tests passed; Worker proof suite 1 file / 14 tests passed; full Worker regression 10 files / 81 tests passed. All three commands completed successfully. No production build, endpoint, D1 migration/transaction, replay-protection or live Hub test was run. These tests do not prove endpoint parsing, server-side idempotency, replay protection, D1 transactions or live Hub behavior.

## 40.17.5 Client-side P-256 public-key point validation — PASS — verified on Machine 2

Added defense-in-depth curve-point validation to the Client enrollment proof builder. After strict JWK member, coordinate length and canonical base64url checks, the Client now imports the public key through Web Crypto using the intended P-256 algorithm and usages: ECDSA/verify for the signing key and ECDH/empty usages for the key-agreement key. Import failures are converted to a stable validation error, so syntactically valid but off-curve coordinates fail closed before proof construction or fingerprint calculation.

Updated Client proof fixtures to use valid, independent P-256 points rather than arbitrary 32-byte coordinate strings. Mutation tests now change coordinates to a second valid point, preserving the intent of digest-binding assertions. Added a negative test proving that syntactically valid coordinate bytes that are not a P-256 point are rejected.

Machine 2 verification initially exposed an incorrect ECDH generator-point fixture: its x coordinate was the standard P-256 generator x, but its y coordinate was not on the curve. The signing and 2G fixtures were independently checked and are valid. Corrected the ECDH generator y coordinate to the standard P-256 value in commit `c36cd12f673506cebe4a45894b32263f17667ae8`. The implementation's curve-point validation was not weakened. Machine 2 verification remains pending until the Client proof suite and full Worker regression are rerun against this fixture correction.

Files changed:
- `ui/command-center/src/features/shared-notes/sync/security/enrollmentProof.ts`
- `ui/command-center/src/features/shared-notes/sync/security/enrollmentProof.test.ts`

Commits on `main`:
- `9b5129b978e3c571f8cccd1e607e132b09b2c0c0` — Client P-256 curve-point validation
- `823a44df1095d30c96a680c5c23270327486e38a` — valid point fixtures and off-curve negative test
- `09644cfb641b7694a7d586956b57440b312feb43` — await curve validation in Pair proof path

### Machine 2 verification — PASS (2026-11-20)

Owner-supplied Machine 2 results after fast-forwarding through `446a821c0`:
- Client enrollment proof suite: **1 file / 12 tests passed**.
- Full Worker regression suite: **10 files / 81 tests passed**.
- Combined: **93 tests passed, 0 failed**.

The first Client run exposed an invalid ECDH public-point fixture and failed 8/12 tests at the new curve-point import check. The fixture was corrected without weakening production validation; the rerun above passed. The Worker suite passed both before and after the fixture correction. PowerShell's `NativeCommandError` text in the initial output accompanied the Vitest failure and is not evidence of a separate Worker failure.

This verifies Client-side P-256 point-import validation and the existing Worker regression suite on Machine 2. It does not verify a production build, endpoint handler, D1 enrollment idempotency/transactions, replay protection, browser harness or live Hub behavior. This is defense in depth; Worker-side curve validation remains mandatory. No endpoint, migration, secret binding, feature flag or deployment was added.


## 40.17.6 Strict enrollment request parsing and server-side proof recomputation — implemented; Machine 2 verification pending

Added a reusable strict JSON parser and a future enrollment-request validation boundary. This slice deliberately does not add or route an enrollment HTTP endpoint.

Implemented:
- `cloud/shared-notes-sync/src/security/strictJson.ts` parses JSON while rejecting duplicate object keys at every depth (including escaped-equivalent names), malformed syntax, invalid Unicode surrogate sequences, excessive nesting and excessive node counts. Parsed objects have a null prototype so keys such as `__proto__` remain inert data.
- `strictJson.test.ts` covers valid JSON, duplicate top-level/nested/escaped keys, malformed JSON, depth/node limits and prototype-like keys.
- The existing challenge handler now uses `parseStrictJson` after its existing bounded body read and fatal UTF-8 decode, so duplicate JSON keys are rejected there too.
- `cloud/shared-notes-sync/src/security/enrollmentRequest.ts` defines the exact v1 bootstrap and pair body schemas, enforces POST and `application/json`, caps streamed request bodies at 4 KiB (also validating a declared Content-Length), decodes UTF-8 fatally, rejects unknown top-level and JWK members, and reconstructs minimal public JWK objects before cryptographic validation.
- The parser independently reconstructs the canonical bootstrap/pair proof, verifies the P-256 ECDSA P1363 signature, recomputes the canonical request SHA-256 and recomputes the device fingerprint. It never accepts a client-supplied `requestHash` field.
- `enrollmentRequest.test.ts` exercises valid bootstrap/pair requests, unknown fields, private JWK members, duplicate JSON keys, signature tampering, invalid UTF-8, media type, oversized bodies and method rejection.

Files added/changed:
- `cloud/shared-notes-sync/src/security/strictJson.ts`
- `cloud/shared-notes-sync/src/security/strictJson.test.ts`
- `cloud/shared-notes-sync/src/security/enrollmentRequest.ts`
- `cloud/shared-notes-sync/src/security/enrollmentRequest.test.ts`
- `cloud/shared-notes-sync/src/index.ts`

Commits on `main`:
- `f375717fca766fe285243211729006615503738d` — strict JSON parser
- `ff1d68661fa933e124457893a14ec8992b418a7d` — parser regression tests
- `7230cb332727596dad40ec9d0eb1d4bb24dc7681` — reject unpaired JSON surrogates
- `5bc7bd1b1e2bae02b1c51933ec175a3d9a56027b` — apply strict JSON parsing to challenge requests
- `6ecd74f0384b8ef00aa3086b3dae687a61f5db40` — strict enrollment body validator and server-side proof/hash recomputation
- `60fbb2f7eaba1dabf03b64f9e5eff172c229c3e4` — enrollment request parser tests
- `80162363cf8e0db2534c1e5dc3b7dfc9d13f1361` — TypeScript-safe optional JWK key_ops narrowing

**Machine 2 verification — PASS (2026-11-20).** Owner-supplied results after the syntax-only correction:
- Targeted strict JSON + enrollment request suites: **2 files / 23 tests passed** (strict JSON 14/14; enrollment request 9/9).
- Full Worker regression: **12 files / 104 tests passed**.
- Combined distinct test count: **104 passed, 0 failed** (the 23 targeted tests are included in the full regression count).
- The initial run failed to load `enrollmentRequest.test.ts` because of one missing closing parenthesis in the `key_ops` validation predicate. Commit `975cdfb48f8678ecb5799579b5373a5224e26d28` corrected only that syntax; no validation rule or test expectation was relaxed.

This verifies strict JSON parsing, the enrollment request validation/recomputation module, and the full Worker unit regression on Machine 2. It does not verify a production build, HTTP enrollment endpoint/route, D1 enrollment idempotency/transactions, replay/race protection, browser harness or live Hub behavior. No enrollment endpoint, route, D1 migration, idempotency transaction, secret binding, feature flag or deployment was added. The returned request hash is a validated in-memory value only; durable same-ID/same-hash idempotency and race/replay enforcement remain future repository/transaction work.


Machine 2 first verification attempt (2026-11-20) found a TypeScript parse error in `enrollmentRequest.ts` at the JWK `key_ops` predicate: one closing parenthesis was missing. The strict JSON suite passed 14/14; the enrollment suite could not load, and the full Worker run had 95 passing tests but failed to load that suite. Corrected only the unmatched parenthesis in commit `975cdfb48f8678ecb5799579b5373a5224e26d28`; no validation rule or test expectation was relaxed. **Machine 2 verification remains pending** until both targeted enrollment tests and the full Worker regression are rerun after this syntax-only fix.


Machine 2 rerun after syntax correction (2026-11-20): targeted `strictJson.test.ts` + `enrollmentRequest.test.ts` passed 2 files / 23 tests; full Worker regression passed 12 files / 104 tests. The parser suite and request validator now both load and execute. This closes 40.17.6's test gate only; endpoint, persistence, idempotency and live-service gates remain open.


## 40.17.7 Durable D1 enrollment idempotency, one-time claims and race guards — implemented; Machine 2 verification pending

Implemented the persistence foundation for bootstrap and pair enrollment without adding or enabling HTTP routes.

### D1 migration `0002_enrollment_idempotency.sql`

The new additive migration leaves `0001_initial_schema.sql` unchanged and adds:
- `workspace_bootstrap_tokens`: only the SHA-256 capability hash, expiry, one-time consumed state and associated request ID/hash.
- `device_pairing_sessions`: workspace/creator binding, pairing-code and nonce hashes, expiry, one-time claimed state, claimed device, request ID/hash and fingerprint.
- `device_enrollment_requests`: global request-ID uniqueness, request kind/hash binding, a transaction-local claim marker, immutable unsigned response claims and durable workspace/device outcome.
- Device label and fingerprint columns, globally unique signing/ECDH key IDs, same-role key indexes and cross-role public-key reuse triggers.
- Database guards for one Pilot workspace, one open pairing session per workspace, at most two approved devices under concurrent updates, and terminal revoked-device status.

Expired unused bootstrap-token rows are allowed to coexist with a replacement token; the workspace singleton and atomic token-consumption conditions ensure only one bootstrap can succeed. An expired open pairing session must be transitioned to `expired` before a new session is created.

### D1 repository

Added `cloud/shared-notes-sync/src/security/enrollmentStore.ts`:
- Bootstrap commit performs request claim, one-time token consumption, workspace creation, first approved admin insertion and completed result write in one D1 `batch()`.
- Pair commit performs request claim, pairing-session claim, pending-device insertion and completed result write in one D1 `batch()`.
- Same request ID + same kind + same canonical hash returns the persisted immutable claims as a replay. Different kind/hash is rejected. A consumed token or claimed/expired session cannot be reused under another request ID.
- Any SQL constraint failure rolls back the complete D1 batch. A committed `processing` row is treated as an invariant violation.
- Response persistence rejects signature, proof-signature, raw capability and private-key fields. Only unsigned response claims are stored; proof/receipt signatures and raw codes are not written to these tables.

### Stable signed-receipt replay

ECDSA signatures and response validity windows are per-response values. The client now computes the durable enrollment receipt digest from canonical identity claims, excluding signature bytes and per-response `issuedAt`/`expiresAt`; the full time-bound signature is still verified on every response. The outer transport receipt binds this stable claims digest. The D1 store preserves the stable bootstrap approval receipt ID and immutable identity/result claims, while a future response handler must issue fresh timestamps and signatures on retry. This avoids persisting signature material and keeps the local receipt ledger idempotent across retries after the original response window expires.

Files changed:
- `cloud/shared-notes-sync/migrations/0002_enrollment_idempotency.sql`
- `cloud/shared-notes-sync/src/security/enrollmentStore.ts`
- `cloud/shared-notes-sync/src/security/enrollmentStore.d1.test.ts`
- `ui/command-center/src/features/shared-notes/sync/security/enrollmentReceipt.ts`
- `ui/command-center/src/features/shared-notes/sync/security/enrollmentReceipt.test.ts`
- `ui/command-center/src/features/shared-notes/sync/security/enrollmentTransportResponse.ts`
- `ui/command-center/src/features/shared-notes/sync/security/enrollmentTransportResponse.test.ts`
- `ui/command-center/docs/integrations/SHARED_NOTES_DEVICE_ENROLLMENT_PROTOCOL.md`

Commits on `main` include:
- `b6fbe92a7ae30ed6b8026460fd8db2e1e228873a` — initial numbered D1 enrollment schema
- `ea77c8de3e7b574e42971b41de59145ae8db2fb4` — atomic bootstrap/pair D1 repository
- `635077599d86e97a2adc72561857413dfb18acaa` — D1 enrollment idempotency/race tests
- `1e5811204ecc813eb6772adc0c07a284edf23416` — DB-level identity and approval-limit guards
- `9c29b3e245fe8c49028a815d58972e3ece3b4c4b` — bootstrap and concurrent approval tests
- `67b52a73de0cca176bc919b9fcb917c2f6782215` and `4549478a91783a1febf6b65a64121a0c593ad4fa` — signature-independent receipt claims digests
- `4d3493ab48227940f6b6361ec4ce5a9d9f483626` — normative protocol update

### Machine 2 verification — pending

Run the following from `T:\\MysticOs Máy 2\\ui\\command-center` after fast-forwarding `main`:

```powershell
npx vitest run src/features/shared-notes/sync/security/enrollmentReceipt.test.ts src/features/shared-notes/sync/security/enrollmentTransportResponse.test.ts

npm run test:shared-notes-hub
```

Then run the Worker D1 runtime suite from `T:\\MysticOs Máy 2\\cloud\\shared-notes-sync`:

```powershell
npm run test:d1
```

The new D1 suite covers same-ID/same-hash replay, changed-hash rejection, one-time bootstrap consumption, pair-session single claim, rollback on failed device insertion, expired-session rejection, raw-secret/signature exclusion, public-key reuse rejection and concurrent enforcement of the two-approved-device ceiling. Do not mark this slice PASS until the Client receipt suites, full Worker unit regression and full D1 runtime suite pass on Machine 2.

No endpoint/route, D1 production database, secret binding, feature flag, edge/IP control, CORS policy or deployment was added. The new migration is repository source only and has not been applied to a real Cloudflare D1 database. The D1 repository is not yet called by an HTTP handler. Audit-event persistence and endpoint/operator review remain future gates.


40.17.7 hardening follow-up commits:
- `e06e69d56b57f01c80d6b1a08ebccd606d4ba54b` and `cd753cc106fb83680a24f52240ea2ad156280aeb` — stable receipt identity digest excluding signature and response timestamps
- `464853fa65fe6465831327eb92c39817b5f249cb` and `d5516309e6802cf9e22a78e78817e08001141e01` — tests for refreshed receipt validity windows and stable outer approval digest
- `5965740a669e97c7e4a29c9300f2c9bc63bdcfbf` and `654f3f18b98516e95b744089665861539f65f7c8` — persist stable `committedAt`/approval receipt ID claims instead of freezing response issuance time
- `f7f94013ed3b09e77f5953881568c5352f084ce8` — protocol clarification for semantic replay across fresh validity windows
- `df9fbc161d3026bfc9d6d846734409b2a5d7a7b9` — test fixture cleanup


40.17.7 final source hardening before Machine 2 verification:
- Bootstrap request claim now also requires that no workspace already exists; a fresh token cannot create a second Pilot workspace.
- Pair request claim and pending-device insertion both require fewer than two currently approved devices.
- Added DB triggers preventing a consumed bootstrap token from being reset, a claimed/terminal pairing session from being reopened, and a completed enrollment result from being rewritten.
- D1 tests now use an empty database state for bootstrap (the one-workspace invariant correctly rejects bootstrap if a workspace already exists), inject a device-insert failure to verify full-batch rollback, and separately exercise pairing against an existing workspace.
- Added D1 cases for expired bootstrap token, second-workspace rejection, one-open-session uniqueness with distinct code/nonce hashes, immutable consumed/claimed/completed state, pair rejection at the two-approved-device cap, cross-role public-key reuse, concurrent bootstrap and concurrent approval.

Additional commits:
- `ca3ca6235165d5d4843b074d62a0460e0fe16788` — immutable consumed token, claimed session and completed result guards
- `ab2b724b2f947ec2cc79c294a41213da29b82cdd` — empty bootstrap fixture and injected rollback test
- `4bd717e692b7f88353fc9b57ba80c216c341c86b` — enforce approved-device capacity during pair commit
- `4e293c2ddda7dac1773c26da16da702d025b0a4f` — test third-device pairing rejection
- `733d80f2c021b4848c58b88265f847d6a83c64c7` — distinguish open-session uniqueness from unique capability hashes
- `16dbef2f2724a537dc4044d9f57b188fe30a4e6a` — protocol update for immutable state guards

The local D1 suite now contains 18 focused enrollment persistence tests. Verification is still pending; no test result is inferred from source inspection.


Additional 40.17.7 review corrections:
- Bootstrap now fails closed before creating a transient request row if any Pilot workspace already exists; a second fresh capability cannot attempt a second workspace.
- Pair commit independently checks the approved-device count (< 2), not merely the later approval trigger.
- Bootstrap D1 tests start from an empty database state. The rollback case injects a test-only device-insert trigger failure and asserts the D1 batch rolls back the token consumption, request row and workspace together.
- Receipt replay digest canonicalization is now explicit and versioned as `MYSTICOS-SHARED-NOTES-ENROLLMENT-RECEIPT-DIGEST-V1`; it binds receipt/request/Hub/device/workspace/key/fingerprint/status identity fields and excludes randomized signature bytes plus per-response issuance/expiry timestamps. Full time-bound receipt signatures are still verified independently. This allows a retry after the original five-minute transport window to receive fresh signed timestamps while preserving the same approval identity.
- Protocol docs now state that migration `0002` is source-only and not applied to a real Cloudflare D1 database; no HTTP enrollment handler exists.

Latest commits:
- `a6cd12aba14d580b523445a35f324b418f9daa2d` — prevent bootstrap after a workspace already exists
- `733d80f2c021b4848c58b88265f847d6a83c64c7` — isolate open pairing-session uniqueness from code/nonce uniqueness
- `4e293c2ddda7dac1773c26da16da702d025b0a4f` — reject pair attempts at the two-approved-device ceiling
- `065c3517f7fc0db63d37a8049f4a5c10c0d60033` — publish the exact canonical stable receipt-digest input
- `886da3d4a7078eed235fefd5331a97dd1cb7d65b` — clarify source-only migration and disabled endpoint boundary

Verification remains pending on Machine 2. The D1 suite has 18 cases; no local or remote test run is claimed.


Capability-hash interoperability hardening:
- Exported Worker `enrollmentCapabilitySha256`, which validates canonical unpadded 32-byte base64url and hashes the decoded 32 bytes. It is the required helper for deriving bootstrap-token, pairing-code and pairing-nonce hashes passed to the D1 store; hashing the base64url text would be incorrect.
- Reused the helper inside bootstrap/pair canonical proof construction and added a known-answer test for both code and nonce bytes, plus malformed input rejection.
- Normative protocol now explicitly states decoded-byte hashing.
- Commits: `627643e31ed3b6fb3f27f6ba7a20baf5a6b9af15`, `25509c21abe6e9027206b2c67f09e7c4291ba835`, `85764ff0433f97c0715cf5aa939ad9bb8a1d8694`, `8535424e4f84ff61125250cbf36469bfc60cb14b`.

The 40.17.7 D1 suite remains 18 cases; Worker proof unit coverage gains one additional capability-hash test. All Machine 2 verification gates remain pending.


Pending-device cardinality hardening:
- The D1 migration now has a partial unique index allowing at most one `pending` device per workspace.
- Pair commit checks active device count (`approved` + `pending`) below two in both the request-claim and device-insert predicates. This blocks a second pending join while the first is awaiting administrator approval, even if another pairing session is manually created.
- Added a D1 test that first claims one pending device, then proves a second session cannot create another and direct D1 insertion cannot bypass the partial unique index.
- The normative pairing-code creation precondition now requires fewer than two active devices, no existing pending device and no other open session.
- Commits: `b01111fe05ed278757760751eb3f527bae7373b8`, `f75a35d12086b86fddc46751f389695890279ada`, `71b6fd1ea2cf092e65c73f9d4ef7ed1cb37536de`, `3765d35a532e36a76381b2372508132a3c5f647c`, `66d1ad35c64f6a2d5a441eac9cb5b3f514b36393`.

The focused D1 enrollment suite now contains 19 cases. Machine 2 verification remains pending.


Immutable identity binding follow-up:
- D1 triggers now prevent changes to a device's ID, workspace, signing/ECDH key IDs, public JWKs or fingerprint after insertion.
- Bootstrap token material/expiry, pairing session binding fields and enrollment request ID/kind/hash/claim marker are immutable. The existing consumed-token, claimed-session and completed-result state guards remain.
- D1 tests assert token expiry cannot be rewritten, pairing code binding cannot be changed after claim, and device signing-key identity cannot be changed.
- Commits: `939dc2b04d7d8be1c60b2d8a84ac5c678e4c2089`, `15df96335a2157c85fbf2d814b4a21ad35da2198`, `8bd033379c60ec12dfe6b1501717394fbe6e7ee1`.

The 40.17.7 D1 test count remains 19; verification is still pending on Machine 2.


Final test-fixture and secret-field review:
- The approved-device concurrency test now races one pending-device approval against a competing approved-device insert, respecting the one-pending-device invariant while proving the database cap remains atomic.
- The cross-role key-reuse test now deliberately reuses an existing ECDH key as a second device's signing key, so it exercises the cross-role trigger rather than only the same-role unique index.
- Stored response-claim secret filtering normalizes underscore/hyphen variants and rejects raw capability/token/code/nonce fields as well as signatures/private-key material.
- Commits: `5e3c1c9c63ac0e416b0704d897eca5c1a0981649`, `d35342b75bbbb75ae081343676bdaf515ba941ac`, `7949320439e0a4f43f7acc023c452e5143df5781`.

The D1 enrollment test file remains 19 cases. All 40.17.7 verification gates are still pending.


Device lifecycle state hardening:
- Added a database trigger that prevents an approved device from being downgraded to pending; revoked remains terminal.
- The concurrent approved-device ceiling test now also proves an approved identity cannot be returned to pending.
- Commits: `0cfc1fe0a8b297ed06be257e3652c1095feb557b`, `4dd475fe92e19fa8ae72ddd4978556cba8d999e0`, `67f669c0df604b914c11db744ac913b57a0141f4`.

D1 enrollment persistence coverage remains 19 tests. No Machine 2 test output has yet been supplied.


40.17.7 Machine 2 verification findings and corrective commits (verification still pending):
- Machine 2 Worker unit suite passed: 12 files / 105 tests.
- Machine 2 D1 enrollment persistence suite passed: 19/19.
- Client production build initially failed on `expectedKeyOps: string[]` not matching WebCrypto `KeyUsage[]`, plus an unused `canonicalizeEnrollmentReceipt` import. Corrected the parameter type and removed the unused import.
- Full D1 suite initially had 18 failures limited to Pull and Resync setup: both fixtures inserted the same placeholder `'{}'` signing/ECDH JWK values for two distinct devices. New public-key uniqueness triggers correctly rejected the duplicate fixture material. Updated both fixtures to use distinct per-device/per-role fixture strings and key IDs; production uniqueness triggers remain unchanged.
- Corrective commits: Client WebCrypto type, unused import, Pull fixture and Resync fixture are on `main`; rerun all checks on Machine 2 before marking PASS.

40.17.7 Machine 2 verification — PASS (2026-11-20):
- Production build: `npm run build` completed successfully on Machine 2. Vite emitted the existing advisory that some minified chunks exceed 500 kB; this is a size warning, not a build failure.
- Worker unit regression: `npm run test:shared-notes-hub` — 12 files / 105 tests passed.
- Full Worker D1 runtime suite: `npm run test:d1` — 8 files / 65 tests passed, including 19 enrollment persistence tests and the Pull/Resync persistence regressions.
- Client enrollment verification: `npx vitest run src/features/shared-notes/sync/security/enrollmentReceipt.test.ts src/features/shared-notes/sync/security/enrollmentTransportResponse.test.ts` — 2 files / 12 tests passed after replacing invalid placeholder JWK coordinates in the transport-response test fixture with valid P-256 points. Production curve-point validation was not weakened.
- Total verified tests across the three test commands: 182 passed (105 Worker unit + 65 Worker D1 + 12 Client enrollment).
- Machine 2 fast-forwarded `origin/main` to the fixture correction commit `d549f1a21710a63087b2b731530246d2e0bb025f` before the final Client test run.

Scope boundary remains unchanged: migration `0002` is source-only and has not been applied to a real Cloudflare D1 database. No enrollment HTTP route, endpoint enablement, secret binding, live Hub, trust-anchor deployment or production deployment was performed. These test results do not establish live enrollment or production synchronization.
## 40.17.8 pre-handler security review — request parsing and trust boundary (read-only)

Reviewed current main source:
- cloud/shared-notes-sync/src/security/strictJson.ts
- cloud/shared-notes-sync/src/security/strictJson.test.ts
- cloud/shared-notes-sync/src/security/enrollmentRequest.ts
- cloud/shared-notes-sync/src/security/enrollmentRequest.test.ts
- cloud/shared-notes-sync/src/security/enrollmentProof.ts
- cloud/shared-notes-sync/src/security/enrollmentStore.ts
- cloud/shared-notes-sync/migrations/0002_enrollment_idempotency.sql
- cloud/shared-notes-sync/src/index.ts

### Confirmed positive controls

1. The enrollment parser requires POST and application/json, rejects malformed/oversized Content-Length, and independently counts streamed bytes against the 4 KiB limit.
2. UTF-8 decoding uses fatal: true; malformed byte sequences are rejected.
3. The strict JSON parser rejects duplicate keys recursively, malformed/trailing JSON, unpaired UTF-16 surrogates, non-finite numbers, nesting beyond 16 levels and structures beyond 512 nodes. Parsed objects use a null prototype, preventing prototype-like keys from mutating object prototypes.
4. Enrollment schemas use exact required/allowed field sets and reject unknown top-level fields. Public JWKs are allowlisted; private d and other unknown members are not forwarded. JWK coordinates are canonical 32-byte base64url and WebCrypto import verifies actual P-256 points.
5. The Worker reconstructs bootstrap/pair canonical proof from parsed fields, validates UUIDs/device label/capabilities/keys, verifies the ECDSA proof signature and computes the canonical SHA-256 request hash itself. The client-supplied body has no accepted requestHash field. The proof hash excludes randomized signature bytes; bootstrap/pair capability digests are computed from decoded 32-byte values.
6. Pair canonical proof binds pairing session ID, nonce, request ID, device label, key IDs, public keys and pairing capability digest. Bootstrap proof similarly binds request ID, device label, key IDs, public keys and bootstrap capability digest.
7. No enrollment HTTP handler or route currently invokes this parser or the D1 enrollment repository. Enrollment routes remain disabled/not implemented.

### Integration risks that must be closed before an enrollment handler is added

1. commitBootstrapEnrollment and commitPairEnrollment accept structurally ordinary input objects containing requestHash, device fingerprint and public JWKs. The repository validates formats and payload consistency but does not independently prove that these values came from parseAndVerifyEnrollmentRequest. The store also does not recompute the device fingerprint or independently import/check P-256 points. This is not currently a reachable HTTP bypass because no enrollment handler exists, but a future handler MUST construct all repository inputs exclusively from the parser's verified result and trusted server-side state. Prefer an opaque/module-branded verified request or a narrow service API that accepts the verified parser result rather than raw caller-built input.
2. The future handler must derive token/code/nonce hashes using enrollmentCapabilitySha256 from the verified request's raw capability fields; it must never accept caller-supplied hashes or request hashes from JSON.
3. The future handler must map malformed proof, WebCrypto/import errors and body-stream failures to stable bounded client errors. Do not expose stack traces, cryptographic internals, raw capabilities, signatures or database details. The parser currently normalizes schema/body errors, but canonicalization/WebCrypto failures can surface as ordinary errors and need a deliberate handler boundary.
4. The future handler must select the request kind from the exact route, not from an untrusted body field, and must not call the D1 repository until proof signature, canonical hash, key point validity and capability format have all passed.
5. The D1 store's fingerprintSha256 should be derived from the same verified key pair and compared at the service boundary before persistence. The response claims must be assembled from committed database values, then signed only with a separately provisioned, pinned Hub signing key; no signing key or trust anchor is currently provisioned.
6. Before route work, add service-level tests proving that a raw/fabricated repository input cannot bypass proof verification, that the exact Worker-computed hash matches the Client canonical hash for both bootstrap and pair, and that same request ID with changed canonical content/capability is rejected without consuming a second capability.

### Assessment and boundary

- Strict JSON/body parsing and server-side canonical request-hash recomputation: source review positive; existing parser tests cover the current behavior.
- Parser-to-D1 trust binding: integration gate still open; no handler currently connects the two layers.
- No source code was changed as part of this read-only review. No test run is claimed for this review.
- No enrollment route, D1 migration application, secret binding, CORS/edge policy, trust-anchor provisioning, deployment or live Hub operation was added or enabled.
## 40.17.9 verified enrollment service boundary — implementation added; Machine 2 verification pending

Added:
- cloud/shared-notes-sync/src/security/enrollmentService.ts
- cloud/shared-notes-sync/src/security/enrollmentService.test.ts

Service boundary:
1. The service accepts a raw Request and invokes parseAndVerifyEnrollmentRequest internally. Callers cannot pass a fabricated ValidatedEnrollmentRequest, request hash, fingerprint, capability hash, device ID or workspace ID.
2. Bootstrap and pair request hashes and device fingerprints are taken only from the Worker's successfully verified parser result. Bootstrap capability hash and pair code/nonce hashes are independently derived from decoded capability bytes inside the service.
3. Device IDs and the initial bootstrap workspace ID are generated server-side. Pair workspace ownership is loaded from D1 using the verified pairing session ID; the existing atomic commit rechecks session state, capability hashes, expiry, approved creator and device limits.
4. The Hub key ID is an explicit trusted service option, validated as UUIDv4 and never accepted from the request body. Persisted response claims remain unsigned; this service does not sign receipts or provision a trust anchor.
5. Parser schema errors remain bounded EnrollmentRequestInputError responses. Unexpected parser/WebCrypto failures are normalized to EnrollmentProofRejectedError without exposing cryptographic internals.

Added service tests for bootstrap and pair orchestration, server-derived request/capability hashes, D1-derived pair workspace ownership, rejection of modified signed fields before any D1 batch, and rejection of caller-supplied requestHash/unknown fields before D1.

### Verification status and boundary
- Source files were created and fetched back from main. Machine 2 has not yet run the new service test file or the Worker unit/D1 suites; no PASS is claimed for 40.17.9.
- No enrollment route calls this service yet. The future route must choose the exact enrollment kind from the matched route and supply hubKeyId only from trusted Worker configuration.
- No migration was applied, no endpoint/feature flag/secret/CORS policy/trust anchor was enabled, and no deployment or live Hub operation occurred.


## 40.17.9 verified enrollment service boundary — Machine 2 verification PASS (2026-11-20)

Machine 2 synchronized origin/main by fast-forward to commit 22743cc92 and ran:

- `npm run test:unit -- src/security/enrollmentService.test.ts`: 1 file / 4 tests PASS.
- `npm run test:unit`: 13 files / 109 tests PASS.
- `npm run test:d1`: 8 files / 65 tests PASS.

The focused service tests and full Worker unit suite both passed. The D1 suite passed, including the 19 enrollment-store D1 tests. The focused 4-test run is a subset of the 109-test unit suite and is not added again to the aggregate count. Across the two full-suite commands, 174 test executions passed (109 unit + 65 D1).

Verification boundary:
- No production build was run for this 40.17.9 verification.
- These are local test-suite results from Machine 2, not a live Cloudflare D1 or deployed endpoint test.
- No enrollment HTTP route was added or enabled; no migration was applied to remote D1; no secret, signing key, trust anchor, CORS/edge policy or feature flag was provisioned; no deployment or live Hub operation occurred.


## 40.17.10 enrollment idempotency and receipt-claim hardening — Machine 2 verification PASS (2026-11-20)

Machine 2 ran the following commands successfully:

- Focused D1 enrollment store: `npx vitest run --config ./vitest.d1.config.ts src/security/enrollmentStore.d1.test.ts` — 1 file / 22 tests PASS.
- Full Worker unit suite: `npm run test:unit` — 13 files / 109 tests PASS.
- Full Worker D1 suite: `npm run test:d1` — 8 files / 68 tests PASS.

The focused 22-test run is included in the 68-test full D1 suite and is not added twice. Across the two full-suite commands, 177 test executions passed (109 unit + 68 D1).

The new D1 coverage confirms concurrent same-request/same-hash retries for bootstrap and pair return one newly committed result plus one replay of identical stored claims, with only one workspace/device/request or claimed session/pending device/request. The added authority-claim test rejects unknown response claims before capability consumption or enrollment state creation.

Verification boundary:
- Results are Machine 2 local unit and D1 test-runtime results, not a deployed Cloudflare D1 or live Hub test.
- No production build was run for this verification.
- No enrollment HTTP route was added or enabled; migration 0002 was not applied to remote D1; no secrets, signing key, trust anchor, CORS/edge policy or feature flag was provisioned; no deployment or live Hub operation occurred.

Changes on `main`:

1. `cloud/shared-notes-sync/src/security/enrollmentStore.ts`
   - Enrollment response persistence now enforces an exact top-level public-claims allowlist.
   - Bootstrap may include only the stable `approvalReceiptId` addition; pair responses may not.
   - Unrecognized authority-like claims (for example role/owner/admin flags) are rejected before the D1 batch can consume a capability or create enrollment state.
   - Existing checks still bind request ID/hash, workspace/device IDs, key IDs, fingerprint, Hub key ID, status and commit timestamp to the expected transaction input.

2. `cloud/shared-notes-sync/src/security/enrollmentStore.d1.test.ts`
   - Added concurrent same-request/same-hash retry coverage for bootstrap: exactly one non-replayed result and one replayed result, identical stored claims, one workspace/device/request.
   - Added the equivalent concurrent same-request/same-hash retry coverage for pair: exactly one claimed session/pending device/request and identical stored claims.
   - Added rejection coverage for unknown authority claims, and asserted that no token consumption, request row or workspace is created.
   - Existing changed-hash conflict tests and different-request concurrency tests remain in place.

Verification is pending Machine 2. No test result or PASS is claimed for 40.17.10 yet. The tests exercise the repository's local D1 test runtime, not a deployed Cloudflare D1 database.

Boundary unchanged: no enrollment HTTP route was added or enabled; migration 0002 was not applied to remote D1; no secrets, signing key, trust anchor, CORS/edge policy or feature flag was provisioned; no deployment or live Hub operation occurred.


## 40.17.11 endpoint security preflight — Machine 2 verification PASS (2026-11-20)

### Worker-side regression coverage

Updated `cloud/shared-notes-sync/src/index.test.ts`:

- Verifies disabled challenge, pair, Push and Pull routes all return the stable 503 `HUB_ENDPOINT_NOT_ENABLED` response and do not call D1.
- Verifies an untrusted-origin OPTIONS preflight receives no `Access-Control-Allow-Origin`, credentials, methods or headers, and does not touch D1.
- These tests document the current deny-by-default behavior. They do not configure CORS or prove Cloudflare edge enforcement.

### Required infrastructure/operator decisions before any endpoint opt-in

1. **Origin policy:** identify exact production client origins, environment separation and ownership. No wildcard origin, reflected arbitrary Origin, or credentialed CORS. Permit only required methods and headers after the client contract is frozen. Non-browser/service clients must use authenticated request proofs; CORS is not authentication or CSRF protection.
2. **Edge abuse controls:** configure Cloudflare WAF/custom rules and edge rate limiting before Worker execution. Define limits for enrollment attempts, challenge issuance, and sync traffic; include burst/window, action, exceptions and alerting. Do not substitute an in-Worker counter or an environment boolean for edge enforcement. Treat `CF-Connecting-IP` as trustworthy only at the Cloudflare edge and never accept a client-supplied forwarding header as identity.
3. **Request resource limits:** retain bounded body parsing; set platform request/body/time limits and explicit concurrency/CPU budgets. Add per-capability and per-device controls at the edge where possible, with D1 atomic quotas as a separate state-integrity layer.
4. **Two-admin trust model:** specify distinct administrator identities, independent approval, recovery/revocation, audit trail and separation of duties. No single-admin bypass or client-selected authority claims.
5. **Hub signing-key pinning:** define out-of-band trust-anchor provisioning, key ID/algorithm/curve constraints, rotation overlap, revocation and recovery. No request-provided key may establish its own trust anchor.
6. **Operational proof:** capture reviewed ruleset IDs/configuration, origin inventory, rate-limit thresholds, alert routing, and rollback/incident procedure before any endpoint flags are considered.

### Explicit status and boundary

- This is a security preflight and fail-closed regression step, not endpoint activation.
- Machine 2 targeted Worker route suite: `src/index.test.ts` — 1 file / 17 tests PASS.
- Full Worker unit suite: 13 files / 111 tests PASS.
- Full Worker D1 suite: 8 files / 68 tests PASS.
- Total full-suite executions: 179 (111 unit + 68 D1). The targeted 17 tests are included in the 111 unit tests and are not counted twice.
- No production build was run as part of this verification.
- No production origin was guessed or allowlisted; no Cloudflare WAF/rate-limit rule was created or enabled; no trust anchor or admin identity was provisioned.
- No enrollment route, secret, feature flag, D1 migration or deployment was enabled. Migration 0002 remains source-only and has not been applied to remote D1.


## 40.17.12 administrator authority and Hub signing-key operations — design documented; implementation/provisioning not started

Updated protocol document: `ui/command-center/docs/integrations/SHARED_NOTES_DEVICE_ENROLLMENT_PROTOCOL.md`, §19.

### Decisions preserved and clarified

- Preserves the previously accepted Pilot policy: first device is initial administrator; it explicitly approves the second device after checking the exact ECDH fingerprint; both approved devices then have equal administrator rights.
- Clarifies this is a two-admin membership model, **not** a two-person approval quorum. Either administrator can approve/revoke within the two-device limit. The residual risk of one compromised administrator adding an attacker device or revoking the other is explicit.
- A pending device has no admin/sync authority. Revocation is terminal; re-enrollment uses fresh identities. The Hub remains authoritative.
- If the owner later wants one-admin-compromise resistance, that is a policy change requiring a separate quorum and recovery design, not an implicit implementation detail.

### Hub signing-key lifecycle design

- Separates the Hub receipt-signing key from device keys, capability secrets and application-release signing identity.
- Requires dedicated P-256 ECDSA signing, non-exportable HSM/KMS custody (or equivalent isolated signer), least-privilege service access, audited key administration and no private key in Git, Worker variables, D1, browser storage or logs.
- Requires signatures over server-constructed canonical claims only after the enrollment transaction reaches its defined commit point.
- Preserves independent application-release pinning of the complete canonical manifest. The client must fail closed for unknown, expired, revoked or mismatched keys.
- Defines generated, staged, active, retiring and retired states plus emergency revocation and recovery.
- Explicitly notes the current trust-anchor implementation is a singleton and does not implement multi-key overlap. A reviewed client protocol/release change is required before rotation overlap; no silent fallback or Hub-delivered pin update.
- Leaves overlap duration, historical receipt retention and incident contacts as explicit deployment decisions rather than inventing values.

### Verification and safety boundary

- This is a documentation/design change only; no source code, Worker configuration, key material, administrator identity, D1 schema or deployment was changed.
- No real key or fingerprint was supplied or provisioned. `BUNDLED_HUB_TRUST_ANCHOR` remains null.
- No endpoint was enabled; migration 0002 remains unapplied to remote D1; no Cloudflare edge policy or secrets were changed.
- No Machine 2 test was required or run because no executable source changed. This is not a security audit or production authorization.
- Before implementation, owner must reconfirm acceptance of the equal-admin residual risk and operators must approve signer custody, rotation windows, historical receipt policy and incident ownership.


## 40.17.13 Hub key-management and signing architecture — design documented; no provider selected

Updated protocol document: `ui/command-center/docs/integrations/SHARED_NOTES_DEVICE_ENROLLMENT_PROTOCOL.md`, §20.

### Architecture defined

- Separates Enrollment Worker, D1 enrollment repository, dedicated signing boundary and independently authenticated application-release trust boundary.
- Defines a narrow purpose- and version-scoped P-256 ECDSA signer contract with strict canonical payload validation and 64-byte IEEE-P1363 output. No arbitrary-byte signing API.
- Requires authenticated workload identity/service-to-service authorization, environment separation, quotas, bounded requests and separate key-administration identity.
- Defines a durable D1 signing-job/outbox workflow: freeze claims and create job atomically with enrollment; sign outside the D1 transaction; verify and persist signed result before it can be retrieved; retry same job ID/digest after timeout or crash.
- Signing failure leaves enrollment non-authorizing and receipt-pending. No unsigned approved receipt and no protected sync.
- Defines signer key-state enforcement, coordinated release pin cutover, emergency disable/revoke, audit, monitoring and incident response.
- Calls out that current singleton client pin does not support multi-key overlap; rotation needing overlap is blocked until client support exists or a controlled maintenance window is approved.

### Explicit implementation boundary

- Provider-neutral design only. No vendor, product, service binding, signer endpoint, credential, secret name or deployment topology was selected.
- No signer adapter, D1 signing-job migration, route, Worker configuration or executable source was changed.
- No key or fingerprint was generated/provisioned. `BUNDLED_HUB_TRUST_ANCHOR` remains null.
- No endpoints were enabled; migration 0002 remains unapplied to remote D1; no Cloudflare edge controls, secrets or deployment were changed.
- No Machine 2 tests were run because this step changed documentation only. No production security or compatibility claim is made.

### Next gates

Select and verify a concrete signer against the actual Worker runtime; review workload identity and provider capabilities; design the D1 signing-job state machine and crash/replay tests; define key revocation and historical receipt policy; obtain independent security review and separate owner approval before implementing the adapter. Keep all enrollment/sync endpoints disabled.


## 40.17.14 Signer provider evaluation — shortlist documented; no provider selected

Updated protocol document: `ui/command-center/docs/integrations/SHARED_NOTES_DEVICE_ENROLLMENT_PROTOCOL.md`, §21.

### Evaluation result

- Compared AWS KMS asymmetric signing and Google Cloud KMS asymmetric signing against P-256/SHA-256, key custody, authorization, signature encoding and Cloudflare Worker integration requirements.
- Both publish support for NIST P-256 ECDSA/SHA-256. Both return ECDSA signatures in DER form, so MysticOS needs a strict DER-to-IEEE-P1363 converter, scalar/length checks and independent WebCrypto verification before accepting a result.
- AWS candidate requires narrowly scoped IAM/key policy and a proven Worker-to-AWS authentication path.
- Google candidate requires narrowly scoped key-version IAM permission and a proven Worker-to-Google authentication path / identity broker.
- Cloudflare Worker Secrets/Secrets Store are secret-value bindings, not an HSM signing service. Service Bindings can isolate an internal gateway but do not themselves establish external KMS workload identity or private-key custody.

### Decision

- No provider selected. AWS KMS and Google Cloud KMS remain candidates pending an actual non-production compatibility spike.
- Do not use Cloudflare Secrets Store as the Hub signer or as a substitute for a managed non-exportable asymmetric key.
- A gateway/broker is only acceptable if it delegates to a real managed KMS/HSM, authenticates callers strongly, enforces exact signing purposes and has independent audit/revocation.
- No vendor credentials, key material, production account resources, Worker binding or endpoint were created or configured.

### Next proof gates

- Demonstrate short-lived, audience-bound Worker-to-provider identity and denial of wrong caller/environment.
- Prove least privilege for a disposable P-256 test key and one test signing purpose.
- Verify DER-to-P1363 conversion, exact 64-byte output, scalar bounds and WebCrypto signature verification.
- Test wrong key/algorithm/purpose, malformed DER, disabled/revoked key, timeout and provider errors fail closed.
- Verify audit principal/key version/outcome, latency, quotas, regional constraints, costs and application-level job retry semantics.
- Obtain independent security review and explicit owner approval before any production provisioning.

No Machine 2 tests were run because this step changed documentation only. No compatibility claim is made. `BUNDLED_HUB_TRUST_ANCHOR` remains null, no signer is connected, migration 0002 remains unapplied to remote D1, and all enrollment/sync endpoints remain disabled.


## 40.17.15 non-production signer compatibility spike — DER/P1363 primitive; Machine 2 unit verification PASS

### Scope implemented on source branch main

- Added `cloud/shared-notes-sync/src/security/ecdsaDer.ts` with a strict ASN.1 DER ECDSA P-256 to 64-byte IEEE-P1363 converter.
- Parser enforces sequence and INTEGER tags, exact sequence/input length, minimal DER length encoding, positive scalar encoding, no redundant sign padding, scalar width <= 32 bytes, and P-256 scalar range (1 le r,s < n). Trailing bytes and malformed lengths are rejected.
- Added `cloud/shared-notes-sync/src/security/ecdsaDer.test.ts` using a fixed public RFC 6979 P-256/SHA-256 known-answer signature. The test converts its DER representation, checks exact 64-byte P1363 output and verifies the result with WebCrypto against the published public JWK/message vector.
- Negative tests cover truncated/oversized/trailing data, wrong tags/sequence lengths, negative/zero/non-minimal scalars and scalar equal to the P-256 group order.
- This is a pure conversion/verification proof. It does not call AWS KMS or Google Cloud KMS and does not add a production signer adapter or endpoint.

### Machine 2 verification instructions

From the Worker directory on Machine 2, after the normal safe fast-forward sync, run:

```powershell
npx vitest run --config ./vitest.config.ts src/security/ecdsaDer.test.ts
npm run test:unit
```

Report the exact terminal output. Do not claim PASS until these commands complete on Machine 2.

### Provider identity and real KMS gates remain unverified

- No AWS or Google account, project, role, workload identity, service account, token, secret, key or signer endpoint was created or configured.
- Cloudflare Workers documentation describes using Wrangler secrets for external-service credentials; this alone is static credential delivery, not proof of short-lived workload identity. Google Workload Identity Federation documentation lists supported external identity sources and requires a valid external identity provider; Cloudflare Workers is not established as a supported source by this spike.
- AWS KMS `Sign` supports `ECDSA_SHA_256` and requires `kms:Sign`; AWS documents P-256 key spec and that private key material does not leave KMS unencrypted. Google Cloud KMS supports `EC_SIGN_P256_SHA256` and requires `cloudkms.cryptoKeyVersions.useToSign`. Provider-specific DER behavior still needs an end-to-end call in a disposable non-production account.
- References: AWS Sign API https://docs.aws.amazon.com/kms/latest/APIReference/API_Sign.html ; AWS key specs https://docs.aws.amazon.com/kms/latest/developerguide/symm-asymm-choose-key-spec.html ; Google signatures https://docs.cloud.google.com/kms/docs/create-validate-signatures ; Google algorithms https://docs.cloud.google.com/kms/docs/algorithms ; Cloudflare external services https://developers.cloudflare.com/workers/configuration/integrations/external-services/ ; Google WIF https://docs.cloud.google.com/iam/docs/workload-identity-federation.
- Therefore provider authentication, wrong-caller denial, provider IAM least privilege, audit principal, key disable/revoke, latency, quotas, pricing and retry-after-timeout remain NOT TESTED.
- No real KMS signing key, trust anchor or credential was generated. `BUNDLED_HUB_TRUST_ANCHOR` remains null. No Worker config, D1 migration, endpoint, edge policy or deployment was changed.
- Machine 2 final rerun: `npx vitest run --config ./vitest.config.ts src/security/ecdsaDer.test.ts` — 1 file / 5 tests PASS; `npm run test:unit` — 14 files / 116 tests PASS.
- The focused 5-test run is included in the full 116-test unit suite and is not counted twice. The first run's one failure was traced to a malformed test fixture that was actually valid DER; the fixture was corrected to a genuinely truncated sequence. The production converter was not weakened or changed.
- 40.17.15 unit verification is **PASS on Machine 2**. This does not verify a live AWS/Google KMS call, provider identity/IAM, audit, revocation, timeout, production signer adapter or deployed Hub. The two source files remain test support only and do not enable enrollment/sync.


### 40.17.15 Machine 2 first-run finding and fixture correction

Machine 2 first run reported:
- Focused DER suite: 4/5 passed, 1 failed.
- Full Worker unit suite: 13/14 files passed; 115/116 tests passed, 1 failed.
- The fixed RFC 6979 conversion + WebCrypto verification test passed.
- Failure was the supposed truncated fixture `3006020101020101`: it is actually a valid DER SEQUENCE containing INTEGER 1 and INTEGER 1, so the converter correctly accepted it. This was a test-fixture defect, not a production parser defect.
- Corrected only the fixture to `30060201010201`, whose declared sequence body is truncated. Production converter was not weakened or changed.
- Correction commit: `d491e19944e04dee8abf5dc3123240d8c677434b`.
- Machine 2 rerun is required. Status remains verification pending until exact rerun output is supplied.


## 40.17.16 provider-neutral Hub receipt signer contract — Machine 2 unit verification PASS

### Scope added on `main`

Created `cloud/shared-notes-sync/src/security/hubReceiptSigner.ts`:

- Defines one fixed signing purpose, `mysticos.shared-notes.enrollment-receipt.v1`, and one fixed provider algorithm, `ECDSA_SHA_256`. Callers cannot select arbitrary algorithms or purposes through the public contract.
- Defines a durable-job-shaped input containing UUIDv4 job ID, trusted key ID and the exact canonical UTF-8 payload frozen by the signing-job record. Payload size is bounded to 16 KiB; unstable UTF-8 is rejected.
- Defines a narrow provider interface that receives the immutable job ID, key ID, purpose, fixed algorithm and exact message bytes. Provider-specific authentication, IAM and network transport remain outside this module.
- Requires provider key ID and algorithm metadata to match the independently configured trusted key and fixed algorithm.
- Converts strict provider DER signatures through the 40.17.15 P-256 DER parser, imports the independently configured P-256 public JWK, and verifies the signature with WebCrypto before returning a 64-byte IEEE-P1363 envelope.
- Provider errors/timeouts propagate as failures; no receipt is fabricated on failure.

Created `cloud/shared-notes-sync/src/security/hubReceiptSigner.test.ts` with six provider-mock tests covering the fixed purpose/algorithm and successful known-answer verification, untrusted key ID rejection before provider access, unsupported purpose and oversized payload, provider key/algorithm substitution, malformed DER and invalid cryptographic output, and provider timeout/transport failure.

### Explicit limits

- The module is not wired into `enrollmentService.ts`, D1 persistence, a durable signing-job/outbox state machine or any HTTP route.
- The provider is a typed interface only. No AWS/Google adapter, workload identity, IAM policy, credential, account resource, real KMS call, audit event, key disable/revocation test or provider-enforced timeout was implemented.
- The caller must supply a payload already canonically serialized and frozen by the trusted signing-job workflow; this module bounds and signs the exact supplied bytes but does not define the receipt claim schema or independently canonicalize JSON.
- No key material was generated. `BUNDLED_HUB_TRUST_ANCHOR` remains null; enrollment/sync endpoints remain disabled; migration 0002 remains unapplied to remote D1; no Worker configuration or deployment changed.

### Machine 2 verification — PASS

- Focused `npx vitest run --config ./vitest.config.ts src/security/hubReceiptSigner.test.ts`: 1 file / 6 tests PASS.
- Full `npm run test:unit`: 15 files / 122 tests PASS.
- The focused six tests are included in the full 122-test unit suite and are not counted twice.
- 40.17.16 provider-neutral signer contract unit verification is **PASS on Machine 2**. This is contract/mock coverage only, not provider compatibility or production authorization.


## 40.17.17 Durable Signing Job & Outbox State Machine — design frozen

Updated `ui/command-center/docs/integrations/SHARED_NOTES_DEVICE_ENROLLMENT_PROTOCOL.md`, §22.

### State-machine contract recorded

- One immutable UUIDv4 signing job per enrollment request, bound to trusted Hub key ID, fixed receipt purpose/algorithm, canonical UTF-8 claims and SHA-256 payload digest.
- Atomic enqueue requirement: enrollment identity, immutable claims and outbox job must commit in the same D1 batch. Duplicate request replay returns the same job; changed request hash/kind conflicts.
- States: `pending → signing → signed`; expired lease permits a new `signing` lease for the same immutable job; transient provider failure may requeue to `pending`; `signed` is terminal.
- Conditional lease claim installs a fresh lease token/expiry and increments attempts. Signer invocation is forbidden unless the worker reads back and proves current lease ownership.
- Completion is conditional on job ID, lease token, state, digest, trusted key, purpose and algorithm. Only a locally verified 64-byte P1363 signature may be persisted.
- Stale lease holders cannot complete or overwrite. Provider timeout/crash recovery retries the exact same job ID and exact payload/digest; ECDSA byte-for-byte determinism is not assumed.
- Receipt retrieval returns a signed envelope only from durable `signed` state. Pending/signing is explicitly non-authorizing; pending pair devices remain pending.
- Failure matrix covers crash at enqueue/claim/provider/commit/HTTP-response boundaries, concurrent claims, lease takeover, payload/key/purpose/algorithm tampering, malformed/invalid signatures, duplicate enqueue and signed-row immutability.

### Scope and safety boundary

- This is a protocol/design freeze only. No migration 0003, D1 repository implementation, Worker orchestration, signer integration or HTTP route was added in 40.17.17.
- Existing 40.17.16 signer remains a tested provider-neutral primitive only; it is not connected to enrollment or D1.
- Migration 0002 remains source-only and unapplied to remote D1. No provider, credential, key, trust anchor, Worker binding, feature flag, endpoint or deployment was changed.
- No Machine 2 tests were run because this step changed documentation only. No implementation or production-readiness claim is made.
- Next implementation gate: add an additive D1 migration and D1-backed enqueue/claim/lease/complete/requeue operations, integrate job creation atomically into both enrollment commit paths, and test crash/retry/race/immutability on Machine 2's local D1 runtime.


## 40.17.18 D1 Durable Signing Job & Outbox implementation — Machine 2 verification pending

### Source delivered on GitHub `main`

1. `cloud/shared-notes-sync/migrations/0003_enrollment_signing_jobs.sql`
   - Adds `enrollment_signing_jobs`, unique per enrollment request and linked by foreign key.
   - Constrains the receipt purpose and algorithm, payload size/JSON shape, SHA-256 digest format, lease/signature state invariants and P1363 hex encoding.
   - Enforces immutable job identity/key/purpose/algorithm/payload/digest, legal state transitions, terminal signed/quarantined states and append-only rows.

2. `cloud/shared-notes-sync/src/security/enrollmentStore.ts`
   - Bootstrap and Pair now create a signing job in the same D1 batch as the enrollment commit.
   - Public receipt claims are serialized in fixed property order. The exact stored UTF-8 JSON is SHA-256 hashed and frozen into the job.
   - `StoredEnrollmentResult` exposes the stable `signingJobId`; same-request retries return the existing job ID and cannot enqueue another logical job.
   - Adds job lookup, conditional claim with random lease token and bounded expiry, payload digest/canonical JSON/key binding verification before use, P-256 P1363 scalar/length checks, conditional completion under the current unexpired lease, transient requeue and integrity quarantine.
   - Lease takeover increments attempts while retaining the same immutable job ID, key ID, purpose, algorithm, payload bytes and digest. Expired/stale leases cannot complete or requeue.

3. `cloud/shared-notes-sync/src/security/enrollmentStore.d1.test.ts`
   - Adds D1 coverage for atomic Bootstrap/Pair outbox creation, payload digest, one-job replay behavior, single lease ownership, expiry takeover, stale completion denial, signed terminal immutability, requeue under current lease and malformed signature rejection.

### Machine 2 commands — run after normal safe fast-forward sync

From `T:\MysticOs Máy 2\cloud\shared-notes-sync`:

```powershell
npx vitest run --config ./vitest.d1.config.ts src/security/enrollmentStore.d1.test.ts
npm run test:d1
npm run test:unit
```

Report the exact terminal output. Do not mark 40.17.18 PASS until all requested Machine 2 results are reviewed.

### Explicit boundary

- Migration 0003 is source-only and has not been applied to remote/production D1. The D1 migration is applied only by the local D1 Vitest harness during the requested test run.
- No provider adapter, signer worker/processor, scheduler, provider retry orchestration, receipt retrieval route or signed admin-approval receipt flow is connected yet. The D1 completion function is a persistence boundary for a signature already verified by the trusted signer module; it does not itself call or cryptographically verify a provider.
- No AWS/Google KMS account, credential, key, Hub trust anchor, Worker binding, endpoint, feature flag, remote migration or deployment was created or changed.
### Machine 2 verification — PASS (2026-11-20)

Machine 2 supplied the exact terminal output:
- Focused `enrollmentStore.d1.test.ts`: **28/28 passed** (1 test file).
- Full D1 suite: **75/75 passed** (8 test files).
- Full unit suite: **126/126 passed** (16 test files).
- Combined regression total: **201/201 passed** across the D1 and unit suites. The focused 28-test run is a subset of the D1 suite and is not added again to this total.

The focused run completed at 09:39:52; the full D1 run at 09:39:57; the unit run at 09:40:05. This verifies the local D1 persistence implementation and the current Worker unit/D1 regression suites on Machine 2. It does not verify a remote Cloudflare D1 deployment or any signer/provider integration.

### Verification boundary and next implementation gate

40.17.18 is **verified on Machine 2**. The next slice is to implement the trusted signer processor around this durable outbox: claim a job, obtain a signature from an explicitly configured trusted signer, independently verify the returned P-256 signature against the frozen payload and trusted Hub key, then complete the job only under the current lease. Provider timeout/crash/retry behavior and receipt retrieval/approval orchestration must remain separate gates. Do not add a live provider credential, remote D1 migration, HTTP route or deployment as part of that slice without a separately approved plan.


## 40.17.19 Isolated durable enrollment signing processor — implementation added; Machine 2 verification pending

### Source delivered on GitHub `main`

1. `cloud/shared-notes-sync/src/security/enrollmentSigningProcessor.ts`
   - Adds a one-job processor over the durable repository boundary. It claims a lease, passes the exact frozen payload to the fixed-purpose provider-neutral signer, and completes only with the same job ID, lease token, payload digest and key ID.
   - Adds a D1 repository adapter over the existing claim/complete/requeue/quarantine functions.
   - Returns explicit outcomes for signed, busy, retry queued, quarantined and lease lost.
   - Transient provider/configuration failures requeue only under the current lease. A cryptographically malformed, substituted or invalid provider signature is classified as provider-output integrity failure and quarantined only under the current lease.
   - The processor is not mounted to Worker fetch, HTTP routes, cron or scheduled events. Provider and trusted public key are explicit dependencies; no request-controlled key selection exists.

2. `cloud/shared-notes-sync/src/security/hubReceiptSigner.ts`
   - Adds `HubReceiptProviderOutputError` to distinguish untrusted provider signature output from provider transport/timeout errors. Provider-call failures still propagate as transient errors; malformed DER, provider key/algorithm substitution and cryptographically invalid signatures are integrity failures.

3. `cloud/shared-notes-sync/src/security/enrollmentSigningProcessor.test.ts`
   - Adds tests for verified successful completion, busy lease without provider invocation, transient timeout requeue, malformed provider output quarantine and stale-lease completion rejection.

### Machine 2 verification

Run from `T:\MysticOs Máy 2\cloud\shared-notes-sync`:

```powershell
npx vitest run --config ./vitest.config.ts src/security/hubReceiptSigner.test.ts src/security/enrollmentSigningProcessor.test.ts
npm run test:unit
npm run test:d1
```

Report exact terminal output. Do not mark 40.17.19 PASS until focused tests and both full regression suites are reviewed.

### Explicit boundary

- No concrete AWS/GCP KMS adapter, provider timeout enforcement, IAM/workload identity, secret, key material or remote provider resource was added.
- No trusted Hub public-key configuration was provisioned; callers must provide the independently trusted key. A missing/mismatched key must not be sourced from an enrollment request.
- No scheduler, batch poller, HTTP endpoint, receipt retrieval route, approval flow, remote D1 migration, Worker binding, feature flag or deployment was added.
- A production caller must enforce a bounded provider timeout shorter than the configured lease, and must not run this processor until the provider and trusted key configuration have passed a separate review.


### 40.17.19a Machine 2 first-run finding and test-fixture correction

Machine 2 focused run found 10/11 passing; all 75/75 D1 tests passed. The one unit failure was isolated to the new test fixture: its option was declared as `claimed` but the mock repository read `claim`, so the intended `null` busy result was ignored and the default signed job was returned. Corrected the fixture to read `overrides.claimed` in commit `51b3ece32d8ebb00775fa5d8317bfc4b11c08078`. This is a test-only correction; processor production code was not changed. Rerun the focused signer/processor tests and both full suites before marking this slice verified.

## 40.17.19b Expired-lease signer preflight — implementation added; Machine 2 verification pending

### Review finding and source change

- D1 claim returns a lease token and expiry only after the conditional claim/read-back. D1 completion, requeue and quarantine each independently require the same current lease token and an unexpired lease, so a stale worker cannot commit a terminal or retry transition.
- The processor previously relied on those D1 write guards but could still invoke the external signer if a lease had expired between claim/read-back and provider invocation (or if a repository implementation returned an already-expired lease).
- Added a canonical timestamp/expiry preflight immediately before provider invocation. If the lease expiry or observed clock value is malformed/non-canonical, or the lease has expired, the processor returns `lease_lost` without calling the provider. D1 conditional guards remain authoritative; this preflight is an additional external-call avoidance check, not a replacement for database fencing.
- Added a regression test asserting an already-expired claimed lease never invokes the provider and never attempts completion or requeue.

### Provider timeout and retry semantics review

- The current provider interface returns a Promise and has no `AbortSignal`, deadline or provider-specific request timeout contract. The processor therefore does **not** enforce a hard provider timeout.
- Production adapter must enforce a bounded network/SDK timeout materially shorter than the configured lease, include cancellation where the provider SDK genuinely supports it, and retain the same immutable job ID/payload digest on retry.
- A local `Promise.race` alone is insufficient: it can stop waiting while the remote signing request continues. If the request may have reached the provider before timeout, retry can produce another ECDSA signature for the same job; the state machine must tolerate that and only the current lease holder may persist a locally verified result.
- If the provider supports idempotency/correlation, use the durable signing job ID as the stable correlation key. Do not assume deterministic ECDSA signatures or that client-side cancellation proves the provider did not execute.
- Provider transport/configuration failures remain retryable; malformed, substituted or cryptographically invalid signature output remains quarantined. A late response after lease loss must never be persisted by the stale worker.

### Verification and boundary

- Machine 2 must rerun the focused signer/processor tests, full unit suite and full local D1 suite before this slice is marked verified.
- No provider adapter, timeout implementation, workload identity, IAM, credential, key, scheduler, route, remote migration or deployment was added. Processor remains isolated and unmounted.
- Next gate after Machine 2 verification: design a provider-adapter compatibility spike with explicit provider choice, caller identity, timeout/cancellation behavior, idempotency/correlation, audit evidence and disposable non-production key. Do not provision external resources without separate approval.


## 40.17.20 Lease-aware provider timeout and cancellation boundary — implementation added; Machine 2 verification pending

### Source changes

- Extended the provider-neutral signer contract with an optional AbortSignal. Provider adapters should pass it to their SDK/network request when genuine cancellation is supported.
- The enrollment signing processor now wraps each provider invocation with a hard timeout. The timeout aborts the signal and rejects the signing attempt, causing the existing transient-failure path to requeue only under the current lease.
- Default lease is 60 seconds and default provider timeout is 30 seconds. The configured timeout must leave at least a 5-second safety margin before lease expiry; invalid settings fail before claiming a job.
- A provider that ignores cancellation may still finish remotely after timeout. Its late result is ignored by the settled timeout wrapper and cannot reach completion. D1 lease-token and unexpired-lease conditions remain the authoritative write fence.
- This does not promise exactly-once provider execution. Retries keep the same durable job ID and immutable payload; providers that support idempotency/correlation should use that job ID.

### Added tests

- Provider timeout fires, abort signal is raised, the job is requeued, and no completion occurs.
- A late provider signature after timeout is ignored and cannot complete the job.
- Timeout configuration that violates the 5-second lease safety margin is rejected before repository claim.

### Machine 2 verification — pending

Run from T:\\MysticOs Máy 2\\cloud\\shared-notes-sync:

```powershell
npx vitest run --config ./vitest.config.ts src/security/hubReceiptSigner.test.ts src/security/enrollmentSigningProcessor.test.ts
npm run test:unit
npm run test:d1
```

Record the exact output. Do not mark 40.17.20 verified until the focused tests and both full suites pass.

### Explicit boundary

- No concrete AWS/GCP KMS adapter, provider SDK, workload identity, IAM policy, credential, key, external audit event or real provider request was added.
- No Worker route, cron/scheduler, batch poller, receipt retrieval route, approval flow, remote D1 migration or deployment was added. Processor remains isolated and unmounted.
- AbortSignal is a cancellation request, not proof that a remote provider stopped executing. The current lease remains the only authority allowed to persist a signature.
