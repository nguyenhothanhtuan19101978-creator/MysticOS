# MysticOS Shared Notes Pilot — Implementation Plan

- Status: Planning only; no code or infrastructure changes authorized
- Date: 2026-11-18
- Target branch: `main`
- Governing specification: [SHARED_NOTES_PILOT_SPEC.md](./SHARED_NOTES_PILOT_SPEC.md)

## 1. Implementation principles

- Build a new, isolated Shared Notes feature; do not extend Excel Center, Knowledge or Council Work.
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

Tasks:
- Replace placeholder operation payload with discriminated schemas for CREATE, UPDATE, DELETE and RESTORE.
- Define API request/response schemas, per-operation outcomes and stable error codes.
- Define idempotency behavior, base-version checks, cursor semantics and conflict-resolution operations.
- Define IndexedDB indexes, migrations and transaction boundaries.
- Define device challenge/signature canonicalization, replay protection and revocation semantics.
- Define backup/export/restore format.

Exit criteria:
- Technical specification and API Contract have no unresolved implementation-critical ambiguity.
- Security review confirms the synthetic-data-only boundary and E2EE release gate.

### Phase 2 — Local-first Shared Notes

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
- Pairing, owner approval and revocation.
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

## 7. Immediate next action

Complete Phase 0 as a read-only investigation and present:
1. the verified active navigation path;
2. the recommended exact module registration point;
3. the final source-file change map;
4. any integration risks requiring owner approval.

Do not begin implementation until that review is accepted.
