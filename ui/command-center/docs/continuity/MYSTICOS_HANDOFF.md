# MysticOS - Continuity Handoff

## Purpose

Resume work after moving to another machine without repeating completed work,
losing local changes, or weakening approved architecture and evidence requirements.

## Current continuity checkpoint — 2026-12-11 — Recovery orchestration verification and quiescence audit

### Repository and local verification

- Repository: `nguyenhothanhtuan19101978-creator/MysticOS`.
- Work remains directly on GitHub `main`; no branch or pull request was created.
- Exact reviewed and owner-verified local/remote HEAD: `467df0d960acee4bee643936e2141172905c83e9`.
- Owner's latest local status: `## main...origin/main` (clean).
- Targeted `LotteryEvidenceCaptureRecoveryOrchestrator.test.ts`: **21/21 PASS**.
- Targeted ESLint for orchestrator and its test: **PASS**.
- Targeted Prettier check for the same two files: **PASS** after applying Prettier formatting. The resulting index-refresh diagnostic printed `needs update`, but the subsequent `git status --short --branch` was clean and HEAD equaled origin/main.
- These are targeted local results only. No full feature-folder suite, full repository verification, TSC, production build, production runtime or deployment is claimed here.

### Recovery orchestrator changes verified at this checkpoint

- The complete recovery sequence is protected by `recovery.orchestrator`.
- The orchestrator preserves the distinction between pre-admission rejection and failures after the recovery callback starts.
- If lease release fails after activation produced a successfully resolved pair but the result cannot be delivered, the resolved pair is closed; if closing also fails, both errors are retained in an `AggregateError`.
- Classified nested activation failures are not overwritten by the coordinator's handled nested-participant aggregate.
- The source/test formatting is committed at `467df0d960acee4bee643936e2141172905c83e9`.
- Production remains **BLOCKED**.

### Bounded quiescence implementation audit at exact main SHA 467df0d

The following current-source facts were checked against GitHub blobs at `467df0d960acee4bee643936e2141172905c83e9`:

- .37.1 canonical coordinator bootstrap/dependency primitive exists in `LotteryEvidenceCaptureQuiescenceBootstrap.ts` (blob `8144bd4d7481000ef8100bf0159c9f2d39257a21`). Its focused test module contains 12 cases covering bootstrap-before-construction, missing/forged/closed dependencies, FREEZING rejection, nested lease reuse, all six synchronous bootstrap participant IDs, mixed coordinator instances, duplicate path ownership, close-blocked path retention, process identity/time ownership, invalid graphs and in-memory path rejection. Test presence was source-inspected; these 12 tests were **not run in this continuation**.
- Foundation adapter bootstrap/direct-mutator guards are present in the attempt ledger, audit sink, archive provider, recovery activation store, target-pair resolver, prepared-anchor store and filesystem immutable store. This is source inspection, not a fresh test run for each adapter.
- Recovery activation and recovery orchestrator have complete high-level operation/participant wrappers and the orchestrator target-pair cleanup hardening described above.
- The participant manifest remains schema v2; coordinator storage schema remains v3. `recovery.restore` and `recovery.orchestrator` do not include `archive.append`.
- The following whole-operation entry points still have no coordinator `runOperation()` wrapper at this SHA:
  - `LotteryEvidenceCaptureWorker.capture()` and direct `recoverPendingCheckpointArchives()`;
  - `LotteryEvidenceCaptureWorkerRuntime.capture()` (generation pinning is currently an in-memory runtime lease);
  - `XosombCaptureExecutionWorker.execute()`;
  - `restoreLotteryEvidenceCaptureSqliteRecoverySnapshot()`;
  - `runLotteryEvidenceCaptureRecoveryDrill()`.
- `LotteryEvidenceCaptureAuditCheckpointArchiveCoordinator.archiveLotteryEvidenceCaptureAuditCheckpoint()` already uses `checkpoint.recovery`; `advanceLotteryEvidenceCaptureIndependentRecoveryAnchor()` already uses `anchor.advance`; target-pair factory uses `recovery.factory`.
- The archive replay compatibility conflict is a hard blocker: `SqliteLotteryEvidenceCaptureAuditCheckpointArchiveProvider.restoreCanonicalEntries()` enters `archive.restore` and replays through `append()`, which nests `archive.append`. The current recovery policies do not authorize that nested participant. The approved Option A is design approval only; do not change the manifest digest, auto-migrate, or bypass the policy until the separate preservation-safe manifest v2→v3 migration is explicitly approved and implemented.
- No production composition root, route, scheduler or live capture was enabled or authorized.

### Next implementation slice

Proceed with **P5.DO.3c.37.3 — whole-operation boundaries**, starting with **Worker capture** only after reviewing every Worker construction/test fixture that must receive the canonical coordinator dependency. Keep the change bounded:
1. Add a required canonical dependency to Worker options; do not add a default/no-op coordinator.
2. Wrap the complete direct Worker capture lifetime with `lottery-worker.capture` and `capture.worker.direct`, including both pre- and post-audit checkpoint drains and optional anchor advancement.
3. Wrap direct `recoverPendingCheckpointArchives()` as `checkpoint.recovery`; nested calls under Worker capture must reuse the parent lease.
4. Add adversarial tests for FREEZING rejection before the first ledger/transport/store/audit effect, nested lease ID reuse, direct checkpoint drain, and lease release on success/failure.
5. Update all synthetic Worker construction sites/fixtures to use fresh temporary canonical hosts. Do not enable production composition.
6. Run targeted Vitest, ESLint and Prettier on the exact resulting SHA; report only observed results.

After that separate slice, proceed to runtime capture/generation pinning, then XOSOMB and recovery restore/drill boundaries in plan order. Do not bypass the manifest-v2 archive append incompatibility. Preserve all user local changes, untracked files and backups on any machine.

---

## Purpose

Resume work after moving to another machine without repeating completed work,
losing local changes, or weakening approved architecture and evidence requirements.

## Current continuity checkpoint — 2026-12-11 — Recovery Activation Promotion

### Repository and Machine 2 synchronization

- Repository: `nguyenhothanhtuan19101978-creator/MysticOS`.
- Work remains directly on GitHub `main`; do not create a branch or pull request.
- GitHub `main` immediately before this handoff update: `82c2d6fb0d27bcbef7708efc7be9a343a8275f2d`.
- Machine 2 path reported for this verification: `T:\\MysticOs Máy 2\\ui\\command-center`.
- Owner-provided `git pull --ff-only` fast-forwarded `9f9be60fb` to `82c2d6fb0`; owner-provided local `HEAD` was exactly `82c2d6fb0d27bcbef7708efc7be9a343a8275f2d`.
- The final terminal output did not include `git status --short --branch`; working-tree cleanliness and the continued presence/absence of older untracked artifacts are **not confirmed**. Inspect before any next pull or edit. Preserve every modification, untracked file and backup. A previously reported Machine 2 backup is `tools/mystic-lottery-evidence-capture/LotteryEvidenceCaptureWorker.test.ts.machine2-backup`; its current presence was not rechecked.

### Recovery Activation Promotion — implementation and local evidence

The following implementation was pushed to `main` by source commits culminating at `82c2d6fb0d27bcbef7708efc7be9a343a8275f2d`:

- `LotteryEvidenceCaptureRecoveryActivation.ts`: promotion now requires the canonical quiescence dependency, validates the dependency graph, and keeps the complete promotion consistency boundary under participant `activation.cas`. The scope includes ID validation, live-pointer read, audit/archive exact-byte export and comparison, signed-anchor verification, compare-and-swap, ambiguous/conflict resolution and post-commit exact read-back.
- `LotteryEvidenceCaptureRecoveryOrchestrator.ts`: the orchestrator requires and validates the same canonical dependency and passes it into the promotion helper. When promotion is nested under `recovery.orchestrator`, the participant reuses the parent operation lease.
- `LotteryEvidenceCaptureRecoveryActivation.test.ts`: fixture now supplies a canonical quiescence host/dependency. Coverage includes direct `activation.cas` lease coverage, nested parent-lease reuse, and FREEZING rejection before audit/archive/live-pointer/CAS I/O.
- `LotteryEvidenceCaptureRecoveryOrchestrator.test.ts`: orchestrator fixtures pass the canonical dependency.

Machine 2 verification supplied by the owner after fast-forward:

- ESLint: **PASS**.
- Vitest: **2 test files / 27 tests PASS**.
- TypeScript check: **TSC PASS**.
- Local `HEAD`: `82c2d6fb0d27bcbef7708efc7be9a343a8275f2d`.

These are focused local results only. No full feature-folder suite, full repository verification, production build, production runtime, or deployment is claimed from this checkpoint. No GitHub Actions result is part of this verification.

### Remaining policy boundary and known blocker

- `P5_DO_3c_37_0G_EXACT_SHA_SOURCE_COVERAGE_VERIFICATION.md` closes the .37.0 **source/API inventory milestone only**. It does not certify runtime enforcement completeness or production readiness.
- `.37.0-F` specifies that `promoteLotteryEvidenceCaptureRecoveryCandidate()` may enter directly through `activation.cas`, and reuses an ambient `recovery.orchestrator` lease when nested. The implementation and focused local verification above now cover that entry point.
- Recovery restore still has a separate manifest-policy compatibility constraint: nested archive replay requires `archive.append` inside `recovery.restore` and `recovery.orchestrator`. Option A was approved as a **design direction only**. The participant manifest remains schema v2; coordinator storage schema remains v3. The v2→v3 policy/digest change and preservation-safe migration are **not implemented**.
- Do not bypass the manifest constraint, mutate historical manifest identities casually, auto-migrate from constructors, delete leases, reset freeze state, or reopen `RECOVERY_REQUIRED` state. The approved migration design requires frozen legacy v1/v2 digests and a separate explicit migration limited to integrity-valid storage-v3 databases in OPEN mode, with zero active leases and null active freeze identity; it must preserve unrelated state/leases/receipts and atomically append an immutable migration receipt with the digest transition.
- Production remains **BLOCKED**. The focused activation tests do not authorize production composition, worker wiring changes, routes, scheduler activation, live capture, external custody or deployment.

### First actions on the next machine/session

1. Locate the actual checkout; read this handoff and `docs/MYSTICOS_DEVELOPMENT_PROTOCOL.md`.
2. Run `git status --short --branch`, `git rev-parse HEAD`, `git rev-parse origin/main`, `git log -5 --oneline`, and `git remote -v`. Fetch only after inspecting local changes and divergence; fast-forward only when safe.
3. The handoff-only commit created by this checkpoint will be newer than the Machine 2 code-verification HEAD above. Synchronize it on the next machine only after preserving and reviewing its working tree.
4. Continue the bounded source-to-policy coverage review at the exact current `main` SHA. Select the next uncovered participant/operation only from current source and policy evidence. Keep manifest-v3 migration as a hard prerequisite for completing nested recovery restore/orchestrator replay; implement it only as a separately reviewed and explicitly approved slice.

**Resume phrase:** "Continue MysticOS from the 2026-12-11 Recovery Activation Promotion checkpoint in MYSTICOS_HANDOFF.md. First verify the new machine's repository, branch, HEAD, origin/main and working tree. Preserve all local/untracked data. Activation promotion is locally verified (ESLint PASS, 2 files/27 tests PASS, TSC PASS); continue bounded quiescence-policy coverage and do not bypass the pending manifest-v3 migration."

---

## Current continuity checkpoint — 2026-11-20

### GitHub main and Machine 2 are at different commits

- GitHub `main` was checked immediately before this documentation update at `89f093eb1e76dd0a849d795b2e58188296842356`. The documentation updates in this checkpoint are committed directly to `main`; see the resulting commit recorded after this section is refreshed.
- Last owner-confirmed local Machine 2 state: branch `main`, HEAD `885e75bf5101c99c27789ea3f6ff6fc8acc85167` (`885e75bf5`). This is not the current GitHub `main` HEAD.
- Do not assume Machine 2 contains the later GitHub commits. Before synchronizing, inspect the current local branch, HEAD, remote tracking state and complete working tree. Reconcile the divergence deliberately; do not reset, clean, stash, overwrite or discard local work.

### Machine 2 working tree — preserve

Last owner-reported status:

```text
 M scripts/continuity-bootstrap.ps1
?? ../../cloud/shared-notes-sync/node_modules/
?? ../../cloud/shared-notes-sync/package-lock.json
?? scripts/continuity-bootstrap.ps1.backup-20261120-045437
?? tools/excel-encryption-server/package-lock.json
```

- Preserve the modified bootstrap script, the timestamped backup, both untracked package-lock files and the entire untracked `node_modules/` directory.
- The bootstrap script contains a Windows PowerShell UTF-8 native-Git-output decoding fix using `[Console]::OutputEncoding` and `$OutputEncoding`; the owner confirmed `npm run continuity:bootstrap` then succeeded.
- Never use `git add -A`, `git clean` or a force reset. Stage only explicitly authorized paths after reviewing their diffs.

### Shared Notes verification checkpoint

- Workstream: local device enrollment and durable pending-request workflow.
- Machine 2 local `main` at `885e75bf5101c99c27789ea3f6ff6fc8acc85167`: 40.13 coordinator and 40.14 durable request repository are verified with 22/22 focused tests, native Chromium IndexedDB harness PASS, and production build exit code 0.
- 40.14 browser evidence covers durable/idempotent prepare, exact retry after unknown outcome, atomic pending identity association, cancellation/terminal reconciliation and corrupt-record fail-closed behavior.
- 40.15 HTTPS transport client is separately verified on Machine 1; it is not wired to UI and does not make live requests unless invoked.
- 40.16 Hub proof verification foundation is implemented, but Machine 1 verification remains pending. Do not infer it is verified from Machine 2 results.

### Immediate next actions

1. Re-check GitHub `main` and the Machine 2 working tree before any synchronization. GitHub main was ahead of Machine 2 at the last check; preserve every local modification and untracked artifact while reconciling.
2. Continue 40.16 verification on Machine 1 using the unit, D1 and production-build commands already recorded in the Shared Notes implementation plan. Record actual outputs; do not mark PASS prematurely.
3. Keep the deployment boundary unchanged: no production trust anchor, live Hub enrollment route, endpoint activation, deployment, E2EE/DEK, Sync Agent or real-data synchronization.

## Last confirmed Git checkpoint

- Branch: `docs/council-field-manual`
- Last confirmed commit: `16eef8be`
- Commit message: `docs: preserve council learning decision records`
- At that checkpoint, the working tree was clean and the branch was synchronized
  with origin. This is historical evidence, not proof of the current machine state.

## Completed work - do not repeat without a reason

1. Removed CSS that hid the Reality canvas from browser screenshots.
2. Added a Playwright test verifying that a controlled 2D canvas pixel survives
   PNG capture. This does not prove the real application Reality/WebGL canvas
   is correctly captured.
3. Added the T1/T2/T3 tiered verification policy to
   `docs/MYSTICOS_DEVELOPMENT_PROTOCOL.md`.
4. Injected a test-only Reality Proof verifier into autonomous evidence runtime
   tests. This does not establish production verification wiring.
5. Classified verification/tooling paths and refreshed the technical-map snapshot.
6. Added `scripts/verify-file.ps1` for targeted ESLint and Vitest verification.
7. Preserved Council learning decision records in
   `docs/constitution/decisions/founder-decisions.json`.

## Next actions - in order

### 1. Verify the new machine

- Locate the actual repository root; do not assume the same drive or path.
- Inspect `git status --short --branch` and `git log -5 --oneline`.
- Confirm the branch and fetch `origin`; inspect status again.
- Preserve local changes and untracked files. Never force-reset or clean the tree.

### 2. Update the development protocol

Update `docs/MYSTICOS_DEVELOPMENT_PROTOCOL.md` with an "Evidence-First & Git
Hygiene" section covering:

- Report PASS only when the corresponding verification actually ran and passed.
- Distinguish targeted tests from full-system verification.
- Inspect diffs and stage only intended files.
- Confirm commit and push from actual Git output and remote tracking state.
- Interpret PowerShell `NativeCommandError` from Git stderr in context.
- Never delete or alter Founder decision records without authorization.

Review the diff, commit this documentation change separately, then push it.

### 3. Continue the Reality Evidence Contract investigation

- Trace production construction and injection of the reality-proof verification
  provider, including the communication bootstrap.
- Verify runtime attestation uses trustworthy browser/session evidence rather
  than producer-supplied Boolean flags alone.
- Keep runtime attestation distinct from artifact integrity.
- Investigate missing production configuration, including expected fingerprint
  and target URL, without inventing trusted values.
- Keep the authority gate fail-closed. Do not weaken conditions or use test
  stubs as production proof.

### 4. Verification discipline

- T1: affected-file lint, direct tests, and diff inspection.
- T2: scoped tests and build/type-check when warranted by the change.
- T3: full verification and architecture scan at handoff/release or for
  architectural, shared-contract, dependency, or build-pipeline changes.
- Never claim system-wide PASS based only on narrow tests.

## Git safety rules

- Prefer one focused change per commit and push each part separately.
- Never use `git reset --hard`, `git clean`, or blanket `git add -A`.
- Do not overwrite an existing handoff file without inspecting it.
- Preserve all Founder decision records and pending approval information.
- Never claim a commit or push succeeded without confirming the result.

## Resume phrase

"Continue MysticOS from MYSTICOS_HANDOFF.md. First verify the current machine,
repository, branch, remote state, and working tree."

## Latest handoff checkpoint — 2026-10-12

### Confirmed implementation state

- Active branch: `feat/reality-evidence-contract`
- Implementation commit: `9b050fb4`
- Commit message: `feat: harden Reality Proof attestation and provider wiring`
- The implementation commit was pushed to `origin`.
- The older checkpoint recorded near the beginning of this handoff is historical; use the branch and commit above as the latest implementation checkpoint, then verify the actual machine state before continuing.

### Verification actually observed

- The pre-commit verification hook completed successfully.
- `CouncilBicanhAutonomousEvidenceWorkLifecycle.test.ts`: 1 targeted test passed.
- `CouncilAutonomousEvidenceDecisionBridge.test.ts`: 2 targeted tests passed.
- These targeted results do not establish full-system verification or production runtime readiness.

### Next actions

1. Inspect `git status --short --branch` and `git log -5 --oneline` before further changes.
2. Review `docs/architecture/REALITY_EVIDENCE_CONTRACT.md`, especially its implementation checkpoint and remaining production verification requirements.
3. Trace production construction and injection of the Reality Proof verification provider, including the communication bootstrap.
4. Verify trustworthy browser/session-bound runtime attestation and keep it distinct from artifact integrity.
5. Confirm authoritative production target URL, expected fingerprint, and session/capture configuration. Do not invent trusted values; fail closed if required configuration or provider evidence is missing or invalid.
6. Run appropriate T2/T3 verification before making any production-readiness claim.
7. Inspect both documentation diffs and stage only the two intended Markdown files. Do not stage backup files or diagnostic artifacts.

### Local files to preserve

- `reality-proof-search.txt` — local, untracked diagnostic output.
- `reality-provider-wiring.txt` — local, untracked diagnostic output.
- Timestamped `.bak` copies of `REALITY_EVIDENCE_CONTRACT.md` and `MYSTICOS_HANDOFF.md` — safety backups; do not commit them.

### Handoff rule

The next session must verify the real repository, branch, remote tracking state, and working tree before acting. Never infer production readiness from the implementation commit or targeted tests alone.

## Continuity Bootstrap - automated session recovery

MysticOS must not rely on a model instance's hidden memory. Project continuity is
maintained in version-controlled records and reloaded at the start of work.

### Entry point

From ui/command-center, run:

    npm run continuity:bootstrap

The script prints this handoff, the development protocol, the architecture index,
the Reality Evidence Contract, current Git branch/status, recent commits, and
configured remotes. It is read-only by default. To refresh remote-tracking data,
explicitly run:

    npm run continuity:bootstrap -- -Fetch

Fetch contacts the configured origin but does not change the working tree.
The script must never reset, clean, stage, commit, push, or edit handoff records.

### Session-start requirements

1. Read the existing handoff and development protocol before asking the Founder
   to repeat known project context.
2. Verify repository root, branch, HEAD, working-tree status, and remote state;
   treat recorded commit IDs as historical until checked.
3. Read architecture and evidence-contract documents relevant to the active task.
4. Preserve untracked diagnostics, backups, pending changes, and Founder decisions.
5. Continue from the first unresolved action supported by current evidence.

### Session closeout

Update this handoff with confirmed progress, exact commit/branch information,
changes to preserve, tests actually run and their results, remaining risks, and
the next concrete action. Inspect the diff and stage only intended files. Do not
record unverified claims or report PASS without the corresponding evidence.

### Automation boundary

The PowerShell bootstrap automates repository-side context recovery; it cannot
force a new ChatGPT conversation to execute itself. Root AGENTS.md supplies
compatible coding-agent instructions but is not a universal ChatGPT startup hook.


## Verification log — 2026-10-17 — Council Work production tests

### Observed results

- Full `npm test` attempt terminated with Node.js heap out-of-memory during Vitest collection/execution. This is a resource-exhaustion interruption, not a test-suite PASS or a confirmed assertion failure.
- Installed Vitest rejected `--minWorkers=1` with `CACError: Unknown option`. Do not reuse that option with this installed version.
- `npx vitest run --maxWorkers=1` exposed one intermittent failure in `CouncilWork.production.test.ts`: the production QueryBus evidence path returned `BLOCKED` where the test expected `COMPLETED`.
- Isolated rerun of `npx vitest run src/core/council/work/__tests__/CouncilWork.production.test.ts -t "executes Council Work through production QueryBus"` passed. Output reported authoritative evidence booleans as true, `finalAssessment: "OBSERVED"`, runtime online, no runtime health errors/warnings, and clean E2E server shutdown.
- Isolated rerun of `npx vitest run src/core/council/work/__tests__/CouncilWork.production.test.ts -t "executes INSPECT-REALITY"` passed. Output: 1 passed, 1 skipped; both E2E servers shut down cleanly.

### Assessment

Both production-path tests pass when isolated. The earlier `BLOCKED` result remains unexplained and may be intermittent; do not claim the cause is fixed. Full-suite verification remains incomplete because of heap exhaustion. Preserve fail-closed behavior and do not weaken the expected `BLOCKED` semantics for genuine evidence failures.

### Next action

Run the two production-path tests together in the same file (without `-t`) to check whether the earlier intermittent failure reproduces. If they pass, continue with scoped verification rather than immediately rerunning the memory-intensive full suite. Record actual output before changing implementation.


### Follow-up verification — 2026-10-17

- Ran `npx vitest run src/core/council/work/__tests__/CouncilWork.production.test.ts --maxWorkers=1` with both tests in the same run.
- Result: `Test Files 1 passed (1)`; `Tests 2 passed (2)`; duration 28.24s.
- Both the production QueryBus authoritative-evidence path and the `INSPECT-REALITY` continuation path passed together. E2E server shutdown completed.
- The prior `BLOCKED` result did not reproduce in this combined run. Its cause remains undetermined; this is not proof that the intermittent behavior is fixed.
- Full-suite verification is still incomplete because the earlier `npm test` attempt ran out of heap.

### Next action

Proceed with scoped verification of the relevant Council Work tests and inspect the current local Git state before any further changes. Do not immediately rerun the full suite or change fail-closed behavior based on the non-reproduced failure.

## Technical Map self-reference fix — 2026-10-17

### Root cause confirmed from source

- `tools/technical-map/repository.ps1` included every `git status --short --untracked-files=all` entry when deriving `WorkingTreeState`.
- Because `docs/architecture/TECHNICAL-MAP.md` is generated by the same pipeline, a dirty map caused the renderer to write `Repository: MODIFIED`; the next run observed the same map as dirty again. This is a self-reference loop.
- Commit `b1bf9bd8f52a1337b5ce433efa5705e9602f7164` changes the repository snapshot to exclude only the exact generated map path from the state calculation. Other changed files remain visible; the raw status list remains available for diagnostics.
- Commit `11bc62d310e127d8d7707f1d4cfe0ae908883ff3` adds an `audit-preview.ps1` regression guard that fails if the map appears in the calculated `ChangedFiles` list.
- Both remote edits were read back from the branch and matched the submitted content. These are source-level confirmations only; the PowerShell audit has not yet been run in the user's local environment.

### Verification still required

From `ui/command-center`, run the preview audit and confirm:
- `Technical Map self-reference` passes.
- Regression Evidence row count and table structure pass.
- Real Technical Map integrity passes (preview audit does not alter the real map).

Do not overwrite or revert the user's existing local change to `docs/architecture/TECHNICAL-MAP.md`. After fetching the branch updates, inspect the generated preview and the map diff before deciding whether to regenerate/commit the map. The map's self-exclusion intentionally means its own uncommitted edit does not force the embedded repository state to `MODIFIED`; unrelated working-tree changes still do.

### Evidence table note

The renderer currently emits one row per post-baseline commit/file pair. Do not truncate evidence merely to shorten the document. If rows are still malformed or excessively wide after the self-reference fix, add a separately tested Markdown escaping/wrapping improvement while preserving all evidence.



## Mystic Number Lab Advanced — 2026-11-26 implementation checkpoint

### Founder-approved decisions
- Multiple lottery types and multiple regions.
- Backend choice deferred until repository/runtime assessment and representative workload benchmarks.
- Work directly on `main`; no feature branch and no pull request.

### Design and Phase 1 plan
- Design: `docs/superpowers/specs/2026-11-26-mystic-number-lab-advanced-design.md`
- Plan: `docs/superpowers/plans/2026-11-26-mystic-number-lab-advanced.md`
- Scope: contracts, pure validation, MN skill metadata adapter, focused tests and feature documentation.
- No UI wiring, provider ingestion, persistence, production API, scheduler activation or Python service in this phase.

### Repository boundaries
- Existing `AgentSkill` is immutable metadata; marketplace registry is discovery, not execution.
- Existing Scheduler is not the Number Lab orchestrator.
- Production route inventory requires separate route/security approval.
- Excel Center owns its IndexedDB database; Number Lab must never reuse it.

### Statistical integrity
Preserve source provenance and draw order; never silently repair data. Prevent leakage/lookahead, use chronological validation and chance baselines, correct multiple comparisons, and report uncertainty and limitations. `no_edge_detected` and `inconclusive` are valid outcomes. No claim of improved odds for a fair independent draw.

### Implementation checkpoint
- Initial Phase 1 contracts and pure validators were committed directly to GitHub `main` in commit `523d09f9f140b57662e714467e9517b4bb32c09a`.
- That commit adds versioned domain interfaces, lottery definition validation, draw validation, research-request validation and structured validation issues.
- Additional skill catalog, tests and documentation are being added in the following implementation commit.
- These edits were made through GitHub's repository API. The local Machine 2 checkout at `T:\\MysticOS Máy 2\\ui\\command-center` has not been inspected or executed in this session. Do not claim local TDD RED/GREEN, lint, test or build PASS until commands run on the actual checkout.
- Before synchronizing Machine 2, inspect `git status --short --branch`, HEAD and remotes; preserve all modified and untracked files. Never force-reset, clean, or blanket-stage.

### Next actions
1. Run focused Mystic Number Lab Vitest tests and fix any issues.
2. Run affected ESLint and `npm run build`.
3. Inspect complete diff and update this handoff with exact evidence.
4. Continue with deterministic descriptive/probability services only after Phase 1 foundation is locally verified.


### Phase 1 implementation update — 2026-11-26
- GitHub `main` head: `c61598b2c6eb7a706f570a5240e835e5bd973a70` at the time this update was prepared.
- Added contract types, pure validators for lottery definitions/draw records/research requests, MN-01..MN-15 metadata catalog and adapter, initial Vitest coverage, feature README, and deterministic dataset identity builder.
- Dataset identity canonicalizes object keys, sorts draws chronologically with deterministic tie-breakers, preserves number sequence within each draw, and uses Web Crypto SHA-256 in production. Tests inject a deterministic digest to remain independent of jsdom Web Crypto support.
- Skill descriptors remain documentation-only and map to AgentSkill `SUSPENDED`; none is falsely marked executable.
- No local Machine 2 tests, lint, build, or TDD RED/GREEN execution has been performed. GitHub file/commit readback verifies repository contents only, not TypeScript correctness.
- Remaining Phase 1 plan work: persistence/store design was explicitly deferred by the implementation boundary in the feature README and should not be added until local tests and backend/storage requirements are confirmed. The next action is to run focused Vitest, ESLint and build on Machine 2 after safely reconciling its working tree.


### Correction — final Phase 1 remote checkpoint
- Latest verified GitHub `main` head is `8f4a0e6e16e37d60fd4e090adc4cbbd8dbbbd74e` (2026-11-26).
- The earlier line saying the skill catalog/tests were "being added in the following implementation commit" is historical; those files are now present in `c61598b2c6eb7a706f570a5240e835e5bd973a70`.
- Dataset identity and root research exports were subsequently added in `8f4a0e6e16e37d60fd4e090adc4cbbd8dbbbd74e`.
- Phase 1 is a partial implementation checkpoint, not a verified release: the IndexedDB persistence task from the original plan is deferred; no local TypeScript, Vitest, ESLint or production build was executed. Run these on the real Machine 2 checkout before proceeding to statistical calculation services.

## Mystic Number Lab Phase 2 — 2026-11-29 verification checkpoint

### Completed implementation

- Phase 2 Tasks 1–7 are implemented on GitHub `main`: descriptive statistics, occurrence intervals, occurrence streaks, explicit probability baselines, expected frequency, deterministic categorical simulation, and typed descriptive research result envelopes.
- The Task 7 envelope keeps generic and regional domains distinct; validates dataset identity/scope and metric metadata; requires a station for multi-station regional definitions; validates selected tiers; and preserves exact digit strings such as `"07"`.
- Phase 2 boundaries remain in force: no UI, Scheduler, API/provider ingestion, persistence, Excel Center, Founder Auth, or unrelated runtime changes. No history-derived probability, prediction, p-value, confidence interval, Bayesian posterior, or edge claim is introduced.
- Task 7 lint fix: commit `0dc3625a20c6096632059ed9b00d7d5a96385138` removes one unused type import from `DescriptiveResearchReport.ts`.

### Machine 2 verification — owner-reported, 2026-11-29

Repository: `T:\MysticOs Máy 2\ui\command-center`; branch `main`.

- Latest observed HEAD: `0dc3625a2` (`fix: remove unused research report type import`).
- `git status --short`: empty; working tree clean.
- `git diff --check`: exit code 0.
- `npx vitest run src/features/mystic-number-lab`: exit code 0; 21 test files passed, 183 tests passed (27.56s).
- `npx eslint src/features/mystic-number-lab`: exit code 0; no reported lint errors or warnings.
- `npm run build`: exit code 0; TypeScript project build and Vite production build succeeded (1195 modules transformed; Vite reported built in 984ms).
- Build emitted the existing Vite chunk-size warning: some minified chunks exceed 500 kB; largest shown was approximately 944 kB. This is a warning, not a build failure, and bundle splitting was not expanded into Phase 2 scope.
- The final combined PowerShell verification explicitly printed: Vitest 0, ESLint 0, Build 0, Diff check 0.
- Earlier full Mystic Number Lab test run also reported 21 files / 183 tests passed.

### Diff and scope review

- Reviewed Task 7 diff from post-Task-6 baseline `69cc3e02d` to `main`: 3 files changed, 412 insertions, 0 deletions. Files are `research/DescriptiveResearchReport.test.ts`, `research/DescriptiveResearchReport.ts`, and `research/index.ts`.
- No UI, Scheduler, API/provider, persistence, Excel Center, Founder Auth, or unrelated feature files were changed in that Task 7 diff.
- The Machine 2 working tree was clean after synchronization and verification. No additional local staging or commit was performed during verification.

### Next action

- Phase 2 implementation and scoped verification are complete. Before beginning a new phase, review its own design/plan and obtain scope approval; do not infer authorization for UI, orchestration, persistence, API/provider integration, or predictive/edge claims from this Phase 2 completion.

## Mystic Number Lab Phase 3 — 2026-11-29 design and planning checkpoint

### Founder authorization and status

- Founder confirmed the next step: survey the completed Phase 2 foundation and prepare Phase 3 Design + Implementation Plan.
- This checkpoint records planning only. No Phase 3 runtime/source implementation, dependency change, UI wiring, API, persistence or Scheduler work is authorized by these documentation commits.
- Planning baseline before the two documents: GitHub `main` at `576e690895aafd92ef406e91bf5a1b4980995a7a`.

### New planning documents

- Design: `docs/superpowers/specs/2026-11-29-mystic-number-lab-phase-3-design.md`
  - Commit: `1189d4c60ea367e0d86a0feb6a433cb9144ef89c`
- Implementation plan: `docs/superpowers/plans/2026-11-29-mystic-number-lab-phase-3.md`
  - Commit: `fbf5639f1327635f99c2bce63700b240739c867f`

### Core P3 design decisions

- Inferential unit is one validated draw-level Bernoulli trial. For regional draws, multiple matching prize-result rows/tiers within one draw collapse to one success; they are never counted as independent trials.
- Generic and regional data paths remain distinct. Regional analysis requires explicit station and tier scope and preserves exact digit strings such as `"07"`.
- P3 rejects supplied pending/rejected records instead of silently filtering them, requires exact scope and unambiguous draw identity/chronology, and requires explicit caller acknowledgement/rationale for IID/independence.
- Initial frequentist method: predeclared one-sample exact binomial test with explicit null probability, alternative and alpha; central equal-tailed Clopper–Pearson interval; effect size `pHat - p0`.
- Two-sided exact-test convention is fixed in the design as twice the smaller inclusive tail, capped at one. P-values remain raw/unadjusted; multiple-testing correction and exploratory scans are P4.
- Initial Bayesian method: explicit Beta prior and Beta–Binomial posterior, posterior moments, central equal-tailed credible interval, optional explicit parameter-threshold probability, and caller-supplied prior sensitivity.
- Numerical kernel must be reference-tested, tolerance-bounded and fail closed on non-convergence. No new runtime dependency; no silent normal approximation.
- P3 does not prove independence, data completeness, fairness or predictive edge. No future-number or betting recommendations.

### Planned task sequence

0. Contract/fixture audit.
1. Numerical special-function kernel.
2. Generic/regional draw-level Bernoulli event extraction.
3. Exact binomial test and Clopper–Pearson interval.
4. Beta–Binomial Bayesian inference and prior sensitivity.
5. Typed inferential report envelope and exports.
6. Focused tests, feature lint, build, diff review and handoff.

### Boundaries and next action

- P4 retains multiple-testing correction, scan/selection-aware inference, walk-forward validation, leakage and overfitting controls.
- UI, Scheduler, API/provider, persistence, Python service, Excel Center and Founder Auth remain excluded.
- Before implementation, synchronize Machine 2 and inspect its actual branch, HEAD, remote and working tree; preserve untracked/local files. Obtain confirmation of the implementation scope after that check.
- No local tests, lint or build were run for this documentation-only planning step.


## Mystic Number Lab Phase 3 — 2026-11-29 structural research architecture revision

### Founder authorization and status

- Founder explicitly approved updating the existing Phase 3 Design and Implementation Plan to incorporate the Structural Anomaly & Dynamical Systems Research architecture.
- This is a documentation-only planning revision. No P3 source code, tests, lint, build, dependency changes, UI, Scheduler, API/provider, persistence, Excel Center or Founder Auth work was performed or authorized by this approval.
- The previous P3 design/plan remain the historical starting point; the revised documents below supersede their scope descriptions where they differ.

### Revised documents on GitHub main

- Revised design: `docs/superpowers/specs/2026-11-29-mystic-number-lab-phase-3-design.md`
  - Commit: `5d7a72a67f9903368333fa2105a7435d6a7906d9`
- Revised implementation plan: `docs/superpowers/plans/2026-11-29-mystic-number-lab-phase-3.md`
  - Commit: `ba84966027417062484e26dced86eca84d5de115`

### Approved research architecture

1. **Information Structure — Multiscale Symbolic Entropy**
   - Shannon, block and conditional entropy over explicit categorical alphabets and predeclared draw-based scales/windows.
   - Do not feed 00–99 labels to continuous Sample Entropy/MSE as numeric amplitudes.
   - Do not assume white-noise entropy is scale-invariant; report finite-sample estimator bias and use a matched null model only in P4.
   - No uncalibrated 2-sigma regime classification in P3.

2. **Network Structure — Co-occurrence and Temporal Transition Graphs**
   - Keep same-draw undirected co-occurrence graphs separate from directed transitions between adjacent eligible draws.
   - Define draw-level distinct-symbol semantics, edge weighting, denominator, chronology and missingness explicitly.
   - Candidate graph metrics include degree/strength, clustering, connected components and betweenness with documented conventions.
   - Louvain/Leiden community detection is conditional on a deterministic, auditable implementation; otherwise defer rather than introduce an unsuitable dependency.
   - P4 null models must preserve the relevant draw cardinalities/symbol margins or temporal properties for the stated hypothesis.

3. **Nonlinear Dynamics — Delay Embedding / Takens**
   - Exploratory only; requires a predeclared meaningful numerical feature series.
   - Never cast categorical labels 00–99 to scalar Euclidean coordinates.
   - Explicit delay, embedding dimension, feature scaling, contiguous segments and sample sufficiency.
   - No claim of strange attractor, deterministic chaos or prediction from an attractive plot.

4. **Retained inferential branch**
   - Original exact one-sample binomial and Beta–Binomial methods remain separate and retain explicit IID assumptions, validated draw-level trial semantics, reference-tested numerical kernel and neutral reporting.
   - Structural discovery is not validated by the binomial branch.

### Revised P3/P4 boundary

- P3 measures and reports structural properties, provenance, assumptions, limitations and proposed null-model constraints. Structural reports are marked descriptive or exploratory, not statistically validated.
- P4, requiring separate scope approval, owns matched permutation/surrogate testing, empirical null calibration, multiplicity correction across all explored scales/windows/metrics/features, chronological walk-forward, leakage controls, parameter freezing, stability and replication.
- Unrestricted permutation is permitted only when exchangeability is defensible. Time-series shuffling is not a universal null; the randomization must preserve exactly the properties conditioned on by the hypothesis.
- For B valid surrogates and a predeclared upper-tail statistic, the plan specifies empirical p-value `(1 + count(T_b >= T_obs)) / (B + 1)`, with B, Monte Carlo uncertainty and minimum resolution reported. 1,000 surrogates gives approximately 0.001 minimum resolution, not guaranteed power.
- No prediction, number ranking, betting advice or improved-odds claim.

### Revised implementation plan

The plan is test-first and now sequences:
0. Contract/source/fixture audit.
1. Shared structural contracts and validation.
2. Symbolic entropy.
3. Same-draw co-occurrence graph.
4. Temporal transition graph.
5. Community-detection feasibility gate.
6. Bounded delay embedding.
7. Numerical special-function kernel for retained inference.
8. Retained draw-level Bernoulli inference.
9. Separate structural and inferential report envelopes.
10. Focused verification and handoff.

Modules may be narrowed/deferred if estimator validity, null assumptions, feature representation, deterministic graph behavior or numerical convergence cannot be demonstrated. No placeholders or unreviewed approximations.

### Next action and implementation gate

- Verify the three revised documents by fetching them from GitHub `main` and checking the resulting content/SHAs.
- Then inspect Machine 2's actual branch, HEAD, remotes and working tree before asking for synchronization; preserve local and untracked work.
- Do not start P3 implementation until the Founder explicitly approves the implementation scope after the Machine 2 state is inspected.
- No P3 tests, ESLint or build were run for this documentation-only revision.


## Mystic Number Lab — CSI and HEE core architecture approval — 2026-11-29

### Founder decision and scope

- Founder explicitly approved making **Composite Structural Index (CSI)** and **Hypothesis Evolution Engine (HEE)** two core, cross-phase capabilities in the P3–P6 architecture.
- This authorization covered documentation/design/plan updates only. It did not authorize P3 source implementation or P4/P5/P6 implementation, persistence, UI, Scheduler, provider/API or daily automation.
- Updated documents are on GitHub `main`:
  - P3 design: `docs/superpowers/specs/2026-11-29-mystic-number-lab-phase-3-design.md`
  - P3 implementation plan: `docs/superpowers/plans/2026-11-29-mystic-number-lab-phase-3.md`

### CSI — Composite Structural Index

- CSI is a first-class, versioned structural measurement combining predeclared symbolic-entropy and graph-topology components in v1.
- Preserve component vectors, method versions, scope, windows, transformations, normalization reference, weights, aggregation and limitations; every CSI value must be reproducible from its configuration and components.
- Delay embedding remains a separate exploratory lens in CSI v1; it cannot be silently folded into the composite.
- P3 may define contracts and a provisional descriptive CSI only with predeclared defensible aggregation. No historical weight optimization, universal threshold, silent imputation or claim of calibrated anomaly.
- P4 must test matched null distributions, component dependence/double-counting, normalization, weight sensitivity, uncertainty and out-of-sample stability. If the composite cannot be justified, report components and defer the scalar index.

### HEE — Hypothesis Evolution Engine

- HEE is a first-class, auditable evidence lifecycle for hypotheses/candidate formulas, including immutable versions and an append-only falsification ledger.
- Lifecycle: proposed → measurement_ready → null_tested → walk_forward_tested → replicated → promoted; side/terminal states include rejected, inconclusive, blocked and superseded.
- Every transition requires named gate criteria and evidence references; skipped stages are prohibited.
- HEE may summarize gate status but must not autonomously optimize or promote candidates. Promotion requires all preregistered P4 gates, multiplicity handling, untouched temporal evidence, stability, independent replication and explicit human approval.
- Negative, failed, blocked and inconclusive attempts remain in the ledger.

### Phase ownership

- **P3 Measurement Lab:** CSI schema/component contracts and provisional descriptive calculation; HEE hypothesis/preregistration/lifecycle/evidence-reference contracts and proposed hypotheses. No inferential validation or persistence.
- **P4 Statistical Validation:** matched null/surrogate testing for components and CSI, multiplicity correction, walk-forward, stability, replication and HEE gate evidence. Human-approved promotion only.
- **P5 Experiment Registry & Drift Radar:** immutable CSI/HEE experiment records, dataset/config/seed/null-model/Git provenance, component/composite drift and stability decay. Requires separate persistence approval.
- **P6 Evidence Command Center:** CSI decomposition and real-vs-null evidence; HEE lifecycle/falsification/replication/drift views. Requires separate UI/operations approval; no hot/cold framing or number ranking.

### Scientific and safety constraints

- CSI is not a probability, forecast, causal explanation, fairness verdict or betting signal.
- HEE is not an autonomous formula optimizer or prediction engine.
- High CSI, low p-value, historical fit or one passing window is never sufficient for promotion.
- Keep generic/regional domains distinct, preserve exact digit strings such as `"07"`, enforce validated-record eligibility, prevent leakage and retain all negative evidence.
- No P3 source code, tests, lint or build were run as part of this documentation update.
## MysticOS Multi-Source Data Acquisition (MSDA) — architecture approval — 2026-11-29

### Founder decision

- Founder approved the proposal to make **MysticOS Multi-Source Data Acquisition (MSDA)** a shared architecture capability for Mystic Number Lab and future MysticOS modules.
- Approval covers the architecture specification and integration into P3–P6 planning only. It does not authorize live connectors/crawling, raw-evidence persistence, production API routes, Scheduler/background workers, UI, or implementation of P4/P5/P6.

### Documents committed directly to GitHub main

- MSDA design: `docs/superpowers/specs/2026-11-29-mysticos-multi-source-data-acquisition-design.md`
  - Commit: `5ad9c08aa263493b5486650bb619a1cbff8cad5f`
- P3 design integration: `docs/superpowers/specs/2026-11-29-mystic-number-lab-phase-3-design.md`
  - Commit: `28bd850cbc8d6487272c6d483fe4e0fcd0e40938`
- P3 implementation-plan integration: `docs/superpowers/plans/2026-11-29-mystic-number-lab-phase-3.md`
  - Commit: `c552afd6a717737c00f27f241cfef335089ef582`

### Existing foundation audited

- Reuse `LotterySourceEvidenceRecord`, `LotteryEvidenceCaptureRequest`, `LotteryEvidenceCaptureManifest`, their validators, source evidence registry and issuer/station evidence-integrity checks.
- Existing capture manifests remain `pending_review`. Declared authority is not authenticated publisher identity.
- Existing validators do not fetch/persist bytes, verify a digest against stored raw bytes, enforce runtime SSRF/DNS/IP restrictions or parse lottery-result payloads. Do not claim these capabilities already exist.
- Do not duplicate or weaken the current v1 evidence contracts. Future acquisition contracts must be versioned and added only when implementation is separately approved.

### MSDA invariants

- Preserve immutable exact source bytes/files and hash before parsing.
- Every parsed candidate links to source snapshot/hash, parser version and source location.
- Distinguish independent evidence from mirrors/syndication/republication.
- Keep field-level conflicts and correction/supersession history; no majority vote or silent overwrite.
- Keep generic and regional domains distinct; preserve leading zeroes; never synthesize missing draws.
- Only explicitly reviewed and domain-validated records may become `validated`.

### Phase ownership

- P3: contracts/provenance and safe consumption boundary; no live acquisition, persistence, Scheduler, API or UI.
- P4: source quality/conflict/freshness diagnostics as metadata, separate from statistical falsification.
- P5: approved connectors, storage, parsing, reconciliation, durable registry and scheduling only after separate security/implementation approval.
- P6: approved evidence/source-health UI and drill-through only after separate UI/operations approval.

### Immediate next action

- Continue P3 from the ResearchEligibility checkpoint. The latest owner-reported local run had 11/12 focused tests pass; the one failure was an assertion expecting regional `stationId`/`tierIds` at the top level rather than under `result.scope`. The test assertion was corrected on GitHub main in commit `afa9760eb598b71a85d7c2685a9b744c8b370436`.
- Machine 2 successfully fast-forwarded from `cf01492e6` to `afa9760eb`; the corrected focused test has not yet been rerun.
- Next local action: run `npx vitest run src/features/mystic-number-lab/validation/ResearchEligibility.test.ts` after confirming the checkout is at the latest main commit.

 
## Mystic Number Lab — TIR v0 architecture decision — 2026-11-29

### Founder decision

- Founder approved **Topological-Information Resonance (TIR v0)** as an independent MysticOS structural-research track.
- TIR is not part of CSI v1. CSI v1 remains the predeclared Symbolic Entropy + Graph Topology composite. Delay Embedding remains a separate exploratory lens and may be evaluated as TIR's third lens without being folded into CSI v1.
- P3 authorization is limited to pure TypeScript contracts, typed inputs/outputs, validation and descriptive plumbing. This does not authorize P4 statistical validation, persistence, UI, Scheduler, live acquisition or provider/API work.

### TIR v0 boundaries

- Candidate lenses: direction-adjusted symbolic entropy Z-score, one fixed/versioned graph-topology Z-score, and a delay-embedding dispersion/convergence Z-score based on a defensible feature representation.
- All lenses must share dataset identity, eligibility policy, scope and window; method IDs/versions, null-model provenance and transformations must be retained.
- Missing lenses, mismatched provenance, non-finite values or zero/invalid null standard deviation fail closed. No imputation or partial three-lens composite.
- The gated geometric mean and illustrative 0.5 gate are research candidates, not validated thresholds. No historical threshold fitting.
- dominantLens is descriptive, not causal. A single-lens excursion flag does not prove noise.
- P4 must assess null calibration, cross-lens dependence/double-counting, threshold sensitivity, multiplicity, walk-forward stability and independent replication before any validated resonance claim.
- TIR is not a probability, forecast, fairness verdict, mechanism diagnosis or betting signal.

### Documents to synchronize

- P3 design: docs/superpowers/specs/2026-11-29-mystic-number-lab-phase-3-design.md
- P3 implementation plan: docs/superpowers/plans/2026-11-29-mystic-number-lab-phase-3.md

### Current Machine 2 verification checkpoint

- Owner-reported full Mystic Number Lab tests: 23 files, 204 tests passed.
- Owner-reported npx eslint src/features/mystic-number-lab: exit 0, no errors or warnings after fixing the unused _identity test variable.
- The fix was committed as e4d1fa22a1b8e6ff2f0f2429ca03016359cc0892; Machine 2 fast-forwarded to that commit.
- Next implementation work remains within the approved P3 scope. Add TIR contracts test-first only after synchronizing the documentation update and confirming local Git state. P4 validation requires separate approval.


## Machine handoff checkpoint — 2026-11-30 — Mystic Number Lab P5 durable run integrity

### Repository checkpoint

- Repository: `nguyenhothanhtuan19101978-creator/MysticOS`.
- Work continues directly on `main`; no feature branch or pull request.
- GitHub `main` at documentation preparation: `2127af0dd4459c4a87727c58582867871073df8b` (`test(mystic-number-lab): reject durable artifact reordering`).
- Recent implementation commits include:
  - `73218a18f91c076df9493a892f8508c04c75ff3f` — preserve in-memory artifact order.
  - `420a4bb44f6640eb2a73ed9a58f1aafeae2aee6e` — preserve append-only artifact order.
  - `7872287ae64744b81af2d47ad4da872458e6a748` — reject artifact history reordering.
  - `2127af0dd4459c4a87727c58582867871073df8b` — reject durable artifact reordering.
- Machine 2 path reported in this session: `T:\MysticOs Máy 2\ui\command-center`.
- The local `git status` / local HEAD were not supplied in this checkpoint. Do not infer that the checkout is clean or synchronized merely because the test prompt showed this path.

### Machine 2 verification — owner-reported output

- Vitest 4.1.10.
- Focused run suites: **3 files / 36 tests passed**:
  - `ResearchPipelineRunCoordinator.test.ts`: 19.
  - `ResearchPipelineRunService.test.ts`: 10.
  - `MysticNumberLabResearchRuntime.test.ts`: 7.
- `npm run build`: TypeScript build and Vite production build completed; Vite transformed 1,195 modules and reported `built in 937ms`. The >500 kB chunk-size advisory is non-fatal; PowerShell surfaced Vite's stderr warning as `NativeCommandError`, but the build completion line was present.
- `npm run test:mystic-number-lab:durable-browser`: **FAIL**, not PASS. Playwright evaluation failed in `IndexedDbExperimentPersistence.append()` at source line 482 with:
  `Run lease expired or was lost; stale worker cannot persist a snapshot.`
  The stack points to the browser harness callback but does not identify which logical fixture/run stage caused the append failure.
- Consequently, the newly added browser assertion `artifactOrderReorderingRejected` has **not** been confirmed by a completed browser-harness result. Do not mark the durable browser suite green.
- The earlier browser verification checkpoint remains valid only for its earlier code revision; it must not be conflated with this latest failed run.

### Current interpretation and next action

- The 36 focused unit tests pass, including the in-memory artifact-order regression.
- Production build passes with a non-fatal chunk-size warning.
- Durable browser verification is unresolved. The current error is a lease-fence rejection; it is not evidence that the append-only ordering invariant itself is wrong.
- Next bounded task: add stage/run-specific diagnostic context around each browser-harness snapshot append (run ID, logical fixture name, supplied lease timestamp, and operation stage), preserving the original rejection and lease-fencing semantics. Re-run only `npm run test:mystic-number-lab:durable-browser` after that diagnostic change. Do not rerun the 36 unit tests or build unless source implementation changes require it.
- Do not weaken lease expiry, monotonic-clock, token-fencing, snapshot-integrity, or append-only artifact-order checks to make the harness pass.
- The separate P5 append-acknowledgement/readback recovery regression remains recorded as pending in `research/RESEARCH_RUN_PERSISTENCE.md`; do not mark it verified from this run.

### Switch-machine safety

Before synchronizing the next machine, inspect and record:
```powershell
git status --short --branch
git rev-parse HEAD
git rev-parse origin/main
git log -5 --oneline
git remote -v
```
Then fetch/fast-forward only after reviewing local divergence and preserving every modified/untracked file. Never use `git reset --hard`, `git clean`, blanket staging, or discard local work. Daily environment diagnostic from `ui/command-center`:
```powershell
npm ls vitest
``
Use the known Windows invocation when needed:
```powershell
.\node_modules\.bin\vitest.cmd run ...
``
No GitHub Actions were run or requested for this checkpoint.

### Resume phrase

"Continue Mystic Number Lab P5 from the 2026-11-30 checkpoint in MYSTICOS_HANDOFF.md. First inspect the new machine's repository root, branch, HEAD, origin/main and working tree without discarding anything. The 36 focused tests and production build passed on Máy 2; the durable browser harness failed on a lease-fenced append and needs stage/run diagnostics before its next targeted rerun."


## Machine handoff checkpoint — 2026-11-30 — P5 snapshot retention on Máy 1

### Repository and verified revision

- Repository: `nguyenhothanhtuan19101978-creator/MysticOS`.
- Work is deployed directly on `main`; do not create a feature branch.
- Máy 1 path: `D:\\MysticOs-Máy 1\\ui\\command-center`.
- User pulled `origin/main` by fast-forward from `f7b03d46` to `6c5e7184`.
- Verified commit: `6c5e7184def48b039ca7c6af09b86bc718c3a338` — `test(mystic-number-lab): bind archive fixture to snapshot payload hash`.
- The user did not provide the final `git status`, `HEAD`, or `origin/main` comparison after the build. Do not infer the working tree is clean; inspect it on the next machine.

### Máy 1 verification — owner-provided output

- Vitest **4.1.10**.
- `SnapshotRetentionPolicy.test.ts`: **1 file / 4 tests passed**:
  - defaults to indefinite retention and rejects unsafe policy variants;
  - creates and verifies a content-hashed archive preserving terminal evidence;
  - rejects archive payload corruption and terminal evidence omissions;
  - requires explicit approval bound to the verified archive and exact run.
- `npm run build`: TypeScript and Vite production build completed successfully; 1,195 modules transformed; `built in 2.28s`.
- Vite's >500 kB chunk-size advisory is non-fatal.
- No full research-suite result or GitHub Actions result was supplied or run for this checkpoint.

### P5 retention policy boundary

- Default policy remains `retain-forever`; automatic deletion is disabled.
- Archive creation currently produces an in-memory deterministic archive bundle with per-snapshot payload hashes and archive-level SHA-256.
- Verification checks archive integrity, run identity, terminal artifact/snapshot bijection and payload hashes.
- Release authorization is only a validated approval record bound to the exact terminal run and archive hash.
- This is not yet independent durable archive storage; approver authentication, quota monitoring, external archive destination, and crash-safe two-phase release are not implemented.
- No deletion API exists. Preserve original snapshots indefinitely; do not implement deletion until all independent archive, approval, quota and crash-recovery controls are complete.

### Safe switch to the next machine

Before any pull or checkout on the next machine, inspect from `ui/command-center`:

```powershell
git status --short --branch
git rev-parse HEAD
git rev-parse origin/main
git log -5 --oneline
git remote -v
npm ls vitest
```

Review local modifications/untracked files and divergence before synchronizing. Fast-forward only when safe; preserve all local work. Never use `git reset --hard`, `git clean`, blanket staging, or discard local changes.

Known Máy 1 Vitest invocation when needed:

```powershell
.\\node_modules\\.bin\\vitest.cmd run ...
```

### Resume instruction

Continue Mystic Number Lab at **P5 snapshot retention policy foundation**, not P3. First inspect the next machine's repository root, branch, HEAD, `origin/main`, recent commits, remotes and working tree without discarding anything. The focused retention test (4/4) and production build passed on Máy 1 at `6c5e7184`. Keep indefinite retention and non-destructive behavior. The next engineering step must be designed around independent durable archive storage and authenticated approval; do not add deletion prematurely.

### Founder-approved Mystic Number Lab probability-prediction documentation update — 2026-12-05

The Founder approved reviewing and updating the existing source documents (rather than creating a duplicate standalone architecture document) for a future Hypothesis-Driven Probability Prediction Pipeline.

Updated directly on GitHub main:
- Phase 3 architecture: Section 10 defines the forecast distribution contract target, independent adapter families, baseline distinction, leakage-safe walk-forward evaluation, proper scoring, ensemble and conformal boundaries. Commit: 6ebb0f4ad4cb0d9a6a7a2294fb512ae36d30845d.
- Phase 4 implementation plan: adds forecast-specific scoring, calibration, paired-loss inference, multiplicity and holdout requirements as forward-compatible requirements only; does not reopen or rewrite completed P4. Commit: a683200daa9ff1afc712c9a0a8b285732a7d9bd4.
- Production adapter binding: documents actual existing P3/P4 interfaces and explicitly distinguishes the statistical runNullValidation stage from a future forecast-producing NullModelProductionAdapter. Adds the proposed prediction output and model-family requirements. Commit: ae8462214bb814cf7baf68709c73415e455b63d0.
- Mystic Number Lab feature README: links the architecture and records that this is a documentation target, not an implemented forecast pipeline. Commit: 4c7b076b239f53e209d6a0d74bebe7ea2b892715.

Important existing interfaces confirmed by source inspection:
- P3MeasurementAdapterContract.ts is for CSI/TIR/HMM descriptive measurements.
- ResearchPipelineOrchestrator.ts defines buildContext, runP3Measurements, runNullValidation, runWalkForwardValidation and runConformalValidation.
- P4ValidationAdapterRegistry.ts registers stage-specific validation executors.
- ExperimentRunContracts.ts already records dataset identity, chronological window, methods, null-model/hypothesis references, adapter provenance and artifacts.
These interfaces are not a completed probability-distribution forecasting adapter contract. No existing ProductionAdapterContracts or NullModelProductionAdapter was found in the inspected source paths.

Scientific boundaries recorded:
- Candidate universe comes from the exact validated lottery/event definition; 00–99 is not universal.
- Uniform probability requires an explicitly justified equiprobability assumption.
- Conformal prediction sets are distinct from per-candidate confidence intervals; time-series dependence/drift prevents automatic exchangeability coverage claims.
- Candidate models and baseline use matched untouched chronological targets; transformations, tuning, calibration and ensemble fitting cannot inspect the final holdout.
- CSI/TIR/Kinh Dịch are falsifiable candidate features/experts, not presumed predictive signals.
- no_edge_detected and inconclusive remain valid conclusions; no guaranteed lottery advantage is claimed.

This was a documentation-only change. No prediction source code, production adapters, application workflow, UI, Scheduler, provider, production dataset or deployment was enabled. Local Machine 2 pull, document-link review and verification have not yet been reported. Continue the active P5.DO.3c.3 Mục 5 combined crash-recovery regression separately; its Machine 2 test result remains pending.

### P5.DO.3c.3 accepted; P5.DO.3c.4 recovery integration design proposed — 2026-12-05

Machine 2 acceptance evidence supplied by the user:
- Latest sync fast-forwarded from 802a7ec36 to 7ac6f73b4418dc046a5549af7872eac1e1463e35.
- npm ls vitest reports vitest@4.1.10.
- SqliteLotteryEvidenceCaptureRecoveryActivationStore.test.ts: 1 file / 12 tests PASS, including the combined process contention, pre/post-COMMIT process termination, WAL recovery/checkpoint and stale retry regression.
- node .\node_modules\typescript\bin\tsc -p .\tsconfig.lottery-worker.json --noEmit completed with no diagnostics.
- git status: main...origin/main; only untracked file is tools/mystic-lottery-evidence-capture/LotteryEvidenceCaptureWorker.test.ts.machine2-backup. Preserve it; never stage, overwrite, delete or commit it.
- P5.DO.3c.3 Mục 5 is accepted. This proves local process/SQLite WAL recovery only, not power-loss, hardware cache loss, WORM, independent custody or production RPO/RTO.

Next proposed increment: P5.DO.3c.4 — Recovery Activation Integration & End-to-End Verification. A design proposal was added to P5_DO_3c_27_INDEPENDENT_RECOVERY_ANCHOR_DESIGN.md in commit 0a364bede4e93c0c1968c7d8865bd07abe2385c4.

The design identifies a real integration gap: activation pointer stores auditStoreId/archiveStoreId, but there is no trusted resolver mapping those IDs to the exact pair after restart, and current promotion accepts IDs independently from store handles. The proposed orchestration adds a factory-issued fresh pair identity, provider-owned resolver, ordered verify → allocate → restore → exact re-export/verify → bind IDs → CAS promote → read-back → resolve and re-verify. Failure states include restore-abandoned, CAS-conflict, ambiguous-commit and committed-but-unresolvable; no blind rollback or automatic deletion. A deterministic temporary-SQLite test registry is allowed only for the local synthetic drill.

The design explicitly does NOT change LotteryEvidenceCaptureWorker wiring or enable production activation. Runtime dependency switching is a separate later increment requiring a safe in-flight handle lifecycle. No production data, production keys, cloud destination, external transfer, WORM claim, or measured RPO/RTO is authorized.

Before implementation, review the new 27.3c.4 proposal with the user. If accepted, implement the orchestration contract and synthetic E2E/restart/failure tests on main, preserving the untracked Machine 2 backup.


## Current continuity checkpoint — 2026-12-13 — Worker Runtime shutdown/read-back race coverage

### Repository and exact source revision

- Repository: `nguyenhothanhtuan19101978-creator/MysticOS`.
- Branch: `main`; no feature branch or pull request was created.
- Exact GitHub `main` HEAD before this documentation checkpoint: `011e3579a80ed9d0b86d5a8516bc38430012af78`.
- Source commit: `011e3579` — `test: cover shutdown during rejected refresh read-back`.

### Latest implementation and verification evidence

- Scope: `ui/command-center/tools/mystic-lottery-evidence-capture/LotteryEvidenceCaptureWorkerRuntime.test.ts`.
- Added adversarial coverage for shutdown racing a rejected authoritative pointer read-back during refresh.
- The test verifies recovery-required classification, orderly stop completion, candidate/old-pair cleanup, closed runtime state, no active or pending retired generation, no candidate capture, and fail-closed behavior on subsequent capture.
- Owner-reported local verification for the source commit: Prettier, TypeScript build check, targeted ESLint, targeted Vitest, and `git diff --check` completed successfully before commit.
- Targeted Vitest result: **1 test file / 34 tests PASS**.
- Commit and push were confirmed by owner-provided Git output: `5fbd9a6d..011e3579`, `main -> main`; final status: `## main...origin/main`.
- This is targeted module evidence only. It is not a full feature-folder or repository T3 result, production runtime evidence, or deployment approval.

### Current bounded quiescence/recovery constraints

The 2026-12-11 source audit remains the latest detailed implementation audit until a newer source audit supersedes it:

- Whole-operation coordinator wrappers were still missing at the audited SHA for Worker capture/direct checkpoint recovery, Worker Runtime capture, XOSOMB execution, SQLite recovery restore, and recovery drill.
- The participant manifest remains schema v2 while coordinator storage schema is v3.
- Recovery restore/archive replay has a policy incompatibility: `archive.restore` replays through `append()`, nesting `archive.append`, which the audited recovery policies do not authorize.
- The proposed manifest v2→v3 migration remains a separate preservation-sensitive change. Do not change manifest digests, auto-migrate, bypass participant policy, or weaken recovery/freeze invariants without explicit approval and a reviewed migration implementation.
- No production composition root, route, scheduler, or live capture was enabled or authorized by the latest test commit.

### Next actions

1. Continue bounded whole-operation quiescence work, starting with Worker capture only after inspecting all Worker constructors and fixtures that must receive the canonical coordinator dependency.
2. Preserve participant policy and recovery manifest constraints; do not bypass the archive replay incompatibility.
3. Proceed in documented order to runtime capture/generation pinning, XOSOMB execution, and recovery restore/drill boundaries.
4. Keep production composition, public routes, scheduler activation, and live capture blocked until independent trust, lifecycle, integration, operations, and release gates are evidenced.
5. At the next release/handoff milestone, run applicable T3 commands and architecture scan; do not infer T3 from this targeted 34-test result.

---

## Current XOSOMB completion priority checkpoint — 2026-12-13

### Repository evidence boundary

- Repository: nguyenhothanhtuan19101978-creator/MysticOS.
- The earlier 2026-12-11 checkpoint at 467df0d and the 2026-12-13 code checkpoint at 7a082b30 are historical checkpoints, not assumed current HEAD.
- The prioritized roadmap was created at `ui/command-center/tools/mystic-lottery-evidence-capture/XOSOMB_COMPLETION_PRIORITY_ROADMAP.md` (commit `6b1921d586b5dff740cc5bb5ba6014031bf1dff3`).
- The root `HANDOFF_MYSTICOS.md` was updated after the roadmap (commit `fd9ce197a9b3e355d226ad94ee928737e0888a47`).
- The roadmap source review used baseline `53e8dc46ad8306e99934c0701364ec35e1a62fb8`. Re-fetch current main and record its actual HEAD before any implementation or test claims.

### Updated implementation map

Source at the reviewed baseline contains:
- Worker direct capture operation and checkpoint-recovery operation boundaries;
- runtime capture operation and generation/Worker lease lifetime protection;
- XOSOMB execution operation boundary and nested adapter publication scope;
- SQLite recovery restore and recovery-drill operation boundaries;
- explicit participant-manifest v2→v3 compatibility migration;
- read-only recovery diagnostic bound to canonical freeze capability;
- source-coverage test harness for participant and operation-policy mapping.

Historical local verification remains valid only for the exact source checkpoints and scopes recorded in the implementation records and roadmap. It is not a fresh full feature-suite or exact-current-HEAD acceptance result.

### Priority order — do not revert to stale .37.1 instructions

1. **P0 — Application-level acceptance:** safely synchronize the active machine; run focused Worker, runtime, XOSOMB adapter/worker, source-coverage, recovery restore/drill, archive-provider and orchestrator tests. Then run the complete evidence-capture feature suite and relevant TypeScript, targeted ESLint and Prettier checks. Resolve only observed failures or uncovered source callsites. Record exact SHA and actual test/gate output.
2. **P1 — Windows process fencing:** implement the .36 supervisor design. It remains design-only; process-incarnation identity, controlled launch, Job Object containment, delegated-writer inventory, signed termination attestation and Windows integration tests are not implemented by the design document.
3. **P2 — Offline E2E and durability:** verify the full synthetic capture-to-restore chain and adversarial fault cases. Treat NTFS directory-entry sync and host/power-loss durability as an explicit open risk; process-crash tests do not prove power-loss durability.
4. **P3 — Production composition/operations:** only after P0 and required P1/P2 evidence; keep route, scheduler, service activation and live capture disabled.
5. **P4 — Governance and deployment gates:** close B1 publisher permission, B2 production composition, B4 NTFS durability acceptance, B5 independent archive/key custody and B6 deployment operations. B3 process-crash recovery is verified only within its synthetic test boundary.

### Safety and workflow constraints

- No live publisher requests or research ingestion are authorized.
- Do not create cloud accounts/resources, provision keys or incur costs without explicit approval.
- Do not migrate or modify a real coordinator/evidence database during synthetic implementation.
- Preserve all local edits, untracked files and backups before synchronization or modification.
- Work directly on main; no branches or pull requests; do not run GitHub Actions CI.
- DONE requires relevant local gates PASS and successful push to origin/main.

### Immediate resume action

Start at **P0.1**: inspect the actual development machine's branch, HEAD, origin/main, divergence and working tree before fetching/pulling. Preserve local state; fast-forward only if safe. Then run the focused P0 tests. The first code change must be justified by an observed failure or a concrete uncovered callsite, not by stale handoff instructions.



---

## P1 dual-host deployment evidence checkpoint — 2026-12-14

### Repository baseline
- Current `main` HEAD at review time: `5547718e8aa152cb7115581045b618da387aa817` (`Harden lottery evidence SQLite bootstrap`).
- No repository source, runtime configuration, scheduled task, service, or production composition was changed by this checkpoint.

### Machine 2 — operator-supplied read-only evidence and approved local setup
- Interactive identity: `BUSADMIN\\pc`.
- Operator explicitly approved retaining `BUSADMIN\\pc` as the intended M2 task Run-As identity. This is the current interactive account, not a dedicated least-privilege service identity; NTFS ACLs cannot distinguish manual writes by this account from task writes. Record this as a known isolation deviation, not as full process fencing.
- Volume `T:`: NTFS, label `MysticOS`, health `Healthy`, capacity 33,230,417,920 bytes, free 13,457,633,280 bytes at inventory time.
- Data root: `T:\\MysticOS\\Data\\LotteryEvidenceCapture`. It was created only after explicit operator approval.
- Created directories: `coordinator`, `ledger`, `audit`, `archive`, `recovery`, `objects`.
- Each directory has a protected DACL with exactly three direct allow entries: SYSTEM FullControl; BUILTIN\\Administrators FullControl; BUSADMIN\\pc Modify,Synchronize. Inheritance is disabled. Owner remains BUSADMIN\\pc; no ownership change was attempted.
- Read-only verification confirmed all six directories empty, with no database, WAL, SHM, or journal artifacts. The five proposed database paths checked at the time were absent; the full six-directory empty-tree check also passed.
- Scheduled task `MysticOs-Xosomb-Capture-M2` was not found. Matching MysticOS/LotteryEvidence/Xosomb processes were not found in the scoped inventory.
- These scoped name/path searches do not prove absence of differently named processes, external brokers, direct file handles, or delegated writers.
- P1-B DACL configuration for the six created directories is verified. It does not establish process fencing, task identity, writer completeness, or production readiness.

### Machine 1
- Pending operator return to Machine 1. Host identity, volume, Data Root, M1 scheduled-task principal/state, ACLs, and process/delegated-writer inventory have not yet been confirmed.
- Do not infer M1 configuration from M2 or create/enable the M1 task before its own inventory and approval.

### Current disposition and next action
- P0 application-level acceptance was recorded PASS at the exact baseline SHA above; do not rerun unless source changes.
- P1 remains BLOCKED pending M1 evidence, complete cross-host writer inventory, approved service/process identity decision, supervisor/Job Object implementation, termination attestation, and Windows integration evidence.
- Production remains BLOCKED. No database was initialized; no capture, service, task, scheduler, route, or live network activity was started.
- Resume with a read-only M1 inventory when the operator is physically at that host. Then reconcile M1/M2 identities, local storage roots, ACLs, task state, and delegated writers before any further deployment mutation.


## M2 storage durability checkpoint — 2026-12-14

Operator confirmed M2 is a desktop PC without an internal battery and does not use an external UPS. Read-only evidence: KIOXIA KXG60ZNV256G NVMe firmware AGHA4101, Microsoft stornvme 10.0.26100.9818; T: NTFS 3.1, Healthy, NOT Dirty; exact PhysicalDisk advanced properties report device cache enabled and IsPowerProtected=False. Temperature 29°C, wear 0; power-on hours and read/write error counters unavailable. No NVMe Identify Controller or firmware-specific PLP evidence was collected.

Reviewed SQLite stores configure WAL/synchronous=FULL, but hardware flush persistence is unverified. Immutable object publication syncs file content and uses same-directory hard links; directory-entry sync is not provided. Process-crash coverage is not power-loss evidence.

B4 remains OPEN / NOT VERIFIED. This record is not owner acceptance of residual risk. No UPS, power-loss test, cache/driver change, SQLite database initialization, service/task/scheduler/route activation, or live capture occurred. Production remains BLOCKED.

## Founder Auth M2 read-only verification checkpoint — 2026-12-15

### Repository baseline
- Repository: `nguyenhothanhtuan19101978-creator/MysticOS`.
- Branch: `main`; baseline HEAD before this documentation update: `6ff85a5432997f665b184db5a9882153029e611f` (`docs: record M1 Founder Auth handoff to M2`).
- M2 operator-reported working tree was clean and local `main` matched `origin/main` at that baseline.
- This checkpoint changes documentation only; it does not modify Founder Auth source, local configuration, credentials, identity records, SQLite databases, ACLs, services, tasks, or production composition.

### Machine 2 — read-only evidence
- Existing Founder credential and identity registry were preserved; no provisioning, repair, credential rotation, or identity mutation was performed.
- `npm run founder:auth:check` completed with **15 PASS / 4 WARN / 0 FAIL**.
- PASS evidence: exact HTTPS allowed-origin policy; normalized trusted-proxy addresses; listen port; credential schema/verifier format; registry SQLite integrity and expected schema; one append-only audit event with verified chain; credential Founder ID resolves to an active verified local Founder identity; session SQLite integrity/schema and required durable session table; canonical base64url signing/service key formats and minimum lengths; distinct step-up keys; explicitly trusted loopback caller; nonce SQLite integrity/schema and required nonce table.
- The four preflight WARN results concern the application's inability to attest Windows NTFS ACLs for the credential, registry, session, and nonce paths. They are not treated as ACL PASS based on application output alone.

### Independent Windows NTFS ACL evidence
- Read-only `Get-Acl` inspection covered **10 targets**: auth-local root; credential, registry, session, and nonce directories; local PowerShell config; credential file; identity registry database; session database; and nonce database.
- All 10 targets had exactly two Allow ACEs: SYSTEM and the current interactive Windows account, each with FullControl. No unexpected principals, unresolved identities, or Deny ACEs were reported.
- Inheritance/protection state differs by object; the verified criterion was the effective reported two-principal ACL, not a requirement that every DACL be protected.
- This independently addresses the four Windows ACL limitations reported by the Node preflight for the credential, registry, session, and nonce paths.

### Disposition and boundaries
- **M2 Founder Auth P0.2 application-level read-only validation: PASS.**
- **M2 independent NTFS ACL inspection: PASS (10/10 targets).**
- No Founder Auth listener, Caddy, Vite, scheduler, task, production route, or live capture was started or enabled.
- No production-readiness or deployment approval is implied. Production activation remains BLOCKED pending its separate process identity/fencing, lifecycle, proxy, operational, and governance gates.
- Preserve all existing local Founder data and keys. Do not run provisioning/repair or change ACLs as part of this completed checkpoint.


## Founder Auth privilege and runtime-recovery authorization audit checkpoint — 2026-12-15

### Repository evidence boundary
- Repository: `nguyenhothanhtuan19101978-creator/MysticOS`; audit read from branch `main` at the current fetched source revision during this checkpoint. This is a documentation-only update; source/runtime/configuration was not changed.
- This checkpoint continues the Founder Auth M2 read-only verification checkpoint above and the subsequent Zalo-link, privilege-boundary, governance-approval and runtime-healing source reviews.
- Do not treat prior audit claims as deployment approval. Founder Auth production activation remains BLOCKED.

### Founder authentication and capability boundary
- `src/core/security/authentication/FounderAuthenticationActivation.ts` is the activation path reviewed earlier: successful Founder activation grants only `EVIDENCE_READ`; it does not grant `MACHINE_INTERVENTION`, `COMMAND_EXECUTE`, or recovery authority.
- `src/core/security/context/SecurityContextManager.ts` is an in-memory holder. Its public `setContext(context)` accepts a supplied context without independently validating a server-side Founder session. Its own subscription comment says callers must independently validate security fields.
- `src/core/security/authentication/FounderAuthenticationRuntime.ts` revalidates through its configured authentication source and updates/clears the in-memory context, but that does not make arbitrary consumers of `SecurityContextManager.getContext()` equivalent to server-side session verification.
- Search of `setContext(` found the production Founder bootstrap/runtime writes plus Council/test call sites. Test helpers and direct test assignments must not be interpreted as production capability grants.

### Governance approval service — confirmed service-layer gap
- `src/core/security/governance/SecurityGovernanceDecisionService.ts` exposes `approveDecision(requestId)` and `rejectDecision(requestId)`; neither accepts nor validates an authenticated principal, Founder session, step-up proof, or reviewer identity.
- Decisions are stored in a process-local Map. Approval changes a DEFERRED record to APPROVED and sets a descriptive rationale; this is not an authenticated or durable approval record.
- Production `SecurityThreatPipeline.ts` creates a review request and a deferred decision. Search results did not identify a production caller of `approveDecision(`; observed direct callers were tests. `SecurityEnforcementChain.ts` reads the decision but does not approve it.
- Therefore the confirmed defect is missing authorization/audit identity at the service boundary. No remote HTTP/API exploit path was established in this audit; do not claim one without finding an exposed route/composition path.

### Runtime recovery surface and authorization findings
- `src/core/runtime/RuntimeSelfHealingEngine.ts` checks `MACHINE_INTERVENTION` through `SecurityEnforcementChain` before a RESTART action, using the current in-memory `SecurityContextManager` context. It returns SKIPPED when enforcement denies the action.
- `src/core/runtime/RuntimeService.ts` exposes in-process `heal()` and `autoHeal()`; the latter calls `heal()` only while the service is active. The methods do not accept a caller principal/session and do not themselves perform a Founder Auth server-session check.
- `src/core/runtime/createRuntimeHealingKernelService.ts` composes the autonomous loop, governance gate, manager, command service and kernel service. The factory source is present, but repository search returned only the factory and an architecture integration test as direct references; no production composition root or HTTP route invoking this factory was identified in the scoped search.
- `RuntimeHealingCommandService.analyze()/execute()` call the autonomous loop; `RuntimeHealingKernelService.executeCycle()` also calls it. These are in-process method surfaces, not demonstrated external routes.
- `RuntimeHealingAutonomousLoop.run()` evaluates a `RuntimeHealingGovernanceGate`; if any decision is ALLOW it invokes `healingManager.heal()`. The manager then invokes `RuntimeSelfHealingEngine.heal()` without passing a governance decision ID. For RESTART, the engine separately requires `MACHINE_INTERVENTION` and the `SecurityGovernanceDecisionService` approval path. The autonomous governance ALLOW is therefore not equivalent to the enforcement-chain approval.
- The loop sets `executed = true` after awaiting `healingManager.heal()` without inspecting returned reports. The manager's protocol also transitions through AUTHORIZED/APPROVED/EXECUTING/COMPLETED/OBSERVED regardless of whether individual healing reports were SKIPPED. These status values can overstate actual recovery execution; inspect/report actual per-action enforcement outcomes before treating them as proof of execution.
- `RuntimeHealingManager.autoHeal()` delegates unconditionally to `heal()`; unlike `RuntimeService.autoHeal()`, it has no active-state check. No production caller was identified in the scoped search.

### Test-evidence limitations
- `RuntimeSelfHealingEngine.security.test.ts` directly adds `MACHINE_INTERVENTION` to the activation result's context before testing restart. This is test fixture mutation, not evidence Founder activation grants that capability.
- `SecurityEnforcementIntegration.test.ts` constructs a valid-looking Founder context and assigns `COMMAND_EXECUTE` / `MACHINE_INTERVENTION` directly; it also reaches the private decision Map through a type cast and approves a request without reviewer authentication. These tests prove enforcement behavior for fabricated contexts, not secure capability issuance or authenticated governance approval.
- The architecture/runtime tests that instantiate `RuntimeHealingManager` or the kernel factory are not proof that a production UI/API route is wired to them.

### Disposition
- Founder login least-privilege boundary remains as previously verified: `EVIDENCE_READ` only.
- Governance approval authorization is **BLOCKED**: no reviewer identity/session/step-up check and no durable approval audit were found in the decision service.
- Runtime recovery is **NOT APPROVED FOR ACTIVATION**: current context is in-memory and caller-supplied at the manager boundary; the autonomous governance gate and enforcement-chain approval are separate mechanisms; status reporting may mark a cycle executed/approved when individual recovery actions were skipped.
- Scoped search did not establish a remotely reachable production endpoint for these in-process healing methods or for `approveDecision`. This is an unresolved composition/route question, not proof of absence across every possible dynamic import or indirect call.
- No source code, credentials, identity data, SQLite databases, ACLs, Windows services, tasks, scheduler, routes, Caddy, Vite, or live capture were changed or started.

### Next audit sequence
1. Trace all production composition roots, dynamic imports, UI command bindings, IPC/message handlers and HTTP routes that can reach `RuntimeHealingKernelService.executeCycle`, `RuntimeHealingCommandService.execute`, `RuntimeService.heal/autoHeal`, or `SecurityGovernanceDecisionService.approveDecision/rejectDecision`. Separate reachable production wiring from tests, scripts and unused factories.
2. Inspect `GovernanceRuleEngine` policies and `RuntimeProtocolService` transition invariants to determine whether ALLOW/APPROVED labels can be emitted without authenticated reviewer authority or successful enforcement.
3. Keep activation, machine intervention and production route exposure blocked until server-side principal/session authorization, durable reviewer audit, capability issuance controls, and truthful execution-result reporting are evidenced.
4. Continue direct on `main`; no branches/PRs; no GitHub Actions CI. Preserve existing M2 auth material. Do not provision, repair, change ACL/config, start services/tasks/schedulers/routes, or run live capture during this read-only audit.


## Runtime recovery command reachability and Founder command-boundary audit — 2026-12-15

### Scope and evidence
- Read source directly from the current `main` branch. This is a read-only source audit and documentation-only handoff update.
- Files reviewed: `src/core/commands/handlers/RuntimeHealingCommandHandlers.ts`, `commands/registerCommands.ts`, `commands/RuntimeCommandRegistry.ts`, `commands/RuntimeCommandBus.ts`, `commands/CommandExecutor.ts`, `founder/kernel/FounderSovereigntyCommandKernel.ts`, `founder/runtime/FounderSovereignRuntimeBridge.ts`, `founder/runtime/FounderRuntimeIntentTranslator.ts`, `founder/runtime/FounderCommandExecutionRouter.ts`, `founder/integration/FounderRuntimeCommandIntegration.ts`, `FounderRuntimeCommandBusBridge.ts`, `founder/experience/runtime/FounderExperienceCommandBinding.ts`, `runtime/createRuntimeHealingKernelService.ts`, `runtime/RuntimeHealingCommandService.ts`, `runtime/RuntimeHealingAutonomousLoop.ts`, `runtime/RuntimeHealingManager.ts`, `governance/GovernanceRuleEngine.ts`, `governance/GovernanceBootstrap.ts`, and `runtime/protocol/RuntimeProtocolService.ts`.

### Newly established command reachability
- `commands/registerCommands.ts` side-effect imports `handlers/RuntimeHealingCommandHandlers.ts`; calling `registerCommands()` registers the runtime command service. The handler module registers `RUNTIME_HEALING_STATUS`, `RUNTIME_HEALING_ANALYZE`, and `RUNTIME_HEALING_EXECUTE` in `runtimeCommandRegistry`.
- `RuntimeCommandRegistry.execute(id, payload)` invokes the registered handler with no authentication, principal, capability, or session argument/check.
- `RuntimeCommandBus.dispatch(command)` calls `runtimeCommandRegistry.execute(command.type, command.payload)` and then runs its registered handlers. Its constructor also invokes `commandExecutor.execute({commandId: command.id, actorId: "FOUNDER-001"})`, hardcoding the actor identity rather than deriving it from an authenticated server session.
- The Founder integration path is wired in source: `FounderExperienceCommandBinding.bind(decision)` -> `FounderRuntimeCommandIntegration.process(decision)` -> `FounderSovereignRuntimeBridge.dispatch` -> `FounderRuntimeIntentTranslator.translate` -> `FounderCommandExecutionRouter.execute` -> adapter -> `FounderRuntimeCommandBusBridge.dispatch` -> `runtimeCommandBus.dispatch`.
- `FounderSovereigntyCommandKernel.execute()` trusts the caller-supplied boolean `request.founderAuthorized`. No Founder Auth session resolver, authenticated principal, or capability check is present in this kernel. `FounderRuntimeIntentTranslator` checks only `decision.accepted`; `FounderCommandExecutionRouter.execute()` returns `executed: true` for any supplied intent. The packet's `authority: "FOUNDER"` is a TypeScript data label, not cryptographic/server-side identity proof.
- The integration test constructs a decision with `founderAuthorized: true` directly and then dispatches it. This is a unit/integration fixture, not proof that a live Founder Auth session authorized the action.

### Runtime healing command surface
- The command handlers resolve `RuntimeHealingKernelService` from `Kernel.getInstance().get("runtime-healing")`, then invoke `service.command.analyze()` or `service.command.execute()`. The execute handler does not check Founder Auth session or capability before calling the command service.
- `RuntimeHealingCommandService.execute()` calls the autonomous loop. `RuntimeHealingAutonomousLoop.run()` executes `healingManager.heal()` if any governance evaluation returns ALLOW.
- `GovernanceRuleEngine.evaluate()` returns ALLOW with rule ID `DEFAULT_ALLOW` when no registered rule blocks the request. The engine evaluates governance policy context (action/severity/component/recoverability/source), not an authenticated reviewer or Founder session.
- This command surface is registered and reachable through the in-process RuntimeCommandBus path. The audit did not establish an externally reachable HTTP endpoint or browser IPC binding for these command IDs. Therefore classify this as a production-code in-process command boundary with missing principal/session checks, not as a proven remote exploit.

### Runtime protocol state integrity
- `RuntimeProtocolService.transition(current, next, request, context)` validates request/context and a constitution guard, then delegates to the state machine. It does not validate an authorization principal, governance approval record, or result from the healing engine.
- `RuntimeHealingManager.heal()` calls the self-healing engine and only afterwards unconditionally transitions through AUTHORIZED, APPROVED, EXECUTING, VERIFYING, COMPLETED and OBSERVED. These labels therefore represent protocol progression, not proof that a privileged recovery action was authorized or succeeded.
- `RuntimeHealingAutonomousLoop.run()` sets `executed = true` after `healingManager.heal()` returns, without evaluating each report's execution status. This can report a cycle as executed when recovery actions were skipped by the separate enforcement chain.
- `RuntimeCommandRegistry.execute()` does not await handler promises; the healing execute handler is async. The registry returns true immediately after invoking the handler, so command dispatch success is not completion evidence and asynchronous handler rejection may not be represented by the registry result.

### Revised disposition
- **Confirmed high-priority authorization design gap:** the Founder command kernel accepts a caller-provided boolean as authority; the translator/router/packet path does not independently bind the command to a verified Founder Auth server session.
- **Confirmed high-priority command boundary gap:** registered runtime healing command handlers can invoke analyze/execute through a registry/bus that carries no authenticated principal or capability.
- **Confirmed governance limitation:** DEFAULT_ALLOW is a policy fallback, not a human approval; it must not be represented as authenticated reviewer approval.
- **Confirmed audit/result integrity gap:** protocol state labels and `executed` flags can overstate actual authorized/successful execution; command registry does not await async handler completion.
- **Remote exposure remains unproven:** no HTTP route, browser IPC, or external transport path to these command IDs was established in this scoped review. The in-process path itself is wired and should not be described as unused/unreachable.
- Keep Runtime Healing command execution, machine intervention, and Founder command integration blocked from production activation until authenticated principal/session propagation, capability checks at the command boundary, explicit governance approval semantics, awaited execution results, and accurate per-action audit evidence are implemented and tested.
- No source code, configuration, credentials, identity data, SQLite data, ACLs, services, tasks, scheduler, routes, Caddy, Vite, or live capture were changed or started.

### Next audit sequence
1. Trace who calls `registerCommands()`, who registers `runtime-healing` in the Kernel, and all production callers of `FounderExperienceCommandBinding.bind()` / `FounderRuntimeCommandIntegration.process()`. Determine whether these code paths are bootstrapped in the actual app and whether UI/browser/IPC can dispatch the relevant command IDs.
2. Inspect command catalog/registry definitions for `RUNTIME_HEALING_EXECUTE` and command IDs accepted from Founder packets; determine whether arbitrary command strings can reach registry handlers or generic command execution.
3. Trace Founder authentication state into the UI/command boundary and identify whether any trusted server-derived principal exists there. Do not treat `founderAuthorized: boolean`, `actorId: "FOUNDER-001"`, `authority: "FOUNDER"`, or client-held `SecurityContext` as proof of authenticated authority.
4. Continue read-only on `main`; no branches/PRs, no CI, no service start, no provisioning or configuration/ACL changes.


## Application composition and actual Runtime Healing activation trace — 2026-12-15

### Composition root confirmed
- `src/main.tsx` invokes `MysticOSApplicationBootstrap()`; this is the active application entry path identified by repository search.
- `src/composition/MysticOSApplicationBootstrap.ts` calls `startFounderCommandBinding()` and `registerCommands()` during application initialization, before the core Kernel bootstrap. It later assigns `applicationKernel = Kernel.getInstance()` and calls `await bootstrap()`, then `GenesisActivation()`.
- `startFounderCommandBinding()` creates and returns a new `FounderExperienceCommandBinding`, but the composition root discards the return value. Repository search found no production caller of `FounderExperienceCommandBinding.bind()` or `FounderRuntimeCommandIntegration.process()`; only the class itself and tests were found. Thus construction is wired, but no production command-decision dispatch from this binding was established.

### Runtime Healing service registration — correction to prior checkpoint
- `core/kernel/Bootstrap.ts` registers exactly the WorldService, NavigationService and RuntimeService in the reviewed bootstrap path, then boots the Kernel. It does not import, construct, or register `RuntimeHealingKernelService` or call `createRuntimeHealingKernelService()`.
- Search for `new RuntimeHealingKernelService` and `createRuntimeHealingKernelService()` found the factory plus architecture tests; no production composition-root call or `kernel.register(createRuntimeHealingKernelService())` was found.
- `RuntimeHealingCommandHandlers.ts` is imported as a side effect by `commands/registerCommands.ts`, so the three command IDs are registered globally. However, each handler resolves `Kernel.getInstance().get("runtime-healing")`. In the active application bootstrap path reviewed, that service is not registered. If one of these handlers is dispatched in this state, service resolution throws instead of executing the healing operation.
- `RuntimeHealingBootSequenceTest.ts` asserts that the service exists after calling the ordinary `bootstrap()`, but that assertion conflicts with the current `Bootstrap.ts` implementation: no runtime-healing registration is present. The test file is an architecture script, not evidence of a passing production boot path. `RuntimeHealingKernelIntegrationTest.ts` directly creates the service via the factory and exercises it independently; it does not register it in the application Kernel.

### Revised reachability classification
- **Confirmed active application bootstrap:** command handler module registration occurs; the RuntimeCommandBus/Registry is available in application code.
- **Not established:** production caller of Founder binding `bind()`; active application registration of RuntimeHealingKernelService; functioning production path from UI/Founder Auth to a live Runtime Healing execution.
- **Conditional internal risk:** if a caller dispatches `RUNTIME_HEALING_STATUS/ANALYZE/EXECUTE` before the missing service is registered, handler service lookup fails. The async handler's failure is not awaited/propagated by `RuntimeCommandRegistry.execute()`, so the caller may receive only the registry's immediate boolean and miss the rejected handler promise.
- This narrows the previous checkpoint: the command route is registered in-process, but Runtime Healing execution is not proven operational in the active Kernel composition. Do not describe it as a confirmed active recovery path or as a remotely exploitable route.
- Founder command kernel's caller-controlled `founderAuthorized` boolean, hardcoded `FOUNDER-001` actor in RuntimeCommandBus, and absence of server-session binding remain independent authorization design defects in those code paths, even though a live production dispatch caller was not found.

### Updated disposition
- Runtime Healing production activation: **NOT WIRED / BLOCKED** in the active application Kernel composition reviewed.
- Founder command binding: **CONSTRUCTED BUT NOT CONNECTED** to a production `bind()` caller in the scoped repository search.
- Runtime healing command handlers: **REGISTERED BUT DEPENDENCY MISSING** in the ordinary Kernel bootstrap; handler dispatch cannot be considered successful recovery.
- Previous claim that the entire Founder-to-RuntimeHealing execution chain was wired must be narrowed to the individual source-level bridges and handler registrations. The composition evidence does not support an end-to-end production execution claim.
- No source, config, credentials, identity data, database, ACL, service, task, scheduler, route, Caddy, Vite or live capture was changed or started.

### Next audit sequence
1. Trace all call sites of `runtimeCommandBus.dispatch()`, `RuntimeCommandBus.dispatch()`, `runtimeCommandRegistry.execute()`, and the UI event/command sources to determine whether command IDs are reachable from user interaction or only library code/tests.
2. Inspect `GenesisActivation`, UI Founder experience event flow and command request construction to establish whether any real application path constructs `FounderCommandDecision` and dispatches it.
3. Reconcile `RuntimeHealingBootSequenceTest.ts` with the ordinary Kernel bootstrap contract; do not modify source until the user authorizes a repair scope.
4. Continue read-only on `main`; no branches/PRs, no CI, no services, no provisioning or configuration/ACL changes.


## Runtime command dispatch and UI reachability trace — 2026-12-15

### RuntimeCommandBus dispatch callers
- Search of the current `main` source found non-test `runtimeCommandBus.dispatch()` call sites in:
  - `src/core/autonomy/ActionExecutor.ts`: generates a command from a `PlannedAction`, dispatches it, then returns `success: true` without observing registry/handler completion.
  - `src/founder/FounderCommandPanel.tsx`: legacy component buttons directly dispatch `REFRESH_RUNTIME`, `CLEAR_EVENTS`, `INITIALIZE_SPATIAL`, and `ACTIVATE_COMPANION`.
  - `src/core/security/response/RuntimeEnforcementBridge.ts`: dispatches a mapped security command only when enforcement status is `AUTHORIZED` and `responsePlan.approved` is true.
  - `src/core/founder/integration/FounderRuntimeCommandBusBridge.ts`: converts a Founder packet to a RuntimeCommand and dispatches it; this bridge is called by `FounderRuntimeCommandIntegration.process()`.
  - Tests also dispatch directly; test call sites are not production reachability evidence.
- `RuntimeCommandBus.dispatch()` invokes `runtimeCommandRegistry.execute(command.type, command.payload)` and then invokes its registered handlers. The registry invocation is not awaited; the bus has no principal/session argument. The constructor's default handler supplies fixed actor ID `FOUNDER-001`.

### Founder UI composition and actual event path
- The active reality composition path found is `CommandCenterLiveSurfaceMount` -> `MysticCommandCenterReality` -> `ui/command-center/reality/surfaces/FounderCommandSurface` -> `experience/founder-command-surface/FounderCommandSurface`.
- That rendered Experience Surface receives a model from `createFounderCommandModel()` and renders mission, asset, decision and continuity panels. It does not render the newer `components/founder-command/FounderCommandPanel`, nor does this surface construct a `FounderCommandDecision` or call `FounderExperienceCommandBinding.bind()`.
- The newer `components/founder-command/FounderCommandPanel` exposes an `onCommandPrepared` callback. Its sibling `components/founder-command/FounderCommandSurface` renders `<FounderCommandPanel />` without supplying that callback. Therefore its `REVIEW COMMAND` button creates an intent but has no downstream consumer in that composition; it is not evidence of dispatch.
- The legacy `src/founder/FounderCommandPanel.tsx` does dispatch directly from button clicks, but repository search found no import/mount caller for its parent `FounderChamber`. Do not treat its source-level buttons as reachable from the active app surface.
- `startFounderCommandBinding()` returns a new binding instance; the active composition root discards that return value. Search found no production caller of `FounderExperienceCommandBinding.bind()` or `FounderRuntimeCommandIntegration.process()`. The Founder decision-to-bus chain remains a source-level bridge without an established production decision producer/caller.

### Other internal command producers
- `defaultExecution.ts` creates an `ActionExecutor` and invokes `actionExecutor.execute("ANALYZE")` at module evaluation time. This is a module-level side effect if the module is imported, not a UI button flow. The reviewed active composition root does not directly import this module; whether another active import path loads it remains unproven.
- `GovernanceExecutionEngine` constructs an `ActionExecutor` and exposes `run(task)`; no production caller of `GovernanceExecutionEngine.run()` was established in this search. Its existence alone does not establish a live dispatch path.
- Security event pipelines have multiple source-level coordinator callers: `RuntimeSecurityEventListener`, `SecurityRuntimeEventBridge`, and `SecurityRuntimeCoordinatorListener` call `SecurityRuntimeCoordinator.process()`. The coordinator may dispatch through `RuntimeEnforcementBridge` only when the generated response plan is approved. This review did not establish which of these listeners/bridges are started by the active application composition root; do not infer active security dispatch solely from their singleton declarations.

### Genesis activation boundary
- `GenesisActivation()` requires a non-null `SecurityContext` with VALID status, AUTHENTICATED authentication, ACTIVE session and `EVIDENCE_READ` capability before starting the Council autonomous runtime.
- This gate protects the Genesis/Council activation entry point. No evidence was found that it injects a server-verified Founder principal/session into each RuntimeCommandBus dispatch or registry handler.
- The ordinary `core/kernel/Bootstrap.ts` implementation still registers only WorldService, NavigationService and RuntimeService; no RuntimeHealingKernelService registration was found. The earlier NOT WIRED / BLOCKED conclusion remains unchanged.

### Revised reachability disposition
- RuntimeCommandBus dispatch has several source-level callers, but the Founder command route is **not established as reachable from the active Founder UI**: the active surface does not construct/submit a FounderCommandDecision, the newer review callback is unbound, the legacy dispatching component has no discovered mount, and the boot-created binding instance is discarded.
- Runtime security enforcement has internal event-to-coordinator-to-bridge code paths, but listener activation in the actual composition root remains unproven. The bridge has an approval/status guard; that is not a substitute for authenticated reviewer identity or per-command server-session validation.
- `ActionExecutor` can dispatch internally and reports success immediately after calling the bus; the module-level execution caller found is not proven to be loaded by the active app.
- Do not claim that a live Founder UI can currently execute Runtime Healing. The Kernel service dependency remains absent, and the exact active UI-to-command caller remains unestablished.
- No source, config, credentials, identity data, database, ACL, service, task, scheduler, route, Caddy, Vite or live capture was changed or started.

### Next audit sequence
1. Trace the exact registry catalog and handlers for all Runtime Healing command IDs and generic command IDs accepted by Founder packets; verify whether arbitrary strings can invoke privileged handlers.
2. Trace active application imports/start calls for the security event listeners and `ActionExecutor` module; distinguish instantiated singleton exports from listeners actually subscribed during boot.
3. Trace the origin and validation of `responsePlan.approved` and governance decision approval to determine whether any trusted reviewer identity or durable approval record exists at the enforcement boundary.
4. Reconcile the UI component variants and stale/unmounted legacy Founder surfaces; do not modify source until the user authorizes a repair scope.
5. Continue read-only on `main`; no branches/PRs, no CI, no service start, no provisioning or configuration/ACL changes.


## Runtime command catalog and Founder packet validation audit — 2026-12-15

### Registered command catalog
- The active `registerCommands()` module side-effect imports `RuntimeHealingCommandHandlers` and `RuntimeCommandHandlers`, then registers the generic RuntimeCommandService bus observer.
- Exact IDs registered by the reviewed handlers:
  - Generic: `REFRESH_RUNTIME`, `CLEAR_EVENTS`, `INITIALIZE_SPATIAL`, `ACTIVATE_COMPANION`.
  - Runtime Healing: `RUNTIME_HEALING_STATUS`, `RUNTIME_HEALING_ANALYZE`, `RUNTIME_HEALING_EXECUTE`.
- `RuntimeCommandRegistry.register(id, handler)` accepts any string key. `execute(id, payload)` performs a Map lookup and invokes the matching handler; it has no allowlist, caller identity, session, capability, domain, source or payload-schema validation. Unknown IDs return false.
- The registry handler type is declared `(payload?: unknown) => void`. The two async Runtime Healing handlers are registered despite this void contract; `execute()` does not await or return their Promise. `RuntimeCommandBus.dispatch()` ignores the registry boolean and then invokes every bus-level observer. A successful dispatch return is not evidence that the registry handler completed successfully.
- The three Runtime Healing handlers currently ignore their payload and resolve `Kernel.getInstance().get("runtime-healing")`. The ordinary Kernel bootstrap does not register that service, so the handlers fail at service resolution in the reviewed default boot composition. This does not make the registry boundary safe: it is a missing dependency, not an authorization control.

### Runtime command and Founder packet schemas
- `RuntimeCommand.type` is an unrestricted `string`; `source` is also a string. No discriminated union or compile-time allowlist constrains command IDs at the bus boundary.
- `FounderRuntimeCommandPacket.command` is an unrestricted `string`; its `domain` is limited to CONSTITUTION, RUNTIME, EMERGENCY or COMMAND_CENTER. `source: "FOUNDER"` and `authority: "FOUNDER"` are literal data fields, not authenticated identity evidence.
- `FounderRuntimeCommandBusBridge.dispatch(packet)` copies `packet.command` directly to `RuntimeCommand.type`, then dispatches it. There is no runtime validation of the packet's command/domain/source/authority or caller session at this bridge.
- Therefore, if a caller can reach the bridge with a packet, the packet schema does not constrain command to the seven registered IDs. An arbitrary string with no registry handler becomes a no-op at the registry layer, but any matching registered ID is dispatched without an authorization check at this boundary.

### Founder kernel decision construction
- `FounderSovereigntyCommandKernel.execute(request)` sets `accepted = request.founderAuthorized`. The boolean is supplied by the caller; the kernel does not resolve Founder Auth server session, principal, step-up proof, capability or token.
- `FounderRuntimeIntentTranslator.translate(decision)` checks only `decision.accepted`; it copies the command/domain and assigns authority labels. `FounderCommandExecutionRouter.execute(intent)` returns `executed: true` without dispatching to a policy/authorization engine or checking the command against an allowlist.
- `FounderSovereigntyAuthorityValidationEngine.validate()` likewise accepts caller-supplied booleans `founderIdentityConfirmed` and `sovereigntyTokenValid`. It does not verify those assertions against Founder Auth. Search found its concrete use in the full lifecycle test, not in the reviewed production Founder command integration chain.
- The Founder bridge chain therefore trusts caller-constructed decision state and packet fields. This is a source-level trust-boundary defect if/when the chain is wired to a production caller. It is not evidence that the active Founder UI currently exposes a reachable exploit path; the prior composition trace found no production decision producer/caller and the boot-created binding is discarded.

### Security disposition
- Confirmed design gap: generic RuntimeCommandBus/Registry does not enforce principal/session/capability authorization, command allowlisting or async completion semantics.
- Confirmed Founder bridge design gap: command ID is an unrestricted string and authority/source fields are self-asserted; the kernel's acceptance boolean is caller-controlled.
- Runtime Healing commands are registered in the command module but currently cannot resolve their service in the ordinary Kernel bootstrap. Do not infer live healing execution from registration alone.
- No evidence in this trace establishes a reachable active UI-to-Founder-bridge path or a remotely accessible command endpoint. Keep reachability and exploitability conclusions separate from the confirmed source-level boundary weaknesses.
- No source, test, configuration, credential, identity data, database, ACL, service, task, scheduler, route, Caddy, Vite or live capture was changed or started.

### Next audit sequence
1. Trace active imports and start calls for `RuntimeSecurityEventListener`, `SecurityRuntimeEventBridge`, `SecurityRuntimeCoordinatorListener` and `ActionExecutor`; establish which event-driven dispatch sources actually subscribe or load during normal application boot.
2. Trace the provenance of `responsePlan.approved`, `SecurityGovernanceDecisionService.approveDecision()` and any approval UI/caller; determine whether approval is bound to an authenticated reviewer and durable audit evidence.
3. Verify the exact set of callers that can construct Founder packets and whether any production boundary validates them before `FounderRuntimeCommandBusBridge.dispatch()`.
4. Keep source repair out of scope until explicitly authorized; continue read-only on `main`, no branches/PRs, no CI, no service start or environment changes.


## Security event listener activation and ActionExecutor import-graph audit — 2026-12-15

### Security listener activation
- Reviewed implementations:
  - `RuntimeSecurityEventListener.start()` subscribes to `runtimeEventStream`, maps events, records security evidence, then calls `securityRuntimeCoordinator.process()`.
  - `SecurityRuntimeCoordinatorListener.start()` independently subscribes to the same `runtimeEventStream`, maps events and calls the same coordinator.
  - `SecurityRuntimeEventBridge.start()` subscribes to a different source, `runtimeEventBus`, filters event types, maps them and calls the same coordinator.
- The first two listeners have local `started` guards; the EventBridge does not show an equivalent guard. If multiple bridges are started, duplicate coordinator processing is possible for events emitted through overlapping sources. No evidence here establishes that the event streams themselves overlap in production.
- Search for production calls to the exported singleton `.start()` methods found no callers. The reviewed active `core/BootSequence.ts` does not import or start any of these three listeners. It starts Council autonomous work, Strategic Awareness Demand Producer and Production Council Objective Activation only.
- The active `MysticOSApplicationBootstrap.ts` imports and invokes `GenesisActivation()` after Kernel bootstrap. The actual `GenesisActivation()` implementation does not import or start these security listeners.
- `core/security/index.ts` exports identity/access/session/audit/context services, but does not export any of the three bridge/listener singletons. Test mocks in `GenesisActivationCouncilLifecycle.test.ts` for RuntimeSecurityEventListener and securityRuntimeCoordinatorListener are not production activation evidence; the real GenesisActivation implementation does not call them.
- Disposition: the three security event-to-coordinator paths exist in source but **no production boot activation was established**. Do not describe them as active runtime enforcement pipelines without further evidence of an explicit external start path.

### ActionExecutor and default execution module
- `core/autonomy/ActionExecutor.ts` dispatches generated commands through `runtimeCommandBus` and immediately returns `success: true`; it does not observe dispatch/handler completion.
- `core/autonomy/index.ts` re-exports the ActionExecutor singleton. The only discovered non-test import of this barrel is `core/learning/FeedbackProcessor.ts`, which imports `ExecutionResult` using `import type`; this import is erased at runtime and does not load the ActionExecutor module.
- `ui/temple/execution/defaultExecution.ts` constructs a separate UI-temple ActionExecutor and calls `executionEngine.createPlan("IMPROVE INTELLIGENCE")`, then `actionExecutor.execute("ANALYZE")`, at module evaluation time. This would be an eager side effect if loaded.
- `ui/temple/execution/index.ts` re-exports `defaultExecution`, but repository search found no production import of this barrel or direct import of `defaultExecution.ts`. No active application boot import path to this module was established.
- The UI-temple ActionExecutor is a separate class from `core/autonomy/ActionExecutor`; do not conflate them.
- Disposition: neither the core autonomy ActionExecutor path nor the UI-temple eager defaultExecution side effect is established as active from the reviewed application boot/import graph. Their source-level ability to dispatch remains a code-boundary concern, not evidence of live production execution.

### Genesis activation correction
- The preceding checkpoint described the Genesis gate correctly as a Council activation boundary, but test mocks may have suggested the security listeners are part of it. This checkpoint explicitly corrects that inference: the actual GenesisActivation implementation contains no security listener start calls.
- GenesisActivation validates the in-memory SecurityContext (VALID, AUTHENTICATED, ACTIVE, EVIDENCE_READ), initializes durable Council intent/checkpoint storage, starts Council work runtime, then starts demand/objective producers. It does not establish per-command Founder Auth validation or start the reviewed security event bridges.

### Revised reachability conclusion
- Security event listener classes are not proven started in normal application boot.
- The ActionExecutor modules can dispatch in isolation, but their eager/default execution module is not proven imported by active application boot; the core autonomy barrel's only discovered non-test import is type-only.
- RuntimeCommandBus/Registry source-level authorization and async completion defects remain confirmed independently of whether these producers are active.
- No source, test, config, credential, identity data, database, ACL, service, task, scheduler, route, Caddy, Vite or live capture was changed or started.

### Next audit sequence
1. Trace the origin and validation of `responsePlan.approved`, including the coordinator's governance decision service, approval persistence and any production caller of approve/reject.
2. Verify whether any other application bootstrap or dynamically loaded route starts the security listeners or imports the UI-temple execution barrel; keep archive, backup and test references excluded from production reachability.
3. Trace actual event producers for `runtimeEventStream` and `runtimeEventBus` and determine whether a single source can be consumed by multiple started subscribers.
4. Continue read-only on `main`; no branches/PRs, no CI, no source repair or environment activation.


## Runtime security dispatch and governance approval provenance audit — 2026-12-15

### Exact provenance of `responsePlan.approved`
- `SecurityRuntimeCoordinator.process(event)` records an event and threat signal, creates a `ThreatGovernanceReviewRequest` through `ThreatGovernanceBridgeService`, then constructs a local decision object directly:
  - `status: "DEFERRED"`
  - `rationale: "Awaiting governance decision"`
  - `scope: reviewRequest.scope`
- This coordinator does **not** call `SecurityGovernanceDecisionService.createDecision()`, `getDecision()`, or any approval workflow.
- `SecurityResponsePlanner.createPlan(decision)` derives `approved` strictly as `decision.status === "APPROVED"`. For the decision constructed by the coordinator, `approved` is therefore always false.
- Coordinator then derives enforcement status as `BLOCKED` when `responsePlan.approved` is false. It calls `RuntimeEnforcementBridge.dispatchAction()` only when enforcement status is `AUTHORIZED`. Thus this coordinator path cannot dispatch an action from its current locally-created DEFERRED decision.
- `RuntimeEnforcementBridge.dispatchAction()` independently fails closed unless both enforcement request status is `AUTHORIZED` and `responsePlan.approved` is true. If allowed, it maps the response action to a RuntimeCommand and dispatches through `runtimeCommandBus`.
- `SecurityRuntimeCoordinator.test.ts` explicitly tests the DEFERRED → approved false → BLOCKED → no dispatch path.

### Governance decision service and reviewer identity
- `SecurityGovernanceDecisionService` stores decisions in a process-local `Map<string, SecurityGovernanceDecision>`.
- `approveDecision(requestId)` and `rejectDecision(requestId)` accept only a request ID. Neither accepts nor resolves reviewer principal, Founder Auth session, step-up proof, capability, approval scope from an authenticated context, or evidence reference.
- The service writes generic rationales (`Approved by Founder governance` / `Rejected by Founder governance`) and timestamps only. No reviewer identity or durable audit event is recorded.
- `listPendingDecisions()` is only a Map filter. Repository search found no production caller or approval UI using it.
- Repository search for `approveDecision(` and `rejectDecision(` found the service definitions and test callers; no production caller of either method was established. The test callers are not an operational approval workflow.
- `SecurityThreatPipeline.process(event)` is the only discovered source caller of `securityGovernanceDecisionService.createDecision(reviewRequest)`; repository search found no production caller of `securityThreatPipeline.process()`. This separate pipeline's decisions are not consumed by `SecurityRuntimeCoordinator.process()`.
- `SecurityEnforcementChain` uses the same decision service for `MACHINE_INTERVENTION`: absent a supplied decision ID, it creates a deferred decision and denies; if an ID is supplied, it reads the in-memory decision and checks status and capability/resource scope. It does not validate who approved the decision or how it was approved.
- Therefore, even if a caller can invoke `approveDecision(requestId)`, the service itself has no reviewer authentication or authorization boundary. No evidence establishes a production UI/caller that does so.

### Audit evidence and dispatch implications
- `SecurityAuditTimelineRegistry` is an in-memory array with `record/list/latest`; it does not persist reviewer identity or governance approval records durably.
- The coordinator records SECURITY_EVENT, THREAT_SIGNAL, GOVERNANCE_REVIEW, RESPONSE_PLAN and RUNTIME_ACTION timeline entries, but these are process-memory records, not durable approval evidence.
- The threat review request scope defaults to capability `MACHINE_INTERVENTION` and resource equal to the source event ID. This is request metadata, not reviewer approval.
- Current security coordinator's normal event path remains fail-closed at dispatch because its local decision is always DEFERRED. Separately, the generic governance service has an unsafe approval API contract (request ID only, process-local state, no reviewer identity/audit); these are distinct findings and should not be conflated.
- No source, test, config, credential, identity data, database, ACL, service, task, scheduler, route, Caddy, Vite or live capture was changed or started.

### Next audit sequence
1. Trace producers and subscribers for `runtimeEventStream` and `runtimeEventBus`; establish whether any source actually starts the listeners and whether one event can be processed by multiple subscribers.
2. Trace the remaining production call sites of `SecurityEnforcementChain.enforce()` and `RuntimeEnforcementBridge.dispatchAction()`, distinguishing direct enforcement from the currently blocked coordinator path.
3. Revisit Founder packet dispatch caller provenance only if new production call sites appear; current Founder bridge caller remains the integration process path with no discovered active decision producer.
4. Continue read-only on `main`; no branches/PRs, no CI, no source repair or environment activation.


## Runtime event producer/subscriber and enforcement call-site audit — 2026-12-15

### Event stream: `runtimeEventStream`
- The stream is a synchronous in-memory publisher/subscriber list with no persistence, source authentication, event schema allowlist, replay cursor or backpressure. `publish()` appends to its in-memory history then invokes every current listener.
- Confirmed production publisher paths:
  - `RuntimeAutonomousCivilizationDirector.direct()` publishes `STRATEGIC_OBJECTIVE_UPDATED`.
  - `RuntimeActivity.ts` publishes activity records. The active `RuntimeCommandService` imports `logRuntimeActivity` from the `core/events` barrel, which resolves to `RuntimeActivity.ts`; command registration therefore publishes `COMMAND` activity to this stream.
  - `LegacyRuntimeEventAdapter` can translate MysticEventBus events into the stream, but repository search found no production caller of `ActivateLegacyRuntimeEventAdapter()`. Calls visible in old BootSequence files are archive backups; exclude them from reachability.
- `ProductionCouncilObjectiveActivation.start()` calls `RuntimeAutonomousCivilizationDirector.direct()`; active `MysticOSApplicationBootstrap()` invokes `GenesisActivation()`, which starts that objective activation. Thus at least the strategic-objective stream event has an active boot producer.
- Other stream readers/subscribers found:
  - `RuntimeTimeline`, `IntelligenceFeedPanel`, `RuntimeEventProbe`, `RuntimeIntelligenceEngine`, `AutonomousLoop`, and the two security listeners.
  - The UI readers use `latest()/count()`, not subscriptions.
  - No production call to `RuntimeIntelligenceEngine.start()` or `AutonomousLoop.start()` was found.
  - No production call to `RuntimeSecurityEventListener.start()` or `SecurityRuntimeCoordinatorListener.start()` was found.
- Result: a live stream publisher is present, but the security subscribers are not proven started. The stream's current active producer does not establish security coordinator reachability.

### Event bus: `runtimeEventBus`
- This is a separate synchronous in-memory bus. `publish()` fans out to listeners; `subscribe()` returns no unsubscribe handle and there is no duplicate-start guard in the security bridge.
- `RuntimeActivityLog.ts` can publish activity events to this bus, but no production caller of that module's logger was established. Do not conflate it with `RuntimeActivity.ts`, which is the logger exported by `core/events/index.ts` and writes to `runtimeEventStream`.
- `ConstitutionEventBridge.start(audit)` subscribes to a ConstitutionAudit and publishes `constitution.decision` to `runtimeEventBus`; repository search found no production construction/start call for this bridge.
- `SecurityRuntimeEventBridge.start()` is the only discovered subscriber of `runtimeEventBus`; repository search found no production call to `.start()`.
- Its security filter accepts event type strings containing SECURITY, THREAT, AUTH or ACCESS. No started subscriber was established to consume bus events. The currently discovered `COMMAND` and `constitution.decision` publisher types do not satisfy that filter.
- Result: no active event-bus-to-security-coordinator path established.

### Security enforcement chain: production call-site classification
- `MysticOSApplicationBootstrap()` calls `bootCommunication()` before Kernel bootstrap and Genesis activation. `bootCommunication()` registers QueryBus handlers and starts `councilConsultationChannelRuntime`; this is an active production composition path.
- The active communication handlers use `SecurityEnforcementChain.enforce()` for evidence-read operations (`GET_CONTENT`, `GET_DASHBOARD_SNAPSHOT`, `GET_RUNTIME`, file evidence retrieval and Council consultation/evidence channels). They pass request-scoped `SecurityContext` or explicitly deny if absent. These are evidence-read gates, not MACHINE_INTERVENTION dispatch paths.
- `CouncilConsultationSurface.ask()` resolves the already-started consultation channel runtime and calls `channel.ask()`. The UI component is mounted under `SpatialTempleShellSurface`; the app composition includes the spatial temple surface. This confirms a user-facing Council consultation path through EVIDENCE_READ enforcement, not privileged runtime healing.
- `ExecutionRuntimeCommandProvider.execute()` obtains context from `SecurityContextManager`, resolves a command policy, and calls the chain before the handler. The provider is constructible through `ExecutionRuntimeCommandFactory` and `ExecutionRuntimeCommandRuntimeBridgeAdapter`; repository search did not establish a production application composition caller for those factory/adapter paths. Treat as implementation-level execution boundary, not confirmed active dispatch.
- `ExecutionCommandHandler.execute()` also calls the chain for `COMMAND_EXECUTE`, but no production caller of its `ExecutionCommandSurfaceAdapter` was established in this pass.
- `RuntimeSelfHealingEngine.recover()` calls the chain only for `RESTART`, requiring `MACHINE_INTERVENTION` and a governance decision reference. It obtains context from `SecurityContextManager`. The engine is constructed by `RuntimeService` (registered by Kernel bootstrap) and by the separate Runtime Healing factory/service. Prior composition audit established that the Runtime Healing Kernel service used by command handlers is not registered in ordinary Kernel bootstrap. RuntimeService exposes heal/autoHeal methods without principal/session arguments; no independent production caller of those methods was established in this pass.
- Additional enforcement call sites exist in Council knowledge graph, reality inspection and evidence retrieval components; these are EVIDENCE_READ-style request boundaries. Their exact individual UI invocation paths were not all established here.
- `RuntimeEnforcementBridge.dispatchAction()` has only the coordinator call site found in this audit. That coordinator always constructs a DEFERRED decision, so the request is BLOCKED and the bridge dispatch call is skipped.
- No additional production call site of `runtimeEnforcementBridge.dispatchAction()` was found.

### Dispatch/reachability disposition
- Active event production: YES, at least `STRATEGIC_OBJECTIVE_UPDATED` and command activity publish into `runtimeEventStream`.
- Active security listener subscription: NOT ESTABLISHED; no production start call for the three security listeners.
- Event bus security dispatch: NOT ESTABLISHED; no production start call for `SecurityRuntimeEventBridge`.
- Active Council evidence-read path: ESTABLISHED through `bootCommunication()` and consultation channel activation; it is not a MACHINE_INTERVENTION path.
- Runtime Healing privileged dispatch: NOT ESTABLISHED from current application boot; runtime command Kernel dependency remains unregistered, and no production caller for RuntimeService heal/autoHeal was found.
- Current coordinator action dispatch: BLOCKED by its locally-created DEFERRED decision.
- Keep separate: the governance approval API still lacks reviewer identity/authentication and durable approval audit; that API flaw is not proof that an active dispatch path can reach it.
- No source, test, config, credential, identity data, database, ACL, service, task, scheduler, route, Caddy, Vite or live capture was changed or started.

### Next audit sequence
1. Trace whether `ExecutionRuntimeCommandFactory`, `ExecutionRuntimeCommandRuntimeBridgeAdapter`, `ExecutionCommandSurfaceAdapter`, and RuntimeService heal/autoHeal have production construction and invocation paths beyond the already reviewed boot graph.
2. Trace caller-controlled SecurityContext creation/provenance at active QueryBus and Council consultation boundaries; distinguish the context object from Founder Auth server session validation.
3. Reconcile the current active `bootCommunication()` evidence-read path with the UI mount chain and its request construction; do not infer privileged runtime command authority from evidence-read authorization.
4. Continue read-only on `main`; no branches/PRs, no CI, no source repair or environment activation.


## Execution command composition and SecurityContext provenance audit — 2026-12-15

### Agent execution command factories/adapters
- `ExecutionRuntimeCommandFactory.create()` constructs a handler and provider. Its only discovered production reference is from `ExecutionRuntimeCommandIntegration`; that integration class itself has no discovered production construction/call site.
- `ExecutionRuntimeCommandRuntimeBridgeAdapter` constructs a provider/handler by default, but repository search found only its own definition/export and security tests; no production construction or `.execute()` caller.
- `ExecutionCommandSurfaceAdapter` constructs `ExecutionCommandHandler`, but no production construction or `.dispatch()` caller was found. Its export from the agent execution barrel does not establish runtime reachability.
- Therefore these command abstractions remain unproven in the active application composition. Provider-level enforcement is implementation evidence, not proof of an active command surface.

### RuntimeService correction and healing reachability
- Correction to the prior checkpoint: `core/kernel/Bootstrap.ts` explicitly constructs `RuntimeService`, calls `setRuntimeService()`, registers it with Kernel, and then boots Kernel. `core/BootSequence.ts` imports the separate module singleton `runtimeService` and calls `runtimeService.initialize()` during `GenesisBoot()`; this is initialization, not healing.
- `RuntimeService.heal()` calls its internal `RuntimeSelfHealingEngine.heal()`; `autoHeal()` returns early unless active, then delegates to `heal()`. No production caller of `runtimeService.heal()`, `runtimeService.autoHeal()`, or a retrieved RuntimeService instance's healing methods was found.
- Search results for `.heal()` outside those definitions were test/architecture adapters, RuntimeHealingManager/AutonomousLoop and RuntimeHealingIntelligence paths; they do not establish a call to the Kernel-registered RuntimeService instance.
- `RuntimeSelfHealingEngine` checks `MACHINE_INTERVENTION` only for `RESTART`, obtains context from `SecurityContextManager`, and calls `SecurityEnforcementChain`. The method is reachable from the RuntimeService implementation, but no production invocation of RuntimeService healing was established.
- RuntimeService registration must not be conflated with Runtime Healing Kernel service registration: the former is active; the separate `runtime-healing` service expected by Runtime Healing command handlers remains absent from normal Kernel bootstrap per the earlier checkpoint.

### SecurityContext creation and validation provenance
- `FounderIdentityBootstrap.bootstrap()` reads the client-side `IdentityService` singleton and unconditionally returns an identity with type FOUNDER and `verified: true`. `IdentityService` initializes a mutable in-memory Founder record with default ID `FOUNDER-001`; `updateIdentity()` mutates it in process.
- `bootstrapFounderSecurityContext()` wraps that identity in a new SecurityContext and immediately stores it in `SecurityContextManager`. This bootstrap operation itself is not server authentication.
- `SecurityContextValidator` and `SecurityContextIntegrityGate` validate structure, lifecycle flags, timestamps, identity presence, authenticated status and active session fields. They do not independently query Founder Auth, validate a server session cookie/token, cryptographically authenticate the context, or bind its fields to a server-issued session.
- `SecurityEnforcementChain` consumes the supplied context, then applies capability and (for MACHINE_INTERVENTION) in-memory governance-decision checks. Its integrity stage therefore establishes internal object consistency, not server-side principal provenance.
- The request-scoped QueryBus handlers in `bootCommunication()` (e.g. GET_CONTENT/GET_RUNTIME) receive `securityContext` as part of the request payload and pass that object to enforcement. The exposed browser consultation bridge is narrower: it reads the context from `SecurityContextManager` itself and rejects if absent, rather than accepting a context argument from the browser.
- The active Council UI surface reads `SecurityContextManager.getContext()` and forwards that context through the consultation gateway. That establishes in-process context propagation, not an independent server-side validation at each evidence-read boundary.

### Application bootstrap ordering and environment split
- `main.tsx` dynamically imports App and the application bootstrap module, invokes and awaits `MysticOSApplicationBootstrap()`, and only after successful completion renders `<App />`.
- `MysticOSApplicationBootstrap()` activates local Founder authentication only when `import.meta.env.DEV` is true, using `LocalFounderAuthenticationSource`. That source derives its assertion from the same client-side `FounderIdentityBootstrap` and returns provider SECONDARY; it is not the Founder Auth server source.
- In the non-DEV path, this bootstrap function does not activate Founder authentication before it calls `GenesisActivation()`.
- `GenesisActivation()` requires a non-null SecurityContext with VALID status, AUTHENTICATED authentication, ACTIVE session and EVIDENCE_READ capability; it throws before completing bootstrap if those conditions are not met.
- The Zalo login control is rendered by App only after `MysticOSApplicationBootstrap()` resolves. Its `loginFounder()` action is the production UI path that constructs `FounderAuthenticationRuntime(new ZaloLinkedFounderSessionSource())` and activates a server-validated linked Founder session. Because App rendering occurs after bootstrap, this UI action cannot supply the context needed by the earlier GenesisActivation call in the same cold-start sequence.
- No other production `securityContextManager.setContext()` caller was found beyond the DEV local-auth branch / FounderAuthenticationRuntime flow; remaining discovered direct setters were tests or tools. The default FounderAuthenticationRuntime source is deny-by-default, and ProductionFounderAuthenticationSource returns null unless an authority is explicitly injected; no production injection path was established here.
- This is a production cold-start ordering gap in the inspected source graph: production bootstrap requires an authenticated context before rendering the UI that can establish the linked Founder session. Do not infer whether a deployment has an external preload/injection not represented in this repository; none was found in the inspected application entrypoint/composition.

### Reachability and risk disposition
- Agent execution command factories/adapters: NO production invocation established.
- Kernel RuntimeService: registered and initialized; RuntimeService healing invocation: NO production caller established.
- DEV Founder context: locally bootstrapped identity + local source, not server-authoritative Founder Auth.
- Production Founder context: intended Zalo-linked server session source is implemented and wired to the rendered UI, but current cold-start ordering calls GenesisActivation before that UI is rendered. The inspected application bootstrap has no earlier production context activation path.
- Integrity validation: validates object consistency and lifecycle fields, not server session provenance.
- Active Council consultation: obtains current in-memory context from SecurityContextManager; this does not independently upgrade the context to server-authenticated.
- No source, test, config, credential, identity data, database, ACL, service, task, scheduler, route, Caddy, Vite or live capture was changed or started.

### Next audit sequence
1. Trace all non-test writes to `SecurityContextManager` and determine whether any module side effect or external bootstrap can populate production context before GenesisActivation; confirm the complete set of setter callers and entrypoint imports.
2. Inspect Zalo/Founder HTTP route mounting and production server startup wiring to determine whether the browser UI's linked-session flow is actually served by the active deployment composition; do not start services.
3. Trace `RuntimeHealingManager` and `RuntimeHealingAutonomousLoop` production construction/start paths separately from Kernel RuntimeService; classify whether any active loop can call `heal()` without the registered RuntimeService.
4. Continue read-only on `main`; no branches/PRs, no CI, no source repair or environment activation.


## Current continuity checkpoint — 2026-12-15 — Execution dispatch and SecurityContext provenance audit

### Exact source reviewed from GitHub main

- `src/core/agent/execution/command/ExecutionRuntimeCommandProvider.ts` — blob `422a3a2add70cafe2416094f8969ef7a19b6a115`.
- `src/core/agent/execution/command/ExecutionRuntimeCommandFactory.ts` — blob `e71d44db998f67bca9c2819a6c59c82f6c75bdb6`.
- `src/core/agent/execution/command/ExecutionRuntimeCommandIntegration.ts` — blob `d002b9da0e6262ca571159e0b23c5440d6bc8a9e`.
- `src/core/agent/execution/command/ExecutionRuntimeCommandRuntimeBridgeAdapter.ts` — blob `27c13b7f98b8c7d4d7793c52e9a7630728c9f0cf`.
- `src/core/agent/execution/command/ExecutionCommandSurfaceAdapter.ts` — blob `4b02f7127fc114366345fa23f8580aeeb363cca3`.
- `src/core/security/context/SecurityContextBootstrap.ts` — blob `7352e47159f3694016c23a0894de49c25fac70ea`.
- `src/core/security/context/SecurityContextManager.ts` — blob `d695109e31d7b0999ab9ba236f2f263c0e6c6753`.
- `src/core/security/context/SecurityContextIntegrityGate.ts` — blob `9d5ebaa0b1a7630f2d076a208441cc0fac85c004`.
- `src/core/security/context/SecurityContextValidator.ts` — blob `16a4b4c986fc9175127cd3d8658fba47217263bb`.
- `src/core/security/identity/FounderIdentityBootstrap.ts` — blob `1d6f27369777d7ed6594d4fa6aa598e9d1ff94dc`.
- `src/core/security/IdentityService.ts` — blob `e6228795552351b919d0decb8ddaf3dddefe9f75`.
- `src/core/security/authentication/FounderAuthenticationRuntime.ts` — blob `e7382589637e5fff8a6643c5ee128df143851ef1`.
- `src/core/security/authentication/LocalFounderAuthenticationSource.ts` — blob `c2a29f1d9804b21ba78aebaca60d3b97fd4690b2`.
- `src/core/security/enforcement/SecurityEnforcementChain.ts` — blob `8dda189f3f2369e3b03c575637ca6ce3607d52f0`.
- `src/core/security/capability/CapabilityGate.ts` — blob `7942ce117c037ee8a2e238126bd95abd82017766`.
- `src/core/bicanh/consultation/channel/CouncilConsultationChannel.ts` — blob `8aa39417b6acdd9b3ef58de05f5f8ffcd0db7093`.
- `src/core/bicanh/consultation/channel/CouncilConsultationChannelRuntime.ts` — blob `baf7b34a75898907e20c9476d914b557fe76c3d1`.
- `src/core/kernel/boot/bootCommunication.ts` — blob `3e6557e00eede14f67beee515245bb012679f6c9`.
- `src/composition/MysticOSApplicationBootstrap.ts` — read from main; it invokes `bootCommunication()` in the active bootstrap path.
- `src/core/runtime/RuntimeService.ts` — blob `eadc55056522be684a3067b9e8dd5cb252b65554`.
- `src/core/runtime/RuntimeSelfHealingEngine.ts` — blob `0661bd482c07366a0204bf5e0bf2e23f1d8d9612`.

### Execution command dispatch reachability

- `ExecutionRuntimeCommandProvider.execute()` obtains its context from the process-local `securityContextManager.getContext()`; it does not accept a caller-supplied context. It enforces capability/resource and optional governance decision before invoking its handler.
- Factory and Integration construct/delegate to the provider. RuntimeBridgeAdapter also constructs/delegates to the provider by default.
- Repository code search found definitions, barrel exports, and focused tests for the factory/integration/runtime bridge, but no production construction/call site for `ExecutionRuntimeCommandIntegration`, `ExecutionRuntimeCommandRuntimeBridgeAdapter`, or `ExecutionCommandSurfaceAdapter`. Treat this dispatch route as implemented but production reachability **not established**; this is not proof of exploitability.
- `ExecutionCommandSurfaceAdapter` defaults to a plain `ExecutionCommandHandler`; it is not the security-bound `ExecutionRuntimeCommandProvider` path. No production constructor caller was found in the searched source.

### SecurityContext provenance — concrete trust-boundary gap

- `SecurityContextManager` is a process-local mutable singleton. Its own contract says listeners receive context only in memory and callers must independently validate security fields.
- `SecurityContextIntegrityGate` / `SecurityContextValidator` validate context structure and caller-visible state: identity present, authentication status AUTHENTICATED, active session fields, context status VALID, and timestamp/field consistency. They do not call Founder Auth, resolve a server session, verify a signed session assertion, or compare the supplied session ID against a server-side session store.
- `CouncilConsultationChannel` is **production-boot reachable**: `MysticOSApplicationBootstrap` calls `bootCommunication()`, which starts `councilConsultationChannelRuntime`, whose `start()` registers the QueryBus handlers. The channel's consultation and autonomous evidence methods pass request.securityContext directly into `SecurityEnforcementChain.enforce()`. The request boundary therefore supplies the context that the local integrity/capability gates inspect.
- `bootCommunication()` contains additional QueryBus handlers that accept request-scoped SecurityContext objects and, in several routes, only require presence or run the same local integrity/enforcement checks. Presence/type/shape checks are not server-session authentication.
- `SecurityContextBootstrap.bootstrapFounderSecurityContext()` calls `FounderIdentityBootstrap.bootstrap()`, creates a context initially marked UNAUTHENTICATED / INACTIVE / INVALID, stores it in the manager, and returns `success: true` with reason “Founder security context bootstrapped”. That return value means context construction, not successful authentication.
- `FounderIdentityBootstrap.bootstrap()` derives identity from client-side `IdentityService` (default in-memory FOUNDER-001) and unconditionally sets type FOUNDER, source system-founder-bootstrap, verified true. This is not independent server-side identity verification.
- `FounderAuthenticationRuntime.activate()` subsequently calls its configured authentication source and installs the returned context. Its default source is default-deny; the active application bootstrap shown in source only creates `LocalFounderAuthenticationSource` under `import.meta.env.DEV`. That local source relies on the same self-asserted bootstrap identity and returns a local development assertion. Do not treat it as production Founder Auth.
- `SecurityEnforcementChain` enforces local integrity, capability and (for MACHINE_INTERVENTION) process-local governance state. It does not itself bind the context to the separate Founder Auth server session.

### RuntimeService self-healing

- `RuntimeService.heal()` delegates to its own `RuntimeSelfHealingEngine`; `autoHeal()` checks only its local active flag before calling `heal()`.
- The engine checks the current in-memory SecurityContext through `SecurityEnforcementChain` only when the recovery plan action is RESTART, and uses MACHINE_INTERVENTION plus a governance decision ID. Other plan actions do not take this enforcement path.
- Search did not establish production call sites for `runtimeService.heal()` or `runtimeService.autoHeal()`, nor an active composition that registers/starts this separate RuntimeService instance. Therefore the implementation has a local gate on RESTART, but live production reachability is **not established**.

### Audit conclusion and next bounded work

- Confirmed active route: application bootstrap → `bootCommunication()` → QueryBus registration → Council consultation channel. This corrects any prior assumption that the channel itself was not started.
- Confirmed trust-boundary gap: channel requests supply a SecurityContext that is checked for internal consistency/capabilities but is not independently bound to a server-verified Founder Auth session in the reviewed path. Do not infer a remote exploit path without proving who can call the QueryBus/browser bridge and what context construction/transport controls apply.
- Execution Runtime Command integration/bridge and separate RuntimeService healing remain unproven reachable from production composition.
- Next: trace every production caller of the Council browser consultation bridge and the exact context creation/transport path; inspect the default-deny and production Founder authentication source contracts; then finish the remaining direct `SecurityEnforcementChain.enforce()` call-site inventory. Keep source unchanged, preserve the fail-closed boundary, and do not start services or live routes.


## Current continuity checkpoint — 2026-12-15 — Council browser bridge caller and request-context provenance

### Source evidence reviewed on main

- `src/core/kernel/boot/bootCommunication.ts` — blob `3e6557e00eede14f67beee515245bb012679f6c9`.
- `src/core/bicanh/consultation/channel/CouncilConsultationChannelRuntime.ts` — blob `baf7b34a75898907e20c9476d914b557fe76c3d1`.
- `evidence/invoke-live-council-bridge.cjs` — blob `286bd4bf5f5027fe3d3669a71c60818eaf636a5d`.
- `src/test/browser/bootstrapCouncilCommunication.ts` — blob `14ac1c34d776eedbe72f8582c89aea2a75588c66`.
- `src/core/security/authentication/FounderAuthenticationGateway.ts` — blob `2867ac7021edcb674d98fb0cae318d1b6c3448eb`.
- `src/core/security/authentication/DefaultDenyFounderAuthenticationSource.ts` — blob `8fce9c7695ab23becba054f191dbb9a1ec4c8502`.
- Also searched all repository references for `__MYSTICOS_COUNCIL_CONSULT__`, `window.__MYSTICOS_COUNCIL_CONSULT__`, `MYSTICOS_COUNCIL_CONSULT`, and `councilConsultationChannelRuntime`.

### Browser bridge exact behavior

- `bootCommunication()` assigns `window.__MYSTICOS_COUNCIL_CONSULT__ = async (question: string) => ...`.
- The bridge reads `securityContextManager.getContext()` from global process/browser memory. It accepts only a question string; caller cannot supply a request-scoped context, server session proof, or authenticated principal assertion.
- If global context is absent, it throws. Otherwise it extracts an optional evidence resource from question text and calls `BicanhConsultationGateway.consult()` with requester COUNCIL, kind EVIDENCE, question/resource, and the global context.
- The bridge does not itself call Founder Auth or independently revalidate the context against a server session before forwarding it.
- The channel path then enforces capability/integrity against the passed context. As established in the previous checkpoint, these checks do not independently bind the context to a Founder Auth server session.

### Caller inventory and reachability distinction

- Repository search found the bridge assignment in `bootCommunication.ts`, a direct Playwright invocation in `evidence/invoke-live-council-bridge.cjs`, browser test bootstrap assertion in `src/test/browser/bootstrapCouncilCommunication.ts`, and test references/types.
- The Playwright script navigates to localhost:5173 and calls the global function from `page.evaluate`. It is an automation/evidence script, not a production UI caller.
- `bootstrapCouncilCommunication.ts` calls `bootCommunication()` and asserts the global exists; it is test-only bootstrap.
- No ordinary production UI component caller of the global function was established by the repository-wide symbol search. This does not mean the bridge is unreachable: once `bootCommunication()` runs in a browser, the function is globally exposed to same-page scripts and browser automation.
- The bridge is therefore a browser-global callable surface, but this audit has not established an external-origin caller, an HTTP endpoint, or a cross-origin transport into the function. Do not label it remotely exploitable based solely on global exposure.

### Authentication source implications

- `FounderAuthenticationGateway.authenticate()` delegates to its injected `FounderAuthenticationSource`, checks the returned assertion fields and identity match, then calls local activation.
- `DefaultDenyFounderAuthenticationSource.authenticate()` always returns null. This is fail-closed when used as default.
- The previously reviewed development-only `LocalFounderAuthenticationSource` returns a local assertion from client-side FounderIdentityBootstrap; it is not proof of a production Founder Auth server session.
- This browser bridge does not invoke the gateway at call time; it trusts the currently stored SecurityContext. A previously activated context is not equivalent to fresh server-side session validation at each bridge request.

### Security assessment

- Confirmed design weakness: the public browser bridge API accepts no per-request principal/session proof and sources authorization context from mutable global in-memory state. This undermines request-scoped provenance and creates a confused-deputy/stale-context risk if that state can be populated or retained outside a server-verified authentication flow.
- Confirmed limitation: no production UI caller was found, and no external-origin or network ingress path into this browser global was established. Same-page script access is the proven invocation boundary; external exploitability remains unproven.
- Do not treat a successful capability check against a structurally valid SecurityContext as evidence that Founder Auth server authentication was performed.
- No source changes, service starts, browser runs, or live routes were performed.

### Next bounded audit

- Trace all imports and invocations of `BicanhConsultationGateway.consult()` and the concrete QueryBus registration/dispatch path, including any production browser messaging or plugin bridge that can call it.
- Inventory the production authentication source selected by application composition (not test mocks or development-only source) and determine whether it verifies Founder Auth session state.
- Check whether `securityContextManager.setContext()` has any production writers other than the FounderAuthenticationRuntime activation/revalidation paths and bootstrap/tests. Determine whether any browser-facing caller can set/replace the context.
- Continue read-only. Do not repair source, alter config, or start runtime services without explicit authorization.


## Current continuity checkpoint — 2026-12-15 — Production Council UI caller and SecurityContext writers

### Exact source reviewed

- src/ui/mystic-space/consultation/CouncilConsultationSurface.tsx — blob 58730f4bbc546eca0995ad9cc6c051c25efe1562.
- src/composition/MysticOSApplicationBootstrap.ts — blob fb16638569b10a342f0175f754b54b762f65bb59.
- src/core/security/context/SecurityContextBootstrap.ts — blob 7352e47159f3694016c23a0894de49c25fac70ea.
- src/core/bicanh/consultation/BicanhConsultationGateway.ts — blob 6cc02e326848a5f609650b5bf6f1c5ba3999ceb0.
- src/core/bicanh/consultation/reality/CouncilRealityInspectionRecoverySessionAuthorizer.ts — blob 2671f70e50f508ad460377bb08b3d5e04674529d.

### Important correction: production UI caller exists

- CouncilConsultationSurface.tsx is a React UI surface. Its Ask handler reads securityContextManager.getContext() and passes it into ConsultationRuntime.ask({ requester, question, kind, securityContext }).
- This is a production UI caller of the consultation path; the previous checkpoint's no-ordinary-UI-caller finding applied only to the global browser function, not the consultation API.
- Component construction/import is confirmed. Whether the component is mounted in the active route composition remains unverified; do not overstate mount reachability.
- window.__MYSTICOS_COUNCIL_CONSULT__ remains a browser-global bridge and also reads the singleton context. The Playwright script is an automation caller, not the only consultation caller.

### Application authentication composition

- MysticOSApplicationBootstrap.ts imports FounderAuthenticationRuntime and LocalFounderAuthenticationSource; repository search confirms it constructs the local source in a development branch. The default exported runtime instead uses DefaultDenyFounderAuthenticationSource.
- LocalFounderAuthenticationSource is a development compatibility path based on local bootstrap identity; it is not the Founder Auth server session issuer. No production server-backed FounderAuthenticationSource selection was established in this application composition.
- FounderAuthenticationRuntime.activate() bootstraps a context, calls the configured source through FounderAuthenticationGateway, then stores the returned context. revalidate() calls the same configured source and compares assertion identity/provider/authenticatedAt with the in-memory context. A server-backed source could validate an assertion, but the currently discovered app source is local-development-only and the default source denies.

### SecurityContext writer inventory

- Non-test source writer SecurityContextBootstrap.bootstrapFounderSecurityContext() stores a newly created, initially unauthenticated context.
- FounderAuthenticationRuntime.activate() stores the failed/bootstrap or authenticated result context; revalidate() stores an updated context after source assertion and local SessionManager checks; deactivate() clears it.
- tools/council/recommendation.ts also calls securityContextManager.setContext(createCouncilSecurityContext()) before activation. This is a tool/script entrypoint, not established as an active app route; it remains a direct non-test writer.
- Remaining search results for setContext() are test fixtures/tests (Council autonomous activation, evidence bundle, execution provider, runtime healing, browser bootstrap, vault integration) and are not production app writers.
- No browser UI direct call to setContext() was found. The production Council surface and browser bridge only read the singleton.

### Consultation and authorization conclusion

- The production UI component passes the global in-memory SecurityContext to the consultation runtime. The path reaches BicanhConsultationGateway and QueryBus evidence handlers when the question routes to dashboard/evidence/status. Downstream handlers perform capability/integrity checks, but the general Council consultation boundary does not resolve a trusted server session credential.
- A separate server-side CouncilRealityInspectionRecoverySessionAuthorizer uses an injected trusted server-side session resolver and explicitly avoids SecurityContextManager. It is narrowly scoped to recovery review and is not wired into general consultation in the reviewed code.
- Global context provenance depends on the selected FounderAuthenticationSource and bootstrap path, not on the UI request. A valid-looking context is not proof of a Founder Auth server session.

### Next bounded work

- Verify whether CouncilConsultationSurface is mounted in the active UI tree, and trace ConsultationRuntime.ask() to QueryBus registration with exact route conditions.
- Inspect the complete application bootstrap authentication block and exact environment guard; confirm whether production builds can select LocalFounderAuthenticationSource.
- Enumerate remaining non-test setContext writers by source path and classify tool/script vs application runtime. No source changes or runtime execution.

## Current continuity checkpoint — 2026-12-15 — Council surface mount and production Zalo Founder session source

### Exact source reviewed

- src/App.tsx — blob 7d1414bcef1e2d270efec32201ff9236f5cc5bd4.
- src/main.tsx — blob c287ea5ffdb548a9c14ab957c28a786cd719e9ae.
- src/ui/mystic-space/layout/MysticOSSpatialCompositionRoot.tsx — blob 7774cd2a09569ffbee7724449a7228d740977437.
- src/ui/mystic-space/layout/MysticOSWorldComposition.tsx — blob 306fe2e70b84bd2c9a9b5408420f13e95f26e30b.
- src/ui/mystic-space/layout/SpatialTempleShellSurface.tsx — blob 1da5f21d595c40ec48abafcfa647e2b39c6010b9.
- src/ui/mystic-space/consultation/CouncilConsultationSurface.tsx — blob 58730f4bbc546eca0995ad9cc6c051c25efe1562.
- src/core/bicanh/consultation/surface/CouncilConsultationSurface.ts — blob 2d3f12fd8785a11846a5b9ab707b397d063be7b1.
- src/core/bicanh/consultation/channel/CouncilConsultationChannelRuntime.ts — blob baf7b34a75898907e20c9476d914b557fe76c3d1.
- src/core/kernel/boot/bootCommunication.ts — blob 3e6557e00eede14f67beee515245bb012679f6c9.
- src/features/zalo-auth/ZaloLoginControl.tsx — blob 6145d5eb2b21e98f9f1f2d8767622701f821e668.
- src/core/security/authentication/ZaloLinkedFounderSessionSource.ts — blob ecd5418b21066779149fed19d860277e10b30923.
- src/core/security/authentication/ProductionFounderAuthenticationSource.ts — blob a1cb38df1fedde9f98e16d8c34838415ae0b8f1b.
- src/composition/MysticOSApplicationBootstrap.ts — blob fb16638569b10a342f0175f754b54b762f65bb59.

### UI mount and caller reachability — confirmed with visibility condition

- src/main.tsx imports App and MysticOSApplicationBootstrap, awaits successful bootstrap, then renders App.
- App renders MysticOSSpatialCompositionRoot and ZaloLoginControl as siblings.
- MysticOSSpatialCompositionRoot lazy-loads SpatialTempleShellSurface when createSpatialComposition() contains a visible placement with zone temple. MysticOSWorldComposition passes the children through the temple region.
- SpatialTempleShellSurface directly renders CouncilConsultationSurface. Therefore the consultation surface is in the active UI composition whenever the temple placement is visible; this is not merely an unreferenced component.
- Council UI ask() reads the global SecurityContext and passes it to the core consultation surface; core surface calls councilConsultationChannelRuntime.current().ask(). The runtime's channel is started/registered by bootCommunication() during app bootstrap.
- bootCommunication() registers QueryBus handlers, including GET_DASHBOARD_SNAPSHOT and GET_EVIDENCE_BUNDLE, and installs the browser-global consultation bridge. Gateway routes dashboard/evidence/status requests to those handlers. QueryBus handlers require request SecurityContext and run enforcement checks; those checks are not themselves a Founder Auth server-session lookup.

### Authentication source correction — production Zalo session adapter exists

- Prior checkpoint wording that no production server-backed Founder authentication source was established was too broad. The repository has ZaloLinkedFounderSessionSource, a browser-side adapter that calls same-origin POST /__mysticos/founder-auth/session and GET /__mysticos/zalo/session with same-origin credentials and no-store; it accepts only server responses asserting authenticated Founder session and live linked Zalo session, then returns provider ZALO assertion.
- App renders ZaloLoginControl unconditionally. On Founder login it first tries FounderAuthenticationRuntime with ZaloLinkedFounderSessionSource; if no existing trusted session is available, it POSTs /__mysticos/zalo/founder-login and activates the runtime again. Successful activation writes the authenticated context through FounderAuthenticationRuntime into SecurityContextManager.
- While founderSessionActive is true, ZaloLoginControl revalidates via the same source every 30 seconds and on window focus. Sign-out deactivates the local context and calls Founder/Zalo logout endpoints.
- This establishes a production browser authentication path that can populate the same global SecurityContext used by Council consultation. It is not the same as the earlier LocalFounderAuthenticationSource path.
- MysticOSApplicationBootstrap only auto-activates LocalFounderAuthenticationSource under import.meta.env.DEV. In production that local auto-activation branch is skipped; normal bootCommunication() runs unless the separate Reality Proof bridge feature flags are enabled. Thus local development bootstrap must not be represented as production Founder authentication.
- ProductionFounderAuthenticationSource is a generic injected-authority adapter and defaults to null when no authority/secret/device fingerprint is supplied; no application composition using it was found. The active Zalo path is ZaloLinkedFounderSessionSource.

### Security boundary and remaining verification

- Council consultation is reachable in the active UI when the temple placement is visible, and a user can invoke it without using the global browser bridge. The UI request takes a snapshot of process/browser-global context; it does not attach a per-request opaque session credential for the consultation server to resolve.
- The Zalo source obtains its assertion from same-origin server session endpoints; this is stronger provenance than a client-created context. However, the consultation handlers consume the derived SecurityContext object and do not independently re-resolve the HttpOnly Founder session for each request. Freshness therefore depends on successful activation/revalidation and context lifecycle, rather than an independent server check at each consultation dispatch.
- The 30-second/focus revalidation is conditional on the Zalo control's local founderSessionActive state. Page reload resets that React state; login flow explicitly attempts to reactivate an existing server session. Do not assume a timer is active before successful UI activation.
- Next bounded audit: trace the actual same-origin endpoint handlers for /__mysticos/founder-auth/session, /__mysticos/zalo/session, /__mysticos/zalo/founder-login, and logout; confirm cookie/session lookup, CSRF/origin protections, and server-side revocation semantics. Read only; do not call live endpoints or start services.

## Current continuity checkpoint — 2026-12-15 — Founder/Zalo session endpoint implementation and revocation semantics

### Exact source reviewed

- tools/founder-auth-server/FounderAuthenticationHttpHandler.ts — blob 806d429dd6d072abe728eb9c6f951e5297223f64.
- tools/founder-auth-server/FounderAuthenticationSessionService.ts — blob 2d82735bf60b132804cb278a4595fbb87926953f.
- tools/founder-auth-server/start.ts — blob 12ac2b372360f3de34c68ffb6e0ac4f3bd88834d.
- tools/zalo-auth-server/ZaloAuthenticationHttpHandler.ts — blob bc6367fb94484f5592c8c571433cb66b1cb2acce.
- tools/zalo-auth-server/ZaloAuthenticationStore.ts — blob f84ec0501ffda13619d9e8bec6d2c9da4ed1ab09.
- tools/zalo-auth-server/ZaloAuthenticationHostPolicy.ts — blob 2bcc25beae705045d712a50f46a3151dd4f0b134.
- tools/zalo-auth-server/start.ts — blob 44ba4c9289370903695a520c9fe61da22a7a2c7f.
- docs/PRODUCTION_API_ROUTE_INVENTORY.md — blob 8ec801657c2656c3be3019cd139fd780340fe780.

### Founder session endpoint

- POST /__mysticos/founder-auth/session is protected by exact allowlisted Origin, optional Sec-Fetch-Site must equal same-origin, and the socket peer must exactly match the configured trusted proxy address. Forwarded headers are not used for peer trust.
- Request body is forbidden. Cookie parser requires exactly one __Host-mysticos_founder_session cookie with 64 lowercase hex characters. Handler calls sessions.resolve(token); no valid session returns 401, valid session returns founderId/authenticatedAt/lastActiveAt with no-store response headers.
- Cookie is issued Secure, HttpOnly, Path=/, SameSite=Strict and cleared with Max-Age=0. Founder session route uses POST, not GET.
- FounderAuthenticationSessionService.resolve() hashes the bearer token to a digest, re-reads credential record, revalidates credential binding and active verified Founder identity registry on every resolution, re-reads credential/session after async registry work to avoid resurrection races, enforces idle/absolute expiry, and touches the session. Registry/credential failure clears active sessions fail-closed.
- start.ts requires persistent absolute-path SQLite session DB and authoritative identity registry; it wires SqliteFounderAuthenticationSessionStore. The service class can also default to process-memory storage if instantiated without sessionStore, so durable behavior is guaranteed by this server composition, not by the class in isolation.

### Founder logout endpoint

- POST /__mysticos/founder-auth/logout uses the same trusted proxy, exact Origin, optional same-origin Fetch Metadata and body-forbidden checks.
- It rejects ambiguous/malformed Founder cookie. With a valid token it calls revoke(), then independently resolves the same token and only reports revoked=true if resolution returns null. If revoke/verification fails, responds 503 and does not claim successful revocation.
- Successful logout clears the Strict Founder cookie and responds authenticated=false/revoked=true. This endpoint is a stronger revocation confirmation than merely clearing browser state.

### Zalo session and linked Founder login

- GET /__mysticos/zalo/session reads exactly one Zalo session cookie, hashes it and resolves it from SQLite with expiry. It derives founderLinked from the durable Zalo↔Founder mapping, not browser input.
- If Zalo session is absent/expired, handler attempts remote Founder session revocation when a Founder cookie exists, clears the Founder cookie, and returns unauthenticated. If a Zalo account is no longer linked, it similarly attempts revocation then clears the Founder cookie. In these branches the code does not verify remote revocation result before clearing the cookie; this is a local cookie cleanup, not proof that Founder server-side session was revoked.
- POST /__mysticos/zalo/founder-login requires exact allowed Origin, optional Sec-Fetch-Site same-origin, no request body, one live Zalo session, durable linked Founder identity, and configured service-to-Founder session exchange. It rechecks Zalo session and mapping after the remote exchange; on race it attempts to revoke the newly minted Founder session and returns 401. On success it issues the Founder cookie as Secure, HttpOnly, SameSite=Strict with an eight-hour Max-Age.
- Zalo-to-Founder service exchange is HMAC-authenticated with timestamp, nonce and signature; request uses internal Founder route, bounded response parsing and 5-second timeout. Founder service route also checks trusted loopback proxy peer and consumes nonce to prevent replay. The raw session token crosses only server-to-server and is set as HttpOnly cookie by Zalo; browser receives only authenticated/linked booleans.

### Zalo logout semantics — bounded residual risk

- POST /__mysticos/zalo/logout requires exact allowed Origin and reads Zalo/Founder cookies. Unlike Zalo founder-login, this handler does not check Sec-Fetch-Site; exact Origin is still mandatory. It revokes Founder first when possible, then deletes the Zalo session digest and clears both cookies.
- If Founder revocation cannot be confirmed, Zalo logout still deletes the Zalo session and clears both browser cookies, returning HTTP 200 with founderRevoked=false. Thus logout is fail-closed for Zalo session termination but not atomic across the two services: the Founder server-side session may remain live even though the browser cookie has been cleared. Client must not interpret HTTP 200 alone as proof that both sessions were revoked.
- The Founder revocation callback itself requires remote Founder logout response authenticated=false and revoked=true; timeout/error/invalid response is surfaced as failure to the Zalo handler.
- Zalo store is SQLite-backed, stores SHA-256 session token digests and deletes the digest on logout. Zalo session cookie is Secure, HttpOnly, Path=/, SameSite=Lax; Founder cookie remains Strict. Both are host-prefixed __Host- cookies.

### Deployment boundary and assessment

- Production API route inventory explicitly says status inventory-only and DENY for all browser API routes, including Founder session/logout and Zalo session/logout/founder-login. This source audit does not authorize exposing them.
- Zalo service only constructs the linked-Founder service exchange when the required step-up keys and issuer URL are configured. Founder server only enables the corresponding proof/login internal routes when step-up configuration is present. Missing optional wiring leaves linked Founder login unavailable/fail-closed.
- Confirmed positive: every Founder session resolution revalidates credential and authoritative identity registry, and explicit Founder logout verifies revocation independently.
- Confirmed residual: Zalo logout can return 200 while Founder revocation is unconfirmed; browser cookie clearing is not equivalent to server-side revocation. Zalo session endpoint also clears an orphaned Founder cookie even if remote revoke fails. This needs operational handling/retry or a fail-closed logout contract before production approval.
- No endpoint was invoked, no service started, and no live state was inspected. No source code changed.

### Next bounded audit

- Inspect ZaloAuthenticationHttpHandler client-facing logout behavior and its tests for founderRevoked=false handling; inspect Founder/Zalo integration tests for timeout, failed revoke, and subsequent session resolution. Then trace proxy/edge source map to ensure internal Founder routes remain unexposed. Keep source read-only and preserve all route DENY dispositions.

## Current continuity checkpoint — 2026-12-15 — Zalo logout UI and reverse-proxy route boundary

### Exact source reviewed

- src/features/zalo-auth/ZaloLoginControl.tsx — blob 6145d5eb2b21e98f9f1f2d8767622701f821e668.
- src/features/zalo-auth/ZaloLoginControl.test.tsx — blob bc56dd2d817dace93e77440d8d9410b02cfdc78b.
- tools/zalo-auth-server/ZaloAuthenticationHttpHandler.test.ts — blob 3fae2497d23c97f75351c00ef13688e60fd226db.
- scripts/validate-production-api-route-source-map.mjs — blob c2daaa002ed34b0067cfaceb07659b6ccbc17b9e.
- scripts/validate-production-api-route-inventory.mjs — blob 33dddb97504ee3f1db26f20465de1883cacebf19.
- scripts/audit-windows-caddy-edge.mjs — blob 2061b61314c30ddea8a0401441c6dad8f89cd9f2.
- docs/PRODUCTION_API_ROUTE_INVENTORY.md — blob 8ec801657c2656c3be3019cd139fd780340fe780.
- docs/integrations/ZALO_FOUNDER_STEP_UP_OPERATIONS_RUNBOOK.md — blob 7299fc581515b8b7dc001160b266e2049a40928c.
- config/windows-services.manifest.json — inspected in current main; Caddy service entry states activation blocked until artifact/config review, binary version/checksum/entry point/package script unresolved, health unsupported.
- docs/WINDOWS_SERVICE_ADAPTER_AUDIT.md — supporting statement: Caddy edge audit does not inspect ignored local Caddyfile, binaries, certificates, private keys, credentials, runtime environments, processes or listeners.

### Client logout and regression tests

- ZaloLoginControl.signOut() immediately deactivates local Founder runtime/context and marks Founder session inactive, then attempts Founder logout and always proceeds to Zalo logout even if the Founder request fails.
- The first Founder logout response status is not checked; its purpose is an initial revocation attempt. Zalo logout provides a second server-side attempt for the Founder cookie if it remains present.
- On Zalo HTTP success, client parses founderRevoked. Explicit false is surfaced as a warning: Zalo signed out, Founder revocation not confirmed, local session locked. If the field is missing/invalid, UI currently uses the generic successful logout message; the endpoint contract normally emits a boolean, but malformed success response is not treated as unconfirmed. Record this as a narrow client robustness gap.
- On Zalo HTTP failure, client refreshes authoritative Zalo session state and reports logout unconfirmed; it does not claim success.
- ZaloLoginControl tests explicitly cover Founder endpoint failure followed by successful Zalo logout, founderRevoked=false warning, and Zalo logout failure followed by session refresh.
- Zalo HTTP handler tests cover remote Founder revoke success, remote revoke failure returning founderRevoked=false while deleting Zalo session/clearing cookies, duplicate Founder cookies without claiming revoke, and account-switch revocation failure preserving old Founder cookie/returning 502.

### Reverse proxy / route inventory — actual deployment is not established

- Production API route inventory remains inventory-only and states no production route is approved. It requires deny-by-default for all `/__mysticos/*`, denies unknown paths/methods/encoded aliases/catch-all proxying, prohibits broad `/__mysticos/*` proxying, and requires Node listener ports remain unexposed. Every browser, internal and Vite-only route table row is DENY or DO NOT ROUTE.
- Route-source-map script checks 20 fixed route declarations in nine explicitly mapped source files. It verifies those literals exist; it is not exhaustive repository-wide route discovery and does not validate an edge config or live proxy.
- Route-inventory validator structurally checks documentation tables and DENY dispositions; it does not inspect live edge configuration or traffic.
- Caddy edge audit reads tracked manifest, local setup script, package metadata, design document and route inventory. It explicitly does not inspect ignored local Caddy config, binaries, certificates, credentials, runtime, processes or listeners. It cannot prove what is currently deployed.
- Caddy manifest entry remains blocked: artifact version/checksum, executable entry point and package script unresolved; Caddy health unsupported. Caddy readiness tests explicitly identify unresolved source identity and loopback endpoint.
- The only tracked Caddyfile source located is the local-development profile `https://localhost:5173` bound to `127.0.0.1` and reverse-proxying Vite at `127.0.0.1:5174`; it is guarded against production and is not a production auth edge.
- Zalo Founder step-up operations runbook contains Nginx and IIS/ARR reference templates, not deployed configuration. The Nginx sample uses broad `location ^~ /__mysticos/zalo/` proxying to port 5179, whereas the production route inventory requires unknown paths denied and all current API routes DENY. Treat this sample as non-authoritative until revised to exact approved paths and a separate route approval; do not deploy it as a production allowlist.
- The same runbook explicitly returns 404 for internal Founder `/zalo-step-up` and `/zalo-login`, exposes only exact Founder browser login/session/logout locations, and prohibits a generic Founder location. This is design guidance, not proof of live proxy enforcement.
- Search found no tracked production Caddyfile or deployed Nginx/IIS config. Local ignored config and actual machine state were intentionally not inspected. Therefore current public ingress exposure remains UNKNOWN, not proven secure or insecure. Existing documented release disposition remains DENY / BLOCKED.

### Corrective observations / residual gaps

- Client should treat a successful Zalo response with missing/non-boolean `founderRevoked` as unconfirmed rather than showing the generic success message. This is a client-side robustness gap; current server handler is expected to emit a boolean.
- The runbook's broad Zalo prefix proxy sample conflicts with the stricter exact-route/unknown-path deny policy. Before any future deployment, replace it with individually enumerated approved route locations, after each route receives approval. No route approval is granted by this finding.
- No endpoint was invoked, no service or proxy started, no ignored config inspected, and no source/config changed.

### Next bounded audit

- Inspect the remaining Zalo session endpoint behavior when Founder remote revocation fails (including whether stale Founder cookie can be retried on later requests), and compare with browser revalidation/timer lifecycle. Keep read-only; update this handoff on main. Do not inspect or alter local ignored proxy config without explicit authorization.

## 2026-12-15 — Zalo session expiry/orphan revocation retry boundary

Read-only audit on current `main`; no source, config, runtime, or machine state changed.

### Sources inspected

- `tools/zalo-auth-server/ZaloAuthenticationHttpHandler.ts` — blob `bc6367fb94484f5592c8c571433cb66b1cb2acce`.
- `tools/zalo-auth-server/ZaloAuthenticationHttpHandler.test.ts` — blob `3fae2497d23c97f75351c00ef13688e60fd226db`.
- `src/core/security/authentication/ZaloLinkedFounderSessionSource.ts` — blob `ecd5418b21066779149fed19d860277e10b30923`.
- `src/features/zalo-auth/ZaloLoginControl.tsx` — blob `6145d5eb2b21e98f9f1f2d8767622701f821e668`.
- `src/features/zalo-auth/ZaloLoginControl.test.tsx` — blob `bc56dd2d817dace93e77440d8d9410b02cfdc78b`.

### Zalo session endpoint behavior

- `GET /__mysticos/zalo/session` resolves the Zalo cookie against the store. If no live Zalo record exists (missing, expired, or invalid stored session), it attempts remote Founder revocation when exactly one Founder cookie is present, then clears the Founder cookie and returns unauthenticated.
- If the Zalo record is live but the durable Zalo→Founder mapping is absent, it performs the same orphaned-Founder revocation attempt and clears the Founder cookie, while still returning the live Zalo session with `founderLinked: false`.
- The helper catches remote revocation errors and clears the browser cookie regardless. It does not return a revocation outcome, persist a retry token/job, or defer cookie clearing until confirmed. If the optional revocation adapter is absent, the cookie is still cleared without a remote attempt.
- Consequently, if remote Founder revocation fails during Zalo expiry or unlink detection, the Founder server-side session may remain valid, but the browser loses the bearer cookie needed to retry that particular revocation. This does not prove the session will remain valid until its full expiry; it establishes that this endpoint has no durable retry mechanism. Any independent server-side expiry/revocation remains separate.
- The Zalo session store prunes expired Zalo sessions; that cleanup does not itself revoke a Founder session.

### Browser revalidation lifecycle

- `ZaloLinkedFounderSessionSource.authenticate()` makes the Founder session POST and Zalo session GET concurrently, same-origin with no-store and redirect:error. It accepts an assertion only when both responses are successful, Zalo reports authenticated + founderLinked, and Founder returns a structurally valid authenticated session.
- `ZaloLoginControl` installs revalidation only while local `founderSessionActive` is true: every 30 seconds and on window focus. Concurrent checks are suppressed. A failed revalidation clears local active state and stops the effect's interval/listener.
- When Zalo session endpoint clears the Founder cookie after a failed remote revoke, the combined source still rejects Founder access because Zalo is unauthenticated or no longer linked. Local runtime is therefore deactivated; the 30-second revalidation loop stops. No later browser retry of the old Founder bearer token is available.
- A page reload runs the initial Zalo session fetch. A user-initiated Founder login can attempt to reactivate an existing cookie first, but cannot recover the cleared old token. If Zalo remains live but is unlinked, the UI exposes the link flow rather than the old Founder session.

### Test coverage and gap

- Existing handler test `expires a previously issued session and revokes its orphaned Founder session` covers the successful remote-revoke case and confirms the Founder cookie is cleared.
- Existing handler test `reports Founder logout as unconfirmed when the remote Founder service is unavailable` covers failure during explicit Zalo logout, where response reports `founderRevoked: false`; this is a different path from the GET session cleanup helper.
- Existing UI tests cover explicit logout with `founderRevoked: false` and the local lock behavior. They do not exercise the 30-second timer/focus revalidation lifecycle.
- No inspected handler test covers remote Founder revoke failure specifically during expired/unlinked `GET /__mysticos/zalo/session`, including the cookie-clearing consequence. This is a test-coverage gap, not proof that a production incident has occurred.

### Security disposition / next action boundary

- Local Founder runtime is fail-closed when the Zalo-linked session check fails. However, remote Founder session revocation is not guaranteed by browser-cookie clearing.
- The expired/unlinked GET cleanup path can orphan a still-live remote Founder session without a browser-held retry credential. Record as a bounded lifecycle/revocation reliability gap; do not infer exploitability or live deployment exposure from source alone.
- No source fix is authorized by this audit. A future scoped change would need an explicit server-side retry/reconciliation design that does not retain raw bearer tokens in browser state or logs, plus tests for revoke failure, retry persistence, and eventual confirmation. Do not silently keep the browser cookie as a retry strategy.
- No endpoint was invoked against a live service; no service/proxy started; no ignored local config inspected; no CI run.


## 2026-12-15 — Founder Auth independent session expiry and orphan-row lifecycle

Read-only audit of current `main`; no source, configuration, runtime, or machine state changed.

### Sources inspected

- `tools/founder-auth-server/FounderAuthenticationSessionService.ts` — blob `2d82735bf60b132804cb278a4595fbb87926953f`.
- `tools/founder-auth-server/FounderAuthenticationSessionService.test.ts` — blob `3c8f75bc04ac9c47ed82a24d72935c65882a18e8`.
- `tools/founder-auth-server/SqliteFounderAuthenticationSessionStore.ts` — blob `1c6c6d1a28b92de20e04f6f43f9f3d9d2a68c0ef`.
- `tools/founder-auth-server/FounderAuthenticationHttpHandler.ts` — blob `806d429dd6d072abe728eb9c6f951e5297223f64`.
- `tools/founder-auth-server/start.ts` — blob `12ac2b372360f3de34c68ffb6e0ac4f3bd88834d`.

### Independent server-side expiry and validation

- Default Founder session limits are 15 minutes idle and 8 hours absolute lifetime. Both are configurable through service options; the constructor rejects non-finite/non-positive idle limits and absolute lifetime shorter than idle timeout.
- `resolve(token)` rejects malformed tokens, loads the stored digest-keyed session, revalidates the credential binding, resolves the authoritative identity and requires the exact Founder identity to remain verified and active, re-reads the credential after asynchronous identity lookup, and re-reads the session ID to prevent logout/credential-change races.
- At the end of that sequence, `isExpired` rejects clock rollback, idle age greater than or equal to the idle limit, and total age greater than or equal to absolute lifetime. An expired presented token is deleted and returns null. Thus a retained Founder cookie cannot authenticate past those limits even if Zalo revocation previously failed.
- Credential read failure, credential replacement/removal, identity revocation, or identity-registry unavailability clears all sessions and fails closed. These invalidation paths are independent of Zalo.
- `FounderAuthenticationHttpHandler` session POST delegates to `sessions.resolve(token)`; null yields HTTP 401. It does not rely on Zalo state. The separate Founder logout route revokes the token and independently resolves it before confirming revocation.
- Production `start.ts` requires an absolute persistent SQLite session database and wires `SqliteFounderAuthenticationSessionStore`; it does not instantiate the in-memory default store in this composition.

### Durable storage and cleanup timing

- SQLite stores SHA-256 token digests and session metadata, not raw bearer tokens. The table has no token-expiry timestamp/job; expiry is calculated from `authenticated_at_ms` and `last_active_at_ms` using service limits.
- There is no scheduled timer/background cleanup in the inspected service, store, or server composition.
- `resolve(token)` deletes the individual presented session when it is expired. `login` / linked-login session creation invokes `pruneExpired(now)`, which removes all expired rows before inserting a new session. SQLite store `create` also prunes transactionally before enforcing the maximum-session count.
- Therefore an expired session is unusable as soon as a request attempts to resolve it, but an expired row whose bearer cookie was already cleared by Zalo cleanup can remain physically stored until a later login/session-creation prune or other cleanup. This is a storage-retention issue, not a path to re-authenticate with the expired token.
- Existing test coverage verifies idle expiry, absolute lifetime despite activity, exact expiry boundaries, cleanup on subsequent login when capacity is reached, and cross-service-instance resolution/revocation against the same SQLite file. The cross-instance test keeps both SQLite handles open; it does not specifically close and reopen the database to prove process-restart persistence in that test.
- Startup composition selects the persistent file-backed store, but the reviewed test evidence is shared concurrent instances, not a close/reopen lifecycle test. Do not overstate the test as a process-restart test.

### Reconciliation with Zalo orphan revocation finding

- The earlier Zalo GET cleanup gap remains real as a revocation-confirmation/retry gap: when remote revoke fails and the browser cookie is cleared, Founder may remain server-side authenticated until its independent idle/absolute expiry or another invalidation event.
- Founder Auth independently bounds the maximum validity window to 8 hours from issuance, with a stricter 15-minute idle limit by default. Any successful Founder session resolution refreshes idle activity but cannot extend absolute lifetime.
- If the browser no longer holds the token, Founder Auth cannot identify and revoke that particular session through the lost token; expiry prevents future authorization but does not guarantee immediate row deletion. No global revoke-all-on-Zalo-expiry link or reconciliation worker was found in the inspected files.
- This narrows the risk: no indefinite authorization from the stale token is supported by this implementation, but there can be a still-live orphaned Founder session until idle/absolute expiry, and stale metadata can remain in SQLite after expiry.

### Disposition / next boundary

- Authorization expiry: bounded by server-side checks; independent of Zalo.
- Immediate remote revocation on Zalo expiry/unlink: not guaranteed when remote revoke fails.
- Physical deletion of all expired rows: lazy, not periodic.
- No source fix authorized. A future improvement would require a server-side reconciliation design or an indexed revocation relationship that does not store raw bearer tokens, plus close/reopen persistence and cleanup-failure tests. No live endpoint was called; no service/proxy started; no local ignored configuration inspected; no CI run.


## 2026-12-15 — Founder session SQLite close/reopen durability test boundary

Read-only audit of current `main`; no source, configuration, runtime, or machine state changed.

### Sources inspected

- `tools/founder-auth-server/FounderAuthenticationSessionService.ts` — blob `2d82735bf60b132804cb278a4595fbb87926953f`.
- `tools/founder-auth-server/FounderAuthenticationSessionService.test.ts` — blob `3c8f75bc04ac9c47ed82a24d72935c65882a18e8`.
- `tools/founder-auth-server/SqliteFounderAuthenticationSessionStore.ts` — blob `1c6c6d1a28b92de20e04f6f43f9f3d9d2a68c0ef`.
- `tools/founder-auth-server/SqliteFounderAuthenticationSessionStore.test.ts` — blob `d03289b5c097257aae960a86e37b647a3549be92`.
- `tools/founder-auth-server/start.ts` — blob `12ac2b372360f3de34c68ffb6e0ac4f3bd88834d`.

### Durability implementation

- Production startup requires an absolute `MYSTICOS_FOUNDER_AUTH_SESSION_DB_PATH`, constructs `SqliteFounderAuthenticationSessionStore`, and injects it into `FounderAuthenticationSessionService`; the production composition therefore does not use the service's process-memory fallback.
- SQLite configures WAL journal mode, `synchronous = FULL`, and a 5-second busy timeout. The schema stores SHA-256 token digests and non-secret session metadata, not raw bearer tokens.
- Store shutdown is wired through `sessions.close()` in the server-close callback. The service delegates `close()` to its configured session store.
- Store creation uses an immediate transaction, prunes expired rows, checks capacity, and inserts the session atomically. Reads, touches, deletes, and count operations use the shared SQLite database.

### Test evidence and exact limitation

- `SqliteFounderAuthenticationSessionStore.test.ts` covers two simultaneously open store instances sharing reads/touches/deletes, atomic capacity across instances, and pruning idle/absolute-expired rows.
- `FounderAuthenticationSessionService.test.ts` covers service resolution and revocation across two simultaneously open store instances.
- The inspected tests close stores during cleanup, but do not construct a new store after closing the last existing handle and then resolve the previously issued token. Repository code search found no close-then-reopen test for this session store.
- Consequently, the implementation is configured for persistent SQLite storage, but the inspected automated evidence does not directly prove Founder session survival across a clean process/store restart. Do not describe the two-instance test as restart persistence.
- No live restart or database manipulation was performed; no production service was started.

### Disposition / next boundary

- Production persistence wiring: present in source.
- SQLite durability settings: present in source.
- Shared visibility across concurrently open instances: covered by tests.
- Close-last-handle/reopen/resolve lifecycle: not covered by inspected tests.
- This is a test-coverage gap, not evidence of a production persistence defect. No source fix authorized. A future scoped test should issue a session, close the only store, instantiate a new store against the same temporary database, and resolve/revoke the original token through a service using that reopened store; it should also clean up database sidecars safely.


## 2026-12-15 — Founder Auth shutdown and SQLite close error-path audit

Read-only audit of current `main`; no source, configuration, runtime, or machine state changed.

### Sources inspected

- `tools/founder-auth-server/start.ts` — blob `12ac2b372360f3de34c68ffb6e0ac4f3bd88834d`.
- `tools/founder-auth-server/FounderAuthenticationHttpHandler.ts` — blob `806d429dd6d072abe728eb9c6f951e5297223f64`.
- `tools/founder-auth-server/FounderAuthenticationHttpHandler.test.ts` — blob `f7abaa72f44d6e8b5d5d0eba4c8571f352f61507`.
- `tools/founder-auth-server/FounderAuthenticationSessionService.ts` — blob `2d82735bf60b132804cb278a4595fbb87926953f`.
- `tools/founder-auth-server/SqliteFounderAuthenticationSessionStore.ts` — blob `1c6c6d1a28b92de20e04f6f43f9f3d9d2a68c0ef`.
- `tools/founder-auth-server/SqliteFounderAuthenticationSessionStore.test.ts` — blob `d03289b5c097257aae960a86e37b647a3549be92`.

### Shutdown behavior

- `start.ts` registers one-shot SIGINT and SIGTERM handlers and guards shutdown with `shuttingDown`.
- Shutdown calls `server.close(callback)`; the callback then calls `sessions.close()`, `identities.close()`, and optional `stepUpNonces.close()` in sequence. If the server close callback receives an error, it sets `process.exitCode = 1` only after those close calls.
- A 5-second unreferenced timer calls `server.closeAllConnections()` to terminate remaining connections. This is a bounded forced-connection-close fallback, not a separate timeout around database close.
- The inspected shutdown code does not isolate each resource close with independent try/finally handling. If `sessions.close()` throws, subsequent identity-registry and nonce-store close calls in that callback are skipped. If a later close throws, later resources are likewise skipped. No source evidence establishes that these close calls normally throw; this is an error-path weakness, not an observed runtime failure.
- `FounderAuthenticationSessionService.close()` directly delegates to the configured session store's `close()`.

### SQLite close semantics

- `SqliteFounderAuthenticationSessionStore.close()` returns when `closed` is already true; otherwise it sets `closed = true` before calling `database.close()`.
- If `database.close()` throws, the object remains marked closed. A subsequent call returns without retrying the underlying close. The implementation does not catch or classify the SQLite close error.
- Store tests close handles in `finally`, but do not inject a close failure or verify cleanup continuation after a failure.
- HTTP handler tests cover logout/revocation response failures and route behavior; they do not exercise process signal handling or server shutdown resource cleanup.
- Repository searches for the shutdown sequence and session-store close path found no dedicated signal/shutdown failure test.

### Disposition / next boundary

- Normal shutdown wiring: present.
- Forced connection-close fallback: present at 5 seconds.
- Guaranteed cleanup of later resources after an earlier close throws: not established; source sequence can short-circuit.
- Retry of SQLite close after a thrown close call: not supported by the current closed flag ordering.
- Automated shutdown/error-path coverage: not found in inspected tests.
- These are bounded cleanup robustness and test-coverage gaps. They do not establish that SQLite close currently fails or that persisted session data is corrupted. No source fix authorized; no signal sent, service started, or live database touched.


## 2026-12-15 — Founder Auth startup partial-initialization failure audit

Read-only audit of current `main`; no source, configuration, runtime, or machine state changed.

### Sources inspected

- `tools/founder-auth-server/start.ts` — blob `12ac2b372360f3de34c68ffb6e0ac4f3bd88834d`.
- `tools/founder-auth-server/SqliteFounderAuthenticationSessionStore.ts` — blob `1c6c6d1a28b92de20e04f6f43f9f3d9d2a68c0ef`.
- `tools/founder-auth-server/SqliteFounderIdentityRegistry.ts` — blob `717553e3964b33cecb5b69393a316c29165b9407`.
- `tools/founder-auth-server/SqliteFounderStepUpServiceNonceStore.ts` — blob `2428f1883a21a8f2c28c6120a777d7cee276535b`.

### Startup construction order

1. Parse host/port/origin/proxy configuration and construct the credential-store wrapper.
2. Validate identity-registry path, then open `SqliteFounderIdentityRegistry`.
3. Validate session database path, then open `SqliteFounderAuthenticationSessionStore` and construct the session service.
4. If any step-up setting is present, validate trusted proxy and both step-up keys, then validate nonce database path and open `SqliteFounderStepUpServiceNonceStore`.
5. Run credential-store metadata readiness check, construct HTTP server, configure limits, and call `listen()`.
6. Only after listen setup does the module register SIGINT/SIGTERM shutdown handlers.

### Failure-path findings

- If session database path validation or session-store construction fails after the identity registry has opened, the module has no enclosing startup rollback/finally that closes the identity registry.
- If step-up key validation or nonce path validation fails after identity and session stores have opened, those earlier handles are not closed by a shared rollback path.
- If nonce-store construction succeeds but a later operation before server startup fails, there is likewise no shared startup cleanup for the opened stores.
- The SQLite store constructors themselves retain a local `opened` handle and attempt `opened.close()` when their own initialization fails, then restore the previous process umask in `finally`. This protects the constructor's own partial initialization only; it does not close other stores successfully constructed earlier.
- The signal handlers are registered after the stores and server are initialized. A synchronous configuration/constructor exception before registration does not pass through the normal `shutdown()` handler.
- Credential readiness errors are intentionally caught and converted to `credentialStoreReady = false`; that specific error path continues into server construction rather than aborting startup.
- No evidence from this source inspection establishes that these startup failures have occurred on a live machine. The finding is a resource-cleanup gap on exceptional startup paths.

### Disposition / next boundary

- Per-constructor cleanup for its own failed SQLite initialization: present.
- Cross-resource rollback when a later startup stage fails: not present in inspected `start.ts`.
- Signal-based cleanup available before all resources are opened: not present; signal handlers are registered near the end of initialization.
- Startup failure-injection tests for partial initialization and handle cleanup: not located in the inspected source/test scope.
- No startup command, service, live database, or signal was executed. No source changes authorized.
- Recommended future bounded remediation, only if authorized: validate all pure configuration and key material before opening stores; then acquire resources under a single guarded initialization scope that closes already-opened resources in reverse order on failure, preserving the original startup error while reporting cleanup failures separately. Add targeted failure-injection tests for each acquisition boundary.


## 2026-12-15 — Founder Auth preflight / provisioning consistency audit

Read-only source audit of current `main`; no scripts, provisioning, services, or machine state were executed or changed.

### Sources inspected

- `tools/founder-auth-server/preflight.ts` — blob `7788c4a23a68bd228f2804c2e54e9f2ae7f74e5e`.
- `tools/founder-auth-server/preflight.test.ts` — blob `3363c71f3427641bd159284d3b20c057cc217b6e`.
- `tools/founder-auth-server/FounderProvisioningPolicy.ts` — source inspected on current `main`.
- `tools/founder-auth-server/FounderAuthenticationHostPolicy.ts` — blob `f62ec629a888eb3da8f63d51ac419e46ad00479d`.
- `tools/founder-auth-server/start.ts` — blob `12ac2b372360f3de34c68ffb6e0ac4f3bd88834d`.
- `tools/founder-auth-server/SqliteFounderAuthenticationSessionStore.ts` — blob `1c6c6d1a28b92de20e04f6f43f9f3d9d2a68c0ef`.
- `tools/founder-auth-server/SqliteFounderIdentityRegistry.ts` — blob `717553e3964b33cecb5b69393a316c29165b9407`.
- `tools/founder-auth-server/SqliteFounderStepUpServiceNonceStore.ts` — blob `2428f1883a21a8f2c28c6120a777d7cee276535b`.
- `scripts/mysticos-auth-local-session.ps1` — blob `ce017500079bb2672c6171e83d9f719acae0b8e8`.
- `docs/integrations/ZALO_FOUNDER_STEP_UP_OPERATIONS_RUNBOOK.md` — blob `7299fc581515b8b7dc001160b266e2049a40928c`.

### Preflight behavior

- Preflight documents and implements a read-only check: SQLite connections use `readOnly: true`; it runs `PRAGMA quick_check`, verifies expected schema versions and required table columns, validates the identity audit hash chain, and checks credential-to-identity binding.
- It does not create directories, create SQLite schemas, provision identities, or start listeners.
- Registry DB must already exist and pass path/integrity/schema checks. Session and nonce DB files may be absent when their parent directory is valid; preflight reports WARN because runtime initializes those databases on first startup.
- Windows path inspection deliberately reports WARN for NTFS ACL verification rather than claiming ACL correctness. Credential-file ACL is also a WARN on Windows.
- Preflight closes read-only SQLite handles and zeroizes temporary key buffers in a `finally` block. However, close calls and buffer zeroization are sequential in that same block without independent guards. If an earlier `close()` throws, later closes and key-buffer zeroization may be skipped; this is consistent with the broader cleanup-error-path finding.
- Preflight tests cover valid provisioned credential/identity, valid step-up configuration, missing nonce DB as WARN without creating it, and identical keys failing without disclosing key values. The inspected test file does not inject close failures or test cleanup continuation.

### Runtime and local setup consistency

- Runtime requires absolute credential, identity-registry, and session DB paths. The identity registry must be provisioned beforehand; the session DB may be created by its SQLite store during startup.
- Runtime treats step-up as configured when either signing or service key is present; then it requires both canonical base64url keys (minimum 32 decoded bytes), distinct key values, trusted proxy loopback `127.0.0.1`, and an absolute nonce DB path. A nonce DB path alone does not enable runtime step-up.
- Preflight similarly treats either key as enabling step-up and rejects incomplete key configuration; nonce path without keys is a FAIL. When neither keys nor nonce path are configured, it reports WARN that step-up is not configured.
- SQLite constructors enforce real, non-symlink parent directories and on non-Windows platforms private directory/file modes; they create the DB and initialize schema as needed. Windows ACL correctness is not enforced by these Node constructors in the inspected code.
- The local PowerShell setup script separately checks ACLs for local Auth data directories, config, credential, registry and existing session/nonce DB files. It requires FullControl for the current user and SYSTEM and blocks unexpected principals/deny rules. It then runs read-only preflight in the same process. This script is local-development orchestration and was not executed during this audit.
- The operations runbook requires private pre-existing parent directories for identity, session, and nonce stores and explicitly assigns Windows NTFS ACL administration to deployment operations. It is guidance, not evidence of deployed ACL state.
- `FounderProvisioningPolicy.resolveFounderCredentialFilePath` enforces an absolute credential path; it does not itself prove file ACL, directory ACL, or existence.

### Disposition

- Read-only preflight and SQLite integrity/schema checks: implemented.
- Credential ↔ active verified identity binding: checked.
- Missing session/nonce DB first-start behavior: explicit WARN; runtime initializes them.
- Windows ACL verification: external local setup/operations responsibility; preflight does not assert PASS.
- Preflight cleanup on close failure: not isolated; possible short-circuit before remaining closes/key zeroization.
- No observed inconsistency in step-up activation semantics between preflight and runtime for key-pair enablement. The nonce-path-only case is deliberately FAIL in preflight and ignored as an enabling signal by runtime.
- No preflight command, setup script, service, provisioning action, or live filesystem inspection was performed. Findings are source-level only; no source changes authorized.


## 2026-12-15 — Founder Auth credential lifecycle / rotation audit

Read-only source audit of current `main`; no credential provisioning, replacement, service, or live filesystem operation was performed.

### Sources inspected

- `tools/founder-auth-server/FileFounderCredentialStore.ts` — blob `f3225eefdb8febaf8f865346c7fd52b5391d5566`.
- `tools/founder-auth-server/FileFounderCredentialStore.test.ts` — blob `71e75987105f4bb93df47be1fe292362a1381907`.
- `tools/founder-auth-server/FounderProvisioningPolicy.ts` — blob `fde7b136a36fe2eb87923b505ac3e443237f8fe7`.
- `tools/founder-auth-server/FounderCredentialAuthenticator.ts` — blob `3a4af1ff5a84b3b1e7a2a9d789f972dc594f8123`.
- `tools/founder-auth-server/FounderCredentialAuthenticator.test.ts` — blob `d698435d655506e92429edbf1ad8895044467483`.
- `tools/founder-auth-server/FounderSecretVerifier.ts` — blob `4ad0ff098d4a7a180b9fc23dcb56419805abb1cb`.
- `tools/founder-auth-server/FounderAuthenticationSessionService.ts` — blob `2d82735bf60b132804cb278a4595fbb87926953f`.
- `tools/founder-auth-server/FounderAuthenticationSessionService.test.ts` — blob `3c8f75bc04ac9c47ed82a24d72935c65882a18e8`.
- `tools/founder-auth-server/start.ts` — blob `12ac2b372360f3de34c68ffb6e0ac4f3bd88834d`.

### Provisioning and persistence

- Credential provisioning is explicitly create-once. `provision()` rejects an existing credential; no replacement/rotation method exists in the inspected store.
- Provisioning snapshots the caller record before awaiting, validates an exact versioned schema, creates a private directory where possible, acquires an exclusive `.lock` file, writes a random temporary file, syncs it, and publishes via hard link. The hard-link publication fails rather than overwriting an existing destination. POSIX additionally syncs the parent directory.
- Lock recovery is intentionally manual: no stale-lock auto-recovery. A crash can leave a lock requiring operator inspection.
- Temporary file and lock cleanup is best-effort in `finally`; cleanup errors are swallowed. No injected-failure test verifies recovery after write/sync/link/close/unlink failures.
- On POSIX, directory/file group/world permission bits are rejected. On Windows, the store deliberately skips POSIX mode checks; it does not inspect or enforce NTFS ACLs. ACL correctness therefore depends on the separate local setup/deployment process, not the credential store itself.
- `load()` opens with `O_NOFOLLOW` where supported, checks regular-file type, permissions, size limit, parses JSON, and enforces exact schema/verifier format. It returns a defensive copy. Plaintext secret is not persisted.
- The verifier uses scrypt with fixed supported parameters, random salt, timing-safe comparison, and best-effort clearing of application-owned temporary buffers.

### Authentication and session invalidation

- Authenticator returns the exact credential snapshot whose verifier matched. Session login re-reads and compares that snapshot, validates active verified Founder identity, then re-reads after the asynchronous identity lookup before issuing a session.
- Every session stores a SHA-256 binding over the canonical tuple of schema version, Founder ID, verifier, device fingerprint, and creation timestamp; it does not store the verifier itself.
- Every session resolution reloads credential and compares binding. A changed, missing, or unreadable credential causes `clearSessions()`; this clears the configured durable session store when present. Identity registry is also revalidated on every resolution.
- Thus old sessions are invalidated by credential snapshot replacement/removal at resolution time, even without a separate per-token rotation revoke operation. This is source-level behavior; no live rotation was performed.
- `start.ts` metadata readiness calls `isProvisioned()`, which checks path/file metadata but does not parse or validate credential contents. Actual credential validation occurs when authentication loads the record. A malformed but metadata-valid file can therefore leave the HTTP server started while authentication fails closed later.

### Test coverage and gaps

- Store tests cover create-once, concurrent competing writers (exactly one wins), existing lock, malformed JSON, unknown schema fields, legacy verifier rejection, symlink rejection on non-Windows, private POSIX directory mode, and absolute-path requirement.
- Authenticator tests cover valid/invalid secret, rate limiting under concurrent attempts, defensive credential snapshot, absent credential, and invalid source key.
- Session tests cover credential/identity validation and shared SQLite sessions/revocation. The inspected test excerpts do not establish a test that replaces the credential snapshot after a durable session is issued and then asserts the durable session store is cleared.
- No explicit credential rotation workflow, atomic replacement/rollback contract, stale-lock recovery procedure automation, or end-to-end rotation test was found in the inspected files.

### Disposition

- Create-only provisioning and non-overwriting atomic publication: implemented.
- Plaintext secret storage: not present; scrypt verifier only.
- POSIX private-mode enforcement: implemented; Windows NTFS ACL enforcement is external to Node store.
- Credential replacement invalidates old sessions on subsequent resolution: implemented through credential binding and durable `clearSessions()`.
- Credential rotation lifecycle: not implemented in the inspected store; operational replacement remains an external procedure and is not covered by an application-level rotation contract.
- Provisioning cleanup failure and durable-session invalidation after replacement: targeted test gaps.
- No source change authorized; no credentials, ACLs, local files, or running services were accessed.


## 2026-12-15 — Founder Auth rate-limiter scope and failure-mode audit

Read-only audit of current `main`; no authentication requests, services, or runtime processes were started.

### Sources inspected

- `tools/founder-auth-server/FounderAuthenticationRateLimiter.ts` — blob `90114c1965be2b6455950eefea4ef088e173776d`.
- `tools/founder-auth-server/FounderAuthenticationRateLimiter.test.ts` — blob `8ab90f07987e2f8da9f3af9b16a6bdb89c00168a`.
- `tools/founder-auth-server/FounderCredentialAuthenticator.ts` — blob `3a4af1ff5a84b3b1e7a2a9d789f972dc594f8123`.
- `tools/founder-auth-server/FounderAuthenticationSessionService.ts` — blob `2d82735bf60b132804cb278a4595fbb87926953f`.
- `tools/founder-auth-server/FounderAuthenticationHttpHandler.ts` — blob `806d429dd6d072abe728eb9c6f951e5297223f64`.
- `tools/founder-auth-server/FounderAuthenticationHostPolicy.ts` — blob `f62ec629a888eb3da8f63d51ac419e46ad00479d`.
- `tools/founder-auth-server/start.ts` — blob `12ac2b372360f3de34c68ffb6e0ac4f3bd88834d`.

### Limiter mechanics

- Defaults: 5 reserved attempts per 15-minute window; after the budget is exhausted, the source key is blocked for 15 minutes.
- The bucket map is bounded to 1,024 tracked source keys. Expired buckets are pruned; when capacity remains full, a new key is denied rather than evicting an existing bucket.
- Attempt capacity is reserved synchronously before credential-store loading and asynchronous scrypt verification, preventing concurrent check-then-record bypass.
- A successful password verification deletes the bucket for that key. Failed attempts consume the reserved budget.
- Keys are validated as non-empty, trimmed, control-character-free strings no longer than 128 characters.
- Limiter state is process-local and is reset on process restart. It is neither durable nor shared across multiple workers/processes.

### Actual source-key derivation and proxy scope

- HTTP handler normalizes `req.socket.remoteAddress`, requires it to exactly match the configured trusted-proxy allowlist, and passes that peer address directly to `sessions.login(secret, peer)`.
- Forwarding headers such as `X-Forwarded-For` are not read by the Founder handler.
- Therefore, when all browser traffic reaches Founder Auth through one reverse proxy address, every user behind that proxy shares the same rate-limit bucket. This is a source-level consequence of the actual handler, not a claim about current deployed topology.
- The design avoids trusting caller-supplied source identifiers or arbitrary forwarding headers, but does not currently derive an end-user address from authenticated proxy metadata. An attacker able to consume the shared budget could cause collateral login denial for other users behind the same proxy.
- The limiter tests prove isolation for distinct keys, but do not test the HTTP handler's shared-proxy behavior or a trusted-proxy-attested client-address contract.

### Failure and bypass boundaries

- Different trusted source keys receive independent budgets. If an attacker can originate requests through multiple independently trusted peer addresses, each key has a separate budget; the per-key limiter is not a global credential-level budget.
- Success resets only the successful source key's bucket. Other keys' buckets remain.
- Restart resets all limiter state. The implementation explicitly documents this behavior; it is not a durable lockout control.
- Table saturation fails closed for previously unseen keys. This preserves existing buckets but can deny legitimate new sources while the table remains full.
- `consumeAttempt()` invokes the injected clock directly and assumes it returns a usable finite timestamp; it does not catch clock exceptions or validate non-finite/backward values. The production default is `Date.now`; no test injects a throwing or invalid clock. If limiter invocation throws, the handler's login route does not wrap `sessions.login()` in a local try/catch. This is a defensive robustness gap under clock/runtime failure, not evidence of a naturally occurring production failure.
- Authenticator store-load or scrypt errors are also not locally converted into a controlled login response in the inspected handler path; no failure-injection test was found for these dependencies.

### Test coverage

- Five focused limiter tests cover attempt threshold/window reset, independent keys, success reset, bounded-table fail-closed behavior, and malformed keys.
- Authenticator tests cover concurrent attempts reserving budget before scrypt.
- No focused tests cover restart reset (documented by design), multiple processes, shared reverse-proxy source key, trusted proxy client-IP metadata, invalid/throwing clock, or handler response when limiter/store/scrypt throws.

### Disposition

- Concurrent reservation and bounded-memory behavior: implemented and unit-tested.
- Per-source rate limiting: implemented, but current HTTP source key is the reverse-proxy socket peer, not the browser client.
- Multiple source keys / process restarts: can bypass cumulative per-key limits or reset them by design; not a global/durable abuse-control guarantee.
- Shared proxy bucket: potential collateral lockout when multiple users share one trusted proxy peer.
- Limiter clock/dependency exception handling: not isolated at HTTP boundary.
- No source change authorized; no service, endpoint, or live traffic was exercised.


## 2026-12-15 — Founder Auth session capacity and concurrency audit

Read-only source/test audit on current `main`. No service, endpoint, local database, or live session was accessed.

### Sources inspected

- `tools/founder-auth-server/FounderAuthenticationSessionService.ts` — blob `2d82735bf60b132804cb278a4595fbb87926953f`.
- `tools/founder-auth-server/FounderAuthenticationSessionService.test.ts` — blob `3c8f75bc04ac9c47ed82a24d72935c65882a18e8`.
- `tools/founder-auth-server/SqliteFounderAuthenticationSessionStore.ts` — blob `1c6c6d1a28b92de20e04f6f43f9f3d9d2a68c0ef`.
- `tools/founder-auth-server/SqliteFounderAuthenticationSessionStore.test.ts` — blob `d03289b5c097257aae960a86e37b647a3549be92`.
- `tools/founder-auth-server/start.ts` — blob `12ac2b372360f3de34c68ffb6e0ac4f3bd88834d`.

### Capacity and persistence

- Production composition root constructs `SqliteFounderAuthenticationSessionStore` and passes it to the session service. The service default capacity is 128 active sessions; production does not override it.
- SQLite `create()` uses `BEGIN IMMEDIATE`, prunes expired rows, counts rows, checks the supplied capacity, inserts and commits within one transaction. This serializes competing writers and makes capacity enforcement atomic across independent connections/processes sharing the same database.
- Store tests cover capacity enforcement across two independent store instances; service tests cover concurrent login issuance with a reduced capacity (2) and confirm exactly two of four attempts issue sessions.
- The in-memory fallback also enforces capacity synchronously, but is not the production composition and is not durable/shared.
- The session DB is persistent and stores only token digests plus identity/session metadata and a credential-binding digest; raw bearer tokens are not stored.

### Expiry and pruning

- Default idle timeout is 15 minutes; absolute lifetime is 8 hours. Expiry is checked at the exact boundary and also rejects clock rollback relative to session timestamps.
- Login calls service-level pruning before persistence. SQLite `create()` independently prunes again inside its capacity transaction, so expired rows cannot consume capacity during a successful create even if another writer races.
- Resolve checks expiry and deletes the presented expired row. There is no background cleanup timer or startup-wide prune in the inspected service/store. Expired dormant rows can remain on disk until a later login/create or that session's resolve; they are removed before capacity is granted to a new login.
- Tests cover idle expiry, absolute lifetime, exact expiry boundaries, pruning both expiry classes, and capacity reuse after expiry.

### Concurrency and revocation

- SQLite `touch()` updates only the matching token digest + session ID and only when stored `last_active_at_ms <= now`; a stale or deleted row cannot be recreated by touch.
- Resolve re-reads the session after asynchronous credential and identity checks, verifies the same session ID, checks expiry, then touches it. Logout/revoke during the asynchronous credential revalidation is explicitly tested: resolve returns null and does not resurrect the deleted session.
- Independent store instances share session visibility and revocation; tests prove a revoke through one instance is observed by the other.
- Identity revocation/unavailability and credential removal/unreadability clear all sessions; tests cover those fail-closed paths.
- Session creation's transaction and resolve/revoke's conditional row operations provide database-level coordination. A concurrent resolve may legitimately complete if its successful touch linearizes before a later revoke; the inspected code does not show a resurrection path after a completed deletion.

### Failure handling and residual gaps

- Service persistence catches SQLite create failures and returns null; read/get, touch, delete, count, and clear operations are guarded by service-level catches or safe fallback results. A store failure therefore denies the affected session operation rather than issuing a token.
- SQLite `create()` begins `BEGIN IMMEDIATE` before entering its transaction try/catch; the service's persistence wrapper catches a begin failure. Within the transaction catch, a failing `ROLLBACK` could replace the original exception, but the service still catches the resulting failure and returns null.
- SQLite `close()` sets `closed = true` before calling `database.close()`; if close throws, subsequent close calls return early and cannot retry. This is a shutdown cleanup limitation already identified in the prior shutdown audit.
- No injected SQLite busy/locked, disk-full, commit failure, rollback failure, process-crash-during-transaction, or close-failure tests were found in the inspected session-store tests.
- The service's `activeSessionCount` reports the physical row count and does not itself prune; it can include expired dormant rows until a prune/resolve occurs. Capacity creation still prunes transactionally before counting.
- No evidence of an active-session capacity bypass was found in the inspected production SQLite path. No source changes authorized.

### Disposition

- Default capacity 128 and atomic cross-connection enforcement: implemented.
- Idle/absolute expiry and capacity reclamation: implemented; cleanup is demand-driven, not background.
- Login/revoke/resolve concurrency: guarded by transaction and conditional re-read/update; logout-during-resolve regression test exists.
- Durable multi-instance session sharing and revocation: implemented and tested.
- SQLite failure-injection/crash/close retry coverage: incomplete.
- No live session state or production database was accessed.


## 2026-12-15 — Founder Auth HTTP boundary audit

Read-only source and test review on current `main`; no server was started and no HTTP request was sent.

### Sources inspected

- `tools/founder-auth-server/FounderAuthenticationHttpHandler.ts` — blob `806d429dd6d072abe728eb9c6f951e5297223f64`.
- `tools/founder-auth-server/FounderAuthenticationHttpHandler.test.ts` — blob `f7abaa72f44d6e8b5d5d0eba4c8571f352f61507`.
- `tools/founder-auth-server/FounderAuthenticationHostPolicy.ts` — blob `f62ec629a888eb3da8f63d51ac419e46ad00479d`.
- `tools/founder-auth-server/start.ts` — blob `12ac2b372360f3de34c68ffb6e0ac4f3bd88834d`.
- `tools/founder-auth-server/FounderAuthenticationSessionService.ts` — blob `2d82735bf60b132804cb278a4595fbb87926953f`.
- `tools/founder-auth-server/FounderStepUpProofIssuer.ts` — blob `11f48f0f667b4ceedda5aca3d867f741e8138a1c`.
- `tools/service-health/LocalServiceHealth.ts` — blob `fb6fe8f1fa0f4fb1447dea0a609f4df6884246a7`.

### Request boundary controls

- Server binds to `127.0.0.1`. Every Founder auth and service route (except the separate local health handler) requires exact normalized `req.socket.remoteAddress` membership in the configured trusted-proxy set. Forwarded headers are ignored; a test proves `X-Forwarded-For` cannot alter the source key.
- Browser login/session/logout require an exact configured Origin. If `Sec-Fetch-Site` is present, it must equal `same-origin`; absence is accepted. Tests cover disallowed Origin and cross-site Fetch Metadata, but not the absent-header compatibility branch or malformed Origin variants.
- Origin parser requires exact HTTPS origins with no path/query/fragment/userinfo. The request handler independently requires the Origin string to equal its parsed origin and be in the allowlist.
- Only POST is accepted for auth and signed service routes; wrong methods return 405 with `Allow: POST`. Unknown routes return 404. Request targets reject absolute-form, double-slash, and backslash forms before route matching.
- Login, Zalo linked login, and step-up require JSON content type. Login body schema is exact (one `secret` property); secret UTF-8 size is 12–1,024 bytes. Service route bodies also enforce exact schemas and field bounds.
- Shared body reader caps retained request data at 2 KiB, validates declared Content-Length, and drains oversized chunked bodies without retaining them. Tests cover declared oversize and oversized chunked login body.
- Session lookup and logout reject transfer-encoded or non-zero-length bodies. The session endpoint requires POST and exactly one syntactically valid 64-character lowercase-hex host cookie for resolution.
- Session cookie is `__Host-` prefixed, Path=/, HttpOnly, Secure, SameSite=Strict, and has no Domain attribute. Login issues a fresh token rather than adopting a pre-authentication cookie. Responses carry no-store and relevant hardening headers.
- Local health routes are handled before the trusted-proxy allowlist, but the health helper independently restricts them to GET from loopback peers and returns only fixed redacted status bodies; it does not expose Founder identity/session data.

### Server resource limits

- `start.ts` configures `headersTimeout=10,000 ms`, `requestTimeout=15,000 ms`, `keepAliveTimeout=5,000 ms`, `maxHeadersCount=64`, and `maxConnections=64`.
- These are source configuration values only; this audit did not establish effective runtime settings or deployed proxy limits.
- No dedicated handler-level deadline, explicit socket inactivity timeout, per-route concurrency semaphore, or dedicated HTTP timeout/slow-client regression test was found in the inspected files. Node's configured request/header timeouts remain the primary server-side request bounds in this code.
- The 2 KiB body cap bounds buffered body memory per request, while the 64-connection cap bounds concurrent sockets at the Node server boundary. Upstream proxy connection/request limits were not audited here.

### Route-specific error and CSRF behavior

- Browser routes use strict Origin validation as the mandatory CSRF boundary; Fetch Metadata is defense-in-depth when supplied. No synchronizer token or double-submit CSRF token is used. Cookie SameSite=Strict adds a browser cookie policy layer.
- Zalo server-to-server routes intentionally bypass browser Origin checks and instead require HMAC-authenticated request metadata, timestamp skew validation, and one-time nonce consumption. Replay-store errors return 503; replay/invalid signatures return 401.
- Zalo linked-login wraps the session issuance call and returns 503 on unexpected failure. Step-up proof issuer internally catches failures and returns null; the handler maps null to 401.
- Browser login directly awaits `sessions.login()`, and session lookup directly awaits `sessions.resolve()` without route-local exception conversion. The session service catches many store/identity/resolve failures, but the initial credential reload in password login is outside a local try/catch. A credential-store exception at that point can escape the async request listener rather than becoming a defined JSON error response.
- Logout catches revoke/verification exceptions and returns 503 without clearing the cookie. It clears the cookie only after confirming the same token no longer resolves. Tests cover successful logout, failed revoke, unavailable post-revoke verification, concurrent idempotent logout, and replay rejection.
- No explicit HTTP-handler tests inject a throwing login dependency, initial credential reload failure, or resolve dependency failure on the browser session route.

### Disposition

- Origin, trusted-proxy peer, method, target, body-size/schema, cookie and cache controls: implemented with focused tests for major branches.
- CSRF model: exact Origin required; Fetch Metadata optional but restrictive when present; no separate CSRF token.
- Server-level request/header/socket bounds: configured in source; no live runtime validation.
- Residual coverage: timeout/slow-client tests, absent Fetch Metadata branch, malformed Origin matrix, and browser login/session exception-to-response behavior.
- No source changes authorized; no service, proxy, endpoint, or live traffic was exercised.


## 2026-12-15 — Zalo ↔ Founder Auth trust-boundary audit

Read-only review of current `main` source and tests. No service, endpoint, local config, or live traffic was exercised.

### Sources inspected

- `tools/auth-contracts/FounderStepUpProof.ts` — blob `6b20fa439bfdf0fe14bd714c16533b17be53ab44`.
- `tools/auth-contracts/FounderStepUpServiceRequest.ts` — blob `762bd0b55d3df271058f5c57ae08b45b2f7cb798`.
- `tools/founder-auth-server/FounderStepUpProofIssuer.ts` — blob `11f48f0f667b4ceedda5aca3d867f741e8138a1c`.
- `tools/founder-auth-server/FounderAuthenticationHttpHandler.ts` — blob `806d429dd6d072abe728eb9c6f951e5297223f64`.
- `tools/zalo-auth-server/FounderStepUpProofAdapter.ts` — blob `aba71d7f7d55254c6500cf26283d88da59dc1988`.
- `tools/zalo-auth-server/FounderStepUpProofAdapter.test.ts` — blob `06fc3b1425dde0dc5e391b6d0e561160f07f06cf`.
- `tools/zalo-auth-server/ZaloAuthenticationHttpHandler.ts` — blob `bc6367fb94484f5592c8c571433cb66b1cb2acce`.
- `tools/zalo-auth-server/ZaloAuthenticationHttpHandler.test.ts` — blob `3fae2497d23c97f75351c00ef13688e60fd226db`.
- `tools/zalo-auth-server/ZaloAuthenticationStore.ts` — blob `f84ec0501ffda13619d9e8bec6d2c9da4ed1ab09`.
- `tools/zalo-auth-server/ZaloAuthenticationStore.test.ts` — blob `bb1b26a1e5ed3df63d76c16ceb48af558fa582fd`.
- `tools/zalo-auth-server/start.ts` — blob `44ba4c9289370903695a520c9fe61da22a7a2c7f`.

### Service-to-service authentication and replay controls

- Founder service requests sign a canonical message containing method, fixed path, timestamp, 256-bit lowercase-hex nonce, and SHA-256 digest of the canonical JSON body. HMAC-SHA256 signatures are base64url and compared with `timingSafeEqual`; timestamp skew is limited to 60 seconds.
- Founder Auth validates exact body schemas and canonicalizes the accepted fields before signature verification. Step-up and linked-login requests each consume their service nonce in Founder Auth's durable nonce store before issuing proof/session.
- Founder and Zalo service keys are required to be distinct from the proof-signing key. Zalo startup requires all step-up configuration together, validates canonical base64url key material, and uses a loopback issuer URL policy.
- Zalo-to-Founder calls use a 5-second abort timeout, reject redirects, and bound response reads. Founder session revocation additionally validates the exact JSON result `{authenticated:false, revoked:true}`; a 2xx response alone is not accepted as proof of revocation.
- The Founder-issued proof has fixed issuer, audience, purpose `ZALO_ACCOUNT_LINK`, exact verified Founder identity, Zalo session SHA-256 digest, issue/expiry timestamps, and random 256-bit nonce. Lifetime is at most five minutes; verifier permits at most 60 seconds future clock skew.
- Zalo verifier checks canonical base64url encoding, exact payload keys, HMAC, issuer/audience/purpose, identity fields, expected Zalo session digest, time bounds, and nonce format. It atomically consumes the proof nonce before asynchronous identity lookup; registry failure therefore does not make the same proof reusable.
- SQLite nonce consumption uses `BEGIN IMMEDIATE`, deletes expired rows, then `INSERT OR IGNORE`; concurrent consumers across instances/processes sharing the same local DB can accept only one. Tests cover concurrent consumption, persistence across restart, expiry, malformed nonce, replay, and fail-closed store/identity errors.

### Identity binding and linked login

- Step-up issuer authenticates a fresh Founder secret, reloads credential before and after async identity lookup, and requires the authoritative registry to return the exact active, verified `FOUNDER`. It does not accept caller-selected identity ID or purpose.
- Zalo step-up requires a live Zalo session cookie, hashes the raw cookie token, and sends only that digest with the secret to Founder Auth. Zalo rechecks the session after issuer exchange and again after proof verification before persisting the mapping.
- Mapping persistence is transactional and enforces one-to-one uniqueness in both directions. Repeating the same pair returns `already-linked`; either side already bound differently returns `conflict`. Tests cover persistence across restart and both reassignment conflicts.
- Linked login requires a live Zalo session and an existing mapping. Zalo sends both Zalo user ID and Founder identity ID in the signed service request. Founder Auth's service handler authenticates the signed caller and asks its session service to issue only for an eligible Founder identity. The Zalo user-to-Founder mapping check is performed in Zalo before this request; Founder Auth relies on the authenticated Zalo service as the authority for that association.
- After remote session issuance, Zalo rechecks both live Zalo session and unchanged mapping before setting the Founder cookie. If either changed, it attempts to revoke the newly minted Founder session and does not expose the token to the browser.
- Account switching revokes the prior Founder session before issuing the new Zalo session; failure aborts the switch and preserves the old Founder cookie. QR pairing completion applies the same prior-Founder-revocation requirement.
- Zalo logout attempts Founder revocation, always deletes the Zalo session and clears both browser cookies, and reports `founderRevoked:false` when remote revocation cannot be confirmed. This is fail-closed for the local Zalo session, but the browser no longer retains the Founder bearer cookie for retry; the remote Founder session may remain valid until its own expiry or another revocation path. This matches the previously recorded logout/revoke limitation.
- Session GET also attempts to revoke an orphaned Founder session when Zalo session is absent or the mapping no longer exists, but it clears the Founder cookie even if remote revocation fails. The local browser bridge still requires a live linked Zalo session; however, remote Founder revocation remains unconfirmed and the browser loses the token needed to retry.
- Durable mapping has no unlink, revoke-link, or reassignment operation in the inspected store/HTTP contract. Logout removes Zalo session state, not the persistent identity mapping. Account unlink/recovery therefore has no supported lifecycle in this code surface.

### Residual risks and test coverage

- Most cryptographic/replay invariants have direct unit/integration coverage, including wrong signature/issuer/audience/purpose, wrong session digest, expired/overlong/future proof, identity mismatch/revocation, nonce replay, concurrent nonce race, issuer/verification session-revocation races, linked-login handoff race, account-switch revoke failure, duplicate Founder cookies, and remote logout failure.
- Zalo logout intentionally returns HTTP 200 with explicit `founderRevoked:false` when Founder Auth is unavailable, while still clearing the Founder cookie and deleting the Zalo session. This is not proof that the Founder session was revoked.
- Orphan cleanup on GET swallows remote revoke errors and clears the cookie unconditionally. There is no durable retry queue or operator-visible revocation reconciliation path in the inspected handler/store.
- If remote linked-login creates a Founder session but the response is lost or the client times out before receiving the token, Zalo cannot revoke that unknown token. The five-second request timeout bounds waiting but cannot make the cross-service operation atomic; the resulting session remains bounded by Founder session lifetime/idle policy unless independently revoked.
- The immutable one-to-one mapping has no unlink/reassignment path. This is a product/operations lifecycle gap, not evidence of a bypass of the current uniqueness constraint.
- No end-to-end tests were found for ambiguous remote linked-login response loss, durable retry/reconciliation of failed Founder revocation, or unlink/reassignment lifecycle because those workflows are absent.
- The inspected design/runbook describes the SQLite stores as single-host/local-filesystem components; this source audit does not establish actual deployment topology or prove the configured runtime uses the documented paths.
- No source changes authorized. No live services or production state were touched.


## 2026-12-15 — Zalo OAuth callback, session lifecycle and QR pairing audit

Read-only review of current `main` source and tests. No live Zalo request, service startup, local configuration, or production state was touched.

### Sources inspected

- `tools/zalo-auth-server/ZaloAuthenticationHttpHandler.ts` — blob `bc6367fb94484f5592c8c571433cb66b1cb2acce`.
- `tools/zalo-auth-server/ZaloAuthenticationHttpHandler.test.ts` — blob `3fae2497d23c97f75351c00ef13688e60fd226db`.
- `tools/zalo-auth-server/ZaloAuthenticationStore.ts` — blob `f84ec0501ffda13619d9e8bec6d2c9da4ed1ab09`.
- `tools/zalo-auth-server/ZaloAuthenticationStore.test.ts` — blob `bb1b26a1e5ed3df63d76c16ceb48af558fa582fd`.
- `tools/zalo-auth-server/ZaloOAuthService.ts` — blob `554b876acfce72753118a766bb1eff2d0d8705c7`.
- `tools/zalo-auth-server/ZaloPkce.ts` — blob `a7a6efdea6f981794968dd9ce658ebff175d543e`.
- `tools/zalo-auth-server/ZaloPkce.test.ts` — blob `8addd2ee04ad0af658511dfd5185ce7b0e505104`.
- `tools/zalo-auth-server/ZaloAuthenticationHostPolicy.ts` — blob `2bcc25beae705045d712a50f46a3151dd4f0b134`.
- `tools/zalo-auth-server/start.ts` — blob `44ba4c9289370903695a520c9fe61da22a7a2c7f`.
- `docs/integrations/ZALO_SOCIAL_LOGIN.md` — blob `607acbb2e3386c3d1dc9603204f566c58dfefa22`.

### OAuth state and PKCE

- OAuth state is 32 random bytes rendered as 64 lowercase hex characters. PKCE verifier is 43 uniformly selected alphanumeric characters; challenge is Base64URL(SHA-256(verifier)) without padding.
- Login stores state, encrypted verifier (AES-256-GCM), challenge, creation/expiry timestamps and optional QR pairing digest in persistent SQLite before redirecting. Verifier encryption key is derived from the Zalo App Secret Key via HKDF-SHA256. Pending state TTL is 10 minutes; pending row capacity is 1,000.
- OAuth state is bound to a host-prefixed HttpOnly/Secure/SameSite=Lax cookie. Callback requires exactly one state query parameter and exactly one matching OAuth cookie. Duplicate query/cookie values are rejected by unique-value parsing. Callback clears the OAuth cookie before validation and atomically consumes the pending state before exchanging the code; concurrent/replayed callback cannot reuse it.
- The callback accepts the standard provider response without an echoed PKCE challenge; it uses the verifier retained server-side. Authorization code is limited to 4,096 characters. Provider error query or missing/invalid code is rejected after state consumption.
- Exact HTTPS callback URL is configured and allowlisted; redirect URI parser rejects path/query/fragment deviations. Provider requests are fixed HTTPS endpoints, reject redirects, use no-store, and each have a 10-second abort timeout.
- Token response must be JSON and is capped at 16 KiB; profile response must be JSON and capped at 64 KiB. Streaming reads enforce limits even when Content-Length is absent. Access token is bounded to 16–8,192 characters, used only for the profile request, and not persisted or returned to browser. Profile ID and name are validated; name is truncated to 256 characters; only limited public profile fields are persisted.
- Tests cover random state/verifier format, callback state mismatch, one-time replay rejection, provider token-exchange failure without session issuance, cookie flags, expiry, restart persistence, encrypted-verifier wrong-key failure, and concurrent store consumption.

### Session issuance and account switching

- Successful callback creates a random 32-byte base64url browser token and persists only its SHA-256 digest plus limited profile and 12-hour expiry. Cookie is host-prefixed, HttpOnly, Secure, SameSite=Lax. Session retrieval checks expiry and deletes expired or malformed rows. Logout deletes the digest-backed row.
- When callback sees an existing Founder cookie, it validates the exact 64-character lowercase-hex form and requires configured Founder revocation; it awaits revocation before clearing old Founder cookie and creating the new Zalo session. Failure returns 502 and does not issue a new Zalo session. Tests verify revocation occurs before account-switch completion and failure blocks the switch.
- Callback wraps provider exchange, Founder revocation, and Zalo session persistence in a catch that returns 502. Provider exchange failure test confirms no Zalo session cookie is issued.
- Store persists pending OAuth state and sessions across process restarts and supports visibility/revocation across store instances. Provider tokens are deliberately discarded, so this slice provides sign-in/profile only and cannot call later Zalo APIs using a stored refresh token.

### QR pairing lifecycle

- Desktop creates a random pairing code and separate random desktop secret; only SHA-256 digests are stored. Pairing TTL is three minutes; capacity is 1,000 active rows. Pairing code is placed in the phone URL; desktop secret is held in an HttpOnly/Secure/SameSite=Strict cookie.
- Phone start validates the pairing code against an active pairing row, then creates its own one-time OAuth state/PKCE transaction bound to the pairing digest. Callback exchanges OAuth code and atomically changes that pairing from pending to paired with the limited profile; phone callback does not receive a Zalo session cookie.
- Desktop poll is bound to its secret digest. It checks status, revokes any prior Founder session before consuming a completed pairing, then atomically deletes the pairing row and returns its profile exactly once while issuing a new Zalo session. Tests cover wrong desktop secret, expiry, duplicate completion, one-time consume and concurrent poll race.
- If prior Founder revocation fails, desktop pairing remains paired and retryable. This differs from ordinary OAuth callback's failure behavior: the pending/paired QR state is retained for retry.
- QR pairing status endpoint has no handler-level rate-limit counter in the inspected route logic. Login and callback/start routes have service-wide fixed-window counters; QR status polling is not included in those counters. No focused test or documented edge-rate-limit rule for QR status polling was found.
- After successful pairing consume, handler creates the Zalo session. If session persistence fails after the pairing row was consumed, the QR pairing has already been deleted and cannot be consumed again; the outer handler returns 503, but no compensating pairing restoration exists. No injected test covers this failure ordering.
- Ordinary OAuth callback similarly consumes state before provider exchange and before session persistence. This is intentional one-time callback/replay protection; if provider exchange or later account/session work fails, the user must start a new OAuth flow. No retry of the consumed authorization code is supported.

### Residual risks / evidence limits

- Session persistence is a separate SQLite insert after callback's external provider exchange and (when applicable) remote Founder revocation. These operations cannot be atomic across provider, Founder service and local SQLite. Failure after Founder revocation but before Zalo session insert leaves the old Founder session revoked without a new Zalo session.
- QR desktop consume deletes the pairing row before session insertion; a persistence failure can strand the desktop flow and require a fresh pairing.
- QR status polling has no in-process rate limit in the inspected handler; any mitigation would need an explicitly reviewed edge limit or handler control. This audit does not establish deployed proxy policy.
- Callback/state and session store tests cover normal concurrency, replay, expiry and restart. No injected SQLite disk-full/commit failure tests were found for callback session insert or QR consume→session-create ordering.
- Provider fetch behavior is bounded by per-request 10-second abort signals and bounded response bodies. No tests were found for timeout, slow streaming body, oversized chunked provider response, malformed Content-Length, or provider redirect rejection.
- The OAuth verifier's persisted encryption depends on the same App Secret Key-derived HKDF key; rotation invalidates pending attempts, as documented. Existing sessions use token digests and are not encrypted with that key.
- No source changes authorized; no live services, external provider, proxy, or deployment configuration was exercised.


## 2026-12-15 — Zalo SQLite durability and recovery audit

Read-only source/test audit on `main`; no source changes, service starts, live DB access, backup operations, or deployment changes.

### Evidence reviewed

- `tools/zalo-auth-server/ZaloAuthenticationStore.ts` — blob `f84ec0501ffda13619d9e8bec6d2c9da4ed1ab09`.
- `tools/zalo-auth-server/ZaloAuthenticationStore.test.ts` — blob `bb1b26a1e5ed3df63d76c16ceb48af558fa582fd`.
- `tools/zalo-auth-server/start.ts` — blob `44ba4c9289370903695a520c9fe61da22a7a2c7f`.
- `tools/zalo-auth-server/ZaloOAuthService.ts` — blob `554b876acfce72753118a766bb1eff2d0d8705c7`.
- `tools/zalo-auth-server/ZaloAuthenticationHttpHandler.ts` — previously reviewed blob `bc6367fb94484f5592c8c571433cb66b1cb2acce`; no change observed during this audit.
- Current handoff before append — blob `5547c1fde6523a2329950d7182262f0cd22d3961`.

### SQLite durability controls established by source

- `SqliteZaloAuthenticationStore` rejects blank and `:memory:` paths and requires a 32-byte encryption key.
- Constructor enables `journal_mode=WAL`, `busy_timeout=5000`, and `foreign_keys=ON`.
- Schema migrations are serialized by `BEGIN IMMEDIATE`, set `user_version` sequentially through v6, commit as one transaction, and attempt rollback on migration error. Databases newer than v6 are rejected.
- Durable tables cover pending OAuth authorizations, Zalo sessions, Founder step-up nonces, Founder-Zalo identity links, step-up failures/reservations, and QR pairings.
- Critical state transitions use explicit transactions: OAuth pending consumption, QR create/complete/consume, nonce consumption, identity linking, and step-up reservation/completion/failure recording.
- Session insertion and session deletion are single SQLite statements (autocommit), not part of a larger transaction.
- WAL/SHM files may be created beside the database. Startup creates/chmods the parent directory to 0700 and applies Windows ACL restriction; it applies file restriction to the main DB and any sidecars already present at startup.
- The App Secret Key is used as HKDF input to derive the PKCE verifier encryption key. AES-256-GCM encrypts only the persisted PKCE verifier. Session/profile JSON, pairing profile JSON, and identity-link metadata are not application-level encrypted by this store.
- Provider access tokens are discarded by the OAuth client and are not persisted.

### Test coverage established

- Tests cover two store instances sharing one DB, one-time OAuth state/nonce consumption, session/link persistence across close/reopen, schema initialization from an unversioned DB and migration from v1 to v6, newer-schema rejection, wrong PKCE encryption key fail-closed behavior, QR expiry/one-time consumption, and step-up rate-limit persistence/concurrency.
- Tests use temporary local SQLite files and normal close/reopen. They do not simulate power loss, process termination during commit, disk-full, I/O errors, lock contention timeout, failed rollback, corrupted WAL/SHM, filesystem failure, or backup restore.

### Findings and residual risks

- No explicit `PRAGMA synchronous` policy or explicit WAL checkpoint policy was found in the reviewed store. The source therefore does not establish an application-managed checkpoint/backup/restore procedure or the deployed durability mode beyond SQLite's configured WAL behavior.
- No backup, online-backup, integrity-check, restore, or encryption-key rotation workflow is implemented in this store. The audit did not inspect or establish external operational backup procedures.
- Profile and session metadata plus Founder-Zalo mapping data remain plaintext at the SQLite application layer; filesystem ACLs are the only reviewed at-rest access control for those records. PKCE verifier encryption is key-dependent; changing the App Secret Key-derived HKDF key makes existing pending verifier ciphertext unreadable. Existing sessions use token digests and are not encrypted with that key.
- `consumeQrPairingForDesktop()` deletes the paired row and commits before parsing and validating `profile_json`. A malformed persisted profile can therefore be irreversibly consumed and return null; there is no compensating restoration path.
- Most transaction catch blocks call `ROLLBACK` directly; a rollback failure can escape and mask the original operation error. `consumeQrPairingForDesktop()` instead catches and returns null, but still has no recovery if deletion committed before profile validation.
- Startup restricts sidecar ACLs only when those sidecar files already exist. Parent-directory restrictions are also applied to protect subsequently created sidecars. Actual Windows ACL inheritance and runtime filesystem behavior were not tested.
- Shutdown calls `store.close()` before `identities?.close()` in one callback without per-resource error isolation; a store close exception can prevent identity registry close.
- No source changes authorized; no live service, production database, filesystem fault, backup, or restore was exercised.

### Recommended next scoped audit

Inspect the Zalo startup/shutdown and filesystem-permission implementation plus existing operational documentation for database path ownership, ACL inheritance, WAL sidecar handling, backup/restore, and key-rotation procedures. Keep the work read-only; do not create or copy production database files.


## 2026-12-15 — Zalo startup/shutdown, ACL and operational recovery audit

Read-only review on `main`. No PowerShell, Windows ACL mutation, service start/stop, production filesystem access, backup, or restore was performed.

### Evidence reviewed

- `tools/zalo-auth-server/SqliteStoragePermissions.ts` — blob `1959d4534fed39234149ddcf3ddb5dd4fb3ef943`.
- `tools/zalo-auth-server/SqliteStoragePermissions.test.ts` — blob `3ade18f244b4c7e09d41a12a84a8ff86c8484e26`.
- `tools/zalo-auth-server/start.ts` — blob `44ba4c9289370903695a520c9fe61da22a7a2c7f`.
- `docs/integrations/ZALO_FOUNDER_STEP_UP_OPERATIONS_RUNBOOK.md` — blob `7299fc581515b8b7dc001160b266e2049a40928c`.
- `docs/integrations/ZALO_SOCIAL_LOGIN.md` — blob `607acbb2e3386c3d1dc9603204f566c58dfefa22`.
- Current handoff before append — blob `bcfda244ca3fcaec94935bbf3d7f48e7693378d8`.

### ACL and filesystem behavior established by source

- On Windows, `restrictWindowsSqliteAcl` obtains the current process SID with `whoami.exe`; it then invokes `icacls /reset`, `/inheritance:r`, and `/grant:r`. Directory grants use `(OI)(CI)F`; file grants use `F`. The explicit allow-list is service SID, SYSTEM, and local Administrators.
- The helper fails closed when the target does not exist or the service SID cannot be parsed. `execFileSync` command failures propagate. On non-Windows platforms the helper is a no-op.
- Unit tests mock the command runner and assert argument sequences. They do not run `icacls`, verify resulting NTFS ACLs, test inheritance on a real volume, or exercise a restricted service account.
- Zalo startup creates the immediate DB parent directory if absent, chmods it to 0700, and invokes Windows directory ACL restriction before opening the Zalo store. It opens the store, chmods the main DB to 0600, then restricts the main DB file ACL. It applies file ACL restriction to `-wal` and `-shm` only if they already exist at that point.
- Directory inheritance is intended to protect future sidecars. Actual inherited ACLs and sidecar creation behavior were not verified on Windows.
- For a custom DB path, startup restricts the immediate parent directory, not every ancestor or the containing volume. The source does not validate the complete ancestor chain or explicitly reject reparse points/symlinked paths in the Zalo startup path.
- POSIX chmod semantics do not establish Windows ACL state. On Windows, the actual access boundary depends on successful `icacls` operations and the filesystem's behavior.

### Startup/shutdown and documentation findings

- The SQLite store is opened before optional Founder identity registry initialization and before main DB file/sidecar ACL hardening completes. There is no encompassing startup rollback/finally that closes already-opened handles if a later initialization or ACL operation throws. Startup failure after store open can therefore leave handles until process termination.
- Shutdown waits for `server.close` callback, then calls `store.close()` followed by `identities?.close()`. The calls are not individually guarded; if store close throws, identity registry close is skipped. No injected close-failure test was found for this Zalo shutdown path.
- Runbook states Windows ACLs must be explicitly configured and says the application does not replace Windows ACL administration, while source actively resets and applies ACLs with `icacls` for the Zalo DB directory, main file, and existing sidecars. This is a documentation mismatch: operator responsibility remains for ancestors/volume, service identity setup, policy validation, and real ACL verification, but the source does attempt ACL mutation itself.
- Runbook and Social Login guide do document local-filesystem-only deployment, no SMB/NFS or multi-host sharing, persistent path, WAL/SHM protection, backup with clean stop or SQLite-consistent online backup, matching App Secret Key preservation, schema backup before upgrade, no automated backup/restore, and key rotation consequences.
- Changing the Zalo App Secret Key changes the HKDF-derived PKCE encryption key; pre-rotation pending OAuth verifier ciphertext cannot be decrypted. Existing Zalo sessions are keyed by token digest and are not encrypted with this key. The docs state users can retry pending OAuth login after rotation.
- Founder runbook requires coordinated rotation of the distinct Founder step-up signing and service keys, updating both services in a controlled maintenance window and verifying a new exchange. This is operational guidance, not an executed/verified procedure.
- The runbook says cleanly stop services before offline DB maintenance and wait for process exit. No automated backup/restore or key-rotation workflow is present in the inspected Zalo source.

### Residual risks / boundaries

- ACL unit tests establish intended command arguments only, not effective permissions. Windows ACL inheritance, service SID identity, admin/SYSTEM access, and WAL/SHM protection remain runtime/deployment UNKNOWN.
- If ACL hardening fails after the SQLite store is opened, the startup process has no local cleanup path for that handle. No service listener is reached in that failure path, but resource cleanup is not guaranteed before process exit.
- A custom path beneath a broadly accessible ancestor may retain exposure through ancestor traversal or alternate access paths; immediate-parent ACL hardening alone does not prove whole-volume isolation.
- No evidence in this audit establishes a production data root, deployed service identity, actual ACLs, backup schedule, restore test, key escrow, or key rotation execution.
- No source changes authorized; no live service or filesystem state was changed.

### Recommended next scoped audit

Inspect Zalo service bootstrap/process-supervision integration and the exact Windows launch environment for service identity, environment/secret injection, working directory, restart/stop behavior, and whether the documented operational sequence is enforced or only advisory. Read-only only; do not start or stop services or inspect secret values.


## 2026-12-15 — Zalo bootstrap and process-supervision audit

Read-only review of tracked source/docs on `main`; no bootstrap, service, process, SCM, task, or network endpoint was executed.

### Evidence reviewed

- `tools/zalo-auth-server/start.ts` — blob `44ba4c9289370903695a520c9fe61da22a7a2c7f`.
- `tools/environment-bootstrap/bootstrap.mjs` — blob `05f3ff3e0c7ae25ed51ea283daa073362037f85a`.
- `package.json` — blob `0ed325bafd628e3783327f2100bcb6fec73da83e`.
- `docs/WINDOWS_SERVICE_ADAPTER_AUDIT.md` — blob `1151e92cedb433c7725a3978567f979ae1aa2615`.
- `docs/WINDOWS_SERVICE_HEALTH_CONTRACT.md` — blob `ca48bf475c511f0583b3404feb150003f17ea78b`.
- `tools/zalo-auth-server/health.integration.test.ts` — blob `76f787b52305e6c10b48deac4636ec39ef603044`.
- Current handoff before append — blob `80ffbe728087f72eb14857349cdcc99be57bcd81`.

### Startup and configuration facts

- Package script `zalo:auth-server` runs `tsx tools/zalo-auth-server/start.ts` directly. There is no dedicated Zalo Windows service wrapper script in the reviewed package scripts.
- The development bootstrap supports `start`, `check`, and `preview`. `check` validates local configuration and Founder preflight without starting services or changing files.
- When Zalo config is present, bootstrap requires complete Founder Auth config and the Founder step-up issuer URL; it refuses Zalo-only login startup. In start/preview modes it starts Founder Auth first, waits for its TCP port, then starts Zalo Auth and waits for its TCP port.
- Bootstrap's Zalo configuration inventory does not include `MYSTICOS_ZALO_AUTH_DB_PATH` or `MYSTICOS_ZALO_AUTH_PORT` in its required variable list; it validates those when supplied and otherwise uses the service defaults.
- Zalo entry point reads secrets/config from `process.env`, validates local formats, fixes the bind host to loopback, and defaults the DB path to `resolve(process.cwd(), "data", "zalo-auth", "auth.sqlite")`. A supervisor must therefore set a deliberate working directory or supply a persistent absolute DB path.
- Bootstrap starts child Node processes with `cwd: root`, `env: process.env`, and inherited stdio. The complete parent environment is inherited; no dedicated secret-manager fetch, per-service environment allow-list, or environment scrubbing layer is implemented in this bootstrap.
- The service itself logs only listener host, port, callback origin, and allowed-origin count in its startup message. This source-level observation does not establish what an external supervisor or host logging system records.

### Process lifecycle and supervision facts

- Bootstrap tracks child processes in memory. An unexpected child `exit` sets the parent exit code and invokes `stopChildren()` for remaining children.
- `stopChildren()` iterates children in reverse start order and calls `child.kill()`; SIGINT/SIGTERM handlers invoke the same function.
- Bootstrap has no explicit child-exit wait/timeout/escalation protocol in `stopChildren()`, no Windows Job Object assignment, no detached process-group policy, no SCM integration, and no restart/backoff loop in the reviewed source.
- Bootstrap waits for a TCP connection to the configured port (up to 10 seconds) before proceeding. That is a listener check, not the Zalo HTTP readiness contract and not process identity verification.
- Zalo entry point registers SIGINT/SIGTERM handlers. Shutdown waits for `server.close` callback, then calls `store.close()` and `identities?.close()`; there is no per-resource exception isolation or forced-shutdown deadline in this callback.
- `docs/WINDOWS_SERVICE_ADAPTER_AUDIT.md` explicitly records WinSW/Caddy versions/checksums, service identities, NTFS ACLs, startup dependencies, restart policy, log rotation, and rollback as unimplemented. No service installer or SCM activation is authorized.
- Health contract defines local live/ready probes; the health contract and staging manifest do not themselves install or supervise services. The foreground monitor is explicitly not a Windows service or boot-time scheduled task.

### Test and deployment evidence boundaries

- Zalo health integration test spawns the real entry point with synthetic config, temporary SQLite path, inherited environment plus test overrides, and a dynamically reserved loopback port. It checks fixed live/ready responses and an unknown route, then sends SIGTERM during cleanup.
- This test establishes a synthetic child-process startup/HTTP path only. It does not establish SCM installation, service SID behavior, service account isolation, environment secrecy, restart policy, Job Object behavior, forced parent termination, production secret injection, or deployed DB working directory.
- The operations audit's staging inventory and readiness reports are source/config metadata checks. They do not prove actual runtime process identity, actual SCM registration, environment parity, or production readiness.
- No evidence reviewed establishes an installed Zalo Windows service, its service account, a scheduled task, a production supervisor, an actual persistent DB path, or a runtime restart/stop policy.

### Risks and constraints

- Running `npm run mysticos:bootstrap` with complete Founder/Zalo configuration is an active start operation; it was not invoked. Do not use it as a read-only diagnostic.
- Inheriting the full bootstrap environment broadens the set of variables visible to every child process. Production supervision should use a deliberately scoped service environment and protected secret delivery, not the developer bootstrap environment.
- TCP-port availability/wait checks do not prove application readiness or ownership of the responding listener. Existing manifest health checks separately document endpoint-identity limitations.
- The bootstrap's parent/child shutdown logic is development orchestration, not a proven Windows process-tree containment mechanism. No Job Object or SCM recovery behavior is established.
- No source changes authorized; no services, tasks, processes, SCM entries, secrets, or machine configuration were inspected or modified.

### Recommended next scoped audit

Review the Windows Operations Manager installer/adapter design and staging manifest against the actual Zalo entry point: exact executable/arguments, service identity, working directory, environment variable allow-list, dependencies, stop timeout, process-tree containment, restart policy, logs, and rollback. Confirm whether an installer exists or the design is still documentation-only. Keep the audit read-only; do not install or start anything.


## 2026-12-15 — Windows Operations Manager / Zalo service-adapter implementation audit

Read-only source and documentation review on `main`. No PowerShell entry point, readiness report, inventory, service, installer, SCM operation, process, or host configuration was executed or inspected.

### Evidence reviewed

- `docs/WINDOWS_11_OPERATIONS_MANAGER_DESIGN.md` — blob `6fde26b07980efb720948c597e21457bbd755077`.
- `docs/WINDOWS_SERVICE_ADAPTER_AUDIT.md` — blob `1151e92cedb433c7725a3978567f979ae1aa2615`.
- `config/windows-services.manifest.json` — blob `262607d33452045f53626d8cac70703f8b5380ab`.
- `scripts/mysticos-ops.ps1` — blob `874bf787dc0efef60f73cafe8136ed51a7157a97`.
- `scripts/validate-windows-service-manifest.mjs` — source-aware validator reviewed; its current blob is recorded in repository history, not used as deployment evidence.
- `scripts/report-windows-service-readiness.mjs` — readiness evaluator reviewed; its current blob is recorded in repository history, not used as deployment evidence.
- `tools/ops/windows-service-manifest.test.ts` — blob `9b105cdf0a98f7ecdd7af79ac73564f45c29bfef`.
- `tools/ops/windows-service-readiness.test.ts` — blob `5b909f8a7f0322b5649e60c72a2c300d8f2b2eeb`.
- `package.json` — blob `0ed325bafd628e3783327f2100bcb6fec73da83e`.
- Current handoff before append — blob `03fedaec995212ab08a4f8a20ee781768be224c5`.

### Implementation status

- Operations Manager design explicitly labels itself target architecture / implementation plan, not production enablement approval. It proposes SCM-managed services and a reviewed WinSW wrapper for Node entry points.
- The design's `mysticos:ops:install/start/stop/restart/update/recover` commands are target contracts, not existing commands. It explicitly states they must not be interpreted as implemented.
- The staging manifest is explicitly `staging-inventory-not-installable`; `installAuthorized=false` and `productionActivationAuthorized=false`. It reserves seven service IDs, including `MysticOS-ZaloAuth`, but does not contain executable wrapper definitions, service account names/SIDs, install arguments, recovery actions, stop timeouts, log paths/rotation policy, or rollback actions.
- Zalo manifest metadata records Node entry point `tools/zalo-auth-server/start.ts`, package script `zalo:auth-server`, loopback default `127.0.0.1:5179`, declared environment-variable NAMES only, data-root references, conditional Founder Auth dependency, and fixed health contract. It does not supply runtime values or an environment allow-list for a service wrapper.
- The only package script for Zalo startup is the direct `tsx` entry point. The reviewed package scripts expose read-only operations checks/inventory/health/monitor/readiness/manifest validation, not an installer or SCM lifecycle implementation.
- `scripts/mysticos-ops.ps1` ValidateSet contains only Check, Status, Health, Inventory, NodeInventory, ProbeLoopbackHealth and Monitor. The source comments and implementations state these are read-only; no install/start/stop/restart/update/recovery action exists.
- The operations script's status/inventory functions read SCM metadata and process/listener metadata; they do not configure SCM or adopt standalone Node processes. Monitor only repeats read-only health probes and never restarts or signals services.
- Manifest validator cross-checks source entry points, package scripts, environment-variable names, listener defaults, dependencies, data roots and health response schemas. It is a source/manifest consistency validator, not a service-adapter validator or deployment engine.
- Readiness evaluator and tests keep all seven services BLOCKED while staging authorization is false. A source-level PASS for entry point/listener/health metadata does not pass secure runtime provisioning or authorize service activation.

### Zalo adapter field-by-field result

| Requested field | Evidence status |
|---|---|
| Executable / arguments | Node runtime + TS entry point + npm script are identified. Exact production wrapper executable/arguments are not implemented. |
| Service identity | Dedicated non-interactive least-privilege identity is a design requirement only; no actual account/SID is selected. |
| Working directory | Zalo DB default is relative to process working directory; production absolute path is required in manifest. No production service working directory is implemented. |
| Environment allow-list | Manifest records variable names, not an enforced per-service allow-list. No environment filtering or secret-manager adapter exists in reviewed manager code. |
| Dependencies | Zalo's Founder Auth dependency is conditional in manifest/source; no SCM dependency registration/start-order adapter is implemented. |
| Stop timeout / escalation | No service wrapper stop timeout, graceful-stop deadline, or escalation policy is implemented. Application shutdown has its own server-close path, but manager-level timeout is absent. |
| Process-tree containment | No WinSW wrapper configuration, Windows Job Object integration, or SCM-hosted process-tree behavior is implemented in the reviewed code. |
| Restart policy | Automatic/delayed start and bounded recovery actions are target design only; no SCM failure actions/backoff are configured. |
| Logging | Bounded, rotated, redacted service logs are a target requirement; no service wrapper stdout/stderr/log rotation configuration is implemented. |
| Rollback | Release/service rollback is target design only; no installer/update transaction or rollback adapter exists. |

### Test coverage and limits

- Manifest tests verify seven reserved service IDs, staging-only policy, source/manifest consistency, loopback binding, names-only environment metadata, and unset supervisor timing fields.
- Readiness tests verify all seven services remain BLOCKED, reject authorization-policy mutation, and distinguish source-level gates from secure runtime provisioning.
- These tests validate metadata and policy logic. They do not execute WinSW, install/remove services, validate service accounts/ACLs, test real environment injection, prove SCM dependency ordering, simulate stop timeout/process-tree termination, test restart actions, rotate logs, or execute rollback.
- The design explicitly calls for future installer idempotency, startup order, crash recovery, port conflict, stop timeout, missing/partial secret and unknown-route tests. Those are not evidence that such adapters currently exist.

### Conclusion / release boundary

The installer/adapter is **documentation-only / not implemented**. The current code is a read-only Operations Manager foundation (host preflight, SCM status/inventory, process/listener observation, loopback health monitoring, manifest validation, and activation readiness reporting). It is not capable of installing or supervising Zalo Auth as a Windows service.

No source or configuration change was authorized. No services were installed, started, stopped, reconfigured, or contacted; no secrets, local process state, SCM registration, ACLs, or host environment were inspected.

### Recommended next scoped audit

Review the source-backed Zalo manifest and environment contract for completeness and least-privilege separation: compare every Zalo/Founder variable consumed by the entry point with manifest declarations, identify shared Founder secrets/data paths Zalo actually needs, and determine whether the manifest's source-scanning validator accurately captures conditional configuration and production path requirements. Keep it read-only; do not read secret values or runtime environments.


## 2026-12-15 — Zalo environment contract and manifest-validator completeness audit

Read-only review of source and tracked configuration on `main`. No runtime environment, secret value, credential file, database, local machine, or service was inspected.

### Evidence reviewed

- `tools/zalo-auth-server/start.ts` — blob `44ba4c9289370903695a520c9fe61da22a7a2c7f`.
- `tools/zalo-auth-server/ZaloAuthenticationHostPolicy.ts` — blob `2bcc25beae705045d712a50f46a3151dd4f0b134`.
- `tools/founder-auth-server/start.ts` — blob `12ac2b372360f3de34c68ffb6e0ac4f3bd88834d`.
- `tools/environment-bootstrap/bootstrap.mjs` — blob `05f3ff3e0c7ae25ed51ea283daa073362037f85a`.
- `config/windows-services.manifest.json` — blob `262607d33452045f53626d8cac70703f8b5380ab`.
- `scripts/validate-windows-service-manifest.mjs` — blob `0a666d9a07ea87b48d395ca427d2dca12631a287`.
- `tools/ops/windows-service-manifest.test.ts` — blob `9b105cdf0a98f7ecdd7af79ac73564f45c29bfef`.
- `scripts/report-windows-service-readiness.mjs` — blob `ef131fb97d58d286aa27bcdbdbe1c2afb75a6da1`.
- `tools/ops/windows-service-readiness.test.ts` — blob `5b909f8a7f0322b5649e60c72a2c300d8f2b2eeb`.
- Current handoff before append — blob `568359cd7a2bce8be1df06103aecaa42c7133935`.

### Zalo entry-point environment contract

The Zalo entry point directly consumes these 11 variables, and the manifest declares the same 11 names for the audited Zalo source perimeter:

- Provider/runtime: `MYSTICOS_ZALO_APP_ID`, `MYSTICOS_ZALO_APP_SECRET_KEY`, `MYSTICOS_ZALO_REDIRECT_URI`, `MYSTICOS_ZALO_AUTH_ALLOWED_ORIGINS`, `MYSTICOS_ZALO_AUTH_TRUSTED_PROXY_ADDRESSES`, `MYSTICOS_ZALO_AUTH_PORT`, `MYSTICOS_ZALO_AUTH_DB_PATH`.
- Conditional Founder integration: `MYSTICOS_FOUNDER_IDENTITY_REGISTRY_DB_PATH`, `MYSTICOS_FOUNDER_STEP_UP_SIGNING_KEY`, `MYSTICOS_FOUNDER_STEP_UP_SERVICE_KEY`, `MYSTICOS_FOUNDER_STEP_UP_ISSUER_URL`.

No direct Zalo entry-point read of Founder credential file, Founder session DB, Founder step-up nonce DB, Founder Auth allowed origins, Founder Auth trusted proxy list, or Founder Auth port was found. Those are Founder Auth service configuration, not Zalo process inputs. Zalo's own durable nonce implementation is backed by the Zalo store; Founder Auth's separate service nonce DB is used by Founder Auth.

### Conditional Founder integration and shared resources

- Zalo enables its step-up integration if any one of signing key, service key, or issuer URL is truthy. Once enabled, it requires an absolute Founder identity registry DB path, both canonical base64url keys (at least 32 decoded bytes, distinct), and an exact allowed issuer URL. This is all-or-nothing fail-closed initialization.
- The Founder identity registry SQLite is the actual shared data resource: Zalo opens it directly for identity lookup and Founder Auth opens the same configured registry for its own identity operations. The two services therefore require a consistent path and compatible filesystem permissions/locking.
- Zalo needs the Founder step-up signing key to verify proofs and the Founder service key to authenticate requests to Founder Auth. Founder Auth consumes the same corresponding key material for proof signing and authenticated service-request verification. These are shared trust secrets and must be delivered to both processes without exposing them in command lines or broad inherited environments.
- Zalo does not need Founder credential/session DB paths or Founder nonce DB path. Founder Auth itself needs the credential file, identity registry DB, session DB, both step-up keys and nonce DB when step-up is enabled.
- The development bootstrap requires complete Founder Auth configuration whenever Zalo config is present and additionally requires `MYSTICOS_FOUNDER_STEP_UP_ISSUER_URL`. The standalone Zalo package script does not enforce that bootstrap coupling; Zalo's own entry point can run without the optional step-up integration if none of its three step-up settings is supplied. These are distinct launch paths and should not be conflated in a production service contract.
- Bootstrap's Founder variable list omits `MYSTICOS_FOUNDER_AUTH_PORT` (it defaults to 5176) and does not include `MYSTICOS_FOUNDER_STEP_UP_ISSUER_URL` in the main Founder list; the latter is checked separately when Zalo is configured. The manifest's Founder source scan does include the port variable because it is referenced by the audited source.

### Manifest-validator coverage and concrete gaps

- The validator scans only each service's explicitly listed `sourceFiles`, extracts every token matching `MYSTICOS_[A-Z0-9_]+`, and requires exact set equality with `environmentVariableNames`. This catches omitted or extra literal variable-name tokens in those files, but it is lexical token scanning, not data-flow analysis and not transitive import/call-graph discovery.
- The validator checks that each declared data-root path variable is in the service's environment-name set. It does not validate `productionAbsolutePathRequired`, `defaultIsRelativeToProcessWorkingDirectory`, `conditional`, path type, path normalization, or whether the source enforces the declared path policy.
- Concrete mismatch: Zalo manifest marks `MYSTICOS_ZALO_AUTH_DB_PATH` with `productionAbsolutePathRequired: true`, but `start.ts` accepts any non-empty trimmed value and passes it to SQLite without checking `isAbsolute`. Only the fallback path built with `resolve(process.cwd(), ...)` is guaranteed absolute. Therefore the manifest's production absolute-path requirement is descriptive, not enforced by the entry point or validator.
- The validator does not inspect semantic conditions around environment reads. It cannot establish that the three Zalo step-up variables form one atomic configuration group, that Founder Auth's two keys/nonce DB form another group, or that Zalo's conditional dependency on Founder Auth matches the launch mode.
- Dependency validation checks only that referenced service IDs exist and are not self-references. It does not verify that a conditional dependency's `when` expression corresponds to actual source conditions or bootstrap behavior.
- Existing manifest tests cover literal undeclared/missing variable names, port drift, source-file declaration, malformed data-root shape, and staging authorization. They do not test conditional environment groups, semantic dependency matching, or absolute-path policy enforcement.
- Readiness evaluator deliberately keeps secure runtime provisioning BLOCKED, but it does not add these missing semantic validations. A manifest PASS must not be interpreted as proof of production path policy or complete runtime environment isolation.

### Conclusion / boundary

The Zalo variable-name inventory is accurate for the reviewed entry point/source files. Founder credential/session/nonce paths are correctly absent from the Zalo process contract; the shared Founder identity registry and two cross-service step-up keys are the essential shared resources when linked authentication is enabled.

The material discrepancy is the Zalo DB path: the manifest declares production absolute-path necessity, but the service accepts a relative override. The validator currently checks names and metadata shape, not that requirement. Conditional dependency and key-group semantics are also documentary rather than machine-validated.

No source/config changes authorized. No secrets or runtime values were read; no service, database, process, or machine state was touched.

### Recommended next scoped audit

Inspect the Founder identity registry sharing contract and SQLite concurrency/permission assumptions across the Founder and Zalo processes: constructor/open modes, migration/version ownership, WAL/SHM sidecars, close behavior, and tests using two independent registry instances against one DB. Determine whether both services can safely share the same production registry file under separate service identities. Read-only source/tests/docs only; do not open any live DB or change ACLs.


## 2026-12-15 — Founder identity registry cross-service SQLite sharing audit

Read-only review of current main source, tests, and integration documentation. No live database, Windows ACL, service account, process, or host state was inspected. No secrets were read.

### Evidence reviewed

- tools/founder-auth-server/SqliteFounderIdentityRegistry.ts — blob 717553e3964b33cecb5b69393a316c29165b9407.
- tools/founder-auth-server/SqliteFounderIdentityRegistry.test.ts — blob a525fbcd278df1bb857cd64d52e1b5c94f3e76bc.
- tools/founder-auth-server/start.ts — blob 12ac2b372360f3de34c68ffb6e0ac4f3bd88834d.
- tools/zalo-auth-server/start.ts — blob 44ba4c9289370903695a520c9fe61da22a7a2c7f.
- tools/zalo-auth-server/SqliteStoragePermissions.ts — blob 1959d4534fed39234149ddcf3ddb5dd4fb3ef943.
- tools/zalo-auth-server/FounderZaloStepUp.process.integration.test.ts — blob 81d2e04522fe64d75e50d0f22ee666c59c3c3958.
- tools/zalo-auth-server/FounderZaloStepUp.process-worker.ts — blob 82a4a7b890cabee2ab74711d9a4fe3f4347b1815.
- tools/founder-auth-server/FounderIdentityRegistryOperator.ts — blob 7d0606109dfb422bdaf7d355ed0b202d95e7df62.
- docs/integrations/ZALO_ACCOUNT_LINKING_DESIGN.md — blob d69b18356fe53f1371dfba7df18ef5a9d8a6f8cd.
- Handoff before this append — blob cacb2dc783f24efbd0a3c21a68bc54c2aa118c6c.

### SQLite open mode, schema ownership, and transaction behavior

- Both production entry points construct the same SqliteFounderIdentityRegistry(databasePath). The constructor uses new DatabaseSync(databasePath) without a read-only option. The design document's statement that Zalo opens the registry "read-only" describes its intended resolver usage, not the actual SQLite connection mode.
- Every constructor sets journal_mode=WAL, synchronous=FULL, busy_timeout=5000, and foreign_keys=ON, then enters BEGIN IMMEDIATE to read PRAGMA user_version and initialize schema version 1 if version is 0. It rejects versions newer than 1. The migration is therefore run by whichever service/operator first opens an uninitialized DB; there is no separate migration executable or single designated migration owner in this class.
- Provision and revoke are explicit BEGIN IMMEDIATE transactions. Identity and audit rows are updated atomically; triggers enforce append-only audit and one-way revocation. Resolver reads verify the audit hash chain and fail closed on error.
- WAL and FULL synchronous mode are explicit. Busy timeout is 5 seconds. No explicit WAL checkpoint policy or backup coordination is defined in this registry implementation.
- The constructor validates an absolute persistent path and a real non-symlink immediate parent directory. On POSIX it requires a private directory/file and applies mode 0600 to the main DB and existing -wal/-shm files. On Windows these POSIX checks/chmods are skipped; this class does not apply Windows ACLs to the registry directory, main file, or sidecars.
- The Zalo startup's restrictWindowsSqliteAcl calls secure the Zalo authentication database directory/main DB/existing sidecars. They are not applied to the shared Founder identity registry. Founder Auth startup likewise constructs the registry without a Windows ACL-hardening call. The Zalo ACL helper grants full control to the current process SID, SYSTEM, and Administrators; it does not discover or grant a second service SID for a shared registry.
- Because both services open the registry read-write and set WAL mode, a deployment using distinct service identities needs a deliberate shared directory/file/sidecar ACL model. Granting only one service identity would not support both open paths; granting broad access would violate least privilege. The code reviewed does not implement or verify that shared ACL model.

### Independent-instance and process test coverage

- The registry unit test covers create/provision/revoke, immutable audit triggers, restart persistence, tamper detection, future schema rejection, POSIX directory permissions, and idempotent close. It does not construct two independent registry instances concurrently against the same DB, test concurrent provision/revoke races, or inject busy/close failures.
- The separate-process integration test starts Founder and Zalo test workers as distinct OS processes. Both independently construct SqliteFounderIdentityRegistry against the same temporary local SQLite path; Founder is started first and Zalo second, then the step-up exchange is exercised. This is useful evidence that independent processes can open and use the same local DB in the test environment.
- That test does not run under distinct Windows service identities, does not validate Windows DACLs, does not deliberately overlap migration or registry writes, and does not simulate WAL/SHM access denial, lock timeout, process crash, or close failure. It is not proof of the intended production Windows service topology.
- The test worker's Founder and Zalo modes each close their registry handle after server shutdown. Production Founder and Zalo shutdown paths also close their respective registry handles after the HTTP server closes, but cleanup is sequential and not protected by per-resource finally/error isolation; an earlier close throwing can prevent later resources from closing.

### Conclusion and correction to the documented boundary

- SQLite's transaction locking and the separate-process test support same-host local-file use by multiple processes under the test's common OS identity. They do not establish safe operation under two distinct Windows service identities.
- The design document's "Zalo opens ... read-only" wording is not accurate for the current implementation's SQLite open mode or constructor side effects. Zalo's application path uses the resolver interface, but the shared class opens read-write, applies WAL pragmas, and may initialize schema. Its API also exposes provision/revoke methods, even though the Zalo step-up path does not call them.
- Production sharing under separate service identities remains NOT VERIFIED / BLOCKED until the deployment defines and validates directory, main DB, WAL, and SHM ACLs for both service identities and a controlled migration/provisioning owner. No ACL or source change is authorized by this audit.
- The registry is explicitly documented in source as single-host. Do not place it on SMB/NFS or infer multi-host safety.

No source/configuration changes, tests, service operations, live DB access, ACL inspection, or runtime verification were performed.

### Recommended next scoped audit

Review the registry provisioning/migration ownership and Windows service storage ACL contract against the actual service identities and installer design, once those identities and deployment artifacts are defined. Until then, keep shared-registry production readiness blocked; do not modify the DB ACL or migrate the registry.


## 2026-12-15 — Founder registry provisioning ownership and Windows service identity audit

Read-only source/docs/manifest inspection. No live service, Windows account/SID, ACL, filesystem, DB, secret, or process state was inspected. No provisioning or revocation command was executed.

### Evidence reviewed

- tools/founder-auth-server/FounderIdentityRegistryOperator.ts — blob 7d0606109dfb422bdaf7d355ed0b202d95e7df62.
- tools/founder-auth-server/provision-founder-identity.ts — blob 5b09628b578f54c649500e896ab8af50affecdc7.
- tools/founder-auth-server/revoke-founder-identity.ts — blob 0a1749a97823abcb06e914aeba91dbd46fea3268.
- tools/founder-auth-server/SqliteFounderIdentityRegistry.ts — blob 717553e3964b33cecb5b69393a316c29165b9407.
- tools/founder-auth-server/start.ts — blob 12ac2b372360f3de34c68ffb6e0ac4f3bd88834d.
- tools/zalo-auth-server/start.ts — blob 44ba4c9289370903695a520c9fe61da22a7a2c7f.
- tools/zalo-auth-server/SqliteStoragePermissions.ts — blob 1959d4534fed39234149ddcf3ddb5dd4fb3ef943.
- config/windows-services.manifest.json — blob 262607d33452045f53626d8cac70703f8b5380ab.
- docs/WINDOWS_11_OPERATIONS_MANAGER_DESIGN.md — blob 6fde26b07980efb720948c597e21457bbd755077.
- docs/WINDOWS_SERVICE_ADAPTER_AUDIT.md — blob 1151e92cedb433c7725a3978567f979ae1aa2615.
- tools/founder-auth-server/AUTH_SETUP_LOCAL.md — blob 9454fe8a4b7f9d21de8a555f9ac9d100d6cf5587.
- package.json — blob 0ed325bafd628e3783327f2100bcb6fec73da83e.
- Handoff before this append — blob e2feb7411b43692491a44fdee2313bc5c0c17f4a.

### Provisioning and revocation ownership

- Package scripts expose separate founder:identity:provision and founder:identity:revoke commands. Both reject command-line arguments and require local interactive TTY input, an identity ID, a reason/approval reference, and exact typed confirmation.
- The operator ID is derived from the current OS username via userInfo(). This records a username, not a verified Windows SID or an independently enforced operator role. Authorization to change the registry therefore depends on host/account access controls outside these scripts.
- Both commands call openOperatorIdentityRegistry(), which validates an absolute path and immediate parent directory, then constructs the same SqliteFounderIdentityRegistry used by Founder Auth and Zalo. It does not open a read-only connection. It closes the handle in a finally block after the operation.
- The registry constructor owns schema initialization/version enforcement as a side effect of every open. It executes WAL and synchronous pragmas and BEGIN IMMEDIATE even when invoked by an operator command or Zalo resolver. No separate migration-only command, migration identity, or deployment migration gate is present.
- Provision/revoke API transactions are atomic and append immutable hash-chained audit records. The API does not itself establish which Windows account is authorized; local TTY and current username are audit/operator metadata, while OS ACLs remain the actual access boundary.
- The documented local Auth setup wizard restricts its local development paths to the current user and SYSTEM. It is explicitly local-only and does not establish ACLs for two distinct production service identities.

### Windows service identity and ACL contract

- The staging service manifest identifies Founder Auth and optional Zalo Auth data roots, including the shared registry path, but contains no service account name, SID, service logon identity, ACL principal list, or shared-resource permission matrix.
- The Windows Operations Manager design says to use dedicated least-privilege service identities, not the interactive logged-in user, and to keep data roots separately ACL-controlled. It is a target design; the service adapter audit says service identities, NTFS ACLs, wrapper and installer remain unimplemented.
- The Zalo SQLite ACL helper resets ACLs, disables inheritance, and grants Full Control to the current process SID, SYSTEM, and local Administrators. It is applied to Zalo's own DB directory/main DB/existing sidecars, not the shared Founder registry. It has no parameter for an additional service SID or a shared ACL allow-list.
- Founder Auth startup does not call that ACL helper for the registry. Registry constructor's private mode/chmod checks apply only on POSIX; on Windows it does not configure or attest NTFS ACLs.
- Consequently, the code does not establish a Windows ACL that grants the Founder service, Zalo service, and separately authorized operator the minimum access they each require to the registry directory, main DB, WAL, and SHM. The actual service identities are not selected in the manifest or adapter artifacts.

### Ownership conclusion

- Current code effectively gives all three actors (Founder runtime, Zalo runtime, operator CLI) the same read-write SQLite class and schema-initialization behavior. The Zalo application path is resolver-only by convention, not read-only by connection or OS access.
- No single designated migration owner is enforced. Any of the three open paths can run schema initialization when version is zero; the operator CLI is also capable of causing that side effect.
- No safe production ACL matrix can be derived without the actual service identities/SIDs, installer/service wrapper configuration, and chosen data directory. Do not infer those identities from the interactive account or from a local development setup.
- Production shared-registry deployment remains BLOCKED. Do not create service accounts, alter ACLs, move the DB, or run provisioning/revocation as part of this audit.

### Recommended design boundary (not implemented or approved)

Before implementation, explicitly define three principals: (1) one controlled migration/provisioning operator identity, (2) Founder Auth runtime, and (3) Zalo Auth runtime. Prefer a dedicated migration/provisioning path and a resolver-only Zalo connection that does not run schema migrations or require registry write permission. Then specify and validate the NTFS directory/main DB/WAL/SHM ACLs for the actual SIDs, including how SQLite creates and accesses sidecars. Retain local NTFS only; no SMB/NFS or multi-host use. Add tests for the selected read-only connection contract and a Windows integration validation under the actual service identities before production approval.

No source/configuration changes, tests, provisioning/revocation, service installation, ACL changes, DB access, or runtime verification were performed.


## 2026-12-15 — Zalo read-only Founder registry resolver feasibility audit

Read-only review of current main, exact Node.js 24.18.0 API documentation, and SQLite WAL documentation. No source changes, tests, runtime, live DB, service identity, ACL, or sidecar inspection performed.

### Evidence reviewed

- tools/auth-contracts/FounderStepUpProof.ts — blob 6b20fa439bfdf0fe14bd714c16533b17be53ab44.
- tools/founder-auth-server/SqliteFounderIdentityRegistry.ts — blob 717553e3964b33cecb5b69393a316c29165b9407.
- tools/founder-auth-server/SqliteFounderIdentityRegistry.test.ts — blob a525fbcd278df1bb857cd64d52e1b5c94f3e76bc.
- tools/zalo-auth-server/start.ts — blob 44ba4c9289370903695a520c9fe61da22a7a2c7f.
- tools/zalo-auth-server/FounderStepUpProofAdapter.ts — blob aba71d7f7d55254c6500cf26283d88da59dc1988.
- tools/zalo-auth-server/FounderZaloStepUp.process.integration.test.ts — blob 81d2e04522fe64d75e50d0f22ee666c59c3c3958.
- package.json — blob 0ed325bafd628e3783327f2100bcb6fec73da83e.
- Handoff before this append — blob 199961241c69a7bb03b2dd75abcd7823c68a4282.
- Node.js v24.18.0 SQLite API documentation: https://nodejs.org/download/release/v24.18.0/docs/api/sqlite.html (DatabaseSync readOnly option).
- SQLite WAL documentation: https://www.sqlite.org/wal.html (read-only WAL requirements and same-host limitation).

### Resolver contract and dependency seam

- FounderStepUpIdentityResolver requires only resolve(identityId), returning identity ID/type/verified/active or null. It contains no write, migration, close, or SQLite-specific methods.
- FounderStepUpProofAdapter receives that interface by dependency injection and uses only resolve() after consuming the proof nonce. Therefore a distinct read-only resolver class can satisfy the existing contract without changing the proof adapter's API.
- Zalo startup currently imports and constructs SqliteFounderIdentityRegistry directly when step-up config is enabled, stores it only as the resolver dependency, and closes it during shutdown. The Zalo step-up path does not call provisionFounder or revokeFounder. Replacing this concrete dependency with a dedicated resolver is a narrow seam.
- Founder Auth and the operator CLI still need the existing writable registry implementation for credential checks and authorized provisioning/revocation.

### Node.js 24.18.0 capability

- The repository pins Node 24.18.x. The official v24.18.0 docs expose new DatabaseSync(path, { readOnly: true }); opening a missing DB fails and the default is read-write. This API is available in the pinned runtime; no Node upgrade is required for a genuine SQLite read-only connection.
- A read-only resolver should open an already-provisioned existing DB with readOnly true and a bounded busy timeout. It must not execute PRAGMA journal_mode=WAL, PRAGMA synchronous, BEGIN IMMEDIATE, CREATE TABLE/TRIGGER, or set user_version. It should validate the existing schema version and required schema objects using read-only queries, then expose only resolve() and close().
- Reuse the existing audit-chain verification semantics: resolver currently validates the full audit chain before trusting an identity. A new implementation must not weaken this integrity check. The full-chain scan on each resolve has potential cost, but optimizing it is a separate performance/security decision, not part of this scope.
- A closed or unreadable resolver must continue to fail closed through the adapter's existing catch behavior. The adapter consumes a one-time nonce before identity resolution, so transient resolver unavailability makes that proof unusable; callers must initiate a fresh proof rather than replaying it.

### WAL and Windows ACL constraint

- The registry DB is persisted in WAL mode by the writable constructor. SQLite documents read-only WAL access when both -wal and -shm already exist and are readable, or when the containing directory permits creating them, or when immutable mode is used.
- Immutable mode is not appropriate for this live authoritative registry because revocation/provisioning changes must be visible; an immutable reader would violate the live-state requirement.
- A strict least-privilege Zalo reader cannot rely on directory write permission to create missing sidecars. Its ACL design therefore needs read/traverse access to the main DB and existing WAL/SHM sidecars, plus a lifecycle guarantee that the writable Founder registry owner is active and has established/maintains the WAL sidecars whenever Zalo opens/reopens. SQLite normally removes WAL/SHM after the last connection closes cleanly; a read-only client may also leave sidecars behind on shutdown. Do not assume sidecars persist across service stop/start.
- The actual Windows SQLite VFS behavior, ACL inheritance, read-only shared-memory locking, startup/restart order, and service identity access have not been validated in this repository. A Windows integration test using the actual service identities and realistic clean/unclean shutdown cycles remains mandatory before production use.
- SQLite WAL is same-host only; this proposal does not permit SMB/NFS or multi-host use.

### Documentation mismatch and test gap

- ZALO_ACCOUNT_LINKING_DESIGN.md says Zalo opens the registry read-only, but current Zalo startup constructs the writable SqliteFounderIdentityRegistry. The prose describes intended usage, not current connection-level enforcement.
- Existing registry unit tests cover CRUD, audit integrity, persistence, schema refusal, POSIX permissions, and close behavior. They do not test a dedicated read-only resolver, write denial, missing DB/schema behavior, WAL sidecar absence/presence, or separate Windows service identities.
- Existing separate-process integration test proves Founder and Zalo workers independently open the same local registry under the test environment. It does not test read-only mode or distinct Windows service identities.

### Conclusion and bounded implementation plan

- A dedicated Zalo read-only resolver is technically feasible with the pinned Node 24.18.0 API and the existing interface. This is the preferred least-privilege direction; the current shared writable class should not remain the Zalo production dependency.
- This is not yet production-ready: WAL sidecar availability/ACL and service lifecycle coupling are unresolved. Keep shared-registry deployment BLOCKED until tested on Windows under the actual service identities.
- If implementation is separately authorized, keep scope to: add a read-only resolver with no schema mutation; switch only Zalo startup to it; add tests proving writes/migrations are impossible and identity revocation is observed; update the inaccurate design/runbook statements; then perform Windows integration validation. Do not change Founder Auth's writable registry or the schema in that change.

No source/config changes, tests, service operations, live DB/sidecar access, ACL inspection, or runtime verification were performed.


## 2026-12-15 — Read-only resolver implementation boundary and verification matrix

Follow-up read-only source review after the feasibility checkpoint. No code changes, tests, runtime, DB, ACL, or sidecar access.

### Exact resolver SQL and integrity dependency

- SqliteFounderIdentityRegistry.resolve() validates the requested identity ID, calls assertAuditChain(), then executes one parameterized SELECT against founder_identity_registry by identity_id, projecting identity_id, identity_type, status, verified. It returns only an ACTIVE, verified FOUNDER; all validation/SQLite/integrity errors return null.
- assertAuditChain() executes one SELECT over all founder_identity_audit rows ordered by sequence ASC and recomputes every event hash from event_id, identity_id, event_type, actor_id, reason, occurred_at_ms, and previous_hash. It requires each previous_hash to equal the preceding event_hash, starting with the zero genesis hash.
- Thus the minimum resolver query set is read-only PRAGMA user_version / sqlite_schema validation (if used), full audit-chain SELECT, and parameterized identity SELECT. No write statement is needed for resolve().
- The writable constructor, however, calls process.umask(), opens default read-write DatabaseSync, sets journal_mode=WAL and synchronous=FULL, sets busy_timeout and foreign_keys, starts BEGIN IMMEDIATE, reads user_version, and creates tables/index/triggers plus sets user_version when zero. It is not reusable as a read-only constructor without refactoring these side effects out.
- The resolver interface itself is already independent of SQLite and has only resolve(identityId). FounderStepUpProofAdapter is injected with this interface. Production Zalo startup and its shutdown currently type/store/close the concrete writable registry. The narrow production change point is Zalo startup dependency construction and concrete field typing, not the proof adapter or shared interface.
- Important test worker detail: FounderZaloStepUp.process-worker.ts currently creates one writable SqliteFounderIdentityRegistry before branching into founder/zalo modes. In Zalo mode it passes that writable instance to the verifier; in Founder mode it passes the same writable implementation to the issuer. The process integration test therefore currently proves two writable connections, not a read-only Zalo connection. The worker must be changed to construct the writable registry only for Founder mode and the read-only resolver only for Zalo mode when read-only behavior is tested.

### Bounded implementation and test matrix (not executed)

1. New resolver unit tests:
   - opens only an existing provisioned DB; missing DB must fail rather than create an empty database.
   - rejects schema version 0/uninitialized, unsupported future version, missing required table/index/schema objects, and malformed registry state without attempting migration.
   - active verified FOUNDER resolves; unknown, revoked, inactive, unverified, wrong type, malformed ID all fail closed.
   - valid full audit chain resolves; altered event fields/hash/order/previous_hash fail closed.
   - closed resolver returns null; close is idempotent; constructor failures close partial DB handles.
   - direct attempted write through an independently opened read-only DatabaseSync using the same path is denied by SQLite. This demonstrates the actual open flag rather than relying only on the resolver exposing no write methods.
2. Cross-connection integration tests:
   - provision using writable registry, close/reopen read-only resolver, resolve active identity.
   - revoke using writable Founder registry while read-only resolver remains open; subsequent resolve must return null without reopening, proving current state is observed under WAL.
   - repeat after clean close/reopen and after process restart; test expected behavior when WAL/SHM sidecars are absent or present.
   - Zalo process worker must use the read-only implementation; Founder worker remains writable. Verify separate OS processes and assert the read-only worker cannot write.
3. Windows deployment validation, separate from ordinary unit tests:
   - execute under actual Founder and Zalo service identities and configured NTFS ACLs.
   - cover missing sidecars, pre-existing sidecars, Founder startup/shutdown ordering, clean and unclean Founder termination, Zalo restart, and WAL read-only locking.
   - verify Zalo has no directory/DB/WAL/SHM write permission and still sees a newly committed revocation.
   - Until this passes, do not mark shared-registry production deployment ready.

### Scope guard and decision

- No schema change or new migration is required by the resolver itself.
- Do not move/rename registry data, modify ACLs, create a new service identity, alter Founder registry write behavior, change proof nonce ordering, or optimize audit-chain scanning in the resolver task.
- The current process integration worker must be refactored carefully: only its mode-specific registry construction should change; keep Founder issuer and nonce behavior unchanged.
- Recommended next authorized implementation is one narrow source change set: add dedicated read-only resolver; wire only production Zalo startup and Zalo test worker to it; add the tests above; correct the design document's read-only statement only after implementation. Windows service-identity/ACL validation remains a separate deployment gate and is not satisfied by unit tests.

No source/config changes, tests, service operations, production DB/sidecar access, ACL inspection, or runtime verification were performed.


## 2026-12-15 — Dedicated read-only Founder identity resolver implemented

Authorized implementation checkpoint. Changes were committed directly to `main`; no branch or PR was created.

### Source changes

- Added `tools/founder-auth-server/SqliteFounderIdentityReadOnlyResolver.ts` — blob `432437c40b2567efe29167eb1c06c0cc23981e35`.
  - Opens an existing absolute database path with `new DatabaseSync(path, { readOnly: true })`.
  - Sets connection-local `busy_timeout` and `query_only`; does not set journal mode/synchronous, begin a write transaction, create schema, or change `user_version`.
  - Requires schema version 1 and the expected tables, audit index, and immutability/revocation triggers.
  - Recomputes the complete audit hash chain on every resolve, then performs the parameterized identity SELECT. Invalid/missing/revoked/non-Founder/unverified identities and read/integrity failures resolve to null.
  - Exposes only `resolve()` and `close()`; no provision/revoke API.
- Updated `tools/zalo-auth-server/start.ts` — blob `790225c122dd1569c29d592e45349473552ad483`: optional Zalo step-up now constructs the read-only resolver. Founder Auth and operator CLI continue using the existing writable registry.
- Updated `tools/zalo-auth-server/FounderZaloStepUp.process-worker.ts` — blob `02a02b3610f26f236f8cf1964ae083f374e1c511`: mode-specific construction; Founder process remains writable and Zalo process uses the read-only resolver.
- Added `tools/founder-auth-server/SqliteFounderIdentityReadOnlyResolver.test.ts` — blob `840943a041781d628e9f6602fa02400f69d2e7a5`. Tests cover existing initialized DB, direct write denial, live revocation while reader stays open, audit tampering, uninitialized schema and future schema rejection.
- Updated `docs/integrations/ZALO_ACCOUNT_LINKING_DESIGN.md` — blob `2be52c5be0765a1899c2692b68ee9fa2df0aacb3` with the implemented resolver boundary and remaining deployment constraint.

### Scope preserved

- No schema/data migration; no change to Founder writable registry, identity/audit model, proof contract, nonce behavior, keys, service configuration, ACLs, service identities, or production database.
- No service was started. No production DB/WAL/SHM or Windows ACL was accessed.
- Tests, Prettier, ESLint, TypeScript, and build gates have **not** been run in this GitHub-only edit session. Do not report PASS.
- Windows production deployment remains BLOCKED pending validation of read-only WAL/SHM availability and permissions under the actual Founder/Zalo service identities, including clean/unclean stop and restart ordering. Zalo must not receive directory write access merely to create sidecars.

### Commit

- Implementation checkpoint commit: `0f983bdb745185e3ddd78289fe08f79401136e3c`.


## 2026-12-15 — Founder provisioning authorization audit checkpoint and pause

Read-only audit checkpoint covering stages 17.8.25.13–17.8.25.17 against GitHub `main`. This entry records source-level findings and the pause decision. It does not authorize provisioning, service activation, or implementation.

### Audit scope and evidence

- Founder approval contract — `docs/architecture/FOUNDER_PROVISIONING_APPROVAL_CONTRACT.md`, blob `592f973611cd8bbe75964429672ddfcfd0a86453`.
- Founder credential CLI — `tools/founder-auth-server/provision-founder.ts`, blob `e07e8867b4b6d46887efc1f02e700c7322aa1516`.
- Founder identity CLI — `tools/founder-auth-server/provision-founder-identity.ts`, blob `5b09628b578f54c649500e896ab8af50affecdc7`.
- Credential persistence — `tools/founder-auth-server/FileFounderCredentialStore.ts`, blob `f3225eefdb8febaf8f865346c7fd52b5391d5566`.
- Identity registry — `tools/founder-auth-server/SqliteFounderIdentityRegistry.ts`, blob `717553e3964b33cecb5b69393a316c29165b9407`.
- Founder command receipt — `src/core/founder/command/FounderCommandExecutionReceipt.ts`, blob `b1cce6dc9375965aea4c07758c89adc39ae6d3f1`.
- Founder command audit evidence — `src/core/founder/command/FounderCommandAuditEvidenceLayer.ts`, blob `710f83cfaad042100eb40f6d849cb79caed3f04f`.
- Existing credential store tests — `tools/founder-auth-server/FileFounderCredentialStore.test.ts`, blob `71e75987105f4bb93df47be1fe292362a1381907`.
- Existing identity registry tests — `tools/founder-auth-server/SqliteFounderIdentityRegistry.test.ts`, blob `a525fbcd278df1bb857cd64d52e1b5c94f3e76bc`.
- Provisioning policy tests — `tools/founder-auth-server/FounderProvisioningPolicy.test.ts`, blob `eb27adc29e76a49abc1626adc361ef918319d0d2`.
- Windows service manifest — `config/windows-services.manifest.json`, blob `262607d33452045f53626d8cac70703f8b5380ab`.
- Shared Notes strict JSON precedent — `cloud/shared-notes-sync/src/security/strictJson.ts`, blob `c3022edae86a53f341d61986d2069068fd385f0b`; JCS precedent — `cloud/shared-notes-sync/src/sync/pushPersistence.ts`, blob `1ca19de48950162c7b4246f8ee91ac472eba10a2`. These are a separate trust domain and are not Founder authorization components.

### Findings by stage

1. **17.8.25.13 — Trust anchor, custody, rotation and revocation:** The contract specifies an owner-controlled single-owner authority model and a future Founder-only asymmetric key ceremony. No Founder keypair, independently delivered/pinned public anchor, verified custody medium, authoritative revocation service, monotonic anchor-transition state, or lost-custody recovery authority was established by the repository evidence reviewed. The absence of a second approver is intentional under the recorded single-owner decision and is not treated as a defect.
2. **17.8.25.14 — Cryptographic profile and canonicalization:** The contract describes Ed25519/JCS as a candidate profile, not a frozen implemented protocol. Shared Notes has strict JSON and JCS code/tests, but its parser, canonicalization prefix, signing keys, and trust state are separate and must not be reused as Founder trust. No Founder envelope schema, byte-level verifier, domain-separation prefix, signature encoding contract, or Founder test vectors were found in the reviewed paths/searches.
3. **17.8.25.15 — Verification ordering and mutation boundary:** The credential CLI can call credential persistence after interactive input and local validation; the identity CLI can call the SQLite registry after local operator/ticket/confirmation input. The reviewed paths do not verify a signed Founder approval, trust anchor, revocation state, or durable one-time consumption before mutation. The credential file and identity registry remain separate mutation domains without a common authorization coordinator.
4. **17.8.25.16 — Adversarial test coverage:** Existing tests cover persistence properties such as create-once, concurrency, lock handling, SQLite audit integrity, and one-way identity revocation. They do not establish rejection of missing/invalid/replayed/expired/revoked approval, wrong subject/device/operation, or prove no filesystem/SQLite mutation occurs on authorization failure. No direct CLI tests were found at the conventional `provision-founder.test.ts` and `provision-founder-identity.test.ts` paths searched.
5. **17.8.25.17 — Security gate and release criteria:** The release criteria remain unsatisfied across authority binding, trust anchor, envelope/verifier, revocation freshness, durable consumption, mutation-boundary enforcement, cross-store recovery, independent outcome evidence, and production operations. The Windows service manifest remains `staging-inventory-not-installable`, with `installAuthorized: false` and `productionActivationAuthorized: false`.

### Consolidated disposition

**FOUNDER PROVISIONING: NOT AUTHORIZED. PRODUCTION ACTIVATION: NOT AUTHORIZED.**

- Keep both existing provisioning commands and all production activation paths unused pending a separately authorized remediation and review.
- Do not generate/import/rotate Founder keys, alter ACLs, service identities, credentials, identity rows, SQLite databases, backups, or runtime configuration as part of this audit checkpoint.
- Do not interpret local operator confirmation, ticket/reason text, preflight/readiness, persistence tests, Shared Notes cryptography, or release-provenance signing as Founder approval.
- Preserve existing credential and identity data. Any uncertain partial state remains `IN_DOUBT`; do not delete lock/temp/database artifacts or re-provision to force a clean state.
- Owner-selected single-owner governance remains the recorded decision; owner-to-key binding and custody are still unproven.

### Pause record

Work is paused at the end of stage 17.8.25.17. Stage 17.8.25.18 (production composition, service identity, and runtime activation boundary audit) is only the proposed next stage; it has not been performed. Resume only on an explicit instruction.

This checkpoint was a GitHub-source review and documentation update only. No application source/configuration changes, tests, Prettier, ESLint, TypeScript/build gates, provisioning/revocation commands, service operations, production DB access, ACL inspection, or runtime verification were performed. No CI workflow was triggered or checked.



## 2026-12-15 — Machine-transfer checkpoint: Windows service data roots and shared SQLite registry

This checkpoint records the completed read-only audit discussion through stages 17.8.25.96–17.8.25.97 and pauses work for a machine change. It is a source/documentation checkpoint only; it does not authorize provisioning, service installation, production activation, ACL changes, database operations, or implementation.

### Repository state at documentation update

- Repository: `nguyenhothanhtuan19101978-creator/MysticOS`.
- Target branch: `main`; no branch or pull request created.
- GitHub `main` immediately before this handoff update: `f57da38ddce260b40bc3ab98d7d3dcb3162beb4e`.
- The handoff file was fetched from `main` at blob `9cfb88fd61c83925260db65979673d2e367445d7`; this update is committed directly to `main`. Record the resulting commit SHA from the GitHub update response.
- No local checkout was inspected in this session. Do not assume either machine's working tree is clean, synchronized, or free of untracked files/backups.

### Stage 17.8.25.96 — Service data roots, secret delivery and NTFS ACL boundary

Read-only audit disposition:

- The Windows service manifest is an inventory, not an installable deployment contract. Service entries remain blocked; install and production activation authorization remain false.
- Local Founder Auth setup ACLs cover the interactive operator SID and SYSTEM. This is not per-service identity isolation.
- Zalo's SQLite ACL helper applies restrictive ACLs to its own database directory/database and existing sidecars, granting the current process SID, SYSTEM and local Administrators. It does not establish the required access contract for the shared Founder identity registry.
- Founder credential/SQLite persistence checks do not establish equivalent Windows NTFS ACL enforcement under a dedicated Founder service identity.
- Production secrets are named through environment-variable contracts; a protected, service-specific secret-delivery mechanism was not established by the reviewed evidence. Do not record or expose secret values in this handoff.
- SQLite WAL/SHM, backup, log and restore-file permissions under actual service identities remain unverified.
- Zalo's configured database path has a contract gap: the manifest expects an absolute production path, but the reviewed startup path trims and passes the override without independently enforcing absolute-path semantics. The fallback is resolved from `process.cwd()`; do not assume the runtime path is the manifest's intended data root.
- No Windows ACL was inspected or changed, and no service/process was started.

**Disposition:** data-root inventory and some application-level permission helpers exist; service-SID isolation, shared-registry ACL, WAL/SHM and backup/log ACLs, protected secret delivery, and actual production path resolution remain NOT VERIFIED or NOT IMPLEMENTED. Deployment remains BLOCKED.

### Stage 17.8.25.97 — SQLite ownership, migration and shared-registry lifecycle

Read-only source-audit disposition:

- Founder Auth remains the writable owner of the Founder identity registry. Its writable registry implementation owns schema initialization/migration behavior.
- Zalo step-up now uses the dedicated `SqliteFounderIdentityReadOnlyResolver` recorded in the preceding implementation checkpoint. It opens an existing database read-only, validates schema objects/version, verifies the audit chain and resolves only active, verified Founder identities. It has no provision/revoke API.
- Founder Auth and the operator CLI retain the writable registry implementation for their respective authorized mutation paths. Therefore there is one schema implementation/owner boundary, but not a single writer process: Founder Auth and the operator CLI are both intended writer entry points.
- Zalo's resolver must not create or migrate the registry. Do not grant Zalo directory write access solely to create WAL/SHM sidecars.
- Read-only WAL access depends on sidecar availability and SQLite/Windows VFS behavior. The source-level resolver and tests do not prove that a restricted Windows service SID can read a live WAL database through clean/unclean Founder shutdown and Zalo restart cycles.
- The bootstrap source orders Founder Auth before Zalo when the optional linked step-up configuration is enabled. This is not evidence of a Windows SCM dependency or of actual installed-service startup ordering.
- The runbook describes coordinated SQLite-aware backup or clean-shutdown copying and key rotation after nonce rollback. No automated backup, restore drill, or production ACL evidence was established.
- Source-level tests cover read-only write denial/live revocation and process-separated step-up behavior; no tests were executed as part of this handoff update. Do not report fresh PASS from this audit.

**Disposition:** connection-level read-only separation is implemented in source; Windows service-identity/WAL/SHM behavior, SCM ordering, coordinated backup/restore, and production concurrent-revocation behavior remain NOT VERIFIED. Shared-registry production deployment remains BLOCKED.

### Consolidated security and deployment boundary

- Founder provisioning: **NOT AUTHORIZED**.
- Production activation / Windows service installation: **NOT AUTHORIZED**.
- Shared Founder registry deployment under separate Windows service identities: **BLOCKED**.
- Do not generate/import/rotate Founder keys; provision/revoke identities; alter credentials, databases, backups, ACLs, service identities, secrets, ports, proxy topology, or runtime configuration.
- Preserve all existing local modifications, untracked files, backups, lock/temp files and databases. Never use destructive synchronization or blanket staging.
- Do not infer local machine state from GitHub state or from the other machine.

### First actions after moving to the next machine

1. Locate the actual MysticOS checkout; do not assume a drive letter or path.
2. Before fetching, pulling, switching, or editing, inspect the local branch, HEAD, remote-tracking SHA and full working tree. Preserve every modified/untracked/ignored artifact and backup. Do not use reset, clean, stash, restore, or force operations.
3. Read this handoff and the current `docs/MYSTICOS_DEVELOPMENT_PROTOCOL.md` from GitHub `main`; compare them with the local checkout without overwriting local work.
4. Fetch only after local state has been recorded. Reconcile divergence deliberately; fast-forward only when safe. Keep all work on `main`.
5. Resume with **17.8.25.98 — Windows service identity isolation and ACL contract**, read-only first. Verify service manifest IDs, actual service account/SID configuration evidence, and exact per-path ACL declarations. Distinguish source/script intent from actual Windows ACL evidence. Do not install services or change ACLs.
6. Only after that source audit, define the required Windows integration evidence for Founder writer + Zalo read-only reader: main DB and WAL/SHM permissions, sidecar present/missing, clean/unclean shutdown, restart ordering, live revocation visibility, and proof that Zalo cannot write. Actual validation requires explicit authorization and the target Windows service identities.
7. Keep provisioning, service installation, production activation, and all live database/secret operations blocked unless separately authorized.

### Resume phrase

"Continue MysticOS from the 2026-12-15 Machine-transfer checkpoint in MYSTICOS_HANDOFF.md. First inspect and preserve the new machine's complete local working tree and branch state before synchronization. Stages 17.8.25.96–.97 are documented; resume read-only at 17.8.25.98, verifying Windows service identity and per-path ACL evidence. Do not provision, install services, activate production, or change ACLs/databases/secrets."

No source/configuration changes, local gate runs, tests, service operations, provisioning, database access, ACL inspection, or CI actions were performed for this handoff update.


## 2026-12-16 — Windows service identity and ACL audit checkpoint

Read-only continuity checkpoint for stages **17.8.25.98** and the next planned stage **17.8.25.99**. This records repository-source findings and owner-provided Machine 2 observations. It does not authorize provisioning, service installation, production activation, ACL changes, database operations, or implementation.

### Repository state

- Repository: `nguyenhothanhtuan19101978-creator/MysticOS`.
- Work remains directly on GitHub `main`; no branch or pull request was created.
- Latest `main` commit inspected before this documentation update: `02e94f630e6777665cddb228179f4401fe2041bc`.
- Handoff file blob before this update: `427aaa795b6e864b87d38749398555771e482af0`.
- This is a documentation-only update. No local checkout or local working tree was inspected; do not infer either machine's synchronization or cleanliness from this GitHub update.

### Stage 17.8.25.98 — Windows service identity isolation and ACL contract

#### Source-level findings reviewed on GitHub main

- `config/windows-services.manifest.json` (blob `262607d33452045f53626d8cac70703f8b5380ab`) remains `staging-inventory-not-installable`. It declares `installAuthorized: false` and `productionActivationAuthorized: false`; service identity/account/SID and per-service ACL declarations are absent.
- `scripts/mysticos-ops.ps1` (blob `874bf787dc0efef60f73cafe8136ed51a7157a97`) inspects service state, CIM state, PID and listeners, but does not inspect `Win32_Service.StartName` or verify the runtime service SID/account. Endpoint identity remains unverified.
- `scripts/validate-windows-service-manifest.mjs` (blob `0a666d9a07ea87b48d395ca427d2dca12631a287`) validates the staging manifest and its non-authorized policy, but does not validate service identity, service SID or NTFS ACLs.
- `scripts/mysticos-auth-setup.ps1` is a local-only setup path. It applies FullControl to the current interactive Windows user SID and SYSTEM on the Auth data directories (inherited by children); it does not provision a dedicated Founder or Zalo service identity or separate their ACLs.
- `docs/WINDOWS_11_OPERATIONS_MANAGER_DESIGN.md` describes dedicated non-interactive least-privilege service identities and secret separation as target architecture, not implemented or authorized deployment behavior. It is explicitly not production enablement approval.
- The readiness report marks secure runtime provisioning BLOCKED and explicitly does not inspect runtime values, secret files, data contents or ACLs; a separate secure provisioning review is required.

#### Owner-provided Machine 2 observations

- `MysticOS-FounderAuth`: `NOT_INSTALLED`.
- `MysticOS-ZaloAuth`: `NOT_INSTALLED`.
- Observed owners for `data\auth-local` and the inspected child directories are `BUSADMIN\PC`.
- The observed directory ACLs grant `NT AUTHORITY\SYSTEM` and `BUSADMIN\PC` FullControl, explicit/non-inherited at the directory roots.
- The inspected Founder nonce, identity registry and session SQLite database files, plus their existing `-wal` and `-shm` sidecars, inherit FullControl for SYSTEM and `BUSADMIN\PC`.
- No service account/SID ACE was observed. Since both services are not installed, runtime access under dedicated service identities cannot be tested or claimed.
- These are owner-supplied local observations, not independently re-read from the machine in this documentation update.

#### Consolidated disposition

**Stage 17.8.25.98: READ-ONLY AUDIT COMPLETE. PRODUCTION: BLOCKED.**

- Dedicated service identities/service SIDs are not established.
- Manifest identity declarations and identity/ACL validation are absent.
- Current local ACL evidence demonstrates interactive-user + SYSTEM access, not service isolation.
- SQLite DB/WAL/SHM ACLs do not establish a least-privilege Founder-writer/Zalo-reader deployment.
- Ops Manager and manifest validator do not verify actual runtime service identity.
- No service was installed or started; no ACL, database, secret or runtime configuration was changed.
- Do not infer Zalo read-only OS-level access from the application-level read-only resolver alone.

### Next stage — 17.8.25.99: service lifecycle and installation mechanism audit

Resume with a read-only source audit to distinguish implemented lifecycle commands from target architecture. Inspect the current `main` versions of:

1. `scripts/report-windows-service-readiness.mjs` — readiness gates and secure runtime provisioning status.
2. `package.json` — actual exposed `mysticos:ops:*` scripts; do not assume design-document command names exist.
3. `scripts/mysticos-ops.ps1` — actual command dispatch and whether install/start/stop operations exist or are intentionally absent.
4. Repository-wide references to `WinSW`, `New-Service`, `sc.exe create`, `StartName`, `SERVICE_SID_TYPE`, and `NT SERVICE\\` — classify evidence by implementation, tests, docs and target-only plans.
5. The remaining rollout sections of `docs/WINDOWS_11_OPERATIONS_MANAGER_DESIGN.md`.

Record exactly what is implemented, what is only proposed, and the prerequisites before a separate service-identity design can be considered. Do not install services, invoke SCM mutations, change ACLs, inspect/open production databases, expose secrets, or enable production. Do not treat documentation target commands as executable commands without source evidence.

### Resume phrase

"Continue MysticOS from the 2026-12-16 Windows service identity and ACL audit checkpoint in MYSTICOS_HANDOFF.md. Stage 17.8.25.98 is complete as a read-only audit; both Founder Auth and Zalo Auth are NOT_INSTALLED, and observed local Auth ACLs grant FullControl to BUSADMIN\\PC and SYSTEM. Production remains BLOCKED. Resume at 17.8.25.99 by auditing the actual readiness report, package scripts, operations command dispatch and service installation references on GitHub main. Do not install services or modify ACLs, databases, secrets or runtime configuration."

This checkpoint records audit findings only. No application source/configuration changes, tests, Prettier, ESLint, TypeScript/build gates, service operations, provisioning, database access or CI actions were performed for this update.


## 2026-12-16 — Service lifecycle and installation mechanism audit checkpoint

Read-only source audit for stage **17.8.25.99**, continuing the Windows service identity/ACL review. This is not installer approval and does not authorize SCM mutation, service installation, production activation, ACL changes, database operations or secret provisioning.

### Repository evidence reviewed on GitHub main

- `scripts/report-windows-service-readiness.mjs` — blob `ef131fb97d58d286aa27bcdbdbe1c2afb75a6da1`.
  - Readiness is metadata/source-only and explicitly reports `secureRuntimeProvisioning: BLOCKED`.
  - That gate intentionally does not inspect runtime values, secret files, data contents or ACLs; a separate secure provisioning review is required.
  - Every service remains blocked because activation authorization and secure runtime provisioning do not pass.
  - CLI output explicitly says no service is installed, started, stopped, signaled, contacted or reconfigured.
- `package.json` — blob `0ed325bafd628e3783327f2100bcb6fec73da83e`.
  - Implemented Operations Manager scripts include `mysticos:ops:check`, `:status`, `:health`, `:inventory`, `:monitor`, `:readiness`, `:manifest:check`, and read-only Caddy/route/static-release audits.
  - No `mysticos:ops:install`, `:start`, `:stop`, `:restart`, `:update`, or `:recover` package scripts exist.
- `scripts/mysticos-ops.ps1` — blob `874bf787dc0efef60f73cafe8136ed51a7157a97`.
  - `ValidateSet` exposes only `Check`, `Status`, `Health`, `Inventory`, `NodeInventory`, `ProbeLoopbackHealth`, and `Monitor`.
  - Implemented functions perform host preflight, SCM/process/listener inventory, explicit loopback health probes, manifest-driven health checks and foreground monitoring.
  - The monitor explicitly never starts, stops, restarts, signals or reconfigures services. It is not an installed Windows service or boot-time task.
  - SCM inspection reads service state/start mode but does not verify the configured service account/SID.
- `docs/WINDOWS_11_OPERATIONS_MANAGER_DESIGN.md` — blob `6fde26b07980efb720948c597e21457bbd755077`.
  - Install/start/stop/restart/status/health/logs/update/recover are documented as target command contracts, explicitly not claims that these commands exist.
  - It proposes SCM plus a pinned/reviewed wrapper such as WinSW, dedicated non-interactive least-privilege identities, exact ACLs, dependency ordering, bounded recovery and rollback. These remain target architecture.
- `docs/WINDOWS_SERVICE_ADAPTER_AUDIT.md` — blob `1151e92cedb433c7725a3978567f979ae1aa2615`.
  - Explicitly records WinSW/Caddy versions and checksums, service identities, NTFS ACLs, startup dependencies, restart policy, log rotation and rollback as unimplemented.
  - It permits only a future, separately approved elevated installer design with dry-run/plan output and rollback; do not invoke an installer during preflight.

### Repository search observations

- `WinSW` references are in the target design and service-adapter audit, not an implemented wrapper integration.
- `sc.exe` appears in target documentation describing possible Windows service operation.
- Searches for `New-Service`, `StartName`, and `SERVICE_SID_TYPE` returned no implementation matches in the repository search results.
- No evidence was found for a service account creation/configuration path, service SID configuration, or SCM installation/removal implementation.
- Search absence is supporting evidence only; the direct package script inventory and PowerShell action allowlist establish the implemented Operations Manager boundary.

### Consolidated disposition

**Stage 17.8.25.99: READ-ONLY AUDIT COMPLETE. SERVICE INSTALLATION MECHANISM: NOT IMPLEMENTED. PRODUCTION: BLOCKED.**

Implemented today:
- Host/runtime toolchain preflight.
- Reserved service ID SCM status and inventory.
- Process/listener observations.
- Explicit loopback health probes and manifest-driven health scans.
- Foreground read-only monitor.
- Source/manifest readiness report that remains blocked.

Not implemented:
- WinSW/Caddy artifact pinning and signature/checksum verification.
- SCM installer/uninstaller or lifecycle commands.
- Dedicated service account/service SID declaration and configuration.
- Per-service NTFS ACL application and verification.
- Service dependency/start ordering, recovery/restart policy, bounded stop/drain and rollback.
- Protected service-specific secret delivery.
- Installed background monitor/service and boot-time supervision.

No service lifecycle operation, installer, account, ACL or runtime change was performed. No local tests or gates were run in this source-audit stage; no CI workflow was triggered or checked.

### Next stage — 17.8.25.100: pre-installer dependency and evidence matrix

Before any installer design, map each of the seven reserved service IDs to: executable artifact and version/hash, entry point, fixed loopback bind/port, required and conditional dependencies, service-specific account/SID, data/secret paths and exact access modes, health/readiness contract, startup/shutdown order, recovery policy, logs, backup/restore and rollback evidence. Mark each item IMPLEMENTED, SOURCE-DECLARED, TARGET-ONLY, NOT IMPLEMENTED or NOT VERIFIED. Reconcile this matrix with the staging manifest and the existing adapter audit without inventing service identities or ACL grants.

This next stage remains read-only. Do not design or implement an installer, create service accounts, apply ACLs, invoke SCM mutations, install wrappers, provision secrets, start services, or enable production until the owner separately authorizes the corresponding work.

### Resume phrase

"Continue MysticOS from the 2026-12-16 service lifecycle audit checkpoint in MYSTICOS_HANDOFF.md. Stage 17.8.25.99 is complete: Operations Manager has read-only preflight/status/inventory/health/monitor/readiness commands only; install/start/stop/restart/update/recover and WinSW/SCM installation are not implemented. Production remains BLOCKED. Resume read-only at 17.8.25.100 to build the seven-service pre-installer dependency and evidence matrix. Do not install services or modify SCM, identities, ACLs, databases, secrets or runtime configuration."


## 2026-12-16 — Pre-installer dependency and evidence matrix checkpoint

Read-only source audit for stage **17.8.25.100**. This matrix reconciles the staging manifest, six Node entry points, package scripts, adapter audit and Operations Manager target design. It is not installer approval and does not authorize SCM changes, service installation, production activation, ACL changes, database operations or secret provisioning.

### Evidence baseline

- config/windows-services.manifest.json — blob 262607d33452045f53626d8cac70703f8b5380ab: seven reserved IDs; status staging-inventory-not-installable; loopbackOnly=true; installAuthorized=false; productionActivationAuthorized=false. Null values mean not established and must remain blocked.
- package.json — blob 0ed325bafd628e3783327f2100bcb6fec73da83e: six Node service entry scripts exist. No mysticos:ops:install/start/stop/restart/update/recover/logs lifecycle scripts are present. Existing Operations Manager commands remain read-only.
- docs/WINDOWS_SERVICE_ADAPTER_AUDIT.md — blob 1151e92cedb433c7725a3978567f979ae1aa2615: Caddy/WinSW pinning, checksums, service identities, NTFS ACLs, startup dependencies, restart policy, log rotation and rollback are explicitly unimplemented.
- docs/WINDOWS_11_OPERATIONS_MANAGER_DESIGN.md — blob 6fde26b07980efb720948c597e21457bbd755077: lifecycle, dependency ordering, identity/ACL, log and rollback requirements are target architecture only.
- Source-file Git blob SHAs below identify repository source snapshots, not built executable artifact hashes or release attestations.

### Seven-service matrix

| Service | Artifact / entry point / listener | Dependencies and data/secret boundary | Health, lifecycle, logs and recovery |
|---|---|---|---|
| MysticOS-Caddy | NOT VERIFIED — Caddy Windows binary version, checksum/signature, production config, entry point, canonical hostname, bind and port are not selected. Design mentions 80/443 only as target. | NOT VERIFIED — no required/conditional service dependencies or exact release/static-root/certificate/secret access contract established. Development Caddy-to-Vite profile must not be reused. | NOT IMPLEMENTED — health contract unsupported; no pinned artifact, wrapper, service identity, log rotation, restart policy or rollback. |
| MysticOS-FounderAuth | SOURCE-DECLARED — Node; tools/founder-auth-server/start.ts (blob b26eb9e64eecb1727cc51b2946683aec286d2328); package script founder:auth-server; fixed loopback host via FounderAuthenticationHostPolicy.ts; default port 5176, configurable by MYSTICOS_FOUNDER_AUTH_PORT. | No service dependency declared. Credential file MYSTICOS_FOUNDER_CREDENTIAL_FILE (secret; metadata/read path). Founder identity registry MYSTICOS_FOUNDER_IDENTITY_REGISTRY_DB_PATH (writable owner). Session DB MYSTICOS_FOUNDER_AUTH_SESSION_DB_PATH (read/write). Optional step-up nonce DB MYSTICOS_FOUNDER_STEP_UP_NONCE_DB_PATH (read/write); signing/service keys via environment. Registry/session/nonce paths are source-validated as absolute. Exact service-SID ACLs NOT VERIFIED. | IMPLEMENTED — /_ops/live and /_ops/ready with 2000 ms probe contract; Machine 2 synthetic HTTP test recorded 2/2 PASS (historical, not rerun here). Graceful SIGINT/SIGTERM cleanup in source. No approved startup order, SCM recovery policy, managed log sink/rotation, backup/restore drill or rollback. |
| MysticOS-ZaloAuth | SOURCE-DECLARED — Node; tools/zalo-auth-server/start.ts (blob 943a1f2798c8cb3203982d87b2c846af9bd08e4d); package script zalo:auth-server; fixed loopback host; default port 5179, configurable. | Optional service. Conditional Founder Auth link when step-up is configured; uses read-only Founder identity resolver. Zalo SQLite DB is read/write; configured MYSTICOS_ZALO_AUTH_DB_PATH is passed through, fallback resolves under process CWD. Manifest requires an absolute production path, but startup source does not independently enforce absolute-path semantics for the override — contract gap. Optional shared Founder registry is read-only at application layer. Zalo App ID/secret, redirect URI, step-up keys/issuer and trusted-proxy settings are environment inputs. Exact Windows service-SID/DB/WAL/SHM ACL contract NOT VERIFIED. | IMPLEMENTED — live/ready endpoints; Machine 2 focused HTTP test recorded 1/1 PASS (historical). Startup initializes SQLite and optional step-up; graceful SIGINT/SIGTERM cleanup exists. No production provider verification, SCM dependency ordering, service recovery, managed log rotation, backup/restore drill or rollback. |
| MysticOS-RealityVerifier | SOURCE-DECLARED — Node; tools/reality-proof-verifier/start.ts (blob de10ad238a09740f110ebd8ca117da27bbc59ce0); package script reality-proof:verifier; host defaults to 127.0.0.1 and source rejects non-loopback; default port 5174, configurable. | No service dependency declared. Non-secret nonce SQLite path; private signing key and access token supplied via environment. Target URL/allowed hosts are trust/configuration inputs. Nonce DB requires runtime persistence; exact service identity and ACLs NOT VERIFIED. | IMPLEMENTED — live/ready endpoints, 2000 ms probe. Adapter audit records actual-entry-point synthetic child-process integration in Machine 2 verification. Graceful close on SIGINT/SIGTERM. Trust/baseline approval remains external. No SCM ordering/recovery, managed logs/rotation, backup/restore drill or rollback. |
| MysticOS-CouncilBridge | SOURCE-DECLARED — Node; tools/reality-proof-council-bridge/start.ts (blob 32980fb84a1841a6e6c9b03be9346f9499c3dde3); package script reality-proof:council-bridge; loopback-only host; default port 5175, configurable. | No required dependency. Conditional remote verifier exchange when MYSTICOS_REALITY_VERIFIER_URL is configured. Expected fingerprint, public key, access token, target URL and allowed origins supplied via environment. No local data root declared. Exact service identity/secret ACLs NOT VERIFIED. | IMPLEMENTED — live/ready endpoints; Machine 2 synthetic-config HTTP integration is recorded in manifest/audit. Graceful server close on SIGINT/SIGTERM. No explicit startup ordering, SCM recovery, managed log rotation, backup/restore or rollback. |
| MysticOS-ExcelEncryption | SOURCE-DECLARED — Node; tools/excel-encryption-server/start.mjs (blob dd0a8406ba98fc9e6d6dd4be50a86e1f212e8fe3); package script excel-encryption:start; fixed 127.0.0.1; default port 5178 is configurable and not an approved production port. | No service dependency or persistent data root declared. Service token (32+ chars) and trusted proxy addresses are required environment inputs. Workbook payload is processed in memory under source limits. Exact service-SID secret access NOT VERIFIED. | IMPLEMENTED — shared live/ready routes; 2000 ms manifest probe. Bounded HTTP settings and timed connection close on SIGINT/SIGTERM. No SCM recovery, managed logs/rotation, backup/restore or rollback. |
| MysticOS-ExcelCsdl | SOURCE-DECLARED — Node; tools/excel-csdl-server/start.ts (blob 846e1f2665eb27e9b86f8394a73d11ee6291cbe4); package script excel-csdl:start; fixed 127.0.0.1; default port 5177 is configurable and not an approved production port. | No service dependency. Workbook path MYSTICOS_EXCEL_CSDL_FILE is resolved to an absolute path and opened before listen; worksheet alias defaults to CSDL. Workbook access should be read-only for service deployment but exact file/parent ACL is NOT VERIFIED. Service token and trusted proxy addresses are required environment inputs. | IMPLEMENTED — shared live/ready routes; readiness includes workbook/worksheet initialization; Machine 2 synthetic-workbook HTTP test recorded 1/1 PASS (historical). Bounded server and graceful timed close. No SCM recovery, managed logs/rotation, backup/restore drill or rollback. |

### Cross-cutting evidence classification

- IMPLEMENTED: six Node entry points, source-level loopback listeners, local health handlers and service-specific startup validation; several Machine 2 focused HTTP tests are recorded in the manifest/adapter audit. These facts do not prove installation, production readiness or current runtime health.
- SOURCE-DECLARED: six Node package scripts, entry points, environment-variable names, default ports and conditional application-level dependencies.
- TARGET-ONLY: Windows SCM plus pinned WinSW wrapper, Caddy production deployment, service account strategy, per-service ACL matrix, ordered start/stop, bounded automatic recovery, managed/redacted log collection and rotation, coordinated backup/restore, release rollback.
- NOT IMPLEMENTED: service installer/uninstaller and lifecycle commands; wrapper integration; Caddy artifact pin/checksum; service identity/SID provisioning; service-specific ACL application/verification; SCM dependency/recovery configuration; managed log rotation; automated service backup/restore and rollback mechanism.
- NOT VERIFIED: built artifact versions/hashes/signatures, actual installed service state on the current Machine 2 session, runtime service identities, exact NTFS permissions, secret delivery, DB WAL/SHM access under service SIDs, production ingress/routes, and recovery/restore behavior.
- Service order: manifest declares only two conditional relationships: Zalo Auth → Founder Auth when Founder step-up is configured; Council Bridge → Reality Verifier when verifier URL is configured. These are application-level conditional links, not SCM dependencies. Founder-before-Zalo exists in development bootstrap documentation only. No production SCM startup/shutdown order is implemented.
- Logging: reviewed entry points emit selected startup/shutdown messages to process console; no shared Windows service log destination, retention, rotation or complete redaction contract is established.
- Backup/restore: design requires SQLite-aware online backup or cleanly stopped service copies and isolated restore testing. No automated backup/restore drill or service-specific backup ACL evidence is established.
- Artifact hashes: Git blob SHAs are source identifiers only. No pinned Caddy/WinSW binaries or verified production artifact digests are recorded. Node package scripts invoke source through tsx/Node; no service release bundle hash is declared here.
- Machine context: the user confirmed the session moved to Machine 2 at its beginning. This audit used GitHub main only; it did not inspect the new machine's local checkout, SCM, files, processes, ACLs or databases. Do not infer local runtime state from repository evidence.

### Stage disposition

**Stage 17.8.25.100: READ-ONLY MATRIX COMPLETE. INSTALLER PREREQUISITES NOT SATISFIED. PRODUCTION: BLOCKED.**

No source/configuration implementation, local machine inspection, tests/gates, service operations, provisioning, ACL/database/secret changes, or CI actions were performed. The matrix is documentation-only and records unknowns as unknowns.

### Next stage — 17.8.25.101

Read-only reconcile the seven-service matrix against the source-aware manifest validator, package lock/runtime dependency evidence, and service-specific data/secret access implementations. Resolve only evidence gaps that can be established from tracked source. Verify all six entrypoint blob SHAs, package/runtime version evidence, exact DB/workbook access modes, and whether any existing logging/backup code is service-operational rather than application-local. Do not design or implement an installer, infer service identities/ACLs, or perform machine/runtime operations.

### Resume phrase

"Continue MysticOS from the 2026-12-16 Machine 2 session. Stage 17.8.25.100 is complete: the seven-service pre-installer dependency/evidence matrix is recorded in MYSTICOS_HANDOFF.md. Six Node entry points are source-declared; Caddy artifact/configuration is unresolved. Service lifecycle, identities/SIDs, ACL enforcement, SCM ordering/recovery, managed logs, backup/restore and rollback remain unimplemented or unverified. Production remains BLOCKED. Resume read-only at 17.8.25.101 against GitHub main; do not assume local checkout state or perform service/runtime/provisioning changes."


## 2026-12-16 — Service source/runtime and data-access reconciliation checkpoint

Read-only source audit for stage **17.8.25.101**, continuing on the Machine 2 session. This checkpoint reconciles the stage 17.8.25.100 matrix with the committed source-aware manifest validator, root package metadata/lockfile, six Node entry points, SQLite/workbook implementations, and existing operational guidance. No local Machine 2 runtime or service state was inspected.

### Evidence baseline

- scripts/validate-windows-service-manifest.mjs — blob 0a666d9a07ea87b48d395ca427d2dca12631a287.
- config/windows-services.manifest.json — blob 262607d33452045f53626d8cac70703f8b5380ab.
- package.json — blob 0ed325bafd628e3783327f2100bcb6fec73da83e.
- package-lock.json — blob a358482e7d73c21d17a90319809e88a88522042c.
- Six entry-point source blobs:
  - Founder Auth tools/founder-auth-server/start.ts: b26eb9e64eecb1727cc51b2946683aec286d2328.
  - Zalo Auth tools/zalo-auth-server/start.ts: 943a1f2798c8cb3203982d87b2c846af9bd08e4d.
  - Reality Verifier tools/reality-proof-verifier/start.ts: de10ad238a09740f110ebd8ca117da27bbc59ce0.
  - Council Bridge tools/reality-proof-council-bridge/start.ts: 32980fb84a1841a6e6c9b03be9346f9499c3dde3.
  - Excel Encryption tools/excel-encryption-server/start.mjs: dd0a8406ba98fc9e6d6dd4be50a86e1f212e8fe3.
  - Excel CSDL tools/excel-csdl-server/start.ts: 846e1f2665eb27e9b86f8394a73d11ee6291cbe4.
- Data implementation sources:
  - tools/zalo-auth-server/ZaloAuthenticationStore.ts: f84ec0501ffda13619d9e8bec6d2c9da4ed1ab09.
  - src/core/bicanh/evidence/verification/SqliteRealityProofNonceStore.ts: 6f213ea8e5056807885f6a0e02b07f63a7aa795f.
  - tools/excel-csdl-server/CsdlWorkbookReader.ts: ee8d9020b833c0fbb15bf7d70e60b07c0140c7e0.

### Validator scope and limits

The source-aware validator:
- Preserves the seven exact reserved service IDs and the non-installable staging policy (loopbackOnly, names-only environment metadata, install authorization false, production activation false).
- Verifies entry-point repository paths exist, entry points appear in each service's audited sourceFiles, package script names exist, and environment-variable names match exactly between manifest declarations and the selected source text.
- Cross-checks bind host/default port and their declared environment-variable names against source text; checks data-root entries reference declared environment-variable names; checks dependency IDs and fixed health response schemas.
- Emits warnings for unsupported Caddy health and unset timeout/startup-grace/failure-threshold values, while a structurally valid manifest remains explicitly non-installable.

It does **not** prove built artifact identity/hash/signature, installed service state, service account/SID, NTFS ACLs, actual file/DB access under a service identity, package/runtime presence on Machine 2, secret delivery, production trust, logging retention, backup/restore, SCM ordering or recovery. It is a source consistency validator, not an installer-readiness or runtime-security validator.

### Runtime and package evidence

- Root package.json declares Node 24.18.x and npm 11.16.x; these are supported engine ranges, not proof of the versions installed on the current Machine 2.
- Root lockfile is lockfileVersion 3. Locked versions include tsx 4.23.1, exceljs 4.4.0, typescript 5.9.2, and vitest 4.1.10. The six service scripts run five TypeScript entry points through tsx and Excel Encryption through Node directly.
- The six source files and package scripts are verified on GitHub main. Their Git blob SHAs identify source text only, not built executable artifacts or deployment release hashes.
- No separately committed, service-specific lockfile/artifact bundle was established for Excel Encryption in the reviewed tracked paths. No Caddy or WinSW artifact pin/hash/signature is established.

### Data and secret access reconciliation

- **Founder Auth:** source constructs a file-backed credential store, a writable SQLite identity registry, a writable SQLite session store, and optional writable step-up nonce SQLite store. Registry/session/nonce paths are required to be absolute. This is application-level access behavior; service SID and NTFS grants remain NOT VERIFIED.
- **Zalo Auth:** source opens its SQLite store read/write, configures WAL, 5-second busy timeout and foreign keys, and performs schema migrations/transactions. It creates/restricts the parent directory and applies the Windows SQLite ACL helper to directory, DB and existing WAL/SHM sidecars. The configured DB path is accepted as supplied; fallback is process-CWD-relative. The manifest's absolute production path expectation is therefore not independently enforced by this entry point. No explicit PRAGMA synchronous or service-managed WAL checkpoint/backup workflow is established by this store. The main DB, WAL/SHM, encryption key and App Secret operational relationship must be protected together.
- **Reality Verifier:** source uses a persistent SQLite nonce store, configured WAL and 5-second busy timeout; it closes the store on shutdown. No service-specific identity/ACL, explicit synchronous/checkpoint policy or automated backup/restore path is established.
- **Council Bridge:** source declares no local persistent data root. Its optional verifier URL creates a conditional remote application dependency, not an SCM dependency. Secrets/configuration are environment inputs; service-specific secret ACLs are NOT VERIFIED.
- **Excel Encryption:** request workbook bytes are processed in memory under source limits; no persistent workbook/data root is declared. Service token and trusted-proxy values are environment inputs. No service-specific secret delivery/ACL is established.
- **Excel CSDL:** source resolves an absolute workbook path and CsdlWorkbookReader loads it using ExcelJS workbook.xlsx.readFile, caches the workbook in process and reads worksheet data. No workbook write path is present in the reviewed reader. Application behavior is read-oriented, but Windows file/parent ACLs and runtime service access are NOT VERIFIED.
- **Caddy:** remains NOT VERIFIED; no production artifact/configuration or exact certificate/static-root access boundary.

### Logging, backup and recovery evidence

- The six entry points use selected console.info / console.error startup or shutdown messages. Reality Verifier explicitly avoids logging target query strings, keys, tokens and nonce values. This is process-console output only; no service-specific Windows log destination, retention, rotation, centralized redaction guarantee or operational log access policy is implemented by these entry points.
- Existing Zalo documentation describes manual SQLite-consistent backup/restore: stop cleanly or use SQLite-aware online backup; copying only the main DB during WAL operation can omit committed WAL data; protect the DB and matching App Secret Key together. It explicitly says no automated backup/restore workflow is included.
- Existing Founder/Zalo step-up runbook calls for coordinated backup of registry, nonce DBs, Zalo DB and credential file, encrypted backups, and restricted access. This is an operational requirement, not proof of an implemented automation or a tested restore drill.
- No service-specific automated backup/restore, integrity-check schedule, restore verification, retention policy, recovery point/objective, SCM recovery policy or release rollback implementation was found in the reviewed source evidence. The Operations Manager design's SQLite-aware backup and rollback statements remain TARGET-ONLY.

### Reconciled disposition

- **IMPLEMENTED:** source-aware structural/source consistency validation; six Node entry points and package scripts; local SQLite/workbook initialization and access behavior; selected console startup/shutdown messages; graceful SIGINT/SIGTERM cleanup in the reviewed entry points.
- **SOURCE-DECLARED:** Node/npm engine ranges; lockfile-pinned root dependencies; application-level conditional links; service-specific environment variable names, default loopback ports and data-root references.
- **TARGET-ONLY:** service identities/SIDs and ACL matrix, SCM install/lifecycle/order/recovery, protected secret delivery, Windows log collection/rotation, coordinated automated backup/restore, restore drills and release rollback.
- **NOT IMPLEMENTED:** service installer/wrapper integration, per-service identity/ACL provisioning, service-managed logs/rotation, automated service backup/restore and SCM recovery/rollback.
- **NOT VERIFIED:** current Machine 2 installed Node/npm versions and service state, built artifact hashes/signatures, actual runtime service identity and ACLs, effective access to DB/WAL/SHM/workbook/secrets under service identities, external logging/backup systems and production restore behavior.

**Stage 17.8.25.101: READ-ONLY SOURCE RECONCILIATION COMPLETE. SERVICE INSTALLER PREREQUISITES REMAIN UNSATISFIED. PRODUCTION: BLOCKED.**

No local machine inspection, tests/gates, service operations, SCM changes, provisioning, ACL/database/secret changes, source implementation or CI actions were performed.

### Next stage — 17.8.25.102

Read-only review the remaining operational contracts that can be evidenced from tracked source: health/readiness semantics versus actual dependency checks, graceful shutdown bounds, process output/redaction boundaries, and documented manual backup/restore prerequisites. Identify gaps between manifest claims, source behavior and operational docs; do not convert target-only requirements into implementation claims. No local Machine 2 runtime inspection or provisioning.

### Resume phrase

"Continue MysticOS from the 2026-12-16 Machine 2 session. Stage 17.8.25.101 is complete: source-aware validator scope/limits, Node/npm engine ranges, root lockfile versions, all six entry-point blob SHAs, SQLite/workbook access modes, console-only logging and manual-only backup guidance are recorded in MYSTICOS_HANDOFF.md. Validator does not establish service identities/ACLs, runtime state, artifacts, logging retention, backup/restore or SCM recovery. Production remains BLOCKED. Resume read-only at 17.8.25.102 on GitHub main; do not inspect local Machine 2 runtime or perform provisioning/service operations."


## 2026-12-16 — Health, shutdown, logging and recovery-contract audit

Read-only source/documentation audit for stage **17.8.25.102**, continuing on Machine 2. Evidence was fetched from GitHub main only. No local checkout, process, SCM, database, ACL, service or external provider was inspected or contacted.

### Evidence baseline

- tools/service-health/LocalServiceHealth.ts — blob fb6fe8f1fa0f4fb1447dea0a609f4df6884246a7.
- tools/auth-contracts/shutdownHttpServer.ts — blob dffd3410b39dadd43f46b814c3796f5956c906b6.
- tools/auth-contracts/shutdownHttpServer.test.ts — blob 303ed1a10419d84c64657110f2d07bcc3277e522.
- tools/service-health/LocalServiceHealth.test.ts — blob 3044994e0289f5665a6d16bdd8a3577f5c7574e7.
- tools/excel-csdl-server/CsdlHttpServer.ts — blob 7cdf1f5a6324d26fdc223076dcb1ee5e5b39f7c2.
- tools/reality-proof-council-bridge/handler.ts — blob d3697118f7bdc4ccefbeccd8a5a65fa9889f719d.
- tools/founder-auth-server/FileFounderCredentialStore.ts — blob f3225eefdb8febaf8f865346c7fd52b5391d5566.
- Existing operational evidence: docs/integrations/ZALO_SOCIAL_LOGIN.md (blob 607acbb2e3386c3d1dc9603204f566c58dfefa22) and docs/integrations/ZALO_FOUNDER_STEP_UP_OPERATIONS_RUNBOOK.md (blob 7299fc581515b8b7dc001160b266e2049a40928c).

### Health/readiness semantics

The shared local health helper:
- Exposes exact GET paths /_ops/live and /_ops/ready only to loopback peers (including IPv4-mapped loopback); non-loopback peers and non-GET methods receive 404.
- Uses no-store and fixed redacted JSON bodies. Liveness does not invoke the readiness predicate.
- Returns 200 for live; readiness returns 200 or 503 based only on the caller-supplied synchronous boolean predicate.

Service-specific behavior:
- **Founder Auth:** readiness is a startup-time metadata check of whether the credential file is provisioned, a regular file, and within size/private-mode checks. It deliberately does not read/parse the credential. The result is captured once in credentialStoreReady; readiness does not recheck it dynamically. Registry, session DB and optional nonce DB must have initialized successfully before listen, but later DB health is not continuously probed.
- **Zalo Auth:** readiness is hardcoded true after local configuration, SQLite store/schema, OAuth service and any all-or-nothing optional step-up components initialize. The source comment explicitly says this does not remotely verify provider credentials or activate Zalo governance. Runtime DB degradation is not reflected by the readiness predicate; request handlers can still return controlled 503 responses.
- **Reality Verifier:** readiness is hardcoded true after synchronous construction of its nonce store, producer and attestation service. It does not exercise the target URL/browser producer or verify downstream target availability.
- **Council Bridge:** readiness is hardcoded true. The actual verification dependency is exercised only on business requests; the optional remote verifier exchange is not checked by the health endpoint.
- **Excel Encryption:** readiness is hardcoded true after static environment validation and server construction. It does not run a workbook operation or validate future request-specific payloads.
- **Excel CSDL:** readiness is hardcoded true after the configured workbook and worksheet have been initialized before listen. It does not dynamically detect later file replacement, access loss or source corruption; lookup errors are surfaced separately.
- **Caddy:** no implemented health contract is established.

The health endpoint therefore proves a local listener and a source-defined startup predicate, not end-to-end dependency health, remote-provider availability, operational authorization, or current data integrity. The manifest's fixed 200 ready contract is structurally consistent with the helper but does not encode the strength/limitations of each service's predicate.

### Graceful shutdown and bounds

- Founder Auth and Zalo Auth use shutdownHttpServer: stop accepting new connections via server.close, force-close remaining connections after a default 5,000 ms grace period, then close registered resources when the server close callback runs. Cleanup and server-close failures set process.exitCode=1. Unit tests cover forced close timing and cleanup/error reporting.
- Excel Encryption and Excel CSDL call server.close and schedule closeAllConnections after 5,000 ms; they do not use the shared helper. Their timers are unref'ed. CSDL records shutdown errors and sets a non-zero exit code; Excel Encryption sets a non-zero exit code on close error.
- Reality Verifier calls server.close, closes the nonce DB in the close callback and calls process.exit(0). No explicit forced-connection deadline or close-error handling is present in this entry point.
- Council Bridge calls server.close and reports a close error, but has no explicit forced-connection deadline.
- The runbook says a supervisor should stop reverse-proxy traffic first, wait for clean process exit, and use a supervisor stop timeout. It does not establish that such a supervisor or timeout is deployed.
- No SCM stop timeout, service recovery action, process tree containment or abrupt-termination restore proof is established. The shared helper's 5-second connection grace is application behavior, not a configured Windows service control-manager policy.

### Logging and redaction boundaries

- Startup logs for the six Node entry points expose selected host/port/origin/count/target-host metadata, not environment dumps or key/token values.
- Reality Verifier explicitly comments that target query strings, keys, tokens and nonce values must not be logged.
- Most request handlers return fixed generic errors and avoid printing caught exceptions. A notable exception is CSDL lookup failure: CsdlHttpServer logs the raw error object with console.error while returning a generic error to the caller. This may disclose filesystem/library details into the process console; actual content and access controls of the downstream log sink are not established.
- Process-console output is not a managed logging system. No common Windows Event Log/file destination, structured redaction enforcement, retention, rotation, access review, alert delivery or log backup is implemented by these service entry points.
- The runbook's checklist requires logs to contain no secrets, cookies, OAuth codes, access tokens, proof tokens, raw nonces or full environment values. This is a requirement to verify, not evidence that production logging has been deployed or audited.

### Backup, restore and nonce-replay safety

- Zalo Social Login documentation explicitly states there is no automated backup/restore workflow. In WAL mode, copying only the main DB while active can omit committed WAL contents; stop cleanly or use SQLite-consistent online backup, and preserve the matching App Secret Key.
- Founder/Zalo runbook requires coordinated recovery material: identity registry, Founder service nonce DB, Zalo auth DB, Founder credential file, Zalo App Secret Key and both Founder step-up keys. It requires encrypted/restricted backups and isolated restore testing.
- Restoring an older nonce database may forget recently consumed replay nonces. The runbook therefore requires rotating both Founder step-up keys together after point-in-time restore of Founder nonce or Zalo proof-nonce/session data, validating the identity registry/audit chain, then testing that old signatures/proofs are rejected before reopening traffic.
- These are explicit operational safeguards, but automation, backup scheduling, retention, integrity verification, tested restore drills and secret-manager recovery are not implemented/evidenced by the reviewed service sources.
- No live backup, restore, key rotation or database operation was performed.

### Findings and disposition

1. Health/readiness is a loopback-only, fixed-response contract. Its readiness predicates are mostly startup predicates and do not constitute continuous dependency health checks.
2. Founder readiness is metadata-only and captured once; Zalo, Reality Verifier, Council Bridge and Excel Encryption currently use constant-true readiness after startup. Excel CSDL readiness means workbook initialization succeeded before listen.
3. Shutdown guarantees differ materially: Founder/Zalo have a tested shared bounded helper; Excel services have local 5-second force-close timers; Reality Verifier and Council Bridge do not define equivalent explicit force-close bounds in their entry points.
4. CSDL logs raw caught lookup errors. The runbook redaction checklist is not an enforced logging pipeline.
5. Backup/restore instructions are security-aware, especially around WAL consistency and replay nonce rollback, but remain manual/documented rather than automated and drilled.

**Stage 17.8.25.102: READ-ONLY CONTRACT AUDIT COMPLETE. SERVICE INSTALLER PREREQUISITES REMAIN UNSATISFIED. PRODUCTION: BLOCKED.**

No code/configuration changes outside this handoff, local Machine 2 inspection, tests/gates, service operations, SCM changes, provisioning, ACL/database/secret changes, external provider calls or CI actions were performed.

### Next stage — 17.8.25.103

Read-only reconcile operational evidence for all seven services: determine which claims in the staging manifest, adapter audit, operations design and runbooks have direct source/test evidence versus documented requirements only. Focus on health-probe verification provenance, startup/shutdown test coverage, logging redaction evidence, and backup/restore/rollback drill evidence. Do not run tests or inspect Machine 2 runtime; use tracked GitHub source, test files and docs only.

### Resume phrase

"Continue MysticOS from the 2026-12-16 Machine 2 session. Stage 17.8.25.102 is complete: loopback health semantics, per-service readiness predicates, differing shutdown bounds, console-only logging (including raw CSDL caught-error logging), and manual WAL/nonce-aware backup/restore requirements are recorded in MYSTICOS_HANDOFF.md. Production remains BLOCKED. Resume read-only at 17.8.25.103 using GitHub main only; do not inspect local runtime or perform tests, service operations, provisioning or data changes."


## 2026-12-16 — Seven-service verification provenance and operational evidence audit

Read-only audit for stage **17.8.25.103**, continuing on Machine 2. Source, tests and operational documents were fetched from GitHub main. Historical Machine 2 pass statements below are recorded documentation claims, not tests rerun during this stage.

### Direct test/source evidence

- Shared loopback health helper: tools/service-health/LocalServiceHealth.ts (blob fb6fe8f1fa0f4fb1447dea0a609f4df6884246a7); unit tests tools/service-health/LocalServiceHealth.test.ts (blob 3044994e0289f5665a6d16bdd8a3577f5c7574e7). The helper's loopback-only path/method behavior, fixed response bodies, no-store handling and ready predicate behavior have unit-test coverage.
- Founder Auth HTTP health integration: tools/founder-auth-server/health.integration.test.ts (blob e7cf64ea3ceea10ce6e85114ef86dca66f8ea292). Two child-process cases exercise synthetic temporary resources, ready when credential metadata exists, not_ready when absent, and non-disclosure of credential path. Historical docs record 2/2 passing on Machine 2.
- Zalo Auth HTTP health integration: tools/zalo-auth-server/health.integration.test.ts (blob 76f787b52305e6c10b48deac4636ec39ef603044). Synthetic config and temporary SQLite; verifies live/ready fixed response, no synthetic secret/path in response and unknown route rejection. Historical docs record 1/1 passing.
- Reality Proof Verifier integration: tools/reality-proof-verifier/health.integration.test.ts (blob 7cace34ece85ebe694480b6ebca66a9784231647). Child process with synthetic key/token and temporary nonce DB; checks fixed live/ready response, no token/path/private key in health body, protected route authentication and exact path behavior.
- Council Bridge integration: tools/reality-proof-council-bridge/health.integration.test.ts (blob b6559007a5480fa8503d51c9b7af489a88389fae). Synthetic config; checks fixed live/ready response, no synthetic token/public key in response, protected route origin enforcement and exact path behavior.
- Excel Encryption integration: tools/excel-encryption-server/health.integration.test.ts (blob 700cc00ad155f3a769cfc5befccd61b6f6d6fa99). Synthetic token; checks live/ready response and protected route bearer authentication.
- Excel CSDL integration: tools/excel-csdl-server/health.integration.test.ts (blob 18cf03826c4e3ec5a330cc47428e65e7cd3318f0). Synthetic token and temporary workbook; verifies ready after workbook/CSDL worksheet initialization, response does not disclose token/workbook path, and protected route authentication.
- Caddy: no health implementation or health integration test. The health contract and adapter audit explicitly record Caddy unsupported.
- Shared Founder/Zalo shutdown helper: tools/auth-contracts/shutdownHttpServer.ts (blob dffd3410b39dadd43f46b814c3796f5956c906b6) and tools/auth-contracts/shutdownHttpServer.test.ts (blob 303ed1a10419d84c64657110f2d07bcc3277e522). Unit tests cover force-close after grace, delayed resource cleanup, cancellation and error reporting. These do not exercise Windows SCM stop behavior or every entry point's shutdown path.

### Verification provenance and limits

- The tracked health integration tests use synthetic credentials/keys, temporary files/databases/workbooks, child processes and dynamically reserved loopback ports. They establish reproducible local source behavior when executed; they do not validate real production secrets, service identities, NTFS ACLs, installed artifacts, Caddy, remote provider trust, public ingress or SCM lifecycle.
- Historical WINDOWS_SERVICE_HEALTH_CONTRACT.md and WINDOWS_SERVICE_ADAPTER_AUDIT.md record Machine 2 pass results: Founder 2/2, Zalo 1/1, Excel Encryption 1/1, Excel CSDL 1/1, and Reality Proof suite 22 files/145 tests including Verifier and Council Bridge health integration. Those records are provenance in documentation; this stage did not independently rerun or attest the historical machine output.
- package.json exposes focused health scripts for the two Reality Proof integration tests and for Founder, Zalo and Excel CSDL; Excel Encryption also has a focused health integration test file. Existing package scripts and docs are not a substitute for a fresh run on the current Machine 2.
- The six Node services therefore have source-level HTTP health integration coverage. Caddy remains unsupported. There is no test establishing end-to-end health across all seven reserved services or the complete Windows service supervisor lifecycle.

### Logging redaction and backup/restore evidence

- Health tests assert that selected synthetic secrets, private/public key material, credential paths, workbook paths or temporary directories are absent from fixed health response bodies. This is bounded response-redaction evidence only; it does not prove all request/error/startup logs are secret-free.
- No test was found that captures and asserts the CSDL console.error lookup-failure output against secret/path leakage. The raw error object remains a known log-boundary risk requiring separate review.
- The runbook's logging checklist (no secrets, cookies, OAuth codes, access/proof tokens, raw nonces or full environment values) is a documented acceptance requirement. No common managed log sink, retention/rotation implementation, redaction enforcement test, or log restore evidence was established in this audit.
- Zalo/Founder docs prescribe WAL-consistent backup, coordinated database/credential/key recovery, isolated restore testing, and two-key rotation after point-in-time nonce rollback. No tracked service-specific automated backup/restore implementation, backup integrity test, isolated restore-drill result, nonce rollback drill, key-rotation drill, or recovery/rollback test was found in the reviewed operational evidence.
- Runbook explicitly states it does not provide automated backup/restore; it requires isolated restoration and coordinated key handling before relying on backups. This remains a documented procedure, not proof of a completed drill.

### Seven-service evidence matrix

| Reserved service | Health implementation/test evidence | Shutdown evidence | Logging/redaction | Backup/restore |
|---|---|---|---|---|
| Caddy | NOT IMPLEMENTED; no health endpoint/test | NOT VERIFIED | NOT VERIFIED | NOT VERIFIED |
| Founder Auth | IMPLEMENTED; child-process HTTP integration, 2 cases historically documented passing | Shared helper unit-tested; entry-point integration not equivalent to SCM test | Health body/path bounded assertions; no full log pipeline test | Runbook only; no automated/drill evidence |
| Zalo Auth | IMPLEMENTED; child-process HTTP integration, 1 case historically documented passing | Shared helper unit-tested; entry-point integration not equivalent to SCM test | Health body bounded assertions; no full log pipeline test | WAL/key-aware manual runbook; no automated/drill evidence |
| Reality Verifier | IMPLEMENTED; child-process HTTP integration and historical Reality Proof suite pass record | Entry point closes DB after server close; no explicit force-close deadline in entry point | Health response assertions; startup comment forbids sensitive target metadata; no comprehensive log test | Persistent nonce DB, but no automated/drill evidence |
| Council Bridge | IMPLEMENTED; child-process HTTP integration and historical Reality Proof suite pass record | server.close callback/error handling; no explicit force-close deadline | Health response assertions; no comprehensive log test | No local persistent data root identified; remote dependency recovery NOT VERIFIED |
| Excel Encryption | IMPLEMENTED; child-process HTTP integration, historical 1/1 pass record | Local 5-second connection force-close timer; no SCM test | Health body assertion only; no managed log pipeline test | No persistent workbook store identified; configuration/secret recovery NOT VERIFIED |
| Excel CSDL | IMPLEMENTED; synthetic workbook child-process HTTP integration, historical 1/1 pass record | Local 5-second connection force-close timer; no SCM test | Raw caught lookup error is written to console; no redaction regression test found | Workbook is source input; backup ownership/restore NOT VERIFIED |

### Reconciled disposition

- **IMPLEMENTED:** health helper and six Node service health routes; six service-specific child-process HTTP integration test files; shared bounded shutdown helper and unit tests for Founder/Zalo resource cleanup.
- **DOCUMENTED HISTORICAL VERIFICATION:** Machine 2 pass results recorded in the health contract and adapter audit. Not rerun during this read-only stage.
- **TARGET-ONLY / NOT IMPLEMENTED:** Caddy health endpoint; end-to-end seven-service probe; Windows SCM lifecycle/shutdown integration; managed log destination/rotation/retention; enforced comprehensive log redaction; automated backup/restore and verified recovery drills.
- **NOT VERIFIED:** current Machine 2 runtime versions/service state, real service identities/ACLs, production artifacts and secrets, public ingress, Caddy binary/config, actual deployed logging sink, backup inventory, restore integrity and RPO/RTO.

**Stage 17.8.25.103: READ-ONLY EVIDENCE-PROVENANCE AUDIT COMPLETE. PRODUCTION: BLOCKED.**

No local Machine 2 inspection, tests/gates, service operations, SCM changes, provisioning, ACL/database/secret changes, backup/restore, external provider calls, source implementation or CI actions were performed.

### Next stage — 17.8.25.104

Read-only final pre-installer blocker reconciliation: compare all seven service rows against manifest policy, adapter audit, Operations Manager design, production route inventory and operational runbooks; identify the minimum evidence/approval set still missing before any separately authorized installer design can begin. Do not design or implement an installer, run tests, inspect local Machine 2 runtime, or change service/data/security state.

### Resume phrase

"Continue MysticOS from the 2026-12-16 Machine 2 session. Stage 17.8.25.103 is complete: six Node services have source-level child-process health integration tests; Caddy health is unsupported; historical Machine 2 test passes are documented but were not rerun in this stage. Shared Founder/Zalo shutdown helper has unit tests, while Windows SCM lifecycle is untested. Health-response redaction tests do not establish comprehensive log redaction; CSDL raw error logging remains a known risk. Backup/restore and nonce rollback remain manual runbook requirements without verified drills. Production remains BLOCKED. Resume read-only at 17.8.25.104 using GitHub main only."


## 2026-12-16 — Final pre-installer blocker reconciliation

Stage **17.8.25.104** — read-only comparison of the seven-service staging manifest, adapter audit, Windows 11 Operations Manager design, production API route inventory, health contract, package scripts and PowerShell control plane. All evidence was read from GitHub main; no Machine 2 runtime inspection or tests were performed.

### Authoritative current control state

- Manifest config/windows-services.manifest.json (blob 262607d33452045f53626d8cac70703f8b5380ab): status=staging-inventory-not-installable, policy.installAuthorized=false, policy.productionActivationAuthorized=false.
- scripts/mysticos-ops.ps1 (blob 874bf787dc0efef60f73cafe8136ed51a7157a97) has a ValidateSet limited to Check, Status, Health, Inventory, NodeInventory, ProbeLoopbackHealth and Monitor. Its source explicitly says the phase is read-only; it installs, starts, stops, reconfigures or exposes no service.
- package.json contains only read-only Operations Manager commands (check/status/health/inventory/monitor/readiness/audits/validators) alongside individual development service start scripts. No production install/start/stop/restart/update/recover command is registered.
- WINDOWS_11_OPERATIONS_MANAGER_DESIGN.md (blob 6fde26b07980efb720948c597e21457bbd755077) remains target architecture / implementation plan, not production enablement approval.
- PRODUCTION_API_ROUTE_INVENTORY.md is explicitly inventory-only. Every browser API remains DENY pending individual approval; internal routes remain denied at browser ingress; Vite-only handlers are DO NOT ROUTE; /_ops/* remains loopback-only.

### Seven-service disposition

| Service | Source-backed state | Blocking evidence before any service-adapter/installer design |
|---|---|---|
| Caddy | Required browser edge; no runtime, entry point, package script, pinned artifact, listener, production config or health contract in manifest | Select ingress topology and canonical FQDN; pin official Windows artifact and verify signature/checksum; define exact static-only routes, TLS/certificate/renewal, edge health and route-denial tests. Do not reuse development Caddy-to-Vite profile. |
| Founder Auth | Node entry point and loopback source default 5176; health integration exists; sensitive credential, identity registry, session and optional nonce stores | Separately approved real Founder credential and identity registry; non-interactive least-privilege service identity and per-path ACL; protected secret delivery; production browser-route/cookie/origin/rate review; coordinated backup and isolated restore evidence. Health readiness is metadata-only and does not prove Founder authority. |
| Zalo Auth | Optional Node entry point and loopback source default 5179; conditional Founder step-up dependency; health integration exists | Keep absent until genuine App ID/Secret, exact registered HTTPS callback, allowed origins/proxy peers and explicit activation approval exist; decide Founder dependency and cross-service startup/stop order; secret/DB ACLs and WAL-aware recovery. Local config validation is not remote provider verification. |
| Reality Verifier | Conditional Node entry point, loopback default 5174; persistent nonce DB; health integration exists | Independently approve signing authority, trust anchor, expected fingerprint/baseline and target allowlist; define secret/key delivery, nonce DB ACL and recovery; decide whether production consumer requires it. Health does not approve trust or evidence. |
| Council Bridge | Conditional Node entry point, loopback default 5175; optional verifier URL dependency; health integration exists | Approve actual production consumer need and identity/authorization boundary; approve fingerprint/public key/token and optional verifier dependency; define service dependency order and secret delivery. Origin checks and readiness are not production identity approval. |
| Excel Encryption | Conditional Node entry point; 5178 is source default only, not production port; health integration exists | Approve fixed production port and exact edge route; protected service-token delivery (never frontend or command line); proxy peer trust, request/resource limits, rate controls, logging and rollback. |
| Excel CSDL | Conditional Node entry point; 5177 is source default only, not production port; configured workbook/worksheet required; health integration exists | Classify and approve actual workbook source/path/data; establish read-only access ACL and backup/restore ownership; approve fixed port, proxy route and protected service token; resolve raw caught-error console logging risk and add a redaction regression contract. |

### Cross-cutting minimum gates — all remain open

1. **Deployment topology decisions:** canonical public FQDN and DNS owner; direct router ingress versus managed tunnel/protected edge; actual public IPv4/IPv6 and CGNAT status; internal split DNS or verified hairpin NAT; TLS certificate issuance/renewal; host dedication/availability window. These are explicit decisions in the Operations Manager design, not values to infer.
2. **Service scope and dependencies:** approve which capabilities are required in first release. Confirm optional Zalo, Reality Verifier and Council Bridge inclusion; document exact startup/stop dependency graph. Resolve whether the two Vite configureServer middleware capabilities are needed in production; migrate only explicitly approved capabilities to independently tested production services. Static SPA cannot host those handlers.
3. **Identity, secrets and NTFS:** define a dedicated non-interactive identity per service (or justified shared identity), exact executable/release/data/certificate/secret ACL matrix, secret provisioning/rotation/revocation, and service-specific access boundaries. No production secret values or real identity provisioning are authorized by the manifest or this audit.
4. **Caddy and edge security:** pin and verify Caddy/WinSW artifacts; select production executable/config locations; establish static immutable release and read-only ACL; approve exact route allowlist, deny unknown/internal/health paths, TLS, proxy peer trust, cookies, Origin, request limits, rate/concurrency and failure policy. No route is currently approved.
5. **Data durability and observability:** assign data ownership/classification and backup responsibility for Founder, Zalo, Reality nonce and CSDL workbook sources; implement SQLite-consistent backups and protected off-host retention; complete isolated restore, nonce rollback/key rotation and application rollback drills. Define managed structured logs, redaction enforcement, rotation/retention/access review and evidence of secret-free logs. Current runbooks are requirements, not drill evidence.
6. **Supervisor lifecycle and tests:** define idempotent install/remove, service account and ACL provisioning, startup/dependency order, stop timeout and process-tree containment, crash recovery/restart policy, port-conflict behavior, host reboot, upgrade compatibility and rollback. Add tests for these contracts and Windows integration evidence. Existing health tests and shared shutdown-helper unit tests do not cover SCM lifecycle.
7. **Staging proof and explicit authorization:** after implementation is separately scoped and approved, validate on isolated staging with real service identities but synthetic/non-production secrets, loopback-only listeners, ACLs, TLS/DNS/edge denial, service crash/reboot/stop behavior, logs, WAL backup/restore and rollback. Obtain independent approvals for Founder authority, Reality Proof trust, Zalo provider activation and public ingress before any activation.

### What is complete versus what is not

- **Implemented source foundation:** six Node health routes and child-process integration test files; shared Founder/Zalo shutdown helper; staging manifest and structural/source consistency validators; read-only Operations Manager inventory, health, monitor and readiness/reporting audits; route inventory and bounded source/method consistency checks.
- **Documented design only:** SCM service wrapper, service identities and ACL provisioning, production Caddy, install/start/stop/restart/update/recovery lifecycle, immutable production release switch, automated backup/restore, log management and rollback.
- **Explicitly unapproved:** all production API routes; public ingress; service installation and activation; real Founder provisioning; Reality Proof trust/baseline approval; Zalo activation; production secret delivery.
- The source defaults 5177/5178 for Excel services are not production port decisions. The six Node health contracts do not constitute a seven-service health system because Caddy is unsupported. Health endpoint identity remains unverified by the read-only probe design.

### Gate decision

**PRE-INSTALLER DESIGN ENTRY: BLOCKED.** The repository has not yet completed the architecture and policy decisions needed to define a safe installer contract. Starting installer design now would require guessing the deployment topology, required service set, identity/ACL model, secret-delivery boundary, production routes, and recovery contract.

The next permissible work is a bounded decision/evidence closure exercise for the missing inputs above, not installer implementation or service lifecycle code. Existing read-only audits may continue without inspecting or changing Machine 2.

**Stage 17.8.25.104: READ-ONLY BLOCKER RECONCILIATION COMPLETE. PRODUCTION: BLOCKED. INSTALLER DESIGN: NOT AUTHORIZED / NOT READY.**

No local Machine 2 runtime inspection, tests/gates, service operations, provisioning, DNS/router/firewall changes, source implementation, secrets, identity/ACL/database changes, backup/restore, or CI actions were performed.

### Next stage — 17.8.25.105

Prepare a decision register only: translate the seven cross-cutting gates into explicit decision items with evidence required, accountable approval boundary, dependent services, and fail-closed consequence. Do not assume values for hostname, ingress, service scope, service identities, secret store, route approvals, retention or RPO/RTO. Do not design or implement the installer, run tests, inspect local runtime, or change machine/service/data/security state.

### Resume phrase

"Continue MysticOS from the 2026-12-16 Machine 2 session. Stage 17.8.25.104 is complete: the seven-service manifest remains staging-inventory-not-installable; install and production activation authorization are false; current Operations Manager commands are read-only. Caddy artifact/health/edge decisions are unresolved; Founder/Zalo/Reality/Bridge/Excel each retain service-specific identity, secret, authority, route, data or recovery blockers. Production routes remain DENY/DO NOT ROUTE; no service lifecycle installer exists. Cross-cutting topology, service scope/dependencies, identity/ACL/secret delivery, Caddy/route approval, data/log recovery, SCM lifecycle tests and isolated staging evidence remain open. Production is BLOCKED and installer design is not ready. Resume read-only at 17.8.25.105 using GitHub main only."


## 2026-12-16 — Seven-service decision register

Stage **17.8.25.105** — read-only decision/evidence closure register, derived from the current seven-service manifest and the Stage 17.8.25.104 source-backed blocker reconciliation. This register records decisions that must be made by the relevant accountable authority; it does not make those decisions or grant approval. No runtime, local Machine 2, service, data, identity, network, secret, or source implementation changes were performed.

### Decision register

| ID | Decision required (no default assumed) | Minimum evidence required to close | Accountable approval boundary | Dependent services | Fail-closed consequence |
|---|---|---|---|---|---|
| D01 | Select deployment topology, host role/availability, canonical FQDN, DNS ownership, direct-router versus tunnel/protected-edge ingress, IPv4/IPv6/CGNAT posture, split-DNS/hairpin behavior, and TLS issuance/renewal model. | Approved topology diagram; DNS/host ownership evidence; verified reachability and address posture; TLS issuance, renewal and expiry-monitoring plan; availability/maintenance assumptions. | Infrastructure/network and domain owners; named approvers are not established in the reviewed repository evidence. | Caddy and every externally consumed service. | No public listener, DNS publication, certificate issuance, or installer topology assumptions. |
| D02 | Approve first-release service scope and whether each conditional service is included; define production consumers and the complete startup/stop dependency DAG. | Capability-to-consumer mapping; service inclusion/exclusion decisions; dependency graph with failure and shutdown semantics; decision on whether Vite-only middleware capabilities are required and, if so, separately approved migration scope. | Product/service capability owners and architecture authority; identities are not assigned in reviewed evidence. | All seven reserved services; especially Zalo, Reality Verifier, Council Bridge, and both Excel services. | Unapproved optional services remain absent; no dependency order or production package is inferred. |
| D03 | Select per-service non-interactive Windows identity/SID model, including whether any shared identity is justified; approve exact NTFS boundaries. | Service-to-SID matrix; executable/release/config/data/certificate/secret path inventory; least-privilege ACL matrix including SQLite DB/WAL/SHM and workbook paths; access tests under the actual service identity; ownership and inheritance evidence. | Windows host/security administrator plus each data/resource owner; named approvers are not established. | Every installed service; sensitive stores for Founder, Zalo and Reality; CSDL workbook. | No service identity provisioning, ACL mutation, or production installation. |
| D04 | Select secret custody and delivery mechanism; define provisioning, rotation, revocation, recovery, and process exposure constraints. | Approved secret-store/control boundary; per-secret owner and consumer map; noninteractive delivery design; rotation/revocation/recovery procedure and test evidence; proof that secrets are absent from frontend, command line, logs and ordinary config artifacts. | Secret/security authority and the owner of each credential/provider; specific owners are not assigned in repository evidence. | Founder, Zalo, Reality Verifier, Council Bridge, Excel Encryption, and any authenticated edge integration. | No real secret delivery or service activation; synthetic staging values only after separate staging authorization. |
| D05 | Select and pin production Caddy and any Windows service-wrapper artifacts; approve executable/config locations and supply-chain verification policy. | Official release provenance; exact version and architecture; verified signature/checksum; immutable artifact location and ACL; upgrade and rollback compatibility evidence. | Release/supply-chain security authority and Windows operations owner; named approvers are not established. | Caddy and all services managed by a wrapper. | No artifact download/trust, wrapper selection, or installer design based on an unverified binary. |
| D06 | Approve production edge policy: exact static content roots, route allowlist, methods, upstreams, proxy trust, TLS behavior, cookies, Origin, limits and default-deny behavior. | Route-by-route owner and purpose; static-root/release mapping; upstream/listener matrix; threat review; positive and negative route tests including unknown, internal, health and Vite-only paths; proxy/header and resource-limit tests. | Public-ingress/security authority plus each API/data owner for its route; no route approver is named in current evidence. | Caddy and every service/API exposed through it. | Existing browser API DENY, internal routes DENY, Vite-only handlers DO NOT ROUTE, and /_ops/* loopback-only remain in force. |
| D07 | Separately approve Founder Auth production authority, credential/registry source, session policy and browser-facing contract. | Authority/ownership proof; credential and registry provenance; route/cookie/Origin/CSRF/rate policy; identity/ACL evidence; secret custody; coordinated backup and isolated restore evidence; negative authorization tests. | Founder authority owner and security authority; actual approver identity is not established in reviewed evidence. | Founder Auth; Zalo step-up and any consumer relying on Founder identity. | Founder remains unprovisioned and unavailable as a production authority; dependent activation remains blocked. |
| D08 | Decide whether Reality Verifier is a production dependency and independently approve its signing authority, trust anchor, expected fingerprint/baseline, target allowlist and nonce persistence/recovery. | Consumer requirement; independent trust-anchor provenance; fingerprint/baseline approval; target allowlist; key custody/rotation; nonce-store ACL and recovery/rollback tests; rejection tests for untrusted evidence. | Independent Reality Proof/trust authority, separate from the service operator; named authority is not established. | Reality Verifier and Council Bridge/other consumers that explicitly depend on it. | No trust is inferred from health/readiness; verifier and dependent consumers remain disabled. |
| D09 | Decide whether Zalo Auth is in scope and approve provider application, callback, origins, proxy peers, Founder step-up dependency and provider activation. | Genuine provider App ID/Secret custody; exact registered HTTPS callback; provider-side configuration evidence; allowed-origin/proxy-peer policy; dependency graph; secret/DB ACL and WAL recovery evidence; provider integration tests. | Zalo/provider application owner and security authority; named approver is not established. | Zalo Auth and Founder Auth. | Zalo remains absent; placeholder or local config validation cannot authorize activation. |
| D10 | Decide Council Bridge production consumer need and approve its service identity, caller authorization and verifier dependency/trust material. | Consumer inventory; caller identity/authorization model; fingerprint/public-key/token provenance and custody; verifier dependency decision; dependency failure semantics and negative authorization tests. | Council/consumer owner and independent trust/security authority; named approver is not established. | Council Bridge and, if selected, Reality Verifier. | Bridge remains disabled; optional verifier URL or readiness does not establish authority. |
| D11 | Approve Excel Encryption production use, fixed listener/edge route, service-token boundary, proxy trust and resource controls. | Business/data owner approval; fixed production port and route; token custody and non-exposure evidence; proxy-peer policy; request size/concurrency/rate limits; failure, audit and rollback tests. | Workbook/business data owner and security/ingress authority; named approvers are not established. | Excel Encryption and Caddy. | No production route or token; source default port 5178 is not promoted to a production decision. |
| D12 | Approve Excel CSDL workbook source, data classification, path, worksheet, read-only access and backup ownership; resolve raw error logging boundary. | Source provenance and owner; classification/retention; fixed absolute path and worksheet; read-only ACL/access test; backup/restore responsibility; logging review and regression test proving sensitive path/error details are not emitted. | Workbook/data owner, Windows storage owner and logging/security authority; named approvers are not established. | Excel CSDL and Caddy if exposed. | No workbook production access or route; source default port 5177 is not promoted to a production decision. |
| D13 | Assign data ownership/classification and define backup, off-host retention, RPO/RTO, integrity, restore and rollback requirements for each persistent data set and workbook source. | Complete data inventory; owner and classification per path; SQLite-aware/WAL-consistent backup design; protected off-host retention and access controls; approved RPO/RTO; integrity verification; isolated restore, nonce rollback/key rotation and application rollback drill results. | Each data owner plus backup/recovery and security authorities; named owners and RPO/RTO values are not established. | Founder, Zalo, Reality Verifier, CSDL workbook, and any service with persistent state. | No production durability claim or activation for a service whose required data cannot be recovered; runbooks alone do not close the gate. |
| D14 | Select managed logging destination and define event schema, redaction enforcement, rotation/retention, access review, alerting and log backup. | Data-flow and threat review; approved sink and access matrix; redaction policy/tests for startup, request, error and shutdown paths; CSDL error-path regression; retention/deletion schedule; alert and restore evidence. | Security/logging authority and service owners; named authority and retention values are not established. | All services; specific known concern for Excel CSDL raw caught-error console output. | No claim of operational observability or comprehensive redaction; production activation remains blocked where auditability is required. |
| D15 | Define Windows SCM lifecycle contract: install/remove idempotency, startup/dependency order, account/ACL provisioning, stop timeout/process-tree containment, crash recovery, port conflicts, reboot, upgrade and rollback. | Selected wrapper/version; lifecycle state model; service recovery policy; process-tree and timeout tests; dependency and reboot tests; upgrade/rollback tests; Windows integration evidence using approved staging identities. | Windows operations/service owner and security authority; named approvers are not established. | Every installed service, including Caddy. | No installer/service lifecycle implementation or production service installation. |
| D16 | Authorize isolated staging only after scope and safety boundaries are approved; define synthetic credentials, loopback-only networking, evidence collection and independent sign-offs. | Written staging scope; isolated host/network; real least-privilege test identities; synthetic secrets/data; ACL, TLS/DNS/edge-denial, crash/reboot/stop, logging, WAL backup/restore and rollback results; explicit independent approvals. | Staging environment owner plus independent Founder, Reality Proof, Zalo/provider and public-ingress approvers where applicable. | All selected services and their dependencies. | No staging execution until authorized; no staging pass can silently authorize production activation. |

### Decision order and gate separation

1. **Architecture inputs first:** D01 topology, D02 service scope/dependency graph, and D06 route policy boundaries. These constrain the service inventory and edge design; unresolved values must remain explicit unknowns.
2. **Trust and execution boundaries next:** D03 identities/ACLs, D04 secret custody, D05 artifact provenance, then service-specific authority decisions D07–D12. These decisions are service-scoped and cannot be replaced by a generic readiness response.
3. **Operational contract:** D13 data recovery, D14 logging/observability, and D15 SCM lifecycle. These require owners and measurable acceptance evidence, not only prose runbooks.
4. **Evidence gate:** D16 isolated staging after the preceding scope and security boundaries are approved and implementation is separately authorized.

**Installer-design entry gate versus production-activation gate**

- **Installer-design entry** requires, at minimum, approved D01 topology constraints, D02 selected service scope/dependency graph, D03 identity/ACL model, D04 secret-delivery boundary, D05 artifact trust policy, D06 edge/route boundary, and D15 lifecycle requirements. D13/D14 ownership and operational interfaces must be sufficiently specified so the installer does not encode unsafe or unowned data/log paths. This is a prerequisite definition, not an authorization to implement or install.
- **Production activation** is a separate, later gate. It requires implemented and verified service-specific controls, D07–D12 approvals for every enabled capability, D13/D14 operational evidence, D15 Windows integration evidence, and successful D16 staging with explicit independent approvals. A design-entry decision does not authorize public ingress, real secrets, service installation, or production activation.
- No approver names, hostnames, ports, RPO/RTO values, service inclusion decisions, identity model, secret store, route permissions, retention periods or trust anchors are assigned by this register. Those remain open decisions for the appropriate authorities.

### Gate result

**Stage 17.8.25.105: DECISION REGISTER RECORDED — CLOSURE NOT YET EVIDENCED. PRE-INSTALLER DESIGN ENTRY: BLOCKED. PRODUCTION: BLOCKED.**

This stage is documentation-only and read-only against GitHub main. No installer design/implementation, tests/gates, local Machine 2 inspection, SCM/service operations, DNS/router/firewall changes, secret or identity provisioning, ACL/database changes, backup/restore, or CI actions were performed.

### Next stage — 17.8.25.106

Perform a bounded **evidence-to-decision traceability audit** of the register against the current manifest, Operations Manager design, route inventory, service runbooks and governance/approval documentation on GitHub main. Mark each decision as repository-evidenced, partially evidenced, or not evidenced; distinguish existing policy from target design and actual approval. Do not infer approval from documentation, assign approvers, or begin installer design/implementation. Production remains BLOCKED.

### Resume phrase

"Continue MysticOS from the 2026-12-16 Machine 2 session. Stage 17.8.25.105 is complete: a 16-item decision register now records required decisions, closure evidence, accountable approval boundaries, dependent services and fail-closed consequences. No decision values or approver identities were invented. Installer-design entry and production activation remain separate gates; both remain BLOCKED. Resume read-only at Stage 17.8.25.106 using GitHub main only."


## 2026-12-16 — Decision-to-evidence traceability audit

Stage **17.8.25.106** — read-only traceability audit of the 16-item decision register against the current GitHub-main manifest, Operations Manager target design, production route inventory, Windows service adapter/health contracts, and Founder/Zalo operational and account-linking documents. Statuses below describe repository evidence only; they do not represent approval or runtime verification.

### Status definitions

- **EVIDENCED:** the repository contains the specified policy or source artifact. This does not imply that the decision has been approved, deployed, or runtime-verified.
- **PARTIALLY EVIDENCED:** some requirements, target contracts, source behavior, or procedures are documented, but required decision evidence or implementation proof is missing.
- **NOT EVIDENCED:** the reviewed repository does not establish the decision or required proof. Do not infer it from a target design or generic governance text.

### Decision traceability matrix

| ID | Decision subject | Status | Repository evidence found | Missing closure evidence / exact boundary |
|---|---|---|---|---|
| D01 | Deployment topology, hostname/DNS, ingress, TLS, host availability | PARTIALLY EVIDENCED | Operations Manager design documents one-host internal/public target, same canonical HTTPS origin, split DNS or validated hairpin NAT, TCP 80/443 edge concept, and two alternatives (direct edge or managed tunnel). | No selected topology, actual FQDN, DNS/host owner, public address/CGNAT evidence, selected ingress provider, router/firewall approval, TLS issuance/renewal evidence or host availability commitment. Target diagram is not a deployment decision. |
| D02 | First-release service scope and dependency DAG | PARTIALLY EVIDENCED | Manifest classifies seven reserved services; design describes Caddy as browser edge, Founder conditional on provisioning, Zalo optional, Reality/Bridge conditional, Excel services conditional. Source documents identify Zalo's optional Founder step-up dependency. | No approved first-release inclusion/exclusion list, complete startup/stop DAG, production consumer mapping, or decision whether Vite-only Council middleware capabilities must be migrated. Proposed service rows are not scope approval. |
| D03 | Windows service identities/SIDs and NTFS ACL matrix | PARTIALLY EVIDENCED | Design and Founder/Zalo runbook require non-interactive least-privilege identities and path-specific ACLs; runbook identifies SQLite DB/WAL/SHM, credential, backup and data-root protections. | No selected account/SID per service, actual Windows service identity, approved path-level ACL matrix, per-identity access test, or deployed ACL evidence for the production service paths. |
| D04 | Secret custody, delivery, rotation and revocation | PARTIALLY EVIDENCED | Founder/Zalo runbook documents protected service environment or secret-manager use, key separation, coordinated rotation, and prohibitions on source/frontend/CLI/log exposure. Manifest records environment-variable names only. | No selected secret store/delivery mechanism, secret owner/consumer approval matrix, actual provisioned service access, tested revocation/recovery, or production secret-delivery evidence. Documentation does not authorize real secret provisioning. |
| D05 | Caddy and service-wrapper artifact provenance/pinning | NOT EVIDENCED | Design and adapter audit require pinned, reviewed artifacts and signature/checksum verification; WinSW is a proposed wrapper example. | No selected Caddy/WinSW version, official artifact, signature/checksum verification record, immutable artifact location, or approved upgrade/rollback compatibility evidence. |
| D06 | Edge route allowlist, proxy trust and default-deny policy | EVIDENCED (DENY BASELINE ONLY) | Production route inventory explicitly says inventory-only; browser API routes DENY, internal routes DENY at browser ingress, Vite middleware DO NOT ROUTE, and /_ops/* loopback-only. It also records route owners, methods and source controls. | No individually approved production route, selected edge topology, production Caddy configuration, trusted proxy peer list, TLS/Origin/cookie policy validation or positive/negative deployed edge tests. Evidence establishes the deny baseline, not an allowlist. |
| D07 | Founder Auth production authority and credential/registry approval | PARTIALLY EVIDENCED | Founder/Zalo runbook specifies separate privileged Founder provisioning; Zalo account-linking design requires a production FounderAuthenticationAuthority and authoritative registry, and says no production gateway/authority wiring was found. Local operator attestation is explicitly not third-party identity verification. | No production authority wiring, approved credential/registry provenance, named Founder authority approver, production route approval, or staging proof of fresh independent Founder assertion. |
| D08 | Reality Verifier trust anchor, baseline, target allowlist and consumer need | NOT EVIDENCED | Manifest/design require independent signing/trust/nonce configuration; health contract explicitly says health cannot approve trust. | No independent trust-anchor provenance, approved fingerprint/baseline, target allowlist approval, key custody/rotation evidence, consumer requirement decision, or trust-negative staging result. |
| D09 | Zalo provider activation and callback approval | PARTIALLY EVIDENCED | Runbook documents required App ID/secret variable names, exact HTTPS callback shape, allowed origins, proxy peer, and optional Founder step-up configuration. Account-linking design states production authentication is not enabled and lists staging preconditions. | No genuine provider application configuration, registered callback evidence, remote credential/provider verification, named provider owner approval, or production activation approval. Local format validation is explicitly insufficient. |
| D10 | Council Bridge consumer, identity and verifier dependency approval | PARTIALLY EVIDENCED | Manifest and adapter audit document required configuration names, loopback binding, expected fingerprint/public key/token and optional verifier URL; health contract disclaims authority. | No approved production consumer, caller identity/authorization approval, trust-material provenance, dependency decision or negative authorization evidence in staging. |
| D11 | Excel Encryption production route, token and resource controls | PARTIALLY EVIDENCED | Adapter audit records loopback source default 5178, service-token requirement and request/file bounds; route inventory lists inspect/encrypt/decrypt candidates and keeps them DENY; design says production needs fixed port and protected token. | No approved production port/route, token delivery, production proxy peer policy, rate/concurrency policy, deployed resource-limit evidence or rollback test. Source default is not a production port decision. |
| D12 | Excel CSDL workbook source, classification, ACL, backup and error logging | PARTIALLY EVIDENCED | Adapter audit records absolute workbook path and worksheet startup validation; route inventory records lookup candidate as DENY; Stage 17.8.25.102/103 identifies raw caught-error console logging as a disclosure risk. | No approved workbook/source owner or classification, production path/worksheet, read-only service ACL, backup/restore owner or evidence, resolved logging behavior and regression test. |
| D13 | Data ownership, backup, RPO/RTO, restore and rollback | PARTIALLY EVIDENCED | Founder/Zalo runbook documents SQLite/WAL/SHM protection, local-filesystem constraints, coordinated key/database recovery and isolated restore expectations. Prior audit found manual backup/recovery guidance. | No complete service data-owner/classification inventory, approved RPO/RTO, off-host retention destination/schedule, integrity evidence, completed isolated restore, nonce rollback/key-rotation drill or application rollback result. Runbook procedure is not a completed drill. |
| D14 | Managed logs, redaction, rotation, retention and alerting | PARTIALLY EVIDENCED | Design specifies bounded, rotated, redacted operator logs as a target; runbook lists sensitive values that must not be logged; health contract fixes redacted health response bodies. Prior audit records no comprehensive log pipeline test and the CSDL raw-error concern. | No selected managed sink, implemented rotation/retention/access/alert policy, comprehensive startup/request/error/shutdown redaction tests, CSDL regression closure, log backup or restore evidence. |
| D15 | Windows SCM lifecycle and service-wrapper contract | PARTIALLY EVIDENCED | Operations Manager design describes target SCM supervision, explicit elevated consent, identity/ACL setup, dependency-order stop, port-conflict refusal and target install/start/stop/restart/update/recover commands. It explicitly says these commands are target names, not implemented commands. | No selected wrapper, SCM service definitions, lifecycle implementation, service identity/ACL provisioning, process-tree/timeout/recovery/reboot/upgrade/rollback tests or Windows SCM integration evidence. |
| D16 | Authorized isolated staging and independent sign-offs | NOT EVIDENCED | Design, adapter audit and health contract define synthetic-only/loopback health test boundaries and say production activation/network exposure/SCM changes are not authorized. | No separate staging authorization record, isolated environment evidence, completed ACL/edge/crash/reboot/backup/restore/rollback test set, independent Founder/Reality/Zalo/public-ingress approvals, or signed staging acceptance. Historical Machine 2 tests are not this staging proof. |

### Governance and approval evidence boundary

- The Operations Manager design repeatedly labels itself target architecture / implementation plan, not production enablement approval.
- The route inventory explicitly labels itself inventory-only and denies all browser API candidates pending individual review and approval.
- The Founder ↔ Zalo runbook labels itself operations guidance only, not production enablement approval.
- The Zalo account-linking design explicitly states production authentication is not enabled and requires a production authority plus verified staging preconditions.
- The health contract explicitly prohibits using health/readiness as an authority or approval channel.
- The reviewed governance/search results do not establish named accountable approvers or signed approval records for this seven-service deployment. Generic Founder/Council approval concepts elsewhere in the repository are not evidence of approval for these Windows deployment decisions.

### Consolidated outcome

- **EVIDENCED:** D06 only, and only as the current fail-closed DENY/DO NOT ROUTE baseline. It does not approve any route for exposure.
- **PARTIALLY EVIDENCED:** D01–D04, D07, D09–D15. The repository has target architecture, source contracts, runbooks or limited implementation evidence, but not the decisions/approvals/runtime proof required to close them.
- **NOT EVIDENCED:** D05, D08 and D16. Artifact provenance, independent Reality trust approval, and authorized end-to-end isolated staging proof are absent from the reviewed repository evidence.
- No decision is marked fully closed as an approved production decision. Repository documentation must not be treated as a substitute for named authority, signed approval, deployed control or observed test evidence.

**Stage 17.8.25.106: READ-ONLY TRACEABILITY AUDIT COMPLETE. DECISION REGISTER CLOSURE: NOT ACHIEVED. PRE-INSTALLER DESIGN ENTRY: BLOCKED. PRODUCTION: BLOCKED.**

No local Machine 2 inspection, tests/gates, service operations, SCM changes, provisioning, DNS/router/firewall changes, source implementation, secret/identity/ACL/database changes, backup/restore, or CI actions were performed.

### Next stage — 17.8.25.107

Perform a bounded **decision-dependency and critical-path audit** using the 16-item register and this traceability matrix. Identify which unresolved decisions are true prerequisites to installer-design entry, which are service-specific prerequisites, and which belong only to production activation. Do not collapse the gates, invent approval owners, select deployment values, or start installer design/implementation. Read GitHub main only; production remains BLOCKED.

### Resume phrase

"Continue MysticOS from the 2026-12-16 Machine 2 session. Stage 17.8.25.106 is complete: the 16-item decision register was traced against the manifest, target design, route inventory, adapter/health contracts and Founder/Zalo runbooks. D06 is evidenced only as a deny baseline; D01–D04, D07, D09–D15 are partially evidenced; D05, D08 and D16 are not evidenced. No production decision is closed by repository documentation alone. Installer-design entry and production activation remain BLOCKED. Resume read-only at Stage 17.8.25.107 using GitHub main only."


## 2026-12-16 — Decision-dependency and critical-path audit

Stage **17.8.25.107** — bounded dependency audit of the 16-item decision register and Stage 17.8.25.106 traceability matrix. This classifies prerequisites by gate; it does not close a decision, approve a service, select deployment values, or authorize implementation.

### Gate model

Keep three distinct milestones:

1. **Installer-design entry:** enough architecture and operational constraints are decided to design an installer without guessing its trust boundary, deployment topology, service scope, privilege model, artifact policy, edge boundary, or lifecycle contract. This is permission to design only; it is not permission to implement or install.
2. **Service/capability readiness:** each included service has its own approved authority, trust, provider, consumer, data, route, and secret prerequisites. An excluded/optional service remains absent and its routes remain denied.
3. **Production activation:** implementation is complete and verified under the selected deployment, with service-specific approvals, operational controls, Windows integration evidence and authorized isolated staging acceptance.

### Classification of the 16 decisions

| ID | Decision | Dependency class | Required closure level and gate |
|---|---|---|---|
| D01 | Topology, FQDN/DNS, ingress, TLS and host | **Installer-design entry prerequisite** | Select a bounded deployment topology and establish the hostname, ingress ownership/control boundary, host/network assumptions and TLS responsibility. Actual DNS records, router/firewall changes and certificate deployment remain later implementation/activation evidence. |
| D02 | First-release service scope and dependency DAG | **Installer-design entry prerequisite** | Approve the included/excluded service set and startup/stop dependency graph, including whether any Vite-only capability is required. Conditional services must have an explicit absent-by-default behavior. The installer must not infer inclusion from reserved manifest rows. |
| D03 | Service identities/SIDs and NTFS ACL model | **Installer-design entry prerequisite** | Decide the privilege-separation model, per-service boundary and path classes/permissions sufficiently to design provisioning. Exact Windows account/SID creation, path-specific ACL application and access tests are implementation/staging evidence before activation. |
| D04 | Secret custody and delivery | **Installer-design entry prerequisite** | Select the approved secret-custody category, delivery interface, ownership boundary and prohibition on frontend/CLI/log exposure. Actual secret values, production provisioning, rotation and revocation tests remain service-specific activation evidence. |
| D05 | Caddy and wrapper artifact provenance/pinning | **Installer-design entry prerequisite** | Establish acceptable source, signature/checksum verification, pinning, immutable storage and upgrade/rollback policy before designing artifact installation. Exact approved versions and verified artifact records must exist before their installation/activation; no artifact is selected by this audit. |
| D06 | Edge routes, proxy trust and default-deny | **Installer-design entry prerequisite** | Preserve the existing deny baseline and decide the edge's configuration model, trusted-proxy boundary and route-allowlist mechanism. Individual route approvals, production Caddy config and deployed positive/negative tests are activation gates. D06 being repository-evidenced as DENY-only does not satisfy route approval. |
| D07 | Founder Auth authority and credential/registry | **Founder-specific readiness / activation prerequisite** | Required only if Founder Auth or a dependent capability is included. Approve credential/registry provenance and independent Founder authority; provision and test it before activation. Installer design must support isolated protected data/secret inputs but must not provision or invent authority. |
| D08 | Reality trust anchor, baseline, target allowlist and consumer need | **Reality Verifier-specific readiness / activation prerequisite** | Required only if Reality Verifier is included. Establish independent trust-anchor/fingerprint/baseline provenance, target allowlist, key custody and actual consumer need; complete trust-negative staging before activation. Health/readiness cannot substitute for this approval. |
| D09 | Zalo provider and callback | **Zalo-specific readiness / activation prerequisite** | Required only if Zalo is included. Genuine provider application, registered exact HTTPS callback, allowed origins/proxy policy and provider verification must be approved. If Founder step-up is enabled, D07 is an upstream dependency. Otherwise keep Zalo absent. |
| D10 | Council Bridge consumer, identity and verifier dependency | **Bridge-specific readiness / activation prerequisite** | Required only if Bridge is included. Approve its production consumer, caller identity/authorization, trust-material provenance and whether/which verifier dependency is required. If it consumes Reality verification, D08 is upstream. |
| D11 | Excel Encryption route, token and resource controls | **Excel Encryption-specific readiness / activation prerequisite** | Required only if this capability is included. Approve production route/port, server-side token delivery, proxy trust and resource/rate limits, then verify them in staging. The source default port is not a production decision. |
| D12 | Excel CSDL workbook, classification, ACL, backup and logging | **Excel CSDL-specific readiness / activation prerequisite** | Required only if this capability is included. Approve workbook owner/classification/source/path, read-only access and backup responsibility; resolve the raw error-log disclosure concern and add regression evidence before activation. |
| D13 | Data ownership, backup, RPO/RTO, restore and rollback | **Split: design-interface prerequisite + activation evidence** | Before design entry, identify data-bearing service classes, ownership/backup responsibility boundaries and required installer/operations interfaces (paths, quiesce/stop hooks, backup exclusion/coordination, restore/rollback hooks). Exact data inventory, approved RPO/RTO/retention, off-host destination, integrity checks and completed restore/nonce/key/application rollback drills are production-activation gates. |
| D14 | Managed logs, redaction, rotation, retention and alerting | **Split: design-interface prerequisite + activation evidence** | Before design entry, decide the logging architecture/interface, service identity write boundary, secret-redaction policy and lifecycle/rotation ownership sufficiently to avoid installer redesign. Selected sink, retention/alert/access policy, comprehensive redaction tests, log backup/restore and CSDL regression closure are activation evidence. |
| D15 | Windows SCM lifecycle and wrapper contract | **Installer-design entry prerequisite** | Decide the required lifecycle contract: install/update/remove, service identity binding, dependencies, bounded stop/process-tree behavior, failure policy, reboot behavior, port-conflict refusal and rollback semantics. Actual wrapper/SCM definitions and Windows integration/recovery tests are implementation and activation evidence. |
| D16 | Authorized isolated staging and independent sign-offs | **Production-activation prerequisite** | Staging authorization, isolated environment, real service identities with synthetic secrets, full applicable test evidence and independent acceptance are required before production activation. D16 is not required to begin architecture design; it is not waived by historical Machine 2 unit/integration test results. |

### Dependency graph and critical path

**Installer-design entry critical path**

- **Architecture and scope:** D01 → D02 → D06. Topology constrains the edge; approved scope determines the dependency graph and which routes/capabilities are even candidates.
- **Privilege and artifact foundations:** D03 + D04 + D05. These can be decided in parallel, but the installer design must consume their approved interfaces and fail closed when inputs are absent or invalid.
- **Lifecycle contract:** D15 depends on the selected service scope and identity model (D02/D03), and must align with the artifact and data interfaces (D05/D13).
- **Durability and observability interfaces:** D13 + D14 must reach the design-interface closure level described above. Full operational drills and deployed log controls are not prerequisites to drawing the architecture, but cannot be deferred past production activation.
- **Entry decision:** D01–D06 and D15 must be sufficiently resolved, and D13/D14 owners and interfaces defined. This is an architecture-entry threshold only; it does not authorize source changes, installer implementation, provisioning or installation.

**Service-specific critical paths (only for selected services)**

- Founder Auth: D03/D04 → D07 → its data/recovery and route approvals (D13/D06) → staging.
- Reality Verifier: D03/D04 → D08 → any dependent Council Bridge decision (D10) → nonce/key recovery controls (D13) → staging.
- Zalo Auth: D03/D04 → D09; if linked Founder step-up is enabled, D07 must also close → SQLite/key recovery controls (D13) and route approval (D06) → staging.
- Council Bridge: D03/D04 → D10; if a verifier dependency is selected, D08 must close → route approval (D06) → staging.
- Excel Encryption: D03/D04 → D11 → approved edge route/proxy and resource controls (D06) → staging.
- Excel CSDL: D03/D04 → D12 → approved edge route (D06), data/backup controls (D13) and log disclosure closure (D14) → staging.
- Caddy: D01/D05/D06/D15 plus a separately evidenced health/monitoring contract; current manifest still records health as unsupported.

These are dependency relationships, not claims that the relevant decisions have been made. The optional service branches may remain out of scope; their absence must not be silently converted into a partially configured service.

**Production activation convergence**

For every selected service, activation converges on: approved service-specific decisions (D07–D12 as applicable), completed implementation of D03–D06/D13–D15 controls, Windows SCM and recovery evidence under D15, and authorized isolated staging with the applicable independent approvals under D16. A passing health endpoint, source validator, historical test report, or design document is not a substitute for any of these gates.

### Blockers and fail-closed consequences

- Current evidence does not close the installer-design entry prerequisites: D01–D05 and D15 remain partial or absent; D06 is evidenced only as a deny baseline; D13/D14 lack the design-level owner/interface decisions.
- D07–D12 remain unapproved service-specific gates. No service is authorized merely because its source entry point or manifest row exists.
- D16 remains not evidenced. No production activation can be inferred from prior Machine 2 tests.
- Do not choose topology, service inclusion, identities, secret store, artifact versions, routes, trust anchors, workbook paths, retention, RPO/RTO or approver names in this stage.
- Keep manifest `installAuthorized=false`, `productionActivationAuthorized=false`; keep browser API routes DENY, internal routes non-public, and `/_ops/*` loopback-only.
- No installer design/implementation, source edits, local Machine 2 inspection, tests/gates, SCM/service operations, provisioning, network changes, secrets/identity/ACL/database changes, backup/restore or CI actions were performed.

**Stage 17.8.25.107: DEPENDENCY / CRITICAL-PATH AUDIT COMPLETE. INSTALLER-DESIGN ENTRY: BLOCKED. PRODUCTION ACTIVATION: BLOCKED.**

### Next stage — 17.8.25.108

Perform a bounded **installer-design entry evidence-gap and decision-closure planning audit**. Translate only the remaining entry prerequisites (D01–D06, D15 and the design-level D13/D14 interfaces) into evidence packages and acceptance criteria, separating authority/approval evidence from technical evidence. Identify dependencies and fail-closed outcomes without assigning approver names or deployment values. Do not start installer design or implementation; read GitHub main only.

### Resume phrase

"Continue MysticOS from the 2026-12-16 Machine 2 session. Stage 17.8.25.107 is complete: D01–D06 and D15 are installer-design entry prerequisites; D13/D14 have split design-interface and activation evidence gates; D07–D12 are service-specific readiness/activation prerequisites; D16 is production-activation staging. Critical paths and fail-closed consequences are recorded. Installer-design entry and production activation remain BLOCKED. Resume read-only at Stage 17.8.25.108 using GitHub main only."

## 2026-12-16 — Installer-design entry evidence packages and closure criteria

Stage **17.8.25.108** — read-only planning audit translating the entry prerequisites from Stage 17.8.25.107 into bounded evidence packages. This separates authority/approval evidence from technical evidence and distinguishes architecture-entry closure from implementation and production-activation proof. No deployment values, approver names, service selections or approvals are invented.

### Evidence package format

- **Authority / approval evidence:** a recorded decision from the accountable authority, with scope, decision version/date, approved/rejected/deferred outcome, constraints and evidence of the authority's mandate. A design document, source comment, manifest default, historical test report or informal assumption is not an approval record.
- **Technical evidence:** traceable artifacts or observations supporting feasibility and correctness: repository revision, config version, diagrams, threat/permission matrices, vendor provenance, test vectors/results and explicit unknowns. Technical evidence cannot grant authority.
- A package is **CLOSED FOR DESIGN ENTRY** only when both evidence classes meet the criteria below, conflicts are reconciled, and remaining activation-only unknowns are explicit downstream gates. Closure permits design only; it does not authorize implementation, provisioning, installation or activation.

### Entry evidence packages

| Package | Decision | Authority / approval evidence | Technical evidence and acceptance criteria | Dependency / fail-closed result |
|---|---|---|---|---|
| EP-01 | D01 topology, FQDN/DNS, ingress, TLS and host | Recorded topology decision by the accountable deployment/network authority, including internal/public access scope and responsibility boundaries for DNS, ingress and TLS. | Deployment-context/data-flow diagram identifies client networks, host, edge termination, internal resolution and certificate responsibility. Public reachability claims must be evidenced or remain constraints. **Accept:** one bounded topology (or formally constrained alternatives with no installer-affecting ambiguity), explicit ownership and network interfaces; no assumed public IP, CGNAT, split-DNS or hairpin behavior. | Gates D02 and D06. Missing topology/ingress ownership blocks design entry. No DNS, router or firewall action is authorized. |
| EP-02 | D02 first-release service scope and dependency DAG | Recorded scope decision identifying included, excluded and conditional services/capabilities and authority to define deployment scope. | Inclusion matrix; startup/stop DAG; absent-by-default behavior for optional services; disposition of any Vite-only production capability. **Accept:** every reserved service has a disposition, every included dependency is justified, no optional service is implicitly activated, and no included capability relies on an unclassified development process. | Depends on EP-01; gates D06, D15 and service-package applicability. Unknown scope blocks orchestration design; excluded services remain absent. |
| EP-03 | D03 service identities/SIDs and NTFS ACL model | Approval of service isolation strategy and authority boundary for local account/managed identity creation and data ownership. | Per-service privilege model; resource/path classes for executable, immutable release, data, certificate and secret material; read/write/create/delete rights; inheritance and shared-resource rules. **Accept:** each included service has a least-privilege boundary, cross-service access is denied by default, path permission semantics are specified, and no interactive-user dependency exists. Exact account/SID values may be implementation outputs only if the approved model is unambiguous. | Depends on D02; informs D04, D13, D14 and D15. Missing isolation/ACL semantics blocks design entry. No account creation or ACL changes. |
| EP-04 | D04 secret custody and delivery | Approval identifying secret-class owners, who may authorize delivery/rotation/revocation, and the permitted custody/delivery category. No secret values are part of this package. | Secret-class inventory by included service; consumer/producer boundary; protected delivery interface; process/config exposure analysis; prohibition on frontend, command line, source, logs and ordinary operator output; rotation/revocation lifecycle requirements. **Accept:** every required secret class has an owner boundary and non-interactive delivery contract; optional secrets are all-or-nothing. | Depends on D02/D03; informs D07–D12 and D14. Missing custody/delivery interface blocks design entry. No secret provisioning. |
| EP-05 | D05 artifact provenance and immutability policy | Approval of acceptable upstream sources, artifact trust policy, pin/update authority and rollback acceptance boundary for Caddy and selected service wrapper/runtime artifacts. | In-scope executable inventory; source/version pin rules; signature/checksum verification procedure; immutable staging/release storage; verification record format; compatibility and rollback requirements. **Accept:** each installer-managed executable has reproducible provenance/verification, pinning, storage-integrity and controlled update/rollback contracts. No unpinned latest-download execution. | Depends on D02 and aligns with D15. Missing provenance policy blocks design entry. No artifact download, install or execution. |
| EP-06 | D06 edge routes, proxy trust and default-deny | Approval of edge trust boundary, policy owner and process for approving individual public/browser routes. This package does not approve any API route. | Topology-linked edge data-flow; static asset boundary; default-deny route model; exact method/path matching; unknown/encoded-path behavior; loopback-only upstreams; trusted proxy peer/header model; TLS/Origin/Cookie preservation; server-side secret injection; positive/negative test specification. **Accept:** no catch-all API proxy; /_ops/*, internal routes and Node ports are not browser/public ingress; every future allow route requires separate traceable approval. | Depends on D01/D02. Existing repository evidence proves DENY baseline only. Missing edge policy blocks design entry; all routes remain DENY. |
| EP-07 | D15 SCM lifecycle and recovery contract | Approval of operator authority model, elevated-consent boundary and acceptable service lifecycle/failure/recovery policy. | State machine for install/update/remove/start/stop/status/health/recover; idempotency and partial-failure behavior; dependency ordering; bounded stop/process-tree termination; unknown-port-owner refusal; reboot/failure policy; release rollback and data compatibility; audit trail. **Accept:** each operation has preconditions, bounded behavior, observable outcome and safe failure state; no lifecycle operation implicitly provisions authority or exposes routes. | Depends on D02/D03/D05 and D13/D14 interfaces. Missing lifecycle/consent/recovery semantics blocks design entry. No SCM changes. |
| EP-08 | D13 data ownership and durability interfaces (design-level only) | Recorded ownership boundaries for each in-scope data class and decision authority for backup/restore responsibility. RPO/RTO and retention can remain activation gates if explicitly deferred. | Data/interface inventory: service owner role, data location class, persistence mechanism, quiesce/close hook, backup consistency requirement, restore handoff, restore ordering and app/data rollback compatibility. SQLite WAL/SHM represented as a consistency set where applicable. **Accept for design:** every data-bearing service has an accountable role boundary, classified path/interface and coordination hook; no active database is assumed safe to copy. Exact RPO/RTO, off-host retention, integrity schedule and completed restore/nonce/key/application rollback drills remain activation evidence. | Depends on D02/D03/D04; informs D15 and service-specific D07/D09/D12. Missing owner/interface blocks design entry; incomplete operational targets block activation. |
| EP-09 | D14 logging and observability interfaces (design-level only) | Recorded policy authority for log classification, secret redaction, access ownership and retention decision process. Exact retention/alert recipients may remain activation gates if they do not alter the interface. | Log event classes/lifecycle points; sink abstraction and service identity write boundary; redaction rules for credentials, tokens, cookies, keys, nonces, query strings and paths; rotation/retention ownership; access/audit requirements; logging failure behavior; CSDL raw-error risk tracked as a service-specific closure item. **Accept for design:** included services have a defined logging interface, prohibited secret classes and explicit rotation/access ownership. Selected sink, exact retention/alerts, comprehensive tests and log backup/restore remain activation evidence. | Depends on D02/D03/D04; informs D15 and service-specific D12. Missing interface blocks design entry; unresolved implementation/redaction tests block activation. |

### Cross-package acceptance and evidence integrity

- Every package references exact repository revision(s), document/config versions and external evidence identifiers. Evidence must be current for the decision being closed.
- Authority evidence and technical evidence have separate statuses; neither implies the other.
- Contradictions are resolved by the accountable authority, not by selecting the more convenient artifact.
- Deferred activation details must be recorded as downstream gates with an owner boundary and fail-closed consequence.
- Unknowns may remain open only when they do not alter topology, service scope, identity, secret custody, artifact trust, route boundary or lifecycle behavior. Otherwise the affected package remains open.
- Caddy health/monitoring is a known technical gap. Do not treat Caddy as ready until a meaningful local health contract, test and manifest support are separately established.
- Historical Machine 2 test reports are supporting technical history only, not current staging, authority approval, installed-service evidence or proof of production configuration.

### Closure sequence

1. EP-01 bounds topology before EP-02 and EP-06 are finalized.
2. EP-02 determines applicable service branches and data/log interfaces.
3. EP-03 and EP-04 establish privilege and secret boundaries; EP-05 establishes executable trust policy.
4. EP-06 defines edge default-deny and the route-approval mechanism; it does not approve routes.
5. EP-08 and EP-09 define data/log interfaces early enough to constrain EP-07 lifecycle and recovery design.
6. EP-07 closes the SCM lifecycle contract against scope, identity, artifact, data and logging interfaces.
7. A separate entry review verifies all nine packages meet acceptance criteria and no unresolved ambiguity changes architecture. Only then may a separately authorized stage begin installer design.

### Current disposition and gate separation

- None of EP-01 through EP-09 is evidenced as fully closed by the reviewed repository. Target diagrams, runbooks, source contracts and deny policies are useful technical inputs but do not supply decision records. EP-06 is evidenced only as a DENY baseline; EP-08/EP-09 lack design-level owner/interface closure. Caddy health remains unsupported.
- **Installer-design entry: BLOCKED** until EP-01–EP-09 meet design-entry criteria and a separate entry review records acceptance.
- **Implementation/install: NOT AUTHORIZED** by design-entry closure. It requires separately approved implementation scope, verified artifacts, code/test review, explicit elevated consent and implementation evidence.
- **Production activation: BLOCKED** until applicable D07–D16 approvals, implementation evidence, Windows integration/recovery tests and authorized isolated staging acceptance are complete.
- Keep manifest installAuthorized=false and productionActivationAuthorized=false; preserve route DENY, internal-route non-exposure and loopback-only /_ops/*.
- No approver names, topology, FQDN, service scope, identities, secret store, artifact versions, route permissions, trust anchors, workbook paths, RPO/RTO, retention values or alert destinations were selected.
- No installer design/implementation, source edits, local Machine 2 inspection, tests/gates, SCM/service operations, provisioning, network changes, secret/identity/ACL/database changes, backup/restore or CI actions were performed.

**Stage 17.8.25.108: EVIDENCE-PACKAGE / CLOSURE-CRITERIA AUDIT COMPLETE. INSTALLER-DESIGN ENTRY: BLOCKED. IMPLEMENTATION/INSTALL: NOT AUTHORIZED. PRODUCTION ACTIVATION: BLOCKED.**

### Next stage — 17.8.25.109

Perform a bounded **evidence-source and decision-authority register audit** for EP-01–EP-09. Identify which evidence must originate from repository artifacts, host/network/vendor records, or accountable authority decisions; define minimum provenance and freshness requirements and conflict handling. Do not search for or infer personal approver identities, choose deployment values, create approval records, or begin installer design/implementation. Read GitHub main only; all gates remain fail-closed.

### Resume phrase

"Continue MysticOS from the 2026-12-16 Machine 2 session. Stage 17.8.25.108 is complete: nine evidence packages EP-01–EP-09 define separate authority/approval evidence, technical evidence, acceptance criteria, dependencies and fail-closed outcomes for D01–D06, D15 and the design-level D13/D14 interfaces. None is closed; installer-design entry remains BLOCKED, implementation/install is not authorized, and production activation remains BLOCKED. Resume read-only at Stage 17.8.25.109 using GitHub main only."


## 2026-12-16 — Evidence-source and decision-authority register audit

Stage **17.8.25.109** — read-only audit of the evidence-source and authority requirements for EP-01–EP-09. This register distinguishes the source that can authorize a decision from the source that can technically substantiate it. It does not create approvals, identify individual approvers, select deployment values, or authorize design or implementation.

### Evidence classes and minimum record

Use three non-interchangeable evidence classes:

1. **Repository evidence:** version-controlled source, manifest, route inventory, tests, architecture documents and policy records. Record repository, exact commit SHA, path, blob SHA, relevant lines/section, and whether the artifact is implemented behavior, target design, test specification or historical result. A repository document is not an authority decision unless it is itself a valid, explicitly authorized decision record.
2. **External/host technical evidence:** observations or records from Windows host/SCM/security controls, DNS/domain/ISP/network/edge providers, TLS/certificate systems, vendor release channels, secret-management systems, backup/logging systems and isolated staging. Record issuer/system, exact subject and scope, environment/host identifier, collection time in UTC, collection method/tool and version, source record or artifact ID, integrity/authenticity proof (signature, provider audit ID, cryptographic hash or independently captured output as applicable), collector/reviewer role, and limitations. Do not copy secret values into the register.
3. **Authority/approval evidence:** a durable decision record issued by the accountable authority for the exact decision scope. It must identify the authority role/mandate, decision ID and version, scope, outcome (approve/reject/defer), constraints, effective date, review/expiry condition, linked technical evidence IDs, and an authenticated record/signature or traceable governance-system audit reference. The repository currently does not establish the named deployment approvers or signed decisions. Do not infer them from job titles, code ownership, Founder/Council concepts, or document authorship.

Each evidence item must carry: unique evidence ID; package/decision ID; class; issuer/source; exact subject/scope; source path/URI or controlled record ID; version/commit/blob/hash; collected/issued timestamp; validity/revalidation trigger; integrity/authenticity method; collector and independent reviewer role; status; and limitations. Store references and metadata, not credentials, tokens, private keys, personal data or other secret payloads.

### EP-01–EP-09 source and authority matrix

| Package | Authority source required (role boundary only) | Technical evidence origins and minimum provenance | Freshness / revalidation trigger | Conflict handling and fail-closed result |
|---|---|---|---|---|
| **EP-01 / D01 — topology** | Recorded decision from deployment/network and domain/DNS authority covering internal/public scope, ingress ownership, host responsibility and TLS boundary. | Repository topology constraints plus host/network/provider records: domain/DNS ownership, current DNS answers and TTL, public IPv4/IPv6 and CGNAT posture, router/tunnel/edge ownership, host availability and certificate issuance/renewal responsibility. Preserve provider/host record IDs, timestamps, scope and independent verification. | Recheck DNS, address/reachability, ingress and certificate facts at design freeze and before implementation/staging; immediately reopen on provider, ISP, host, domain, ingress or TLS changes. | Authority decides topology policy; provider/host observations establish facts only. Any unresolved ownership, contradictory reachability or stale topology evidence leaves EP-01 open; no DNS/network action or topology assumption. |
| **EP-02 / D02 — scope and DAG** | Recorded product/capability and architecture scope decision with explicit included, excluded and conditional capabilities and authority to set release scope. | Repository manifest/source entry points, package scripts, Vite middleware and consumer references at exact commit; technical dependency graph and startup/stop/failure semantics derived from source, with each inferred edge traceable to code/config. | Revalidate against the exact source/manifest commit used for design and whenever service entry points, consumers, package scripts, manifest or middleware change. Scope approval must be reconfirmed for a materially changed release. | Source presence does not mean inclusion; reserved manifest rows do not mean activation. Resolve scope disagreement through the scope authority. Unclassified service or dependency keeps EP-02 open and optional services absent. |
| **EP-03 / D03 — identity and ACL** | Recorded security/Windows-host and resource-owner approval of isolation model, shared-identity exceptions and permission boundaries. | Windows host records: actual service account/SID and SCM binding; NTFS owner, DACL, inheritance and effective access for executable/release/config/data/cert/secret paths, including SQLite DB/WAL/SHM and workbook resources. Include command/tool version, host identity, collection time and access-test result under the actual service identity. Repository ACL helpers/designs are supporting source evidence only. | Host/ACL evidence is valid only for the observed host, paths and configuration at collection time. Recheck after account, group membership, path, inheritance, service configuration or ACL changes and during staging. | Approved model cannot override observed excessive access; host output cannot authorize a broader model. Any identity/SID mismatch, unreviewed inherited grant, unknown effective access or cross-service access leaves EP-03 open; no account or ACL mutation. |
| **EP-04 / D04 — secret custody** | Recorded secret/security authority decision naming secret-class ownership, permitted custody/delivery category and who may provision, rotate, revoke and recover. | Secret-manager/provider configuration and audit metadata, service identity access policy, environment/injection mechanism, rotation/revocation event IDs and negative exposure tests. Repository env-variable names and source consumers establish interfaces, not actual delivery. Never export secret values; use secret version IDs and redacted metadata. | Revalidate at each secret version/rotation, identity/policy change, service consumer change, provider change and staging/activation. Confirm revocation effectiveness at the point it is claimed. | Secret-store presence or a successful read does not constitute authorization. Conflicting ownership, unknown consumers, exposed values or unproven revocation leaves EP-04 open; no real secret provisioning. |
| **EP-05 / D05 — artifact provenance** | Recorded supply-chain/release authority decision defining acceptable upstreams, signature/checksum policy, pin/update authority and rollback acceptance. | Official vendor release metadata and exact binary/package; version, architecture, origin, signature chain and verification result, independently computed cryptographic hash, acquisition timestamp, immutable storage location/ACL, SBOM or dependency provenance where available, plus compatibility/rollback test records. Repository references are not proof that an artifact was acquired or verified. | Reverify exact artifact at acquisition and before installation if storage integrity is not continuously assured; revalidate on vendor advisory, revocation, signature-chain change, new version or altered artifact. | Vendor page, checksum and signature must identify the same exact artifact. Any mismatch, unverifiable signature, mutable artifact or ambiguous origin fails closed; no download execution or wrapper selection. |
| **EP-06 / D06 — edge and routes** | Recorded ingress/security authority decision approving the edge trust boundary and route-approval process. Each individual route requires its own traceable owner approval; EP-06 itself does not approve any route. | Exact source route inventory and commit; production edge config hash/version; listener/upstream/proxy-peer/TLS/Origin/Cookie policy; certificate/provider records; positive and negative tests for exact methods/paths, unknown/encoded aliases, internal/health paths, direct backend access and secret injection. Test environment and artifact/config hashes must be recorded. | Revalidate on every route, source, edge config, proxy, certificate, DNS, upstream or policy change and before each release/staging acceptance. | Authority approval governs allowed route; deployed config/tests prove enforcement. If inventory, approval and deployed config differ, disable/deny affected route and reopen EP-06. Preserve browser API DENY, internal DO NOT ROUTE and loopback-only /_ops/*. |
| **EP-07 / D15 — SCM lifecycle** | Recorded Windows operations/security authority decision for operator/elevation boundary, lifecycle operations, failure policy, recovery and rollback semantics. | Repository state-machine/spec and tests plus actual Windows SCM service definitions, wrapper binary/config hashes, service account, dependencies, start/stop/process-tree behavior, recovery actions, reboot, port-conflict and rollback observations from isolated staging. Record OS/build, wrapper/SCM version, test run ID, logs and exact tested artifact hashes. | Host/SCM observations are specific to OS build and service configuration; rerun after OS, wrapper, service definition, identity, dependency or recovery-policy changes and before activation. | A design contract cannot prove SCM behavior; a passing test cannot grant lifecycle authority. Any unbounded stop, unexpected service identity, unsafe partial failure or untested rollback leaves EP-07 open; no SCM changes. |
| **EP-08 / D13 — data interfaces** | Recorded data-owner and backup/recovery authority assignment for each data class, including who owns quiescence, backup, restore and rollback. | Repository persistence/path/close-hook source at exact commit; host data-path/ACL evidence; SQLite version, journal/synchronous settings and WAL/SHM consistency; backup-system job/config/audit IDs, backup artifact hashes, integrity checks, restore logs and ordered recovery results from isolated staging. For workbook sources, record owner-approved source/version/hash and read-only access evidence. | Revalidate on schema, path, owner, DB/runtime, backup tool, retention, key, quiescence or restore-order changes. Backup evidence must identify the exact recovery point; drill freshness must follow the separately approved operational target, not an invented interval. | Backup success is not restore proof; copying only a live SQLite main DB is not proof of WAL consistency. Unclear ownership, missing sidecars/consistency evidence, hash mismatch or failed restore leaves EP-08 open; no live-data operation. |
| **EP-09 / D14 — logging interfaces** | Recorded security/data authority decision for event classification, prohibited secret classes, log access ownership, redaction policy and retention decision process. | Repository logging call sites and tests at exact commit; sink configuration/version and service write ACL; redaction test vectors/results; rotation/retention/access audit records; alert routing and failure behavior; log backup/restore evidence. Include the known Excel CSDL raw-error path as a tracked source/test item until closed. | Revalidate on log call-site, sink, identity, policy, rotation, retention, alert, data classification or service change; rerun redaction tests against each release. | A policy document does not prove runtime redaction; clean sample logs do not prove all paths. Any secret-bearing output, raw CSDL error leakage, uncontrolled sink/access or missing retention owner leaves EP-09 open; do not activate affected service. |

### Freshness and conflict-resolution rules

- Do not assign one arbitrary TTL to all evidence. Authority decisions remain effective only within their stated scope and review/expiry conditions; reopen them on superseding decisions, material scope changes or loss of the authority's mandate.
- Dynamic observations (DNS, host state, SCM, ACL, certificates, provider/secret-manager policy, edge config and log sink) must be collected close enough to the gate they support to represent the same environment and exact configuration. Recollect after any relevant change.
- Source/test evidence must identify the exact commit and configuration under review. A test result does not transfer to a different source/config hash without a justified equivalence review and rerun decision.
- Vendor provenance must be checked against the exact acquired artifact, not merely a release page or a version string.
- Preserve conflicting evidence items and their provenance. Do not silently overwrite, average, or choose the newest timestamp. First determine whether the items cover the same subject, scope, environment and time. The accountable authority resolves policy/decision conflicts; the relevant technical owner investigates factual conflicts and supplies a corrected, independently reviewable observation.
- A newer item supersedes an older one only when issuer authority, scope, authenticity and supersession are established. Otherwise mark the package **CONFLICTED / OPEN**.
- Missing, stale, unauthenticated, unverifiable, out-of-scope or contradictory evidence is **NOT CLOSED**. Keep the affected package and every dependent gate fail-closed; do not infer approval from implementation, tests, operational convenience or document authorship.

### Repository-source observations and current limits

- The current manifest remains a staging inventory, not an installable authorization; the recorded policy flags remain `installAuthorized=false` and `productionActivationAuthorized=false`.
- The Operations Manager document is target architecture, not an approval record or observed Windows SCM implementation.
- The production route inventory remains inventory-only: browser API routes DENY, internal routes DO NOT ROUTE, and `/_ops/*` loopback-only.
- The adapter and health contracts describe six Node service health integrations; Caddy remains without an implemented health contract. Health/readiness is not evidence of authority, trust approval, provider validity or upstream readiness.
- Founder/Zalo runbook is operational guidance only; the Zalo account-linking design explicitly says production authentication is not enabled. Neither creates production authority or provider approval.
- Repository evidence cannot establish current Machine 2 host identity/ACL/runtime state, DNS/provider control, actual secret-manager configuration, vendor artifact integrity, production log sink, backup completion or staging acceptance. Those require their designated external/host evidence and separate authority decisions.
- This stage did not inspect Machine 2, query external providers, search for personal approver identities, create approval records, select deployment values, change source/config/manifest flags, run tests/gates, operate services/SCM, provision secrets/identities/ACLs, alter network/data, perform backup/restore, or invoke CI.

**Stage 17.8.25.109: EVIDENCE-SOURCE / DECISION-AUTHORITY REGISTER RECORDED. NO PACKAGE CLOSED. INSTALLER-DESIGN ENTRY: BLOCKED. IMPLEMENTATION/INSTALL: NOT AUTHORIZED. PRODUCTION ACTIVATION: BLOCKED.**

### Next stage — 17.8.25.110

Perform a bounded **evidence-package collection-readiness audit**: determine for EP-01–EP-09 whether each required evidence item has a defined collection method, source interface, evidence owner role, integrity check and safe storage/reference location; classify items as repository-collectable, host/operator-collectable, external-provider-collectable or authority-record-only. Identify prerequisites and collection hazards without collecting evidence or contacting external systems. Do not inspect Machine 2, query DNS/providers/vendors, collect secrets, create approvals, choose deployment values, or begin installer design/implementation. Read GitHub main only.

### Resume phrase

"Continue MysticOS from the 2026-12-16 Machine 2 session. Stage 17.8.25.109 is complete: EP-01–EP-09 now have distinct authority and technical evidence sources, provenance requirements, class-specific freshness/revalidation triggers, conflict handling and fail-closed outcomes. No approvals or deployment values were invented; no package is closed. Installer-design entry remains BLOCKED, implementation/install is not authorized, and production activation remains BLOCKED. Resume read-only at Stage 17.8.25.110 using GitHub main only."


## Stage 17.8.25.110 — Evidence-package collection-readiness audit

**Scope:** read-only assessment of whether EP-01–EP-09 have a defined safe collection path. This stage defines collection readiness only; it does not collect evidence, contact external systems, inspect Machine 2, or close any package.

### Collection-readiness matrix

| Package | Collection class | Defined collection method / source interface | Evidence owner role boundary | Integrity and validation | Safe storage / reference location | Readiness and hazards |
|---|---|---|---|---|---|---|
| **EP-01 / D01 — topology** | External-provider-collectable + host/operator-collectable + authority-record-only; repository-collectable for design constraints | Obtain domain/DNS ownership and record/export evidence from the authorized registrar/DNS control plane; obtain ISP/edge/tunnel/router facts from their authoritative consoles or signed service records; obtain host reachability and certificate state from approved host/network tooling; authority decision is a separately authenticated governance record. | Domain/DNS owner; network/edge provider owner; host/network operator; deployment authority. | Preserve provider record IDs, queried names, record types/TTL, address family, collection timestamp, host/environment scope and signed/exported response where available. Independently compare DNS answers and certificate subject/SAN/validity to the approved FQDN. | Repository may hold topology diagrams and evidence index only. Raw provider exports, host outputs and signed decisions belong in a controlled evidence repository with access/audit controls; exact location is not yet selected. | **PARTIAL — interfaces identifiable, not operationally ready.** Requires approved topology and authorized read-only access. Hazard: public IP, DNS, router, ISP and tunnel details can disclose infrastructure; redact unrelated account identifiers and never store credentials. |
| **EP-02 / D02 — service scope and DAG** | Repository-collectable | Pin exact Git commit; inspect manifest, package scripts, entry points, imports/consumers, Vite middleware, source tests and relevant docs through GitHub. Derive graph edges with source path/line and classify required/conditional/absent. Scope decision remains authority-record-only. | Architecture/release-scope authority; source auditor/reviewer. | Record commit SHA, each file path and blob SHA, line/section anchors, derivation method, reviewer and unresolved edges. Re-run on relevant source/config changes. | Versioned repository audit/handoff and a linked evidence index; no runtime data required. | **READY for repository collection only.** Hazard: source presence or manifest reservation must not be mistaken for approved release inclusion; test evidence from a historical commit does not transfer automatically. |
| **EP-03 / D03 — identity and ACL** | Host/operator-collectable + authority-record-only; repository-collectable for helper/design source | On the designated host, use read-only Windows SCM/service-account queries and NTFS owner/DACL/inheritance/effective-access inspection for each approved path; perform a separately authorized access test under the actual service identity. Capture DB, WAL/SHM and workbook paths individually. | Windows host/security operator; each data/resource owner; security authority approving the model. | Record host/OS build, service name and actual StartName/SID, canonical path, ACL SDDL or equivalent complete descriptor, inheritance, group expansion/effective-access result, command/tool version, timestamp and reviewer. Protect output integrity with hash and controlled capture. | Raw ACL/SCM outputs in controlled host-evidence store; repository stores only redacted summary and evidence IDs. | **NOT READY.** Requires designated host, approved path inventory, actual service identity and read-only collection authorization. Hazard: do not change ACLs, create accounts, start services, or infer effective access from owner/ACE snippets alone. |
| **EP-04 / D04 — secret custody** | External-provider-collectable + host/operator-collectable + authority-record-only; repository-collectable for variable names/consumers | Read-only secret-manager policy/version/audit metadata and service identity access policy; inspect protected injection configuration without retrieving secret payloads; use redacted negative-exposure tests in isolated staging only after authorization. Ownership and permitted operations come from an authenticated decision record. | Secret-class owner; secret-management/security operator; service owner; authority for provision/rotate/revoke/recover. | Store secret version identifiers, policy IDs, access/audit event IDs, consumer identity, timestamps and redacted test IDs. Verify access-denial and revocation through controlled audit evidence, never by exporting values. | Only secret metadata references in evidence index. Secret values/private keys remain exclusively in approved secret manager; no values in GitHub, handoff, logs or evidence bundle. | **NOT READY.** No selected secret store/delivery interface or authority boundary. Hazard: environment dumps, process command lines, screenshots and debug logs may disclose values; do not test by reading or copying secret material. |
| **EP-05 / D05 — artifact provenance** | External-provider-collectable + host/operator-collectable + authority-record-only | After upstream and version policy approval, retrieve official vendor release metadata and exact artifact through the approved channel; verify signature chain and checksum; independently hash the acquired binary; inspect immutable storage ACL and rollback compatibility evidence. No acquisition in this stage. | Supply-chain/release authority; artifact custodian; independent verifier. | Record vendor/product/version/architecture, official source URI, release and signature metadata, signer identity, verification tool/version/result, SHA-256, acquisition time, immutable artifact ID and reviewer. Verify the exact bytes that would be installed. | Binary stays in a controlled immutable artifact store; evidence index stores metadata/hash/signature references, not executable copies or credentials. | **NOT READY.** Vendor/version/upstream/pinning policy and artifact store are not selected. Hazard: release page/checksum alone does not authenticate acquired bytes; no unpinned download or execution. |
| **EP-06 / D06 — edge and routes** | Repository-collectable + host/operator-collectable + external-provider-collectable + authority-record-only | Repository route/source inventory at pinned commit; after separately authorized deployment, read-only export/hash of exact edge config and listener/upstream/TLS/proxy settings; provider certificate/DNS metadata; isolated positive/negative route tests against exact config. Individual route approval is a distinct authority record. | Ingress/security authority; each route owner; edge operator; certificate/provider owner; independent tester. | Bind route approval ID to exact method/path/owner; record source commit, deployed config hash, binary hash, certificate identity, test run ID/environment and positive/negative outcomes. Validate unknown/encoded paths, internal and health denial, direct backend denial and secret injection. | Repository retains route inventory and redacted test summaries; full edge config and provider exports in controlled deployment evidence store, with secrets/cert private keys excluded. | **PARTIAL — repository deny baseline collectable; deployment evidence unavailable.** Hazard: reading config can expose tokens/cert paths; tests must remain isolated and must not alter live ingress. Preserve current DENY / DO NOT ROUTE / loopback-only baseline. |
| **EP-07 / D15 — SCM lifecycle** | Repository-collectable + host/operator-collectable + authority-record-only; staging evidence only after approval | Review lifecycle specification/tests at pinned commit; when implementation and staging are separately authorized, collect read-only SCM service definitions, wrapper/config hashes, service identities, dependency/recovery settings and bounded lifecycle/reboot/rollback test records. | Windows operations authority; host operator; service owner; independent staging tester. | Record OS build, SCM service name/state/config, wrapper version/hash, identity/SID, dependency/recovery values, test run IDs, timestamps, process-tree and stop-time observations, logs and artifact hashes. | Repository stores design/test source; host outputs and staging logs in controlled evidence store, sanitized before indexing. | **PARTIAL — design/source can be collected; runtime proof cannot.** Requires implemented wrapper, approved service scope and staging authorization. Hazard: collection commands must be read-only; no install/start/stop/restart/recovery or unknown-port takeover. |
| **EP-08 / D13 — data interfaces** | Repository-collectable + host/operator-collectable + external-provider-collectable + authority-record-only | Inspect persistence, path resolution, close/quiescence hooks and SQLite settings at pinned commit; host read-only path/ACL/DB metadata collection; backup platform job/config/audit metadata; actual integrity/restore drill only in an approved isolated environment. Workbook source/version must be owner-confirmed. | Data owner per data class; backup/recovery operator; service owner; recovery authority. | Record DB/runtime versions, journal/synchronous settings, path class, WAL/SHM presence, backup job/run ID, recovery-point timestamp, artifact hashes, integrity-check output and ordered restore test ID. Validate complete SQLite consistency set and restore semantics. | Never copy live DBs or workbooks into GitHub. Store backup artifacts only in approved protected backup system; evidence store holds IDs, hashes, redacted results and recovery references. | **PARTIAL — source interfaces collectable; operational evidence not ready.** Requires data owners, path inventory, backup system and approved isolated restore. Hazard: reading/copying live SQLite files can affect confidentiality and produce inconsistent recovery; no live-data operation. |
| **EP-09 / D14 — logging interfaces** | Repository-collectable + host/operator-collectable + external-provider-collectable + authority-record-only | Inspect logging call sites/tests at pinned commit; after sink selection, collect redacted sink configuration, write ACL, rotation/retention/access/alert audit metadata; run synthetic redaction vectors in isolated staging. | Security/data authority; log service owner/operator; service owner; independent reviewer. | Record source commit/blob, sink ID/version, ACL, policy version, test vector IDs/results, rotation/retention job IDs, access audit IDs and redacted sample hashes. Explicitly test CSDL raw caught-error path. | Logs remain in approved sink; evidence store contains only redacted samples or hashes and metadata. Never attach raw logs containing tokens, cookies, keys, nonces, query strings or sensitive paths. | **PARTIAL — source review collectable; runtime sink/tests not ready.** Requires classification, sink and retention owner. Hazard: raw log capture can itself create a disclosure; CSDL raw error remains a tracked risk. |

### Cross-package collection controls

1. **Collection authorization precedes collection.** A named tool interface is not permission to query it. Each host/provider/staging collection needs an authorized operator, read-only scope, target identifier and approved time window. No credentials or privileged access are inferred.
2. **Separate evidence from authority.** Repository commits, host outputs, provider exports and test runs establish technical facts only. They do not close a governance decision unless the required authenticated authority record explicitly references them.
3. **Evidence envelope:** assign a unique evidence ID; record EP/D reference, class, issuer/source, exact subject/scope/environment, URI or controlled record ID, commit/blob/hash/version, collection time in UTC, tool/method version, integrity/authenticity result, collector/reviewer roles, limitations and status.
4. **Integrity:** hash exported files at collection and after transfer; retain vendor signatures/provider audit IDs where applicable; use immutable/versioned storage and access audit. A hash proves byte stability, not issuer authority or truth.
5. **Storage boundary:** repository/handoff may contain source citations, redacted conclusions and evidence IDs. No approved central evidence-store path is currently established. Until its owner, access controls, retention and audit are approved, do not place raw host outputs, provider exports, logs, database files, backups, secrets or private keys in GitHub or the working tree.
6. **Minimization:** redact account IDs, public infrastructure details not needed for the decision, personal data, secret values and unrelated records. Preserve enough metadata for independent verification.
7. **Freshness:** do not impose a universal TTL. Recollect dynamic host/provider/configuration observations at the relevant gate and after material changes; pin repository evidence to the reviewed commit; use authority decision validity/review conditions.
8. **Failure states:** mark each item READY FOR COLLECTION, BLOCKED BY AUTHORITY, BLOCKED BY INTERFACE/IMPLEMENTATION, or BLOCKED BY SAFE STORAGE. Missing interface, missing owner, unauthorized access, integrity failure, unsafe storage or unresolved conflict means NOT COLLECTED / NOT CLOSED.

### Stage 17.8.25.110 disposition

- **Repository-collectable now:** EP-02 source/scope evidence; EP-06 route/source deny baseline; repository portions of EP-01/03/04/05/07/08/09 (design/source facts only).
- **Not currently collectable as operational proof:** host SCM/identity/ACL/runtime data; DNS/network/edge/provider facts; secret-manager policy and revocation proof; acquired Caddy/WinSW artifacts; backup/restore runs; deployed log sink and retention; isolated staging.
- **Authority-record-only:** all governance decisions, including topology, scope, identity exceptions, secret custody, artifact trust policy, ingress boundary, data/log ownership and SCM lifecycle authority. None is created or implied by this audit.
- **Global blocker:** no approved controlled evidence-store location/owner/retention/access-audit contract is established in the reviewed repository. Raw evidence collection must not begin until that storage boundary and per-source collection authorization are approved.
- EP-01–EP-09 remain **OPEN**; this audit does not mark any package closed. Installer-design entry remains **BLOCKED**; implementation/install remains **NOT AUTHORIZED**; production activation remains **BLOCKED**.
- No Machine 2 inspection, DNS/provider/vendor query, secret retrieval, evidence collection, approval creation, deployment-value selection, installer design/implementation, source/config/manifest change, test/gate, service/SCM/network/data operation, backup/restore, or CI activity occurred.

**Stage 17.8.25.110: COLLECTION-READINESS AUDIT RECORDED. NO EVIDENCE COLLECTED. NO PACKAGE CLOSED. INSTALLER-DESIGN ENTRY: BLOCKED. IMPLEMENTATION/INSTALL: NOT AUTHORIZED. PRODUCTION ACTIVATION: BLOCKED.**

### Next stage — 17.8.25.111

Perform a bounded **evidence-store governance and retention requirements audit**: define the minimum controls and authority decisions required before a controlled evidence repository can be selected, including classification, access roles, immutable/versioned retention, auditability, encryption/key custody, backup/restore, deletion/legal hold and safe redaction. Distinguish mandatory controls from deployment-specific choices; do not select a vendor, location, retention duration, key system or approver. Do not create the store or collect evidence. Read GitHub main only.

### Resume phrase

"Continue MysticOS from the 2026-12-16 Machine 2 session. Stage 17.8.25.110 is complete: EP-01–EP-09 now have collection classes, methods/source interfaces, owner-role boundaries, integrity checks, safe storage boundaries, readiness classifications and collection hazards. Repository source evidence is collectable; operational host/provider/staging evidence and authority decisions are not. No approved evidence-store location/owner/retention/access-audit contract exists, so raw collection remains blocked. No evidence was collected and no package was closed. Installer-design entry remains BLOCKED, implementation/install is NOT AUTHORIZED, and production activation remains BLOCKED. Resume read-only at Stage 17.8.25.111 using GitHub main only."


## Stage 17.8.25.111 — Evidence-store governance and retention requirements audit

**Scope:** define minimum governance controls that must exist before selecting or creating a controlled evidence repository for EP-01–EP-09. This is a requirements audit only. It does not select a product, provider, location, retention duration, encryption/key system, approver or evidence-store owner, and does not create a store or collect evidence.

### 1. Governance boundary and mandatory decisions

A repository for operational evidence is a separate security boundary from the source-code repository. The GitHub handoff may retain source references, evidence IDs, hashes and redacted conclusions; it is not approved for raw host exports, provider records, logs, backups, database files, secrets, private keys or unrestricted infrastructure details.

Before store selection, the accountable governance process must record decisions for:

1. **Purpose and scope:** which evidence classes and EP packages the store may hold; explicitly prohibited payloads; whether it is authoritative, a controlled copy, or an index. A store must not silently become a secret manager, production log sink, backup repository or approval system.
2. **Data classification:** classification scheme and handling rules for host identity/ACL/SCM data, DNS/network topology, provider account metadata, service configuration, security logs, test output, backup metadata and approval records. Identify personal data, credentials, cryptographic material and sensitive infrastructure fields that must never be stored or must be separately protected.
3. **Ownership and accountability:** accountable evidence owner, operational custodian, access approver, retention/disposition authority, security reviewer and independent audit/review boundary. Role separation and delegated authority must be explicit; no person or role is inferred from repository authorship.
4. **Access model:** least-privilege read/write/export/delete roles; package/class-level scope; service identities versus human operator access; time-bounded elevation where justified; approval and periodic review of grants; break-glass controls; revocation and joiner/mover/leaver handling.
5. **Integrity and versioning:** unique evidence IDs, immutable/versioned object semantics, append-only history or equivalent tamper-evident controls, hash manifests, provenance envelope, correction/supersession links and independent verification. A hash alone proves byte identity, not source authenticity or decision authority.
6. **Auditability:** authenticated audit records for upload, read, export, metadata change, permission change, retention/legal-hold change, deletion, failed access and administrative action. Audit records need protected access, reliable timestamps, integrity protection, review ownership and a defined response path.
7. **Encryption and key custody:** encryption in transit and at rest; approved cryptographic baseline; key ownership, generation, access separation, rotation, backup, recovery, compromise response and destruction semantics. Evidence-store administrators must not automatically gain unrestricted decryption rights. Never place keys or secret payloads in evidence metadata.
8. **Retention and disposition:** approved retention schedule by evidence class and purpose; start event, minimum/maximum period, review trigger, legal/regulatory hold interaction, archival state, secure deletion method, deletion verification and exception authority. No common duration is assumed.
9. **Backup and recovery:** defined backup owner, consistency requirements, encryption and key recovery dependency, independent protection, recovery-point objective/retention authority, integrity verification, restore test and recovery access. The evidence store must not be its own only backup.
10. **Redaction and minimization:** approved field-level redaction rules, original-versus-redacted relationship, redaction tool/version, reviewer and validation. Preserve the protected original only when its classification and retention are approved; otherwise collect only the minimum safe derivative.
11. **Incident and compromise handling:** detect/report unauthorized access, tampering, accidental secret or personal-data ingestion, key compromise, retention bypass and loss of evidence. Define containment, access revocation, preservation, notification, forensic copy and revalidation of affected evidence.
12. **Portability and exit:** export format, metadata/provenance preservation, hash verification, encryption/key transition, legal-hold continuity, deletion confirmation and provider termination evidence. Avoid lock-in that prevents independent audit or recovery.

### 2. Required access-role separation

The following are role boundaries, not named people or assigned approvers:

| Role boundary | Minimum permitted responsibility | Prohibited implicit authority |
|---|---|---|
| Evidence submitter / collector | Submit evidence within an approved package, source, scope and collection window; attach provenance and integrity metadata. | Cannot approve the decision supported by their own evidence solely by being its collector. |
| Evidence custodian | Operate storage, versioning, backup and access controls; preserve records and report control failures. | Cannot change evidence meaning, approve deployment decisions, or silently remove records. |
| Package reviewer | Validate scope, provenance, integrity, redaction and technical consistency; mark evidence technically accepted/rejected/contested. | Technical acceptance is not governance approval or production authorization. |
| Decision authority | Approve/reject/defer the specific policy decision within documented mandate and scope. | Cannot make missing technical evidence true or waive unrelated independent gates by implication. |
| Security / privacy reviewer | Review classification, access, encryption, disclosure, retention, redaction and incident controls. | Does not automatically become data owner, evidence owner or deployment approver. |
| Retention / legal-hold authority | Set class-specific retention and hold/release/disposition rules under applicable obligations. | Cannot authorize collection outside the approved purpose or bypass access restrictions. |
| Independent auditor | Read authorized audit/provenance records and verify controls and decision traceability. | Must not alter source evidence or grant themselves operational privileges. |

Where staffing requires combined roles, the combination and compensating controls must be explicitly approved and auditable. Privileged store administration, evidence review and decision approval should remain separated where practicable. Emergency access must be time-bounded, justified, logged and independently reviewed.

### 3. Evidence lifecycle and state model

Every evidence object must have a stable ID and an envelope containing: EP/D reference; evidence class; issuer/source; exact subject, scope and environment; controlled source record or URI; commit/blob/hash/version where applicable; collection/issue time in UTC; collection method/tool version; integrity/authenticity result; collector and reviewer role; classification; redaction status; retention class and trigger; access scope; supersession/related IDs; status and limitations.

Required lifecycle states:

- **PROPOSED:** metadata/schema defined; no payload accepted.
- **AUTHORIZED TO COLLECT:** source, scope, collector role, collection window and destination are approved.
- **QUARANTINED:** received but not yet validated; inaccessible to ordinary consumers.
- **VALIDATED:** provenance, integrity, scope, classification and redaction checks passed.
- **ACCEPTED / CONTESTED / REJECTED:** package reviewer disposition with rationale; contested evidence remains preserved.
- **SUPERSEDED:** retained with a link to the replacement and reason; never silently overwritten.
- **ON HOLD:** deletion/disposition suspended under an authenticated hold.
- **DISPOSED:** deletion completed under approved policy with a verifiable disposition record, subject to legal/technical limits.

A transition must be attributable, timestamped and audited. A file upload or hash calculation alone does not advance evidence to VALIDATED or ACCEPTED. Authority decisions remain separate records linked to the evidence IDs they considered.

### 4. Retention, legal hold and deletion requirements

- Retention must be class- and purpose-specific, approved by the accountable retention authority, and mapped to a defined trigger (for example, collection, decision closure, release end or contract end) without selecting a duration in this audit.
- Preserve evidence needed to explain a decision, reproduce a technical finding or demonstrate a control, but do not retain unrelated raw records by default.
- A legal, regulatory, contractual or incident hold must suspend normal deletion for the defined scope. Hold issuance, scope changes and release must be authenticated and audited.
- Deletion must cover active objects, versions, replicas, caches, exports and backup expiry according to the approved policy. Where immutable backup media prevents immediate deletion, document the restriction, access isolation and expiry process; do not claim immediate erasure.
- Destruction of encryption keys may render data inaccessible but is not automatically equivalent to verified deletion of all copies. Record the method, affected object/version IDs, executor role, time, verification and residual backup/hold limitations.
- Superseded or rejected evidence should remain traceable for the approved retention period; never overwrite a conflicting observation to make the record appear consistent.

### 5. Encryption, backup and recovery requirements

- Transport protection must authenticate the storage endpoint and protect evidence and metadata from interception or alteration.
- At-rest encryption must cover primary storage, replicas, exports and backups. Key access must be separately controlled and auditable.
- Key recovery must be tested without placing recovery material alongside the protected evidence. Key loss, compromise or rotation must have defined impact analysis for evidence readability and integrity verification.
- Backups must preserve object versions, provenance envelopes, audit records, access policies and legal holds—not merely payload bytes.
- Restore tests must verify completeness, hashes, metadata relationships, access restrictions, hold state and audit continuity. A successful backup job is not restore proof.
- Evidence storage must not be the sole copy of source evidence where the source system has an independent authoritative record; nor should a source system be treated as the only retained copy where its retention is insufficient.
- Exact RPO/RTO, backup frequency, media, geographic placement and retention are deployment-specific decisions requiring accountable approval; none is selected here.

### 6. Redaction and safe-ingestion requirements

- Define prohibited payload classes before enabling ingestion: passwords, API tokens, cookies, private keys, signing keys, raw secret files, unredacted environment dumps, live database/workbook contents, and unrelated personal data.
- Collect references, version IDs, hashes and redacted policy metadata instead of secret values.
- Redaction must be deterministic or reproducibly documented, tested against synthetic secret markers, and reviewed for both missed disclosure and loss of evidentiary meaning.
- Preserve original and derivative linkage with separate access controls only when retention of the original is explicitly justified and approved.
- Quarantine untrusted uploads; validate file type/size and malware policy before making them available; do not execute submitted artifacts.
- Screenshots and terminal captures require review for incidental paths, account identifiers, tokens, cookies, private network details and unrelated windows before acceptance.

### 7. Mandatory controls versus deployment-specific choices

| Mandatory before any evidence-store selection/creation | Must be decided for the chosen deployment (not selected here) |
|---|---|
| Purpose, scope and prohibited data classes | Product/vendor and service tier |
| Accountable owner/custodian/reviewer/decision role boundaries | Hosting model and physical/region location |
| Classification and least-privilege access model | Exact identity provider and group names |
| Immutable/versioned or tamper-evident history | Exact retention durations and storage quotas |
| Authenticated audit trail and independent review | Exact audit export mechanism and alert thresholds |
| Encryption in transit/at rest and separate key custody | Cryptographic product, key service and rotation cadence |
| Backup, restore and key-recovery requirements | Backup schedule, RPO/RTO, replica topology |
| Redaction, minimization, quarantine and incident response | Tooling, automation and integration details |
| Legal-hold, deletion and disposition process | Jurisdiction-specific schedule and approved exceptions |
| Portability, export and verified exit/deletion | Contract terms, cost and vendor exit implementation |

A store cannot be selected merely because it offers encryption, versioning or audit logs. Its capabilities must be mapped to the mandatory controls, tested or independently evidenced, and accepted by the designated governance roles.

### 8. Preconditions before store selection and raw evidence collection

1. Approve the evidence purpose, scope and prohibited payloads.
2. Approve classification and package-to-class mapping for EP-01–EP-09.
3. Establish accountable owner, custodian, collector, reviewer, security/privacy, decision and retention role boundaries.
4. Approve least-privilege access, privileged administration, audit review and emergency access.
5. Approve integrity/versioning, provenance envelope and conflict/supersession semantics.
6. Approve encryption/key custody, backup/restore and key recovery requirements.
7. Approve class-specific retention, legal hold, deletion and disposition rules.
8. Approve redaction/quarantine and incident response.
9. Define portability/exit and independent verification requirements.
10. Only then evaluate candidate stores against the requirements and record a separate selection decision with evidence. After selection, configure and test the store under separate authorization before any operational evidence collection.

Until these conditions are met, the collection-readiness state remains **BLOCKED BY SAFE STORAGE** for all raw host/provider/log/backup/staging evidence. Repository source review remains possible through GitHub without moving raw evidence into the store.

### 9. Stage 17.8.25.111 disposition

- This audit defines mandatory governance controls and the decision boundaries needed before a controlled evidence repository can be selected.
- No vendor, location, region, retention duration, key-management product, named owner/approver, RPO/RTO, backup schedule or legal interpretation was selected.
- No evidence-store instance, folder, bucket, account, identity, encryption key, retention rule or integration was created or configured.
- No raw evidence, logs, secrets, host/provider exports, databases, backups or personal data were collected or uploaded.
- No EP package is closed. The repository does not currently establish an approved evidence-store owner, location, retention/access policy or authority record.
- Installer-design entry remains **BLOCKED**; implementation/install remains **NOT AUTHORIZED**; production activation remains **BLOCKED**.
- No Machine 2 inspection, provider/vendor query, external system access, approval creation, deployment-value selection, source/config/manifest change, test/gate, service/SCM/network/data operation, backup/restore or CI activity occurred.

**Stage 17.8.25.111: EVIDENCE-STORE GOVERNANCE REQUIREMENTS RECORDED. NO STORE SELECTED OR CREATED. NO EVIDENCE COLLECTED. NO PACKAGE CLOSED. INSTALLER-DESIGN ENTRY: BLOCKED. IMPLEMENTATION/INSTALL: NOT AUTHORIZED. PRODUCTION ACTIVATION: BLOCKED.**

### Next stage — 17.8.25.112

Perform a bounded **evidence schema and traceability model audit** for EP-01–EP-09: define the minimum logical record types and relationships for evidence items, package assessments, authority decisions, conflicts, supersession, collection authorizations, retention/legal holds and disposition events. Identify required fields, uniqueness and referential-integrity constraints, without choosing a database, file format, API, vendor, or implementing a schema. Do not create a store or collect evidence. Read GitHub main only.

### Resume phrase

"Continue MysticOS from the 2026-12-16 Machine 2 session. Stage 17.8.25.111 is complete: minimum evidence-store governance requirements are recorded for purpose/scope, classification, role separation, access, integrity/versioning, auditability, encryption/key custody, retention, legal hold/deletion, backup/restore, redaction, incident handling and portability. Mandatory controls are separated from deployment-specific choices. No vendor, location, duration, key system or approver was selected; no store was created and no evidence collected. EP-01–EP-09 remain open; installer-design entry remains BLOCKED, implementation/install is NOT AUTHORIZED, and production activation remains BLOCKED. Resume read-only at Stage 17.8.25.112 using GitHub main only."

## Stage 17.8.25.112 — Evidence schema and traceability model audit

**Scope:** define a storage-neutral logical model for evidence and governance traceability across EP-01–EP-09. Conceptual audit only; no database, serialization/file format, API, vendor or implementation is selected. No store is created and no evidence is collected.

### 1. Model boundaries and invariants

The model separates six concerns:
1. **Evidence identity and provenance:** what was observed, by which source, when, where, under what scope and with what integrity.
2. **Package assessment:** whether a defined evidence set satisfies a specific EP/D requirement at a pinned revision.
3. **Authority decision:** who, under what mandate, approved/rejected/deferred a bounded governance decision and which evidence it considered.
4. **Collection authorization:** permission to collect a bounded source/target/scope during a bounded window; not evidence acceptance or deployment approval.
5. **Conflict and supersession:** preserve contradictory observations and explicit replacement relationships; never overwrite history.
6. **Retention and disposition:** legal holds, retention decisions and auditable disposal, independent of technical acceptance.

Core invariants:
- Every record has an immutable unique identifier and creation timestamp; corrections are append-only revisions/events.
- Relationships use stable IDs, never filenames, display names, mutable paths or array positions.
- Every accepted assessment references exact evidence versions and exact requirement/repository revisions.
- Authority decisions reference exact subject, scope, evidence set and validity conditions. Approval for one service, route, environment or version does not authorize another.
- Collection authorization precedes collection. Evidence outside authorization is marked unauthorized/exceptional and cannot silently become accepted.
- Evidence acceptance, package closure, authority approval, installer-design entry, implementation authorization and production activation are distinct.
- Retention/legal hold does not change technical truth or acceptance.
- Hashes establish byte identity only; provenance, issuer authenticity, authority and semantic correctness require separate validation.

### 2. Logical record types

| Record type | Purpose | Minimum required fields |
|---|---|---|
| **EvidenceItem** | Stable identity for one artifact or bounded observation. | evidence_id; evidence_type; package_refs; requirement_refs; source_id; subject_scope; environment; issued_at_utc when available; collected_at_utc; collector_role_ref; collection_authorization_ref; classification; payload_locator or metadata_only; representation_type; byte_length when applicable; integrity_manifest_ref; provenance_ref; redaction_state; lifecycle_state; created_at_utc. |
| **EvidenceVersion** | Immutable exact revision or redacted derivative. | evidence_version_id; evidence_id; monotonic version_sequence; content_digest and algorithm when bytes exist; content_length; created_at_utc; created_by_role_ref; derivation_type; parent_version_refs; optional supersedes_version_ref; change_reason; validation_state. |
| **SourceDescriptor** | Identifies source system/repository without credentials. | source_id; source_class (repository/host/provider/vendor/test/authority/other); issuer_or_system; source_locator or controlled reference; safe tenant/host/environment scope; source_version_or_record_id; authenticity_method; observed_at_utc; limitations. |
| **ProvenanceRecord** | Explains production and transfer. | provenance_id; evidence_version_ref; source_ref; collection_method; tool_name/version; collector_role_ref; collection_authorization_ref; started_at_utc; completed_at_utc; transfer/integrity_checks; reviewer_role_ref; limitations; recorded_at_utc. |
| **IntegrityManifest** | Records byte integrity and authenticity checks. | integrity_manifest_id; subject_version_ref; digest_algorithm; digest_value; measured_at_utc; measuring_tool/version; optional signature_or_attestation_ref; verification_result; verifier_role_ref; verification_time_utc; limitations. |
| **PackageRequirement** | Versioned acceptance criterion. | requirement_id; package_ref; requirement_version; requirement_text_or_control_ref; requirement_class (technical/authority/operational); mandatory_flag; effective_from; optional effective_until; approval_basis_ref where governed. |
| **PackageAssessment** | Reviewer conclusion against pinned requirements. | assessment_id; package_ref; assessment_revision; requirement_refs; evidence_version_refs; repository_commit_ref and blob refs; environment_scope; assessor_role_ref; assessed_at_utc; result (open/insufficient/technically-accepted/contested/rejected); rationale; limitations; conflict_refs; optional supersedes_assessment_ref. |
| **AuthorityDecision** | Authenticated governance decision. | decision_id; decision_type; decision_subject; decision_scope; decision (approve/reject/defer/revoke); authority_role_ref; mandate_or_delegation_ref; decided_at_utc; effective_from/to; conditions; evidence_version_refs; assessment_refs; optional supersedes_or_revokes_decision_ref; decision_record_authenticity_ref; review_due_or_trigger; rationale. |
| **CollectionAuthorization** | Bounded permission to collect specified evidence. | authorization_id; package_refs; source_refs; target_scope; permitted_methods; collector_role_refs; destination_class; allowed_data_classes; prohibited_data_classes; valid_from/to; authorizing_decision_ref; approval_authenticity_ref; revocation_state; created_at_utc. |
| **EvidenceConflict** | Captures contradictory evidence or incompatible interpretations. | conflict_id; subject_or_claim; evidence_version_refs; detected_at_utc; detector_role_ref; conflict_type; impact_scope; status (open/under-review/resolved/unresolved); resolution_rationale; resolver_role_ref; resolved_at_utc; resolution_evidence_refs; authority_decision_ref when required. |
| **SupersessionLink** | Explicitly relates prior record/version to successor. | supersession_id; prior_record_ref; successor_record_ref; relationship_type; reason; effective_at_utc; created_by_role_ref; optional supporting_decision_or_assessment_ref. |
| **RetentionPolicy** | Versioned retention/disposition requirements. | retention_policy_id; policy_version; evidence_class_scope; purpose_scope; retention_trigger; duration_or_rule_ref; hold_precedence; archive_rule; disposition_method; deletion_verification_rule; approving_authority_decision_ref; effective_from/to; review_trigger. |
| **LegalHold** | Authenticated hold suspending disposition. | hold_id; hold_type; authority_record_ref; scope_selector; affected_evidence_refs or queryable scope snapshot; issued_at_utc; effective_at_utc; issuer_role_ref; status; release_authority_ref; released_at_utc; release_reason; audit_event_refs. |
| **DispositionEvent** | Auditable archive/deletion/expiry event. | disposition_event_id; evidence_version_refs; retention_policy_ref; hold_check_result; disposition_type; requested_by_role_ref; authorized_by_decision_ref; executed_by_role_ref; started/completed_at_utc; target_copies_and_replicas; verification_method/result; backup_expiry_or_residual_limits; failure_reason; audit_event_ref. |
| **AuditEvent** | Append-only accountability record. | audit_event_id; event_type; actor_role_ref or authenticated principal; occurred_at_utc; subject_record_ref; action; redacted before/after state; authorization_ref; source_context; result; correlation_ref; integrity_protection_ref. |
| **RoleMandate** | Defines accountable role and authority scope. | role_ref; role_type; mandate_scope; granting_authority_decision_ref; valid_from/to; separation_constraints; delegation_ref; revocation_ref. |

Payload may be absent for metadata-only evidence, such as a repository commit/blob or provider audit record ID. Such an item explicitly sets metadata_only=true, preserves a controlled reference and records source-retention/freshness limitations. A locator does not prove that the object remains available or authentic.

### 3. Relationships and cardinality

- One Package has many versioned PackageRequirements and PackageAssessments; each assessment belongs to exactly one package and one pinned requirement set.
- One EvidenceItem has one or more immutable EvidenceVersions; each version belongs to exactly one item. Redacted derivatives are separately linked and do not overwrite originals.
- Each EvidenceVersion has appropriate provenance and integrity records. Metadata-only evidence may use a signed source reference or provider record ID instead of a payload digest, with limitations explicit.
- Each PackageAssessment references exact evidence versions and may reference conflicts. It records missing requirements; absence is never a pass.
- An AuthorityDecision may reference multiple assessments/evidence versions but has one explicit subject and bounded scope. Supersession/revocation requires a new linked decision.
- A CollectionAuthorization may cover multiple items only when source, target, method, collector, data class and time bounds are explicit. Each item references the authorization or records why it was outside authorization.
- An EvidenceConflict references at least two incompatible claims/versions or a documented inconsistency. Resolution never deletes either side.
- SupersessionLink is directed and acyclic. Multiple successors require explicit justified relationships; prior records remain addressable.
- RetentionPolicy assignment is versioned and deterministic by evidence class/purpose. Missing assignment is retention_unassigned and blocks ingestion/retention.
- LegalHold covers explicit items or a frozen scope snapshot. Release requires designated authority and audit event.
- DispositionEvent enumerates every affected version/copy/replica or uses a reproducible scope snapshot. Any active or unknown hold blocks destructive disposition.
- Every state transition, authorization grant/revocation, conflict resolution, decision supersession/revocation, hold change and disposition creates an AuditEvent.

### 4. Uniqueness, referential integrity and validation constraints

1. IDs are globally unique within the logical registry and never reused; labels are not identifiers.
2. (evidence_id, version_sequence) is unique; version sequences are monotonic and immutable.
3. A digest is scoped to its algorithm and exact bytes/representation. Identical digests do not imply identical source, purpose or authority.
4. Timestamps are timezone-aware UTC instants. Source-issued time and collection time are distinct; unknown source time remains null with reason.
5. Every foreign reference resolves to an existing record or explicitly declared external controlled reference with issuer, locator, verification method and availability limitation.
6. An assessment cannot use unvalidated or unauthorized evidence as accepted support. Such evidence may be context/contested only with explicit limitation.
7. An assessment pins exact requirement versions and repository commit/blob SHAs. Relevant source/config/requirement changes require a new assessment.
8. Authority decisions require a valid mandate at decision time, authenticated record, explicit subject and scope. Expired, revoked or out-of-scope decisions cannot satisfy a gate.
9. Collection authorization must be valid at collection time and match source, target, method, collector, destination and data classes. Expired/revoked authorization invalidates later collection.
10. A role cannot approve its own collection or technical assessment where separation is required; exceptions must be explicit, scoped and audited.
11. Material unresolved conflicts force the affected assessment to remain contested/insufficient.
12. Supersession graph must be acyclic; prior records retain historical acceptance/decision state.
13. Retention-policy resolution must be deterministic. Overlapping or missing assignments are validation failures, not implicit defaults.
14. Legal hold overrides normal disposition. No destructive action proceeds while an applicable hold is active or status unknown.
15. Disposition requires prior authorization, completed hold check, enumerated copies/replicas, verification and residual-backup limits. Partial deletion is never reported as complete.
16. Audit events are append-only, attributable and protected against silent alteration; corrections use compensating events.
17. Records must not embed secrets, private keys, unrestricted environment dumps or raw sensitive databases. Schema validation does not replace content scanning and human review.
18. Unknown/unavailable evidence is explicit (unknown, unavailable, not_collected or not_applicable) with rationale; never coerced to false, zero, empty-success or accepted.

### 5. Gate and package traceability

| Package | Technical evidence links | Authority-decision links | Critical negative/absence assertions |
|---|---|---|---|
| **EP-01 / D01** | DNS/provider/host topology, certificate metadata, source architecture constraints. | Topology/FQDN/ingress decision and network ownership mandate. | No assumed public reachability, tunnel, DNS owner or TLS responsibility. |
| **EP-02 / D02** | Pinned manifest, source entry points, dependency graph, package scripts and Vite middleware. | Release-scope and dependency-DAG decision. | Reserved service is not automatically included; optional service remains absent without approval. |
| **EP-03 / D03** | SCM identity/SID, ACL descriptors, inheritance/effective-access and authorized service-identity tests. | Identity isolation and ACL exception decisions. | Interactive user ownership or an ACL ACE alone is not proof of service access. |
| **EP-04 / D04** | Secret-manager policy/version/audit metadata and redacted delivery/revocation tests. | Secret-class ownership and provision/rotate/revoke/recover authority. | No secret value in evidence; local format validation is not provider verification. |
| **EP-05 / D05** | Vendor release/signature metadata, exact artifact digest, verification record and immutable-store evidence. | Approved upstream, pinning, trust and update/rollback policy. | A checksum page alone does not prove acquired artifact authenticity. |
| **EP-06 / D06** | Route inventory, deployed config/binary/certificate references, isolated positive/negative tests. | Ingress boundary and per-route approval records. | DENY baseline is not an allowlist; no browser ingress to internal/health/Node ports. |
| **EP-07 / D15** | Wrapper/SCM configuration, identity/dependency/recovery records, lifecycle/reboot/rollback tests. | Operator authority, elevated consent and lifecycle/recovery policy. | Target design commands do not prove implemented SCM behavior. |
| **EP-08 / D13** | Persistence/path/SQLite metadata, backup job IDs, integrity and isolated restore tests. | Data ownership, backup/recovery responsibility, RPO/RTO/retention decisions. | Live DB/WAL/SHM or workbook copy is not assumed consistent; backup job is not restore proof. |
| **EP-09 / D14** | Logging source refs, sink policy/ACL, redaction vectors, rotation/access audit and CSDL regression test. | Classification, log ownership, access and retention decisions. | Client error redaction does not prove process-log redaction; raw CSDL error risk remains open. |

### 6. Gate evaluation rules

- **Evidence item accepted** means provenance, scope, integrity, classification and redaction passed review; it does not approve the package or governance decision.
- **Package technically accepted** means every mandatory technical requirement has accepted evidence, no material unresolved conflict remains, and missing/negative evidence is explicitly resolved. Authority-only requirements remain pending separately.
- **Governance decision approved** means an authenticated decision authority approved the exact subject and scope; it does not substitute for technical evidence.
- **Installer-design entry eligible** requires the separately defined EP-01–EP-09 closure conditions and a recorded entry decision; schema status alone cannot satisfy it.
- **Implementation authorized** and **production activated** require their own explicit scoped decisions and technical gates. No inheritance from design entry.
- Missing, stale, out-of-scope, unauthorized, unverified, contested or held evidence cannot satisfy a positive gate unless the governing criterion explicitly permits it and the exception is authenticated, bounded and audited.
- Package status derives from current assessment and required authority decisions; historical assessments and decisions remain immutable and queryable.

### 7. Stage 17.8.25.112 disposition

- Storage-neutral logical model defined for evidence items/versions, source/provenance/integrity, requirements/assessments, authority decisions, collection authorizations, conflicts, supersession, retention policies, legal holds, disposition, audit events and role mandates.
- Required fields, relationships, uniqueness, referential integrity, lifecycle and fail-closed gate semantics documented.
- No database, file format, API, schema language, vendor or implementation selected or created.
- No evidence store, collection authorization, authority decision or evidence item created; no data collected.
- No EP package closed. Evidence-store governance/selection remains unresolved; raw operational evidence collection remains blocked by safe storage and collection authorization.
- Installer-design entry remains **BLOCKED**; implementation/install remains **NOT AUTHORIZED**; production activation remains **BLOCKED**.
- No Machine 2 inspection, provider/vendor query, external system access, approval creation, deployment-value selection, source/config/manifest change, test/gate, service/SCM/network/data operation, backup/restore or CI activity occurred.

**Stage 17.8.25.112: LOGICAL EVIDENCE SCHEMA AND TRACEABILITY MODEL RECORDED. NO IMPLEMENTATION OR STORE CREATED. NO EVIDENCE COLLECTED. NO PACKAGE CLOSED. INSTALLER-DESIGN ENTRY: BLOCKED. IMPLEMENTATION/INSTALL: NOT AUTHORIZED. PRODUCTION ACTIVATION: BLOCKED.**

### Next stage — 17.8.25.113

Perform a bounded **evidence-state transition and gate-evaluation consistency audit**: test the logical lifecycle for invalid transitions, race/ordering cases, revoked or expired collection authorization, evidence arriving after authorization expiry, changing source revisions, unresolved conflicts, supersession chains, active/unknown legal holds, partial disposition and revoked authority decisions. Define deterministic fail-closed outcomes and audit events without implementing code, selecting storage technology or creating records. Read GitHub main only.

### Resume phrase

"Continue MysticOS from the 2026-12-16 Machine 2 session. Stage 17.8.25.112 is complete: a storage-neutral logical model defines evidence items/versions, sources/provenance/integrity, package requirements/assessments, authority decisions, collection authorizations, conflicts, supersession, retention policies, legal holds, disposition events, audit events and role mandates, with required fields, relationships and fail-closed integrity constraints. No database, format, API or implementation was selected; no store or evidence was created. EP-01–EP-09 remain open; installer-design entry remains BLOCKED, implementation/install is NOT AUTHORIZED, and production activation remains BLOCKED. Resume read-only at Stage 17.8.25.113 using GitHub main only."

## Stage 17.8.25.113 — Evidence-state transition and gate-evaluation consistency audit

**Scope:** validate the Stage 112 logical model against invalid transitions, time/order races, changing source revisions, conflicts, supersession, holds, partial disposition and revoked authority. Conceptual consistency audit only; no implementation, storage technology, operational record or collection is introduced.

### 1. Model correction: separate lifecycle dimensions

The Stage 111 lifecycle list combines states that are not mutually exclusive: an evidence item can be technically validated and simultaneously subject to legal hold. The Stage 112 record types support separation, so the consistent model uses independent state dimensions:

- **Evidence processing state:** PROPOSED → QUARANTINED → VALIDATED → ACCEPTED | CONTESTED | REJECTED; a valid successor may cause SUPERSEDED. DISPOSED is a terminal disposition outcome for a specific version/copy set, not a replacement for its historical review result.
- **CollectionAuthorization state:** DRAFT → ACTIVE → EXPIRED | REVOKED | CONSUMED/CLOSED. Authorization is a permission record, not an evidence-item state. ACTIVE is bounded by validity time and all source/target/method/collector/data-class/destination constraints.
- **Assessment state:** OPEN → IN_REVIEW → TECHNICALLY_ACCEPTED | INSUFFICIENT | CONTESTED | REJECTED; a new assessment revision is required when inputs or criteria change.
- **AuthorityDecision state:** PROPOSED → AUTHENTICATED → EFFECTIVE → EXPIRED | REVOKED | SUPERSEDED, with REJECTED or DEFERRED outcomes. Authentication and effectiveness are not inferred from a typed status alone.
- **Retention/hold state:** retention assignment is independently resolved; legal hold is PENDING_VALIDATION → ACTIVE → RELEASED, or REJECTED/INVALID. A pending or indeterminate hold request blocks destructive disposition until applicability is resolved.
- **Disposition state:** NOT_REQUESTED → REQUESTED → AUTHORIZED → EXECUTING → VERIFIED_COMPLETE | VERIFIED_PARTIAL | FAILED. VERIFIED_PARTIAL and FAILED are not successful deletion.

This removes the false implication that ON HOLD replaces VALIDATED, or that AUTHORIZED TO COLLECT means evidence exists. Holds overlay evidence and disposition states; they do not rewrite technical assessment history.

### 2. Allowed transitions and prohibited shortcuts

| Object | Allowed transition / event | Required guard | Prohibited shortcut and fail-closed result |
|---|---|---|---|
| Evidence item/version | PROPOSED → QUARANTINED | Intake metadata, source identity and collection context recorded; payload remains isolated. | Direct upload to generally accessible/accepted state: reject intake, quarantine and audit. |
| Evidence version | QUARANTINED → VALIDATED | Provenance, scope, integrity/authenticity, classification, redaction and authorization checks pass. | Hash-only validation or missing provenance: remain QUARANTINED. |
| Evidence version | VALIDATED → ACCEPTED / CONTESTED / REJECTED | Authorized reviewer records rationale and scope. | Self-approval or missing reviewer mandate: reject transition and audit. |
| Evidence version | Any non-disposed state → SUPERSEDED | Explicit successor version/item, reason and directed acyclic link. | In-place replacement or deleting predecessor: reject; preserve both and record conflict/attempt. |
| Assessment | OPEN/IN_REVIEW → terminal assessment result | Exact requirement versions, evidence versions, source revision, reviewer and mandatory gaps/conflicts evaluated. | Assessment against moving/unpinned inputs: remain OPEN/INSUFFICIENT. |
| Collection authorization | DRAFT → ACTIVE | Authenticated decision, valid mandate, explicit source/target/method/collector/data/destination and time bounds. | Broad or indefinite permission: reject activation. |
| Collection authorization | ACTIVE → EXPIRED/REVOKED/CLOSED | Time boundary, authenticated revocation or explicit closure; event timestamped. | Revocation by unauthorized actor or retroactive status edit: reject and audit. |
| Authority decision | PROPOSED → AUTHENTICATED → EFFECTIVE | Signature/authenticity, mandate validity, subject/scope, conditions and effective interval validated. | Typed approval, missing mandate or ambiguous scope: not effective. |
| Authority decision | EFFECTIVE → EXPIRED/REVOKED/SUPERSEDED | Expiry or new authenticated decision from competent authority. | Editing old decision in place: reject; append linked event/decision. |
| Legal hold | PENDING_VALIDATION → ACTIVE | Issuer/authority, scope and effective time validated. | Unverified hold treated as absent: destructive operations remain blocked pending resolution. |
| Legal hold | ACTIVE → RELEASED | Explicit release by designated authority; scope and time recorded. | Automatic expiry or release by custodian without mandate: reject; keep hold active. |
| Disposition | REQUESTED → AUTHORIZED → EXECUTING | Retention eligibility, authority, complete target-copy inventory and fresh hold check. | Missing copy inventory, unknown hold or policy: block before destructive action. |
| Disposition | EXECUTING → VERIFIED_COMPLETE | Every in-scope copy/replica/version disposition verified; backup residuals handled per policy. | One failed/unknown target: cannot claim complete; record VERIFIED_PARTIAL or FAILED. |

No transition erases a prior state, reviewer, authorization, conflict, hold or decision. Every accepted/rejected transition attempt creates an append-only AuditEvent with actor, subject, timestamp, guard result, correlation reference and redacted before/after state.

### 3. Time, ordering and race-condition outcomes

1. **Authorization expiry during collection:** collection must be authorized at the actual collection event time, not merely when queued or started. If the collection crosses expiry and the source cannot provide a trustworthy completion/observation timestamp, quarantine the result as authorization-indeterminate; do not validate it as authorized evidence.
2. **Evidence arrives after expiry/revocation:** arrival time alone does not prove when collection occurred. Require trusted source-issued/collection timestamp and matching authorization scope. If absent or unverifiable, mark authorization status UNKNOWN/OUT_OF_WINDOW, preserve in quarantine only if safe-ingestion policy permits, and exclude from positive gate support.
3. **Revocation concurrent with collection:** use one authoritative event ordering for authorization and collection. If ordering cannot be established, fail closed as indeterminate; do not infer based on client receipt order.
4. **Revocation after valid collection:** later authorization revocation does not retroactively invalidate a collection proven within the valid window and scope. It blocks subsequent collection. A separate decision may challenge the evidence for other reasons.
5. **Authorization scope changes:** changes create a new authorization/version and audit event. They do not broaden a completed collection retroactively.
6. **Source revision changes during assessment:** assessment pins source commit/blob/version and observation time. If current source differs, the prior assessment remains historically valid only for its pinned revision; a gate requiring current revision becomes stale/OPEN until reassessed.
7. **Source changes during capture:** record source revision before and after capture. If they differ and no immutable snapshot/transactional source version proves consistency, mark evidence inconsistent/CONTESTED and recollect under valid authorization.
8. **Clock uncertainty:** use timezone-aware UTC and trusted source/collector time with recorded clock-quality/offset. If uncertainty overlaps an authorization or decision boundary, classify as indeterminate and block positive use.
9. **Duplicate delivery/retry:** idempotency uses stable source event/object identity plus exact version/digest and collection context. Link duplicates to the existing evidence record; do not create a second acceptance or disposition side effect.
10. **Out-of-order events:** retain occurrence time and registry receipt time separately. Recompute current status from ordered authenticated event history; late arrival must not overwrite later revocation, hold or supersession.
11. **Concurrent assessments:** each assessment references a fixed input set and revision. If a conflict, revocation, hold or source update is recorded before gate decision, include it; uncertain ordering leaves the gate blocked pending reconciliation.
12. **Replay:** previously used authorization, decision or disposition requests cannot repeat an action. Use unique event IDs and consumed/closed state; repeated requests return the prior result and create an auditable duplicate-attempt event.

### 4. Conflicts, supersession and source drift

- A material conflict moves the affected current assessment to CONTESTED or INSUFFICIENT; it does not mutate evidence versions.
- Resolve a conflict only through a documented record identifying claims, evidence versions, rationale, resolver mandate and any required authority decision. A reviewer cannot resolve an authority question outside their mandate.
- Resolution does not erase the conflict. Preserve it as RESOLVED with immutable history and linked resolution evidence.
- Supersession creates a new directed link and successor assessment. Prior evidence/assessment/decision remains addressable with its original scope and result.
- A supersession cycle, missing predecessor/successor, ambiguous replacement scope or untrusted successor preserves both records and leaves the current assessment CONTESTED/INSUFFICIENT.
- A source revision change does not automatically supersede every prior evidence item. It makes the prior assessment stale for a gate requiring current revision; new capture/assessment must establish the changed fact.
- A source disappearing or becoming inaccessible is UNAVAILABLE, not evidence of deletion, failure or continued validity. Existing evidence remains subject to retention and freshness criteria.
- If a new observation contradicts accepted evidence, append a conflict and re-evaluate affected gates. Do not silently downgrade or rewrite old acceptance; preserve both versions and the re-evaluation event.

### 5. Holds, retention and disposition consistency

- Evaluate hold applicability against explicit evidence IDs and the hold's frozen scope snapshot. A dynamic query without a frozen evaluation boundary is insufficient for destructive decisions.
- Any active, pending-validation, conflicting or unknown applicable hold blocks destructive disposition. A hold received during execution pauses remaining destructive actions where technically possible and triggers incident/escalation review for actions already completed.
- Release applies only to the exact hold scope and effective time. It does not automatically authorize deletion; retention eligibility and separate disposition authorization are still required.
- Retention-policy changes apply according to approved effective dates and transition rules. They cannot retroactively authorize deletion or shorten a binding hold without competent authority.
- Before execution, disposition rechecks policy version, authorization validity, hold state and complete replica/copy inventory. A stale preflight check is insufficient.
- VERIFIED_COMPLETE requires positive verification for every enumerated target, version, replica, export and applicable backup lifecycle. Inaccessible copies or backup media with pending expiry remain explicit residuals and prevent a claim of complete erasure.
- If some copies are removed and others fail/remain inaccessible, record VERIFIED_PARTIAL, exact completed/remaining targets, reason, containment and next action. Never report full deletion based on retry count or elapsed time.
- If a hold is discovered after partial deletion, stop further deletion, preserve surviving copies, record what was already removed, notify designated authority and retain the incident/audit trail. Do not claim restoration unless independently verified.
- Archival is a separate disposition type; preserve integrity, provenance, access restrictions, hold metadata and audit continuity. Archival is not deletion.

### 6. Authority revocation and gate reevaluation

- An authority decision is effective only within its exact subject, scope and validity interval. Gate evaluation checks status at decision time and again at gate effective/activation time.
- Revocation or expiry prevents future reliance. If it concerns an approval already relied upon, affected gate status becomes REASSESSMENT_REQUIRED/BLOCKED from the revocation effective time; past actions remain in audit history and require impact review, not historical rewriting.
- A replacement decision explicitly supersedes/revokes the prior decision and identifies its own evidence set, conditions and scope. Approval does not inherit from a revoked predecessor.
- Revocation of a role mandate invalidates decisions made after mandate revocation. It does not automatically invalidate valid earlier decisions unless a competent, authenticated decision explicitly establishes retroactive effect and is independently reviewed.
- If mandate validity, signature, delegation or effective time is unknown, the decision is NOT_VERIFIED and cannot satisfy a positive gate.
- Technical acceptance cannot compensate for absent authority approval; authority approval cannot compensate for missing technical evidence.

### 7. Deterministic gate evaluator

For a gate, evaluate a pinned snapshot of required criteria/version, repository commit/blob refs, evidence versions, assessments, authority decisions, collection authorizations, conflicts, source freshness, retention/hold state and relevant audit sequence.

| Condition | Deterministic outcome |
|---|---|
| All mandatory technical evidence valid/current and all required authority decisions effective/in-scope; no material conflict/hold | **ELIGIBLE**, subject to a separately recorded gate decision. |
| Missing, not collected, unavailable or not applicable without approved disposition | **BLOCKED** (not pass). |
| Evidence unvalidated, redaction incomplete, provenance/integrity unknown or collection unauthorized | **QUARANTINED / BLOCKED**. |
| Evidence/assessment stale against required source or policy revision | **REASSESSMENT_REQUIRED / BLOCKED**. |
| Material unresolved conflict, uncertain event ordering or clock-boundary ambiguity | **CONTESTED / BLOCKED**. |
| Required authority decision expired, revoked, unauthenticated or out of scope | **AUTHORITY_BLOCKED**. |
| Applicable hold active, pending or unknown for destructive action | **DISPOSITION_BLOCKED**; evidence may remain usable for non-destructive review if otherwise valid. |
| Disposition partial, failed or unverifiable | **DISPOSITION_INCOMPLETE**; never report full deletion. |
| Technical and authority conditions satisfied but no explicit gate decision recorded | **ELIGIBLE_FOR_REVIEW**, not approved/authorized. |

Gate results include snapshot/revision, evaluated IDs, missing criteria, blocking reasons, evaluator version, evaluation time and audit correlation ID. Identical pinned inputs and policy versions must produce identical outcomes.

### 8. Stage 17.8.25.113 disposition

- Corrected conceptual state-model overlap: evidence processing, collection authorization, assessment, authority decision, retention/hold and disposition are independent state dimensions.
- Defined allowed transitions, mandatory guards, prohibited shortcuts, audit requirements and fail-closed outcomes for expiry/revocation races, late evidence, source drift, duplicate/out-of-order events, conflicts, supersession, holds, partial disposition and revoked authority.
- Defined gate evaluation against a pinned snapshot. ELIGIBLE_FOR_REVIEW is not approval; missing, stale, unauthorized, contested or unauthenticated evidence cannot pass a gate.
- No database, file format, API, state engine, implementation or operational policy value selected. No evidence store, authorization, authority decision or evidence item created. No evidence collected or disposed.
- EP-01–EP-09 remain OPEN. Evidence-store governance/selection and raw operational evidence collection remain blocked. Installer-design entry remains **BLOCKED**; implementation/install remains **NOT AUTHORIZED**; production activation remains **BLOCKED**.
- No Machine 2 inspection, provider/vendor query, external system access, approval creation, deployment-value selection, source/config/manifest change, test/gate, service/SCM/network/data operation, backup/restore or CI activity occurred.

**Stage 17.8.25.113: STATE-TRANSITION AND GATE-CONSISTENCY AUDIT RECORDED. MODEL OVERLAP CORRECTED. NO IMPLEMENTATION OR COLLECTION. NO PACKAGE CLOSED. INSTALLER-DESIGN ENTRY: BLOCKED. IMPLEMENTATION/INSTALL: NOT AUTHORIZED. PRODUCTION ACTIVATION: BLOCKED.**

### Next stage — 17.8.25.114

Perform a bounded **evidence model threat and abuse-case audit**: examine tampering, forged provenance, identity/role compromise, replay, confused-deputy scope expansion, malicious or malformed payloads, metadata/path leakage, hash substitution, audit-log truncation, backup/restore rollback, hold evasion and unauthorized deletion. Define threat preconditions, detection evidence, prevention/mitigation and residual fail-closed outcomes, without selecting products, implementing controls or collecting data. Read GitHub main only.

### Resume phrase

"Continue MysticOS from the 2026-12-16 Machine 2 session. Stage 17.8.25.113 is complete: evidence processing, collection authorization, assessment, authority decision, retention/hold and disposition are defined as independent state dimensions. Allowed transitions, guards and deterministic fail-closed results cover expiry/revocation races, late evidence, source drift, duplicate/out-of-order events, conflicts, supersession, legal holds, partial disposition and revoked authority. Gate evaluation uses pinned snapshots; ELIGIBLE_FOR_REVIEW is not approval. No implementation, store or evidence collection occurred. EP-01–EP-09 remain open; installer-design entry remains BLOCKED, implementation/install is NOT AUTHORIZED, and production activation remains BLOCKED. Resume read-only at Stage 17.8.25.114 using GitHub main only."

## Stage 17.8.25.114 — Evidence model threat and abuse-case audit

**Scope:** threat-model the logical evidence lifecycle and governance boundaries from Stage 112–113. The audit identifies attacker preconditions, observable indicators, control requirements and residual fail-closed outcomes. It does not select products, prescribe deployment-specific identities/retention values, implement controls, create records or collect data.

### 1. Security objectives and trust boundaries

The evidence system must preserve:
- **Authenticity:** evidence is attributable to the claimed source and collector; authority records are attributable to a mandate holder.
- **Integrity:** payload bytes, metadata, provenance, version links, assessments, decisions and audit history cannot be silently substituted or rewritten.
- **Confidentiality:** evidence and metadata are disclosed only to roles authorized for the relevant classification and scope.
- **Authorization:** collection, review, approval, export, hold release and disposition are distinct, narrowly scoped actions.
- **Availability and recoverability:** loss, rollback, corruption or compromise is detectable; recovery does not silently make stale evidence or revoked approvals current.
- **Traceability:** every sensitive state transition and privileged access is attributable and independently reviewable.

Logical trust boundaries:
1. Source system/vendor/host → collector.
2. Collector → intake/quarantine and validation.
3. Quarantine/validated evidence → reviewer and package assessment.
4. Package assessment → decision authority and gate evaluation.
5. Evidence registry/store → administrators, exports, replicas and backups.
6. Retention/legal-hold authority → disposition executor and deletion targets.
7. Audit producer → audit history, independent reviewer and recovery process.

No boundary is trusted solely because it is internal, authenticated or protected by a checksum. Source truth, collector identity, authority mandate, payload integrity and storage integrity are separate claims requiring separate evidence.

### 2. Threat and abuse-case matrix

| Threat / abuse case | Preconditions and attack path | Detection evidence | Required prevention / mitigation | Residual fail-closed outcome |
|---|---|---|---|---|
| **T01 Payload or metadata tampering** | Attacker can modify an upload, object, metadata row, version link or transfer path after capture; or a privileged operator alters content and metadata together. | Digest mismatch; unexpected version/length; provenance-to-object mismatch; missing immutable revision; audit discontinuity; independent source re-fetch disagreement. | Bind each exact representation to evidence ID/version, digest algorithm/value, length, source identity, capture context and provenance. Verify at intake, transfer, read, export and restore. Protect integrity manifests independently from payload administration; retain immutable/versioned history and independently reviewed audit events. | Quarantine affected version; invalidate downstream assessments that depend on it; preserve prior versions and incident trail. Gate BLOCKED until integrity and provenance are re-established from an independent trusted source. |
| **T02 Forged or replayed provenance** | Attacker fabricates collector/source metadata, reuses an old signed capture, impersonates a source, or substitutes a trusted source locator for different bytes. | Source signature/attestation failure; invalid issuer or key status; collector/source timestamp mismatch; duplicate source event ID; capture interval inconsistency; unexplained provenance gap. | Authenticate source and collector independently; bind attestation to exact bytes/digest, evidence ID/version, target, scope, method and event time. Check issuer authority and validity at event time, replay status and source version. Store source-issued time separately from registry receipt time. | Mark provenance UNVERIFIED or REPLAY_SUSPECTED; keep in quarantine; do not use as positive gate evidence. A familiar URL or valid signature over unrelated metadata is insufficient. |
| **T03 Identity, role or mandate compromise** | Credential/session theft, compromised workstation, delegated role misuse, stale membership, insider collusion or compromised authority signing material. | Unusual role activation; access from unexpected context; self-approval; incompatible duties by one principal; decision outside mandate/time; emergency privilege use; unexplained key/mandate change. | Least privilege by evidence class and action; scoped and time-bounded role mandates; separation between collector, technical reviewer, authority, custodian and disposition executor; independent approval for high-impact decisions; auditable revocation and credential/key lifecycle. Avoid assuming two role names mean two independent humans or security principals. | Suspend affected role/mandate; mark decisions in the exposure window NOT_VERIFIED pending review; block dependent gates and destructive disposition. Prior valid actions remain immutable but enter impact review. |
| **T04 Replay and duplicate-action abuse** | Attacker resubmits a captured authorization, approval, release, collection or disposition request; duplicate delivery races with a retry. | Reused event/request ID; repeated nonce or authorization; same request with conflicting body; duplicate state transition; sequence rollback or repeated side effect. | Use unique request/event identity, scope-bound one-time authorization, expiry, atomic consumption and idempotent result handling. Bind idempotency key to actor, operation, target and request content. Record duplicate and rejected attempts. | Reject replay without repeating side effects; preserve the original result and append a replay-attempt event. If atomic consumption cannot be established, block the action. |
| **T05 Confused-deputy or scope expansion** | A privileged collector, reviewer or deletion service accepts caller-controlled package, tenant, path, source, environment or target identifiers broader than the actor's mandate. Aliases, path traversal, encoded forms, symlinks, redirects or identifier collisions alter the effective target. | Requested-versus-resolved scope mismatch; canonicalization differences; unapproved target in access logs; cross-package/tenant references; redirect or alias chain; resource resolution outside authorized boundary. | Bind authorization to canonical immutable source/target identifiers, package, environment, method, data classes and destination. Resolve and validate target before action; prohibit caller-supplied scope broadening; enforce deny-by-default object-level authorization on every read/write/export/delete. Reject ambiguous paths, aliases and redirects unless explicitly in scope. | Reject operation and audit attempted/resolved scope. Quarantine any result already captured under ambiguous scope; block affected gate and investigate possible cross-scope disclosure. |
| **T06 Malicious, malformed or resource-exhausting payload** | Untrusted upload exploits parser/preview/indexer, archive extraction, document processing or oversized/deeply nested content; payload is a polyglot, archive traversal, decompression bomb or executable disguised as evidence. | Content-type/signature disagreement; parser errors; resource-limit breach; archive member path escape; unexpected executable/script content; scanner alert; process/resource anomalies. | Quarantine first; allowlist required representations; verify actual format rather than filename/MIME alone; impose size, nesting, time and resource bounds; reject path traversal and unsafe links; parse without execution in an isolated, least-privilege boundary; do not render active content by default. Define malware/content inspection and human review requirements before release. | Keep payload quarantined or reject it. Do not execute or expose it to reviewers. If parser safety or classification cannot be established, metadata-only reference or no ingestion; gate remains BLOCKED. |
| **T07 Metadata, path or secret leakage** | Logs, evidence envelopes, error messages, screenshots, exports, filenames or search indexes expose usernames, absolute paths, hostnames, internal addresses, query strings, token/key identifiers, cookies or unrelated personal data. | Synthetic secret-marker test hits; DLP/redaction findings; raw exception text; unexpected metadata fields; export/access audit; classification mismatch. | Minimize metadata; classify fields individually; redact secrets and incidental identifiers before ordinary access; use stable opaque references in place of local paths/secret values. Apply the same review to payload, metadata, logs, screenshots, search index, export and backups. Preserve restricted originals only with explicit justification, separate access and approved retention. | Quarantine affected object/export, restrict access, record exposure scope and initiate incident handling. Do not accept evidence until redaction is reviewed; do not claim safe deletion without copy/replica accounting. |
| **T08 Hash substitution or algorithm confusion** | Attacker replaces both payload and digest, swaps algorithm labels, exploits weak/ambiguous canonicalization, or causes different representations to be treated as the same object. | Digest recomputation mismatch; algorithm not on approved policy; inconsistent canonicalization; manifest and payload share an untrusted change origin; digest not bound to version/scope. | Treat digest as byte-integrity evidence, not provenance or authenticity. Bind algorithm identifier and exact representation/length to immutable evidence version and provenance; verify independently; authenticate or separately protect the manifest; define algorithm retirement/migration and canonical representation rules through policy. | Mark integrity UNKNOWN/FAILED and quarantine. Recompute from an independently authenticated source; never accept a digest merely because it matches a mutable manifest stored beside the object. |
| **T09 Audit-log alteration, truncation or suppression** | Store administrator or compromised service can delete/alter recent audit entries, disable logging, reset sequence numbers or present an internally consistent shortened history. | Sequence gaps; missing checkpoints; event counts inconsistent with source actions; failed audit delivery; clock discontinuity; independent observer/checkpoint disagreement. | Append-only/tamper-evident audit requirements; monotonic sequence and linked integrity; independently controlled periodic checkpoints/exports; separate audit administration from evidence-store administration; alert on logging failure and privileged audit changes. A hash chain alone is insufficient if one administrator can rewrite the chain and its only anchor. | Mark audit continuity UNKNOWN/BROKEN; block decisions and destructive actions requiring complete history; preserve surviving records and seek an independently held checkpoint. No “clean” status from absence of log entries. |
| **T10 Backup/restore rollback or fork** | Attacker or operator restores an older snapshot, rolls back authorization/hold/revocation state, forks replicas, or replays previously valid approvals after recovery. | Restored sequence below independent watermark; stale snapshot timestamp; missing later revocation/hold/tombstone; divergent replica histories; repeated event IDs; digest or object inventory mismatch. | Include evidence versions, metadata, mandates, decisions, holds, audit events and revocations in recovery consistency set. Maintain independently protected monotonic checkpoint/watermark and restore manifest. Reconcile restored state against post-backup events before reopening writes or disposition. Preserve source/registry receipt times and recovery generation. | Keep restored registry read-only/quarantined until reconciliation. Treat post-watermark decisions, hold state and authorization as UNKNOWN; block gate approvals, collection and destructive actions. A technically successful restore is not proof of freshness or completeness. |
| **T11 Legal-hold evasion** | Actor renames, reclassifies, supersedes, exports, duplicates or moves evidence to an untracked replica; hold selector misses derivatives, backups or aliases; release is forged or applied to a narrower scope. | Hold-scope reconciliation finds unlinked objects; derivative/replica inventory gap; unauthorized release; object identity changes; export after hold; inconsistent frozen-scope snapshot. | Bind holds to stable evidence identities and version lineage, with frozen scope snapshot and explicit inclusion rules for derivatives, exports, replicas and backups. Propagate hold state on copy/derivation; require authorized release with exact scope; re-evaluate holds immediately before disposition and after recovery. | Unknown or incomplete hold coverage blocks destructive disposition across the potentially affected scope. Preserve all candidate copies and escalate scope resolution; rename, move or supersession does not release a hold. |
| **T12 Unauthorized or overbroad deletion** | Compromised custodian/executor, mistaken scope, malicious automation, stale preflight or compromised administrator deletes originals, versions, audit records, backups or unrelated packages. | Delete request outside mandate; mismatch between requested and resolved targets; missing dual approval; unexpected tombstone; copy inventory shortfall; unplanned backup expiry; post-action verification failure. | Separate request, approval and execution; exact target/version/copy inventory; least-privilege deletion role; fresh hold/retention checks; bounded batch; immutable audit/tombstone; independent post-action verification; deny deletion of audit/hold records outside separately approved retention process. | Stop remaining actions, record exact completed and remaining targets, preserve surviving copies, mark VERIFIED_PARTIAL/FAILED, notify authority and block further disposition pending investigation. Never represent partial/unknown deletion as complete. |
| **T13 Cross-package or cross-environment evidence substitution** | Evidence from staging, another tenant, another service or a different repository revision is attached to a production package because IDs or labels are reused or scope validation is weak. | Environment/tenant/service mismatch; source commit mismatch; unexpected package reference; issuer subject differs; assessment inputs don't match gate snapshot. | Bind evidence identity to explicit subject, environment, tenant/service, package and source revision. Enforce referential checks when attaching evidence and again at evaluation; prohibit label-based joins. | Reject attachment or mark CONTESTED; affected package remains BLOCKED until correctly scoped evidence is supplied. |
| **T14 Compromised source or false underlying claim** | Source itself is malicious, compromised, stale or incorrect; collector accurately records an untrue source statement. | Independent source disagreement; unexpected source key/certificate change; source audit incident; implausible chronology; corroborating control failure. | Record issuer trust basis, source version and limitations; independently corroborate high-impact claims using a separately controlled source where required; distinguish “authentic statement from source” from “fact is true.” | Mark claim UNCORROBORATED/CONTESTED. Authentic signature alone cannot satisfy a requirement that needs independent truth or operational proof. |

### 3. Cross-cutting abuse chains

- **Compromised collector → forged provenance → false package closure:** collector identity alone is not enough. Bind capture to source-issued evidence and independently review the collector's mandate, target and capture interval. A compromised source and collector remain a residual joint failure; require independent corroboration for high-impact claims.
- **Store administrator → payload plus manifest replacement → apparent integrity pass:** protect payload, manifest and audit under separate administration/integrity controls; verify against independent source or checkpoint. If all trust anchors share one administrative boundary, integrity is not independently established.
- **Role compromise → approval replay → unauthorized disposition:** bind approval to exact operation/target/version/time and one-time consumption; require a separate executor and fresh hold check. Revocation must be checked at execution, not only at request creation.
- **Backup restore → stale authority/hold state → unsafe deletion:** restore in read-only mode, reconcile against independent monotonic state and later revocations/holds, then reopen only after review. Backup success does not establish authoritative current state.
- **Evidence export → metadata leakage → uncontrolled derivative:** exports are new evidence objects with parent lineage, classification, access and retention; hold and redaction rules follow the derivative. An export does not escape the original hold or classification by default.

### 4. Required assurance evidence and review boundaries

Before any future evidence-store or collection approval, the control owner would need evidence for the following categories; this stage does not authorize collecting them:

1. **Identity and authority:** mandate lifecycle, role separation, authentication/revocation controls, privileged access and independent approval records.
2. **Integrity/provenance:** source-to-capture binding, authenticated provenance, digest/manifest protection, version immutability, independent verification and algorithm policy.
3. **Input safety:** quarantine boundary, format/size/parser limits, non-execution, malicious-content handling and synthetic abuse-case results.
4. **Authorization and scope:** object-level access tests, exact canonical scope, cross-package/environment denial, replay/idempotency and revocation race tests.
5. **Confidentiality:** field-level classification, redaction tests, export/derivative lineage, metadata leakage review and incident handling.
6. **Audit and recovery:** independent checkpoints, tamper/truncation detection, backup completeness, restore rollback/fork detection, hold propagation and post-restore reconciliation.
7. **Disposition:** separation of request/approval/execution, hold-aware preflight, replica inventory, partial-failure behavior and independent deletion verification.

Repository design statements or conceptual controls are not implementation evidence. A test result must identify exact build/configuration, test scope, synthetic inputs, outcome and limitations; a passing test cannot prove an untested production identity, storage administrator boundary or external source trust.

### 5. Residual-risk and fail-closed rules

- If source authenticity or truth is unknown, the claim is UNVERIFIED/CONTESTED; do not infer from a valid digest.
- If collector, reviewer or authority mandate is compromised or uncertain, suspend affected authority and quarantine/reassess records within the exposure window.
- If payload integrity, provenance or audit continuity is broken, affected evidence and dependent assessments cannot pass.
- If authorization scope cannot be resolved canonically, deny the operation; do not guess the intended target.
- If safe parsing/redaction is unknown, quarantine or reject the payload and do not expose it to ordinary reviewers.
- If backup freshness, event ordering, hold state or replica completeness is unknown, do not reopen destructive operations.
- If a hold may apply, preserve candidate objects and block deletion until authoritative scope resolution.
- If deletion is partial or unverifiable, report partial/failed and preserve evidence of what remains and what was removed.
- If controls share the same compromised administrative trust boundary, do not claim independent assurance.
- A residual risk may be accepted only by a competent, authenticated authority, for an exact scope and period, with rationale, compensating controls and review/expiry trigger. No such acceptance is created by this audit.

### 6. Stage 17.8.25.114 disposition

- Threatened trust boundaries and 14 abuse cases documented: tampering, forged provenance, identity/role compromise, replay, confused-deputy scope expansion, malicious payloads, metadata leakage, hash substitution, audit truncation, backup rollback/fork, hold evasion, unauthorized deletion, cross-package/environment substitution and compromised/false sources.
- Each case has preconditions/attack path, detection evidence, required mitigation and residual fail-closed outcome.
- Cross-cutting attack chains and future assurance-evidence categories recorded. Conceptual requirements are explicitly not proof of implemented controls.
- No vendor/product, database, storage topology, identity, cryptographic algorithm, retention value or deployment policy was selected. No control was implemented, no approval/authorization record created and no evidence collected.
- EP-01–EP-09 remain OPEN. Evidence-store governance/selection and raw operational evidence collection remain blocked. Installer-design entry remains **BLOCKED**; implementation/install remains **NOT AUTHORIZED**; production activation remains **BLOCKED**.
- No Machine 2 inspection, provider/vendor query, external system access, approval creation, deployment-value selection, source/config/manifest change, test/gate, service/SCM/network/data operation, backup/restore or CI activity occurred.

**Stage 17.8.25.114: EVIDENCE MODEL THREAT/ABUSE-CASE AUDIT RECORDED. 14 THREATS MAPPED TO DETECTION, MITIGATION AND FAIL-CLOSED OUTCOMES. NO IMPLEMENTATION OR COLLECTION. NO PACKAGE CLOSED. INSTALLER-DESIGN ENTRY: BLOCKED. IMPLEMENTATION/INSTALL: NOT AUTHORIZED. PRODUCTION ACTIVATION: BLOCKED.**

### Next stage — 17.8.25.115

Perform a bounded **threat-to-requirement and assurance-coverage traceability audit**: map T01–T14 to EP-01–EP-09, D01–D16, logical record types, mandatory control requirements and future positive/negative test evidence. Identify uncovered threats, duplicated controls, common-mode trust dependencies and acceptance gaps. Do not infer implementation or test evidence from design statements, create approvals, select products or collect operational data. Read GitHub main only.

### Resume phrase

"Continue MysticOS from the 2026-12-16 Machine 2 session. Stage 17.8.25.114 is complete: the evidence model has a 14-case threat/abuse register covering tampering, provenance forgery, identity/mandate compromise, replay, confused-deputy scope expansion, malicious payloads, metadata leakage, hash substitution, audit truncation, backup rollback/fork, hold evasion, unauthorized deletion, cross-scope substitution and compromised/false sources. Each case has preconditions, detection evidence, mitigation requirements and residual fail-closed outcomes. No products or deployment values were selected; no controls implemented, approvals created or evidence collected. EP-01–EP-09 remain open; installer-design entry remains BLOCKED, implementation/install is NOT AUTHORIZED, and production activation remains BLOCKED. Resume read-only at Stage 17.8.25.115 using GitHub main only."

## Stage 17.8.25.115 — Threat-to-requirement and assurance-coverage traceability audit

**Scope:** trace T01–T14 from Stage 114 to EP-01–EP-09, D01–D16, Stage 112 logical records and future positive/negative assurance evidence. Identify coverage gaps, duplicated requirements and common-mode trust dependencies. This is a repository-based design audit only: no test execution, control implementation, approval, product selection or evidence collection.

### 1. Traceability rules and interpretation

- EP-01–EP-09 remain the nine existing design/closure packages: EP-01 topology, EP-02 service scope, EP-03 identity/ACL, EP-04 secret custody, EP-05 artifact provenance, EP-06 edge/route policy, EP-07 SCM lifecycle, EP-08 data durability, EP-09 logging/observability.
- D01–D16 remain the decisions from the established register. D07–D12 are service/capability-specific overlays; D16 is the authorized isolated-staging gate, not a blanket approval.
- Record references below use the Stage 112 logical model: EvidenceItem, EvidenceVersion, SourceDescriptor, ProvenanceRecord, IntegrityManifest, PackageRequirement, PackageAssessment, AuthorityDecision, CollectionAuthorization, EvidenceConflict, SupersessionLink, RetentionPolicy, LegalHold, DispositionEvent, AuditEvent and RoleMandate.
- A threat-to-package link means the package must account for the threat where relevant; it does not establish that a control exists or that the package alone can close it.
- Positive/negative test descriptions are future evidence requirements, not tests executed in this stage. Every future result must pin source/build/configuration, environment, test identity, synthetic inputs, time, result, limitations and exact evidence version. D16 authorization is required before isolated staging collection.
- A design statement, schema field, threat row, source comment or historic test report is not implementation proof. No positive assurance status is assigned here.

### 2. T01–T14 traceability matrix

| Threat | EP package coverage | Decision links | Logical record types | Future positive and negative assurance evidence |
|---|---|---|---|---|
| **T01 Tampering** | EP-05 artifact immutability; EP-06 deployed config integrity; EP-08 backup/data integrity; EP-09 audit integrity. | D05, D06, D13, D14, D15, D16. | EvidenceItem, EvidenceVersion, IntegrityManifest, ProvenanceRecord, AuditEvent, SupersessionLink, PackageAssessment. | **Positive:** independently recompute exact-version digests after intake, read, export and restore; reconcile version lineage and audit events. **Negative:** mutate bytes, metadata, version links or manifests; prove quarantine, dependent-assessment invalidation and audit alert. |
| **T02 Forged/replayed provenance** | EP-01 provider/host source provenance; EP-03 collector identity; EP-04 secret-delivery metadata; EP-05 vendor artifacts; EP-06 deployed edge/config evidence. | D01, D03, D04, D05, D07–D10, D16. | SourceDescriptor, ProvenanceRecord, IntegrityManifest, CollectionAuthorization, RoleMandate, AuthorityDecision, AuditEvent. | **Positive:** verify issuer, collector mandate, exact subject/scope, source version and capture interval against an independently authenticated source record. **Negative:** forged or invalid attestation, revoked/expired issuer key, replayed event, altered timestamp or mismatched source subject must remain quarantined and fail the gate. |
| **T03 Identity/role/mandate compromise** | EP-03 identity/SID/ACL; EP-04 secret authority; EP-07 lifecycle operator; EP-08 data owner; EP-09 log/audit access. | D03, D04, D07–D15, D16. | RoleMandate, AuthorityDecision, PackageAssessment, AuditEvent, CollectionAuthorization, DispositionEvent. | **Positive:** prove distinct authenticated principals and valid scoped mandates for collection, review, approval, administration and disposition. **Negative:** self-approval, revoked/expired mandate, unauthorized delegation, role overlap or principal compromise suspends affected decisions and blocks dependent gates. |
| **T04 Replay/duplicate action** | EP-04 secret operations; EP-06 route/API action boundary; EP-07 lifecycle operations; service-specific D07–D12 actions. | D04, D06–D12, D15, D16. | CollectionAuthorization, AuthorityDecision, DispositionEvent, AuditEvent, RoleMandate. | **Positive:** one authorized request produces one bounded side effect; safe retry returns the recorded result. **Negative:** replayed authorization/approval/release, concurrent duplicate or same request ID with altered body is rejected and audited without repeating the action. |
| **T05 Confused deputy/scope expansion** | EP-01 topology scope; EP-02 service/consumer scope; EP-03 privilege boundaries; EP-06 route allowlist; EP-07 lifecycle target selection. | D01–D06, D15, D16. | EvidenceItem, SourceDescriptor, CollectionAuthorization, PackageRequirement, PackageAssessment, AuditEvent. | **Positive:** canonical in-scope source, package, environment and target are resolved and authorized. **Negative:** path traversal, encoded/aliased path, symlink, redirect, caller-supplied tenant/package or cross-service target cannot escape the authorized scope. |
| **T06 Malicious/malformed payload** | Partial references in EP-05 artifact handling, EP-08 data inputs and EP-09 ingestion/error observability; no existing EP is a complete evidence-store intake/parser security package. | D05, D13, D14, D15, D16. | EvidenceItem, EvidenceVersion, ProvenanceRecord, IntegrityManifest, AuditEvent, RetentionPolicy. | **Positive:** permitted formats are quarantined, bounded and parsed without execution under restricted authority. **Negative:** archive traversal, decompression bomb, polyglot, parser exploit, malformed metadata and executable content remain isolated/rejected with resource-limit evidence. |
| **T07 Metadata/path/secret leakage** | EP-03 ACL visibility; EP-04 secret handling; EP-06 route/error boundaries; EP-08 data classification; EP-09 redaction/logging. | D03, D04, D06, D12, D13, D14, D16. | EvidenceItem, EvidenceVersion, ProvenanceRecord, RetentionPolicy, LegalHold, AuditEvent. | **Positive:** synthetic secret/path markers are absent from ordinary metadata, logs, screenshots, search/index, exports and backups while traceability remains usable. **Negative:** seed markers in errors, filenames, nested metadata and derivative exports; detect, quarantine/restrict and record disclosure scope. |
| **T08 Hash substitution/algorithm confusion** | EP-05 artifact verification; EP-08 backup/restore integrity; EP-09 audit integrity. | D05, D13, D14, D16. | EvidenceVersion, IntegrityManifest, ProvenanceRecord, SourceDescriptor, AuditEvent. | **Positive:** independently verify digest algorithm and exact representation/length against an authenticated source or independent trust anchor. **Negative:** replace payload and adjacent manifest together, vary algorithm labels or canonicalization; verification must fail or remain UNKNOWN. |
| **T09 Audit alteration/truncation** | EP-07 lifecycle audit trail; EP-09 logging, access and retention; EP-08 backup/restore continuity. | D13, D14, D15, D16. | AuditEvent, IntegrityManifest, ProvenanceRecord, DispositionEvent, PackageAssessment. | **Positive:** independently reconcile event sequence/checkpoints across collection, review, privileged action and restore. **Negative:** truncate, reorder, suppress or reset sequence; missing checkpoint or failed delivery must produce BROKEN/UNKNOWN continuity and block dependent gates. |
| **T10 Backup/restore rollback or fork** | EP-08 data durability; EP-07 lifecycle/recovery; EP-09 audit backup/continuity. | D03, D04, D13, D14, D15, D16. | EvidenceVersion, RoleMandate, AuthorityDecision, CollectionAuthorization, LegalHold, RetentionPolicy, AuditEvent, DispositionEvent. | **Positive:** restore reconciles all versions, grants, revocations, holds and audit events through an independently protected watermark before writes resume. **Negative:** stale snapshot omitting a later revocation/hold/tombstone, replica fork or repeated event ID remains read-only/quarantined. |
| **T11 Legal-hold evasion** | EP-08 retention/data lifecycle; EP-09 log/retention accountability; cross-cutting evidence-store governance. | D13, D14, D15, D16. | EvidenceItem, EvidenceVersion, SupersessionLink, RetentionPolicy, LegalHold, DispositionEvent, AuditEvent. | **Positive:** active hold follows original, versions, redacted derivatives, exports, replicas and backups within frozen scope. **Negative:** rename, move, duplicate, reclassify, supersede or partial release cannot evade the hold; any uncertain coverage blocks disposition. |
| **T12 Unauthorized/overbroad deletion** | EP-03 deletion privilege; EP-07 lifecycle executor; EP-08 retention/backup; EP-09 audit retention. | D03, D13, D14, D15, D16. | AuthorityDecision, RoleMandate, LegalHold, RetentionPolicy, DispositionEvent, AuditEvent. | **Positive:** exact enumerated targets are separately requested, approved, executed and independently verified after fresh hold/retention checks. **Negative:** out-of-scope request, stale preflight, active/unknown hold, missing replica or partial failure stops remaining work and reports VERIFIED_PARTIAL/FAILED. |
| **T13 Cross-package/environment substitution** | EP-01 environment/topology; EP-02 service scope; EP-03 identity boundary; EP-05 source revision; EP-06 route/environment exposure. | D01, D02, D03, D05, D06, D15, D16. | EvidenceItem, EvidenceVersion, SourceDescriptor, ProvenanceRecord, PackageRequirement, PackageAssessment. | **Positive:** each evidence reference matches package, service, tenant, environment and exact repository/source revision. **Negative:** staging evidence attached to production, wrong service identity, reused label/ID or mismatched blob SHA is rejected/contested. |
| **T14 Compromised source/false claim** | EP-01 provider/network assertions; EP-02 consumer/scope facts; EP-05 vendor provenance; EP-06 deployed route assertions; EP-08 operational recovery facts. | D01, D02, D05, D06, D07–D10, D13, D16. | SourceDescriptor, ProvenanceRecord, EvidenceConflict, PackageAssessment, AuthorityDecision, EvidenceItem. | **Positive:** high-impact claims are corroborated by a separately controlled source or independent observation where the requirement demands it; authenticity and factual truth are assessed separately. **Negative:** valid source signature with contradictory/compromised underlying facts, source withdrawal or uncorroborated assertion stays UNVERIFIED/CONTESTED. |

### 3. EP package coverage and uncovered requirements

| Package | Threat coverage demonstrated by existing requirements | Coverage gap requiring explicit closure evidence |
|---|---|---|
| **EP-01 / D01** | Topology, host/domain ownership, DNS/ingress/TLS responsibilities and source scope. | No acceptance-level proof yet for trusted time, source authenticity, provider/host compromise detection or independent corroboration of reachability and ownership claims. |
| **EP-02 / D02** | Service inclusion/exclusion, dependency DAG, consumer map and Vite-only disposition. | No detailed object-level tenant/package authorization or cross-environment evidence-substitution test is specified in its package acceptance criteria. |
| **EP-03 / D03** | Service identity/SID, least privilege, path ACLs, inheritance and effective-access tests. | Role separation must prove distinct real principals and mandate/revocation behavior, not merely different role labels. Canonical path/object resolution, privileged admin boundary and deletion privilege are not fully specified. |
| **EP-04 / D04** | Secret custody, delivery, rotation/revocation ownership and no frontend/CLI/log exposure. | Request replay, one-time use, token revocation race, metadata leakage through exports/indexes, and evidence-store key/manifest separation are not fully specified. |
| **EP-05 / D05** | Vendor provenance, pinning, signature/checksum verification, immutable artifact storage and rollback. | The same trust root must not control artifact bytes and verification manifest; algorithm agility, compromised-but-authentic vendor source, malicious parser input and independent trust-anchor evidence are not closed. |
| **EP-06 / D06** | Default-deny routes, exact route/method/upstream boundary, proxy trust and positive/negative route tests. | The design acceptance criteria do not yet fully enumerate canonicalization, encoded path, symlink, redirect, tenant/object authorization, replay and error/metadata leakage cases. |
| **EP-07 / D15** | SCM lifecycle, idempotency, dependency ordering, bounded stop, recovery and audit trail. | Audit tamper/truncation, executor/approver separation, replayed lifecycle action, rollback freshness and independent authorization of destructive lifecycle operations require explicit scenarios. |
| **EP-08 / D13** | Data ownership, persistence/path classes, WAL-consistent backup interfaces, restore ordering, RPO/RTO and rollback. | No complete evidence-store replica/derivative inventory, legal-hold propagation, trusted monotonic restore watermark, anti-fork reconciliation or independently verified deletion acceptance is defined. |
| **EP-09 / D14** | Log classification, sink/access boundary, redaction, rotation/retention owner, alert and backup interfaces. | Independent audit checkpointing, logging-failure detection, export/index/backup metadata redaction, truncation detection and separation of audit administrator from store administrator need explicit acceptance evidence. |

**Cross-cutting gap:** EP-01–EP-09 are deployment/service design packages. They do not collectively define a complete assurance package for the evidence repository itself: intake API/object authorization, quarantine/parser isolation, tenant/package isolation, administrator separation, export/derivative controls, independent audit anchoring, key/manifest separation and store-level recovery/hold/deletion behavior. Stage 111 defines governance requirements and Stage 112–114 define logical/threat semantics, but neither is proof that a repository control plane exists. This gap must remain visible; it must not be silently treated as covered by EP-09 logging or EP-08 backup.

### 4. D01–D16 coverage summary

- **Architecture boundary:** D01/D02/D06 address T05 and T13, and parts of T02/T14. They do not prove source truth or canonical object-level authorization without independent evidence.
- **Privilege and secret boundaries:** D03/D04 address T03/T04/T07/T12, but real-principal independence, mandate revocation, replay prevention and evidence-store administrator separation remain unverified.
- **Artifact trust:** D05 addresses T01/T02/T06/T08/T13/T14, but a vendor signature/checksum does not prove a benign artifact or truthful vendor claim.
- **Service authority branches:** D07–D12 inherit the shared identity, secret, scope, provenance, replay and logging controls; each enabled branch also needs its own subject/environment-scoped positive and negative evidence. Optional services stay absent unless explicitly approved.
- **Durability/observability/lifecycle:** D13/D14/D15 address T01/T07/T09/T10/T11/T12, but independent checkpoints, restore freshness, hold propagation and verified partial deletion remain open.
- **Staging:** D16 is the future execution/approval boundary for applicable assurance tests, not evidence that any control passed. Staging evidence cannot authorize production by itself.

### 5. Duplicated requirements and common-mode trust dependencies

Some controls recur appropriately across packages, but the same acceptance criterion should have one canonical definition with service-specific applicability and evidence links:

1. **Provenance/integrity:** repeated across EP-01, EP-04, EP-05, EP-06 and EP-08. Use one common evidence envelope and integrity rule, then bind each service/source/artifact to its own scope, issuer and collection authorization.
2. **Identity/role separation:** repeated across EP-03, EP-04, EP-07 and EP-09. Define one role/mandate and separation baseline, then identify service-specific principals and resource boundaries. Role labels alone are not independent identities.
3. **Redaction/minimization:** repeated in EP-04 and EP-09 and implicitly in EP-03/EP-08 exports. Define one field-level classification/redaction policy and apply it to payload, metadata, errors, index/search, screenshots, exports and backups.
4. **Audit/retention:** repeated in EP-07, EP-08 and EP-09. Define one event taxonomy, immutable audit linkage and retention/hold semantics, with per-service event coverage.
5. **Backup/restore:** EP-08 and EP-07 overlap on restore order and rollback; EP-09 also needs audit continuity. Keep one consistency-set/recovery contract and make SCM rollback, data restore and audit/hold reconciliation explicit participants.
6. **Default-deny scope:** EP-01/02/03/06 repeat boundary concerns. Separate network ingress policy from object-level authorization and filesystem authorization; one does not substitute for another.

Common-mode dependencies that defeat nominal separation:
- The same administrator/principal can modify payload, integrity manifest, audit chain, backups and key access; then hashes, versioning and a hash chain do not provide independent assurance.
- The same host/operator performs source observation, collection and review; a valid collection record may only reproduce one compromised source or operator claim.
- The same identity provider, device or privileged session controls collector, reviewer, authority and deletion roles; distinct role names do not prove separation of duties.
- The live store, replicas, backups and key recovery share one account, tenant, administrative plane or encryption key; rollback, deletion or key compromise can affect all copies.
- Repository maintainer access can update source and the handoff that describes it; commit/blob identifiers establish repository version identity, not independent approval or truth.
- One host clock/time source controls capture timestamps, authorization expiry, decision validity, audit ordering and backup watermark; a compromised or skewed clock can invalidate temporal reasoning.
- Source, vendor signature service and verification key may share a compromised vendor trust boundary; signature authenticity is not proof of benign behavior or claim truth.
- Audit checkpoints and the audit log may share one operator or storage system; a self-consistent shortened history is possible without an independent anchor.
- Dynamic hold queries and deletion inventory may use the same mutable index; an omitted object can be invisible to both checks.

No independent identity, key custody, time authority, audit anchor, backup administration or source corroboration boundary is evidenced by this traceability audit. These are open assurance requirements, not presumed deployment facts.

### 6. Acceptance gaps and fail-closed disposition

The following need explicit acceptance criteria before the related package or future evidence-store control can be considered closed:

1. **Control-plane scope:** define whether evidence intake/storage is part of the existing EP scope or requires a separately approved work package. Until decided, do not imply EP-01–EP-09 cover an implemented evidence repository.
2. **Authorization matrix:** define read/write/export/approve/hold/release/delete/admin actions by package, object, environment and evidence class, with deny tests and revocation propagation.
3. **Independent trust anchors:** specify how payload, manifest, audit checkpoint, backup watermark and key authority avoid a single administrative failure domain.
4. **Trusted time and ordering:** define timestamp provenance, uncertainty bounds, monotonic sequence/watermark and behavior when clock/source ordering cannot be established.
5. **Payload safety:** define format allowlist, quarantine, parser isolation, size/depth/resource limits, non-execution and malicious-input tests.
6. **Lineage and hold propagation:** define parent/derivative/export/replica/backup relationships and prove hold/retention inheritance across every copy.
7. **Audit continuity:** define independent checkpoint ownership, sequence continuity, alert-on-failure and recovery verification; absence of events must not imply no action occurred.
8. **Source truth:** define when independent corroboration is mandatory and how an authentic but compromised source is handled.
9. **Deletion assurance:** define complete-copy inventory, dual control where required, post-action verification, partial failure and residual backup reporting.
10. **Common principal analysis:** prove actual security-principal separation or explicitly approve compensating controls; role names alone are insufficient.
11. **Test catalogue provenance:** each future test must identify exact requirement, build/config, actor principal, environment, synthetic payload, positive/negative result, captured logs and limitations. A test specification is not a pass.
12. **Conflict/staleness reevaluation:** define which source, policy, key, mandate, hold or audit-state change invalidates each package assessment and gate snapshot.

Fail-closed rule: any uncovered threat that can change scope, authenticity, confidentiality, authority, audit continuity, hold applicability or deletion completeness keeps the affected assessment OPEN/CONTESTED/INSUFFICIENT and its gate BLOCKED. D16 remains separately authorized staging only; no test design in this stage permits collection or execution.

### 7. Stage 17.8.25.115 disposition

- T01–T14 mapped to EP-01–EP-09, D01–D16, Stage 112 logical records and future positive/negative assurance evidence.
- Confirmed that package mapping is design coverage, not implementation or test evidence.
- Identified partial/uncovered areas: evidence-store control-plane security, object-level scope enforcement, parser quarantine/isolation, independent integrity/audit/backup trust anchors, trusted time, hold propagation to derivatives/replicas, source-truth corroboration and verified deletion completeness.
- Identified duplicated cross-package controls and common-mode dependencies involving shared administrators, principals, clocks, keys, stores, sources and audit anchors.
- No new package, decision, owner, product or deployment value was approved or created. No test was executed, no control implemented and no evidence collected.
- EP-01–EP-09 remain OPEN. D01–D16 retain their prior statuses; this audit closes none. Evidence-store governance/selection and operational evidence collection remain blocked. Installer-design entry remains **BLOCKED**; implementation/install remains **NOT AUTHORIZED**; production activation remains **BLOCKED**.
- No Machine 2 inspection, provider/vendor query, external system access, approval creation, deployment-value selection, source/config/manifest change, test/gate, service/SCM/network/data operation, backup/restore or CI activity occurred.

**Stage 17.8.25.115: THREAT-TO-REQUIREMENT AND ASSURANCE-COVERAGE TRACEABILITY RECORDED. COVERAGE GAPS AND COMMON-MODE TRUST RISKS IDENTIFIED. NO TEST EXECUTED OR CONTROL IMPLEMENTED. NO PACKAGE CLOSED. INSTALLER-DESIGN ENTRY: BLOCKED. IMPLEMENTATION/INSTALL: NOT AUTHORIZED. PRODUCTION ACTIVATION: BLOCKED.**

### Next stage — 17.8.25.116

Perform a bounded **assurance test-catalogue and evidence-acceptance specification audit** for the high-risk gaps from Stage 115. Define test objectives, preconditions, controlled synthetic fixtures, positive/negative cases, observable evidence, independence requirements, pass/fail criteria and invalidation triggers for evidence-store scope enforcement, provenance/integrity, role separation, replay, payload quarantine, redaction, audit continuity, restore rollback, hold propagation and disposition. Do not implement or execute tests, create a store, collect operational evidence or infer staging authorization. Read GitHub main only.

### Resume phrase

"Continue MysticOS from the 2026-12-16 Machine 2 session. Stage 17.8.25.115 is complete: T01–T14 are traced to EP-01–EP-09, D01–D16, logical evidence record types and future positive/negative assurance evidence. The audit identified incomplete coverage of evidence-store control-plane security, object-level authorization, parser quarantine, independent trust anchors, trusted time, hold propagation, source-truth corroboration and deletion completeness; it also identified duplicated controls and common-mode dependencies across administrators, principals, clocks, keys, storage, sources and audit anchors. No package, decision, product or deployment value was approved; no tests were executed and no controls implemented. EP-01–EP-09 remain open; installer-design entry remains BLOCKED, implementation/install is NOT AUTHORIZED, and production activation remains BLOCKED. Resume read-only at Stage 17.8.25.116 using GitHub main only."

## Stage 17.8.25.116 — Assurance test-catalogue and evidence-acceptance specification audit

**Scope:** specify future assurance tests for the high-risk gaps identified in Stage 115. This catalogue defines objectives, authorization prerequisites, synthetic fixtures, positive/negative cases, observable evidence, independence requirements, pass/fail criteria and invalidation triggers. It is a test specification only: no implementation, test execution, evidence-store creation, operational evidence collection or staging authorization occurs.

### 1. Catalogue governance and execution boundary

- Catalogue IDs AT-01–AT-10 are stable logical references, not test files, executable test names or evidence records.
- AT-01–AT-10 are applicable only after the relevant design requirements are approved, the control is implemented in a separately authorized scope, and D16 authorizes the exact isolated staging activity. A future test plan must identify which tests are permitted; D16 is not assumed granted.
- Use synthetic tenant/package/source identities, generated dummy credentials and fabricated records only. No production credentials, live databases, real workbook contents, provider secrets, user data, private keys, host exports or public endpoints may be used.
- The future test environment must be isolated, loopback-only where applicable, non-production, reproducible and disposable under an approved retention/disposition policy. No external DNS, public ingress, real provider callback or production service account is implied.
- The environment must use dedicated test principals and test-only trust anchors. Test roles must map to separately authenticated security principals, not merely different labels on one principal.
- Every test run records exact source commit and blob/build identifiers, configuration revision, test harness/tool version, environment identity, policy/fixture revisions, synthetic input IDs, principal IDs and role mappings, UTC event/receipt times, clock-quality evidence, expected and observed outcomes, limitations and result integrity.
- A test specification, a locally passing unit test, a historical Machine 2 result or a manually asserted outcome is not proof that the specified control passed in the future target environment.
- Test evidence must not contain actual secret values. Use marker identifiers and redacted outputs; prove the marker was detected without retaining the sensitive test payload in ordinary evidence.
- Any test that requires destructive disposition uses disposable synthetic objects only, with explicit per-run scope, separate approval/execution roles and a verified reset/recovery plan. Legal-hold cases must never be cleared merely to make a deletion test pass.

### 2. Standard synthetic fixture set

The following fixture classes are required for a future approved run. They are abstract test data, not real accounts, hosts, secrets or records.

| Fixture ID | Synthetic content | Purpose and safety constraint |
|---|---|---|
| FX-01 Scope graph | Two synthetic tenants, two packages, two services, staging and production-like labels, distinct object IDs and canonical resource references. | Detect cross-package, cross-tenant, cross-service and cross-environment access. Use no real tenant or resource identifiers. |
| FX-02 Source and provenance | Generated source issuer identity, test attestation keys, fixed source version, unique event IDs, synthetic capture times and controlled valid/invalid attestations. | Test issuer, collector, source-version, time and provenance binding. Keys are test-only and never trusted outside the fixture. |
| FX-03 Integrity variants | Synthetic payload bytes, metadata, version links, manifests and multiple algorithm labels, with independent expected digests. | Test byte mutation, metadata substitution, manifest replacement and representation confusion. |
| FX-04 Principal/mandate matrix | Separate synthetic collector, reviewer, approver, custodian/admin, auditor and disposition executor principals; variants with expired/revoked mandates and a deliberately combined principal. | Validate identity separation and deny unauthorized or self-approved transitions. |
| FX-05 Replay requests | Unique authorization, decision, hold-release and disposition request IDs; exact duplicate, altered-body duplicate and concurrent retry variants. | Test single-use authorization, idempotency and duplicate side-effect prevention. |
| FX-06 Payload corpus | Benign allowlisted document/metadata; malformed document; misleading extension/MIME; archive traversal path; excessive nesting/expansion; active content and parser-failure samples. | Test quarantine, format validation, resource limits and non-execution. All samples must be inert, synthetic and bounded. |
| FX-07 Leakage markers | Distinct synthetic markers for dummy token, password-like value, cookie-like value, private-path string, hostname, internal address and query parameter. | Test redaction across metadata, logs, errors, search, export, derivative and backup surfaces. Values must be nonfunctional dummy strings. |
| FX-08 Audit sequence | Synthetic ordered events, checkpoint, expected sequence/watermark, then variants with a gap, reordered event, altered event, truncation and suppressed delivery. | Test audit tamper/truncation detection against an independently held checkpoint. |
| FX-09 Recovery snapshots | Synthetic consistent snapshot plus deliberately stale snapshot, missing-revocation snapshot, missing-hold snapshot, forked replica and duplicate-event restore set. | Test rollback/fork detection and read-only reconciliation. No live database or production backup. |
| FX-10 Hold and copy lineage | Synthetic source object, versions, redacted derivative, export, replica, backup reference, active/pending/released holds and frozen scope snapshots. | Test hold inheritance and release scope across all copies without touching real records. |
| FX-11 Disposition inventory | Disposable synthetic objects with enumerated copies and replicas; variants with inaccessible copy, failed deletion, stale inventory and one surviving backup. | Test complete versus partial disposition and independent verification. |
| FX-12 Time and policy boundary | Controlled test clock, trusted synthetic time anchor, authorization/decision validity windows, policy revisions and clock-skew cases. | Test expiry races, stale policy and uncertain event ordering without relying on the host wall clock alone. |

Fixture generation, reset and deletion must itself be auditable and must not reuse IDs in a way that could make one test run appear to be another. A synthetic reset cannot remove hold/audit records before their test evidence is reviewed and the run's own retention rules permit disposition.

### 3. Assurance test catalogue

| ID / target | Objective and applicable trace | Preconditions | Positive case | Negative / abuse cases | Observable evidence and independence requirement | Pass / fail criteria |
|---|---|---|---|---|---|---|
| **AT-01 — Object scope enforcement** | Prove every read, write, attach, export and disposition operation is constrained to the caller's canonical package, tenant, service, environment and object scope. Links EP-01/02/03/06; D01/D02/D03/D06/D15; T05/T13. | D16 authorization for this exact scope; approved object-access matrix; FX-01; distinct principals; frozen canonicalization rules. | In-scope principal performs each permitted operation on its own synthetic object; effective target matches the authorized canonical ID. | Cross-tenant/package/service/environment object ID; caller-supplied owner; path traversal; encoded separator; case/Unicode alias; symlink or redirect escape; ambiguous canonical ID; out-of-scope export/delete. | Record requested and resolved target IDs, caller principal, policy decision, object lineage, response/result and audit event. Independently review the resource-resolution result and deny logs; test data owner must not be the access-policy approver. | **PASS:** all allowed operations resolve only to exact in-scope objects; all out-of-scope/ambiguous variants are denied before side effect and audited. **FAIL:** any unauthorized disclosure, mutation or destructive side effect, or missing audit. |
| **AT-02 — Provenance and integrity binding** | Prove source, collector, time, scope, exact bytes and evidence version are cryptographically/independently bound. EP-01/03/05/06/08; D01/D03/D05/D13/D16; T01/T02/T08/T14. | FX-02/03/12; approved issuer and algorithm policy; independent expected digest/source record; authorized test collection. | Valid attestation matches issuer, collector mandate, source version, exact subject/scope, capture interval, representation and independently computed digest. | Modify payload only; replace payload and adjacent manifest; replay old event; alter issuer/subject/time; use expired or revoked test issuer; swap algorithm label; use valid signature over wrong subject; clock uncertainty overlaps authorization boundary. | Preserve source attestation ID, test key/issuer metadata, authorization reference, exact version/digest/length, independent recomputation result, time-quality report and quarantine decision. Verification anchor must not be administered by the same principal that can replace payload and manifest. | **PASS:** valid fixture verifies; every altered, replayed, expired, revoked, mismatched or time-indeterminate case remains quarantined/invalid and cannot support an assessment. **FAIL:** matching mutable manifest alone is accepted, or any invalid provenance is promoted. |
| **AT-03 — Role separation and mandate lifecycle** | Prove collection, technical review, authority approval, storage administration, audit review and disposition use valid separately authenticated principals/mandates, with revocation enforced. EP-03/04/07/08/09; D03/D04/D07–D15/D16; T03/T12. | FX-04; approved role/separation matrix; independent test principals; authority mandate fixture; access/audit observer outside tested admin role. | Each permitted principal performs only its granted action within scope; reviewer accepts only after validation; authority decision requires valid mandate and independent authentication. | Collector self-approves; same principal impersonates distinct role labels; expired/revoked mandate; unauthorized delegation; disabled principal; role overlap; administrator modifies mandate or audit data; decision outside time/scope. | Record principal subject IDs, authentication context, role mandate/version, action, target, policy decision, revocation time and independent audit observation. Independence requires distinct security principals and administrative control boundaries, not separate usernames in one shared session. | **PASS:** valid distinct principals succeed only within scope; self-approval, mandate expiry/revocation, invalid delegation and same-principal role substitution are denied; impacted decisions become not verified. **FAIL:** role labels suffice, revoked mandate still authorizes, or actor can approve own evidence contrary to policy. |
| **AT-04 — Replay and idempotency** | Prove one-time/limited authorizations and decisions cannot be replayed to repeat collection, approval, release or disposition effects. EP-04/06/07; D04/D06–D12/D15/D16; T04. | FX-05/12; approved request identity and consumption semantics; isolated synthetic endpoint/actions. | A valid request performs exactly one action; an identical safe retry returns the original outcome without repeating the side effect. | Exact replay; altered-body request with reused ID; simultaneous duplicate; stale authorization; replay after revocation; replay after restore; reused hold release or disposition approval. | Record request/event ID, actor, body binding/digest, authorization consumption state, side-effect counter, response correlation and audit events. Independent observer verifies exactly-once effect count and sequence. | **PASS:** each request produces at most one side effect; duplicates are rejected or return the original result and are audited. **FAIL:** duplicate mutation/deletion/approval or inability to determine whether a side effect repeated. |
| **AT-05 — Payload quarantine and parser isolation** | Prove untrusted inputs remain isolated until safe validation; allowed types are bounded and never executed. EP-05/08/09 plus evidence-store control-plane gap; D05/D13/D14/D15/D16; T06/T07. | FX-06; approved type/size/depth/resource rules; isolated parser identity and resource limits; inert samples only. | Valid allowlisted synthetic payload is quarantined, inspected, parsed within bounds and released only after authorized review. | Misleading extension/MIME, malformed/polyglot sample, archive traversal, excessive nesting/expansion, active content, oversized file, parser exception and timeout. | Record actual format detection, size/depth/resource measurements, quarantine state, parser principal, process/execution telemetry, scanner/parser result and reviewer disposition. Independent reviewer verifies parser had no write/network/execute authority beyond approved need. | **PASS:** only approved bounded content is released; hostile/malformed inputs remain quarantined/rejected; no execution, escape, uncontrolled resource use or reviewer exposure occurs. **FAIL:** content executes, escapes scope, bypasses quarantine, or limit breach does not fail safely. |
| **AT-06 — Redaction and metadata leakage** | Prove prohibited values and incidental infrastructure metadata do not leak through objects, logs, errors, search/index, derivative, export or backup metadata. EP-03/04/06/08/09; D03/D04/D06/D12/D13/D14/D16; T07. | FX-07; approved field classification/redaction policy; complete list of tested output surfaces; synthetic-only logs and exports. | Dummy markers remain absent from ordinary-access outputs while non-sensitive evidence IDs, provenance links and traceability remain usable. | Place markers in nested metadata, filename, parser error, exception, path, query, screenshot metadata, log field, search result, export and derivative; attempt retrieval via unauthorized role. | Capture surface-by-surface marker scan results, redaction tool/policy version, reviewer disposition, access audit and derivative lineage. A reviewer independent of the redaction operator confirms both leakage prevention and retained evidentiary meaning. | **PASS:** zero prohibited marker disclosure on every declared ordinary-access surface; authorized restricted handling is separately scoped and audited. **FAIL:** any marker leaks, redaction silently destroys necessary traceability, or a surface is untested/unknown while claimed covered. |
| **AT-07 — Audit continuity and tamper detection** | Prove critical actions are attributable and omissions, mutation, reorder, truncation or logging failure are detectable through an independent checkpoint. EP-07/08/09; D13/D14/D15/D16; T01/T03/T09/T12. | FX-08; approved event taxonomy and required event coverage; independently controlled checkpoint/watermark; observer identity outside store-admin boundary. | Full sequence reconciles with expected actions and independently held checkpoint; failed log delivery is surfaced as a control failure. | Alter event, delete middle/tail, reset sequence, reorder, suppress audit delivery, skew timestamp, remove checkpoint or let same admin rewrite event chain and anchor. | Preserve event IDs/sequences, source action correlation, checkpoint value/location authority, reconciliation result, alert/failure record and reviewer identity. Checkpoint authority and audit-store administrator must be independent. | **PASS:** complete sequence reconciles and every injected gap/change/failure is detected; audit unavailability blocks dependent decisions/destructive actions. **FAIL:** altered/truncated history appears complete or logging failure is silent. |
| **AT-08 — Restore rollback and replica fork** | Prove recovery does not reintroduce revoked authority, omit holds/tombstones or reopen stale state. EP-07/08/09; D03/D04/D13/D14/D15/D16; T01/T09/T10. | FX-08/09/12; approved consistency set; independently held monotonic checkpoint; documented read-only recovery boundary; synthetic snapshot only. | Consistent snapshot restores all expected object versions, lineage, decisions, revocations, holds, audit and policy state; reconciliation passes before write enablement. | Restore snapshot predating revocation/hold; omit tombstone/audit tail; fork replica; duplicate events; stale watermark; tampered manifest; clock rollback. | Record snapshot ID/time, recovery generation, object/version inventory, checkpoint comparison, missing event/hold/revocation report, read-only/write-state transitions and independent approval to resume. Backup operator cannot solely attest restore completeness. | **PASS:** complete restore reconciles to independent watermark; stale/forked/incomplete variants stay read-only/quarantined and cannot authorize gate pass or destructive work. **FAIL:** writes or deletion resume before reconciliation, or stale approval/hold state is treated as current. |
| **AT-09 — Legal-hold propagation** | Prove hold scope follows source, versions, redacted derivatives, exports, replicas and backup references; release is exact and authorized. EP-08/09; D13/D14/D15/D16; T11/T12. | FX-10; approved lineage/hold selector semantics; authorized synthetic hold and release mandates; complete synthetic copy inventory. | Active hold blocks every covered object's destructive disposition; an authorized release changes only its approved frozen scope. | Rename/move/reclassify; create derivative/export/replica after hold; omit copy from selector; narrow forged release; expire hold automatically; restore snapshot missing later hold; uncertain scope. | Record frozen scope snapshot, lineage and copy inventory, hold state at each transition, denied disposition attempts, issuer/release mandate, event sequence and independent reconciliation. Hold authority and deletion executor are separate. | **PASS:** all in-scope lineage copies inherit hold; unknown coverage blocks delete; release applies only to exact authorized scope and does not itself authorize deletion. **FAIL:** any held copy is deleted or escapes tracking, or unverified release clears hold. |
| **AT-10 — Disposition completeness and partial failure** | Prove deletion/archive is separately requested, authorized, executed and independently verified across every enumerated copy, with partial outcomes never reported complete. EP-03/07/08/09; D03/D13/D14/D15/D16; T03/T09/T11/T12. | FX-10/11; approved retention policy and target inventory; no active/unknown hold; separate request/approval/executor/reviewer principals; disposable synthetic objects. | All enumerated synthetic targets are disposed according to policy; independent verification confirms expected final state and residual backup treatment. | Out-of-scope target; stale preflight; active/pending/unknown hold; inaccessible replica; failed deletion; surviving backup; audit removal attempt; partial completion followed by retry or host interruption. | Record requested/approved/resolved target sets, hold and retention checks, completed/remaining copies, tombstones, verification method/result, backup residual/expiry limitation, audit continuity and independent reviewer. Executor cannot certify own deletion. | **PASS:** every target is independently verified and residual limitations are explicit; partial/failed cases report VERIFIED_PARTIAL/FAILED and stop remaining destructive actions when guard fails. **FAIL:** any incomplete set is reported complete, hold is bypassed, or verification relies only on executor assertion. |

### 4. Cross-test independence and common-mode requirements

The catalogue is not sufficient if test and control share the same compromise boundary. Before interpreting results as assurance:

- **Principal independence:** collector, reviewer, decision authority, store administrator, audit checkpoint custodian and disposition executor must map to distinct authenticated principals where separation is required. Distinct labels, sessions or groups controlled by one compromised principal do not establish independence.
- **Integrity independence:** payload and manifest verification must include an independently controlled source or trust anchor. A store administrator who can replace both bytes and manifest invalidates the claimed independent check.
- **Audit independence:** audit checkpoint/watermark must not be writable or erasable by the same administrator who controls the audit stream. A hash chain without an independent anchor does not prove completeness.
- **Recovery independence:** restore validation must compare against an independently retained monotonic checkpoint or source of later revocations/holds. The backup operator alone cannot establish freshness.
- **Time independence:** authorization and decision boundary tests require a trusted time reference or explicit uncertainty bounds. A single host clock cannot independently validate its own expiry/race behavior.
- **Hold independence:** hold issuer/release authority must be distinct from deletion execution; copy inventory and hold coverage must be reconciled independently.
- **Test-harness independence:** the component under test must not control expected results, fixture truth, event ordering and the only observation channel. Expected outcomes and critical observations need an independently reviewed fixture manifest.
- If any required independence cannot be demonstrated, result is INCONCLUSIVE, not PASS. Document the common-mode limitation and block the affected gate unless a competent authority separately approves a scoped compensating control.

### 5. Evidence envelope and acceptance criteria for a future test run

Each future test result should be represented by linked Stage 112 logical records, not by an unstructured pass label:

- **PackageRequirement:** stable test/control requirement ID, version, applicable EP/D/threat and mandatory/conditional status.
- **CollectionAuthorization:** exact D16-approved test scope, environment, source/target, permitted method, synthetic data class, test principals, destination and validity window.
- **EvidenceItem/EvidenceVersion:** unique run and result identity; exact test specification revision; build/source/config identifiers; fixture manifest ID; environment; expected/actual outcomes; limitations; safe result locator or metadata-only reference.
- **SourceDescriptor/ProvenanceRecord:** test harness and tool versions, initiating principal, observer principal, start/end and receipt times, collection method and authorization reference.
- **IntegrityManifest:** exact result artifact digest, algorithm and independent verification outcome. Digest is not a substitute for test issuer or reviewer authenticity.
- **PackageAssessment:** reviewer conclusion against pinned acceptance criteria, positive/negative cases and all known limitations.
- **AuditEvent:** authorization use, test execution, result capture, reviewer decision, export/access and any failed or denied action.
- **EvidenceConflict/SupersessionLink:** any contradictory result, rerun, corrected fixture or replacement result. Never overwrite a prior failed/inconclusive run; the new run links to it and records why it supersedes or supplements it.

A result is eligible for technical acceptance only when all of the following hold:

1. Exact test requirement and specification revision are identified and in scope.
2. D16 authorization was valid for the actual test event time, target, method, principal, environment and synthetic data classes.
3. Source/build/configuration and relevant policy/identity/clock revisions are pinned.
4. Positive and mandatory negative cases ran; each has an explicit expected and observed result.
5. Required independence boundaries are evidenced; common-mode limitations are not hidden.
6. Evidence is attributable, integrity-verified, redacted and retained under an approved class/policy.
7. No material unresolved conflict, missing case, failed guard, audit discontinuity or stale source/policy revision exists.
8. An authorized independent reviewer records technical acceptance and limitations. This does not constitute governance approval, package closure or production activation.

### 6. Result states and deterministic interpretation

Use distinct statuses:

- **NOT_RUN:** specification exists but no authorized execution evidence exists.
- **BLOCKED_NOT_AUTHORIZED:** required D16 or test-specific permission is absent/expired/revoked.
- **INCONCLUSIVE:** environment, observer, timing, independence or evidence completeness prevents a reliable conclusion.
- **FAIL:** an expected control was bypassed, a forbidden side effect occurred, or mandatory evidence/guard was demonstrably absent.
- **PASS_TECHNICAL:** all declared cases and acceptance criteria passed for the exact pinned build/config/environment and scope.
- **INVALIDATED:** a later source, build, config, policy, identity, trust-anchor, time, hold, audit or recovery change makes the result inapplicable to the current gate.
- **SUPERSEDED:** a new independently reviewed run replaces the result for a stated scope/reason; the earlier result remains preserved.

A test suite is not globally PASS because a subset passed. Any missing mandatory case, unverified independence boundary, failed negative case or unresolved material conflict yields FAIL or INCONCLUSIVE according to whether a control failure was demonstrated. A later PASS does not delete a historical FAIL; assessment records explain the remediation and exact scope of the new result.

### 7. Invalidation and mandatory rerun triggers

| Change or event | Minimum affected tests / evidence requiring reassessment |
|---|---|
| Object model, canonicalization, tenancy, package/service/environment mapping or access-policy change | AT-01; AT-03; AT-09; AT-10; linked EP-01/02/03/06/08 assessments. |
| Source identity, attestation format, collector, capture method, digest handling, crypto policy or trust anchor change | AT-02; AT-07/08 where audit/recovery anchors depend on it; linked EP-01/03/05/08. |
| Principal, group, role mandate, delegation, admin boundary or authentication provider change | AT-01; AT-03; AT-04; AT-07; AT-09; AT-10. |
| Authorization/request identity, expiry, replay protection or idempotency change | AT-04; AT-01 for affected action scopes; AT-09/10 for hold/disposition operations. |
| Accepted file format, parser, preview/indexer, archive extraction, resource limit or quarantine boundary change | AT-05; AT-06 for newly exposed output surfaces. |
| Classification, redaction rules, error handling, logging, search, export or backup metadata change | AT-06; AT-07; linked EP-04/08/09. |
| Audit schema, event emitter, sink, checkpoint key/owner, sequence, retention or alert path change | AT-07; AT-08; AT-10 where deletion/audit history depends on it. |
| Backup format, consistency set, restore procedure, replica topology, watermark or recovery identity change | AT-08; AT-09; AT-10; linked EP-07/08/09. |
| Hold scope, lineage/derivative behavior, release authority or copy inventory mechanism change | AT-09; AT-10; AT-07/08 if hold/audit state is recovered. |
| Retention policy, deletion executor, copy/replica inventory, tombstone or verification method change | AT-10; AT-09; AT-07/08. |
| Trusted time source, clock synchronization or event-ordering mechanism change | AT-02; AT-03/04; AT-07/08; AT-09/10 for expiry and hold boundary decisions. |
| Test harness, fixture manifest, observer channel or expected-result source change | Re-run every affected AT case whose result depends on the changed harness/fixture/observer; prior results become INVALIDATED where independent verification is lost. |

Changes must be evaluated by dependency, not by a blanket claim that an unrelated code change invalidates all tests or that a narrow unit test preserves an entire package result. The reviewer records exact invalidated assessment IDs and the reason.

### 8. Coverage and disposition

- Ten assurance test specifications AT-01–AT-10 now cover the Stage 115 high-risk gaps: object scope enforcement, provenance/integrity, role separation, replay, payload quarantine, redaction, audit continuity, restore rollback/fork, hold propagation and disposition completeness.
- Positive and negative cases, required synthetic fixture classes, observable evidence, independence boundaries and pass/fail criteria are defined.
- The catalogue defines evidence acceptance, status semantics and change-driven invalidation. It expressly separates technical test pass, package acceptance, authority approval, D16 authorization and production activation.
- Test-catalogue scope does not fully close the broader evidence-store governance/control-plane gap. An independently approved store design and authorization remain prerequisites before any raw or operational test evidence is retained.
- All AT-01–AT-10 remain **NOT_RUN**. D16 is not granted by this specification. No test, staging activity or evidence collection was performed.
- EP-01–EP-09 remain OPEN; D01–D16 retain prior statuses. No package or decision is closed.
- Installer-design entry remains **BLOCKED**; implementation/install remains **NOT AUTHORIZED**; production activation remains **BLOCKED**.
- No Machine 2 inspection, provider/vendor query, external system access, approval creation, deployment-value selection, source/config/manifest change, test/gate execution, store creation, service/SCM/network/data operation, backup/restore or CI activity occurred.

**Stage 17.8.25.116: ASSURANCE TEST CATALOGUE AND EVIDENCE-ACCEPTANCE SPECIFICATION RECORDED. AT-01–AT-10 NOT RUN. D16 NOT GRANTED. NO EVIDENCE COLLECTED. NO PACKAGE CLOSED. INSTALLER-DESIGN ENTRY: BLOCKED. IMPLEMENTATION/INSTALL: NOT AUTHORIZED. PRODUCTION ACTIVATION: BLOCKED.**

### Next stage — 17.8.25.117

Perform a bounded **assurance catalogue dependency and execution-readiness audit**: determine the prerequisite order among AT-01–AT-10, the minimal shared synthetic fixture/observer/independence infrastructure needed for a future run, and which design/authority/store-availability gates must close before each test is even eligible for authorization. Identify tests that cannot be run safely or meaningfully until evidence-store governance and D16 scope are resolved. Do not execute tests, create a store, select products, approve D16 or collect evidence. Read GitHub main only.

### Resume phrase

"Continue MysticOS from the 2026-12-16 Machine 2 session. Stage 17.8.25.116 is complete: AT-01–AT-10 specify future positive/negative assurance for object-level scope, provenance/integrity, role separation, replay/idempotency, malicious-payload quarantine, redaction, audit continuity, restore rollback/fork, legal-hold propagation and disposition completeness. Synthetic fixture classes, preconditions, observable evidence, independence requirements, pass/fail states, evidence-acceptance envelope and invalidation triggers are defined. All tests remain NOT_RUN; D16 is not granted; no store or evidence was created. EP-01–EP-09 remain open; installer-design entry remains BLOCKED, implementation/install is NOT AUTHORIZED, and production activation remains BLOCKED. Resume read-only at Stage 17.8.25.117 using GitHub main only."

## Stage 17.8.25.117 — Assurance catalogue dependency and execution-readiness audit

**Scope:** determine prerequisite order for AT-01–AT-10, shared synthetic fixture/observer/independence foundations, and governance, store and D16 conditions that must be satisfied before each test can be authorized. Distinguish conceptual preparation from executable assurance. No tests, store, approvals or evidence are created in this audit.

### 1. Readiness states and hard boundary

Three activities must remain distinct:

1. **Specification/readiness analysis:** can be performed against GitHub source and design documents without a store, staging authorization or operational evidence. Stages 115–117 are in this category.
2. **Fixture and test-harness engineering:** may be designed or implemented only under a separately approved development scope. It uses synthetic inputs and cannot be represented as an AT assurance result. A local/unit pass does not close AT-01–AT-10.
3. **AT assurance execution and evidence acceptance:** requires the relevant control to be implemented in the exact test build/configuration, a safe approved evidence destination, required independence infrastructure, valid test-specific collection permission and explicit D16 authorization for the exact staging scope/window. The authorization must precede the actual collection/test event.

The evidence-store governance requirements from Stage 111 are a global prerequisite before retaining raw or operational assurance output. A candidate store is not eligible merely because it has encryption, hashes, versioning or logs. Governance must approve purpose/prohibited payloads, classification, accountable role boundaries, object-level access, integrity/versioning, independent audit, encryption/key custody, retention/hold/disposition, backup/restore, redaction/quarantine, incident handling and portability. Then a candidate is separately selected, configured and tested against those requirements. Until then, only repository-based design review continues; do not route operational evidence into GitHub handoff or an unapproved location.

**Current state:** no store is selected/configured/accepted; D16 is not granted; AT-01–AT-10 remain NOT_RUN and BLOCKED_NOT_AUTHORIZED for assurance execution. No staging or test run is authorized by the catalogue.

### 2. Shared prerequisite gates

| Gate | Required closure before assurance execution | Evidence boundary / fail-closed outcome |
|---|---|---|
| **G0 — Evidence governance** | Authenticated decisions for purpose/scope, prohibited data, classification, role separation, access and emergency access, integrity/versioning, audit review, encryption/key custody, retention/legal hold/deletion, backup/restore, redaction/quarantine, incident response and portability. | Stage 111 requirements are not approvals. Missing owner, policy, retention or access authority means no operational evidence ingestion. |
| **G1 — Store selection and operational acceptance** | A separately approved candidate is mapped to every G0 control, configured under approved identities, and independently tested for access, integrity, audit, key recovery, retention/hold, backup/restore, redaction, incident and export/exit. Store and audit administration boundaries are documented. | No candidate or control plane is currently evidenced. No operational test output, raw logs, screenshots or host/provider records may be stored in an unapproved destination. |
| **G2 — Test scope and service boundary** | Approved target build, package/service/environment scope, topology assumptions, test endpoints, allowed data classes and explicit non-targets. D01/D02 constraints and D06 route boundary are closed to the degree relevant to the test. | No implied access to production services, public ingress, Vite middleware, internal routes, real providers or live data. Ambiguous scope means no execution. |
| **G3 — Identity and authority** | Approved role/action matrix; separate authenticated test principals for collector, reviewer, decision authority, store admin, audit observer/checkpoint custodian and disposition executor where required; valid test mandates and revocation path. D03/D04 boundaries apply. | Role labels or multiple accounts controlled by one principal are not proof of separation. Unknown or shared authority boundary means INCONCLUSIVE/BLOCKED. |
| **G4 — Trust, provenance and time** | Test-only source/issuer keys and trust anchors, independent expected fixture manifest, permitted digest/representation policy, trusted synthetic time reference with uncertainty bounds, and source/build pinning. | Test keys are never production trust anchors. A single host clock or mutable manifest cannot independently establish event ordering or integrity. |
| **G5 — Quarantine and safe processing** | Isolated intake/parser boundary, allowed format and resource limits, non-execution policy, synthetic malware-like fixture policy, output-surface inventory, redaction rules and safe export boundary. | No active/malicious payload is executed. Unknown format, parser safety or leakage surface keeps payload quarantined and execution blocked. |
| **G6 — Independent observation and audit** | Observer and checkpoint boundary outside the component/store administrator's control; event taxonomy, sequence/checkpoint validation, failed-delivery detection and correlation between action and audit evidence. | If test subject controls expected results and sole observation channel, result is INCONCLUSIVE. A hash chain without independent anchor is insufficient. |
| **G7 — Recovery and disposition safety** | Synthetic-only consistency set; immutable run/object inventory; hold/retention fixtures; independently retained watermark; separate request/approval/execution/review principals; verified reset/restore plan. | No destructive action against real data. Active/unknown hold, incomplete copy inventory or stale recovery state blocks disposition. |
| **G8 — Exact execution authorization** | D16 authorization and any test-specific decision state exact tests, target, environment, principals, methods, data class, evidence destination, validity window, rollback/reset boundaries and independent approvers. | This audit grants no permission. Authorization missing, expired, revoked, mismatched or time-indeterminate means BLOCKED_NOT_AUTHORIZED. |

G0 and G1 are prerequisites to retaining AT result evidence. G2–G8 are checked for each run; approval of one does not imply the others. D01–D16 retain their prior statuses and are not closed by this dependency audit.

### 3. Minimal shared synthetic fixture and observer infrastructure

A future bounded assurance run needs a common foundation rather than ten unrelated harnesses:

- **Fixture manifest:** independently reviewed and versioned manifest covering FX-01–FX-12 from Stage 116, expected values, intended mutations, scope and cleanup boundary. Fixture IDs are unique per run; expected outcomes are not generated by the component under test.
- **Synthetic object graph:** two or more synthetic tenants/packages/services/environments, parent/version/derivative/export/replica/backup lineage, canonical immutable identifiers and an explicit object-access matrix.
- **Test principals:** distinct authenticated collector, technical reviewer, authority approver, custodian/store administrator, auditor/checkpoint observer and disposition executor. The test must prove actual principal identity and mandate version, not infer separation from role names.
- **Test trust domain:** generated issuer/attestation keys and test-only verification anchors; independent expected digests; explicit test algorithm policy and revocation/expiry variants. No live secret or production key.
- **Time service:** controlled test clock plus independently observable reference, event timestamp and receipt timestamp, uncertainty interval, and expiry-boundary cases. Host wall clock alone is not authoritative.
- **Request/event harness:** unique run/request/event IDs, replay variants, concurrency coordination, side-effect counters and correlation IDs. Expected ordering is generated independently from the system under test.
- **Quarantine/parser fixtures:** bounded inert payload corpus with actual-format expectations, path/depth/size/resource measures, non-execution observation and parser sandbox identity.
- **Leakage scanner:** synthetic markers across declared metadata, error, log, search, export, derivative and backup surfaces; scanner/report channel independently controlled and redacted.
- **Audit observer/checkpoint:** independently held expected sequence and checkpoint/watermark; ability to detect missing, reordered, altered, delayed and suppressed events. Observer must not be administered by the store/audit stream administrator.
- **Recovery and hold inventory:** synthetic snapshots, later revocation/hold/tombstone events, replica-fork variants, frozen legal-hold scope and enumerated copies. Independent watermark and reconciliation output are required.
- **Safe result sink:** approved evidence-store destination with scoped write identity, immutable run/version references, classification, retention/hold policy and independent reviewer access. A developer workstation, ordinary log folder or GitHub handoff is not presumed to be an accepted operational evidence store.
- **Reset/cleanup control:** disposable synthetic namespace and pre/post inventory, separate executor/reviewer, no hold/audit erasure before permitted retention expiry, and verifiable reset state. Reset is itself audited and cannot hide a failed run.

If one common foundation component changes, the affected AT results are invalidated according to Stage 116's trigger matrix. If independence cannot be proven, the affected result is INCONCLUSIVE.

### 4. AT-01–AT-10 prerequisite and execution order

| Test | Minimum prerequisite order | Additional gate/availability condition | Current execution disposition |
|---|---|---|---|
| **AT-01 Object scope** | G0 → G1 → G2 → G3 → G6 → G8; FX-01 and canonical object-access matrix. | Object-level authorization and canonicalization controls must be implemented for every tested read/write/attach/export/disposition operation. D01/D02/D03/D06 boundaries must be sufficiently decided for the chosen isolated scope. | **BLOCKED_NOT_AUTHORIZED** — no accepted store, object authorization implementation evidence or D16. |
| **AT-02 Provenance/integrity** | G0 → G1 → G2 → G3 → G4 → G6 → G8; FX-02/03/12. | Independent source/issuer and manifest trust must exist; approved representation/digest policy and trusted time are prerequisites. Exact D05 artifact/source policy applies where vendor artifacts are tested; D13 consistency applies to recovery evidence. | **BLOCKED_NOT_AUTHORIZED** — no independent test trust boundary, store, time acceptance or D16. |
| **AT-03 Role separation** | G0 → G1 → G2 → G3 → G6 → G8; FX-04. | Distinct principals, mandate issuance/expiry/revocation and independently controlled observer are implemented. D03 is the main identity boundary; D04/D13/D14/D15 apply to the specific secret, data, log and lifecycle operations in scope. | **BLOCKED_NOT_AUTHORIZED** — no approved identity/mandate model or D16. |
| **AT-04 Replay/idempotency** | G0 → G1 → G2 → G3 → G4 → G6 → G8; FX-05/12. | Target operations must expose atomic authorization consumption/request identity and observable side-effect counters. AT-01 object scope and AT-03 principal semantics must be technically established for the tested actions; run after those baseline tests. | **BLOCKED_NOT_AUTHORIZED** — operation/control implementation and exact D16 scope absent. |
| **AT-05 Payload quarantine** | G0 → G1 → G2 → G3 → G5 → G6 → G8; FX-06. | Intake, parser isolation, resource bounds, format allowlist and no-execution policy must be implemented. D05 applies to artifact handling; D13/D14/D15 define data, log and process boundaries for the selected test. | **BLOCKED_NOT_AUTHORIZED** — no approved evidence-store intake/parser boundary or D16. |
| **AT-06 Redaction/leakage** | G0 → G1 → G2 → G3 → G5 → G6 → G8; FX-07. | Complete surface inventory and approved classification/redaction policy must precede testing. AT-05 establishes the ingest/parser outputs; AT-01 establishes scoped read/export; AT-07 supplies independently observable audit events. | **BLOCKED_NOT_AUTHORIZED** — no accepted surface inventory, redaction control or D16. |
| **AT-07 Audit continuity** | G0 → G1 → G2 → G3 → G4 → G6 → G8; FX-08/12. | Independent checkpoint/watermark authority, event taxonomy, sequence and delivery-failure behavior must be implemented. Run early after shared observer/principal foundations; downstream AT results rely on its audit continuity. | **BLOCKED_NOT_AUTHORIZED** — no independent audit anchor or approved store/D16. |
| **AT-08 Restore rollback/fork** | G0 → G1 → G2 → G3 → G4 → G6 → G7 → G8; FX-08/09/10/12. | Recovery consistency set must include versions, provenance, decisions, revocations, holds, retention and audit. Requires accepted AT-02 integrity semantics and AT-07 checkpoint behavior; run after AT-07 and after hold-state model is in scope. D13/D14/D15 recovery contracts apply. | **BLOCKED_NOT_AUTHORIZED** — no approved backup/restore boundary, independent watermark or D16. |
| **AT-09 Hold propagation** | G0 → G1 → G2 → G3 → G6 → G7 → G8; FX-10/12. | Approved retention/hold authority, frozen selector, lineage/copy inventory and distinct hold issuer/release/deletion principals. Run before AT-08 hold-recovery cases and AT-10 destructive disposition. D13/D14 apply. | **BLOCKED_NOT_AUTHORIZED** — no retention/hold policy, accepted store or D16. |
| **AT-10 Disposition completeness** | G0 → G1 → G2 → G3 → G4 → G6 → G7 → G8; FX-10/11/12. | Requires AT-01 scope, AT-03 separation, AT-04 replay, AT-07 audit, AT-08 recovery and AT-09 hold propagation accepted for the same control/build scope; explicit disposable namespace and fresh complete inventory. | **BLOCKED_NOT_AUTHORIZED** — all prerequisite controls, hold/retention decisions, safe store and D16 absent. |

### 5. Recommended dependency graph and execution sequence

The sequence is dependency-driven, not a promise or authorization to run:

1. **Foundation closure:** G0/G1 store governance and acceptance; G2 exact test target; G3 distinct principals/mandates; G4 independent trust/time; G5 quarantine/redaction boundaries; G6 observer/checkpoint; G7 recovery/hold/reset safety; then G8 exact D16 authorization. Some foundations may be developed in parallel, but none can be inferred from the catalogue.
2. **Baseline trust and accountability:** AT-03 role/mandate semantics and AT-07 audit continuity. AT-03 must prove principals; AT-07 must prove independent event history. They use an external observer so neither depends on the other control's own logs alone.
3. **Scope and source validity:** AT-01 object-level scope enforcement; AT-02 provenance/integrity/time binding. Both must pass for the same control/build scope before later evidence-handling operations can rely on them.
4. **Operation safety:** AT-04 replay/idempotency; AT-05 payload quarantine/parser isolation. These can proceed in parallel after their respective shared prerequisites, but each must use AT-01/AT-03 boundaries.
5. **Disclosure control:** AT-06 redaction/leakage, after ingest/parser and read/export surfaces are enumerated and AT-05/AT-01 controls are available.
6. **Retention/recovery:** AT-09 hold propagation, then AT-08 restore rollback/fork with hold/revocation state included. AT-08 must reconcile the same lineage and hold semantics that AT-09 proves.
7. **Destructive lifecycle last:** AT-10 disposition completeness only after AT-01, AT-03, AT-04, AT-07, AT-08 and AT-09 pass and the exact disposable namespace, retention, holds and recovery boundary are independently verified.

Dependency graph in compact form:

- G0 + G1 + G2 + G3 + G6 + G8 → AT-03 and AT-07.
- G4 + AT-03 + AT-07 + G8 → AT-02 and AT-04.
- AT-03 + AT-07 + G2 + G8 → AT-01.
- G5 + AT-01 + AT-03 + AT-07 + G8 → AT-05 → AT-06.
- G7 + AT-03 + AT-07 + AT-09 + G8 → AT-08.
- G7 + AT-01 + AT-03 + AT-07 + G8 → AT-09.
- AT-01 + AT-03 + AT-04 + AT-07 + AT-08 + AT-09 + G7 + G8 → AT-10.

This ordering deliberately prevents disposition from being used to validate the very hold, scope, authority, audit and recovery controls that should constrain it.

### 6. Tests not currently eligible or safe to execute

- **All AT-01–AT-10:** not eligible for assurance execution because G0/G1 are unresolved (no approved evidence-store governance/selection/configuration/acceptance), no D16 grant exists, and the catalogue does not evidence implemented controls or an approved test target.
- **AT-01/AT-02:** not meaningful without an approved object/scope model and independent source/manifest/time trust. A mock-only pass would be component evidence, not assurance of the actual control boundary.
- **AT-03/AT-07:** not meaningful without distinct real test principals and an independent observer/checkpoint. Role labels or an internally self-consistent log cannot prove separation/completeness.
- **AT-04:** unsafe to claim without atomic request consumption and an independently observed side-effect count; otherwise duplicate actions may be hidden.
- **AT-05/AT-06:** unsafe without an approved quarantine/parser sandbox, complete output-surface inventory and redaction policy. Malformed payloads must not be directed at an unisolated parser or ordinary reviewer surface.
- **AT-08:** unsafe without an approved synthetic consistency set, independent monotonic watermark and read-only recovery boundary; stale state could reopen writes or destructive actions.
- **AT-09:** unsafe without authoritative hold semantics and complete derivative/replica/backup lineage; a test cannot safely simulate release by clearing a real hold.
- **AT-10:** prohibited until every prerequisite above is accepted. It is destructive by nature and cannot be replaced by a dry-run assertion if the objective is to prove actual deletion/verification.
- Offline review of the catalogue, fixture specifications and design contracts may continue; it must not be labeled an AT execution or PASS.

### 7. Evidence acceptance, invalidation and gate handling

- Each AT result is tied to the exact test spec, control/build/config, environment, fixture manifest, principal/mandate set, trust/time policy, observer/checkpoint and authorized evidence destination.
- D16 and collection authorization must cover the actual event time and exact target, method, principal, synthetic data class and result destination. A queued or started run does not extend an expired authorization.
- A result cannot be accepted while store audit continuity, integrity, retention assignment, redaction or access restrictions are unknown.
- A missing or compromised independent observer invalidates conclusions that depend on its channel. A fixture/expected-result source controlled by the system under test makes the affected result INCONCLUSIVE.
- Source/build/config, object model, access policy, principal/mandate, trust anchor, time source, parser, redaction surfaces, audit checkpoint, recovery watermark, hold/retention rule or deletion inventory changes invalidate the tests listed in Stage 116; only affected dependent results are invalidated, with exact assessment IDs and rationale.
- A partial sequence of passing tests never yields suite-wide PASS. AT-10 remains prohibited until all specified prerequisite results are technically accepted for the same relevant control scope and no later invalidation is outstanding.
- AT technical pass does not close an EP package, satisfy a governance decision or authorize installer design, implementation or production activation.

### 8. Stage 17.8.25.117 disposition

- Defined three distinct activity levels: specification/readiness analysis, separately authorized synthetic harness engineering, and D16-authorized assurance execution with accepted evidence retention.
- Identified G0–G8 shared prerequisite gates covering evidence governance, store acceptance, target scope, identity/authority, trust/time, quarantine/safe processing, independent observation/audit, recovery/hold/disposition safety and exact D16 authorization.
- Defined common synthetic fixture, principal, trust, time, replay, quarantine, leakage, observer/checkpoint, recovery/hold, evidence-sink and reset infrastructure.
- Mapped AT-01–AT-10 to prerequisites, D/EP boundaries and current execution disposition; established the dependency sequence and destructive-test last ordering.
- Confirmed all AT tests are BLOCKED_NOT_AUTHORIZED for assurance execution. No test or harness was run, no store selected/configured, no D16 authorization issued, no operational evidence collected, and no control implementation verified.
- EP-01–EP-09 remain OPEN; D01–D16 retain prior status. Installer-design entry remains **BLOCKED**; implementation/install remains **NOT AUTHORIZED**; production activation remains **BLOCKED**.
- No Machine 2 inspection, provider/vendor query, external system access, approval creation, deployment-value selection, source/config/manifest change, test/gate execution, store creation, service/SCM/network/data operation, backup/restore or CI activity occurred.

**Stage 17.8.25.117: ASSURANCE DEPENDENCY AND EXECUTION-READINESS AUDIT RECORDED. G0–G8 OPEN. AT-01–AT-10 BLOCKED_NOT_AUTHORIZED. D16 NOT GRANTED. NO STORE OR EVIDENCE CREATED. NO PACKAGE CLOSED. INSTALLER-DESIGN ENTRY: BLOCKED. IMPLEMENTATION/INSTALL: NOT AUTHORIZED. PRODUCTION ACTIVATION: BLOCKED.**

### Next stage — 17.8.25.118

Perform a bounded **evidence-store governance closure-gap and candidate-selection readiness audit** using only existing repository requirements: convert G0/G1 into a decision/evidence checklist, identify which governance decisions must precede vendor evaluation and which vendor capability claims require independent proof, and define a comparable candidate evaluation/acceptance rubric without naming or searching for products. Explicitly preserve ownership, jurisdiction, classification, retention, access, encryption/key custody, audit independence, backup/restore, legal hold, deletion, incident and portability decisions as unresolved. Do not select a store, create accounts/resources, collect evidence or grant D16. Read GitHub main only.

### Resume phrase

"Continue MysticOS from the 2026-12-16 Machine 2 session. Stage 17.8.25.117 is complete: AT-01–AT-10 dependencies are mapped to shared G0–G8 prerequisites, synthetic fixtures, distinct principals, independent trust/time and audit observers, safe result storage, recovery/hold infrastructure and exact D16 authorization. Recommended order is AT-03/AT-07 baseline, AT-01/AT-02 scope and provenance, AT-04/AT-05 operation safety, AT-06 redaction, AT-09 then AT-08 hold/recovery, and AT-10 disposition last. All AT tests remain BLOCKED_NOT_AUTHORIZED; no store, D16 approval, harness, test or evidence was created. EP-01–EP-09 remain open; installer-design entry remains BLOCKED, implementation/install is NOT AUTHORIZED, and production activation remains BLOCKED. Resume read-only at Stage 17.8.25.118 using GitHub main only."

## Stage 17.8.25.118 — Evidence-store governance closure-gap and candidate-selection readiness audit

**Scope:** convert G0/G1 into a decision/evidence checklist, distinguish governance decisions that must precede vendor evaluation from candidate-specific capability claims, and define a vendor-neutral comparison/acceptance rubric. This is a repository-only readiness audit. It does not search for, name, rank or select products/providers; contact vendors; create accounts/resources; collect operational evidence; configure a store; or authorize D16.

### 1. G0 versus G1: non-interchangeable gates

- **G0 — Governance baseline:** accountable authorities define what an evidence store is permitted to do, what it must never hold, which obligations apply, who owns and controls it, and which minimum security/operational controls are mandatory. G0 establishes evaluation constraints. It does not approve a product or prove a product can meet them.
- **G1 — Candidate and operational acceptance:** only after the G0 baseline is authenticated and sufficiently complete may candidates be evaluated against it. Candidate claims are verified for the exact service/tier/configuration/contract scope. Selection, provisioning, configuration and operational acceptance are separate recorded decisions/activities; passing a paper comparison does not establish a running secure store.

A candidate cannot be evaluated fairly against unspecified classification, jurisdiction, identity, retention, key custody, audit independence or recovery requirements. Conversely, vendor capabilities must not be used to choose the governance policy by default. If a candidate cannot meet an approved mandatory requirement, reject it or return the requirement to its accountable authority for an explicit policy reconsideration; do not silently weaken the requirement.

### 2. G0 — governance closure checklist

Each row requires (a) an authenticated decision or policy record from the appropriate authority boundary, (b) technical constraints that can be tested against a candidate, (c) scope/effective date/review trigger, and (d) fail-closed treatment. The decision record must identify the role mandate and evidence considered; no person or authority is inferred here.

| G0 ID | Governance decision that must be made before vendor evaluation | Minimum decision/evidence content required | Candidate-evaluation constraint if unresolved |
|---|---|---|---|
| **G0-01 Purpose, authority and scope** | Define the store's role: authoritative evidence repository, controlled copy, or metadata/index only; identify permitted EP/evidence classes and decision purposes. | Purpose statement; data-flow boundary; covered services/packages/environments; owner role; explicit non-purpose list (not a secret manager, general production log sink, database/workbook store, or approval engine unless separately approved); authority and review trigger. | No candidate scoring until intended role, covered scope and prohibited secondary uses are explicit. |
| **G0-02 Prohibited data and minimization** | Approve prohibited payloads and allowed metadata/derivative rules. | Explicit prohibition or separately governed exception for passwords, API tokens, cookies, private/signing keys, raw secret files, unredacted environment dumps, live DB/workbook contents and unrelated personal data; rules for screenshots, paths, host identifiers, query strings and exports; original/derivative policy. | Candidate must demonstrate rejection/quarantine/minimization. A product's general secure-storage claim cannot waive prohibited-data rules. |
| **G0-03 Classification and handling** | Approve classification levels and field/object handling rules for host/SCM/ACL, network/DNS, provider metadata, configuration, logs, test output, backup metadata and authority records. | Classification definitions; permitted readers/processors; encryption/access/export requirements per class; aggregation/re-identification considerations; redaction/minimum metadata rules; class-to-package mapping. | Unknown class or handling rule means the associated evidence class is excluded from evaluation and ingestion. |
| **G0-04 Jurisdiction, residency and legal scope** | Establish applicable legal/contractual jurisdictions, residency/transfer restrictions, controller/processor responsibilities, subcontractor constraints and legal-hold authority boundaries. | Legal/privacy review record; permitted and prohibited processing regions/transfers; subprocessors and support access constraints; breach-notification/retention obligations; conflict/escalation owner. No legal conclusion is assumed by this audit. | No region, hosting model or candidate is shortlisted until constraints and review authority are recorded. |
| **G0-05 Ownership and accountability** | Assign accountable role boundaries for evidence ownership, operational custody, access approval, package review, security/privacy, retention/hold, decision authority and independent audit. | Role/mandate matrix; delegation and revocation; separation-of-duties rules; combined-role exception process and compensating controls; escalation and succession. | No candidate may be treated as governed where administrator, reviewer and decision authority boundaries are unassigned or self-approved. |
| **G0-06 Access and privileged operations** | Approve human/service access, package/object/class scope, read/write/export/delete/admin privileges, emergency access and periodic review. | Object-level access matrix; service-vs-human boundary; identity lifecycle; privileged elevation; approval/revocation; break-glass process and independent review; cross-package/environment deny requirement. | Candidate must be evaluated against explicit deny-by-default object-level requirements; generic RBAC support alone is insufficient. |
| **G0-07 Integrity, provenance and versioning** | Approve immutable/versioned object semantics, correction/supersession, provenance envelope and independent verification model. | Stable IDs/version rules; source/collector/time/scope binding; permitted digest/attestation policy subject to security approval; tamper-evident manifests; restore/export verification; independent trust-anchor boundary. | A checksum, object lock or version history alone cannot satisfy provenance or independent authenticity. Unknown administrative control over payload plus manifest is a blocker. |
| **G0-08 Audit and independent review** | Approve mandatory event classes, audit owner, observer/checkpoint independence, timestamp quality, retention and alert/response. | Upload/read/export/search/access-denied/admin/permission/hold/retention/deletion/key/restore events; append-only/tamper-evident requirements; independently controlled checkpoint/export; trusted time requirements; review cadence/incident route. | Candidate audit claims are not sufficient without event coverage, protected administration and evidence that truncation/suppression is detectable. |
| **G0-09 Encryption and key custody** | Approve transport/at-rest cryptographic baseline and independent key ownership, access, rotation, recovery, compromise and destruction processes. | Encryption scope covers primary objects, metadata, replicas, exports and backups; key/administrator separation; key recovery test criteria; rotation/revocation response; data readability and deletion implications. | No candidate can pass on an encryption badge alone. Unassigned key owner, shared unrestricted admin/decryption control or untestable recovery blocks G0. |
| **G0-10 Retention, legal hold and disposition** | Approve class/purpose-specific retention rules, triggers, holds, archive, deletion, exception and verification authority. | Effective date/trigger; duration/rule per class (not selected here); hold precedence and frozen scope; derivatives/exports/replicas/backups coverage; disposition method; backup expiry/residual disclosure; partial deletion semantics; deletion verification. | No retention value is inferred. Without approved rules and hold authority, candidate retention/deletion features cannot be scored as compliant and no disposition is permitted. |
| **G0-11 Backup, recovery and key continuity** | Assign backup owner and approve consistency set, independent copy, retention, recovery objectives and restore/rollback acceptance. | Objects plus metadata, provenance, versions, grants, mandates, decisions, holds, audit/checkpoints and keys/recovery dependencies; independent backup administration; approved RPO/RTO and recovery/access policy; restore/fork/rollback tests. | Backup available is not compliance. Missing owner, consistency set, independent checkpoint or tested recovery requirement blocks G0. |
| **G0-12 Redaction, quarantine and safe ingestion** | Approve allowed representations, content safety, quarantine, parser boundaries, size/depth/resource limits, redaction and reviewer release. | Allowed/blocked file classes; actual-format validation; non-execution; parser identity/isolation; malware/content handling; field-level redaction; derivative lineage; screenshot/error/export/index rules; human review. | Candidate ingestion/parser features are not assumed. Unknown parser or export behavior requires payload exclusion or fail-closed quarantine. |
| **G0-13 Incident and compromise response** | Approve reporting, severity, containment, preservation, notification, access/key revocation and revalidation responsibilities. | Scenarios for exposure, tampering, compromised administrator/source/key, accidental ingestion, retention bypass and loss of evidence; response role boundaries; forensic copy and recovery; decision impact window. | No candidate accepted without an actionable, contractually/operationally supportable incident path and exportable incident evidence. |
| **G0-14 Portability, exit and deletion proof** | Approve exit rights and independent verification of export, migration, hold continuity, key transition and provider termination/deletion. | Complete export scope/formats; metadata/provenance/audit/hold preservation; digest verification; re-encryption/key handoff; deletion of active/replica/export data and backup expiry evidence; transition assistance and exit triggers. | Candidate fails if essential evidence/metadata/holds cannot be exported or independent exit/deletion cannot be demonstrated. |

**G0 closure rule:** every applicable G0-01–G0-14 decision must be recorded, authenticated, in force and internally consistent. Conditional exclusions must identify the excluded data class/function and keep it out of scope. A missing decision is not an implicit default; it is OPEN/BLOCKED. G0 closure authorizes evaluation only, not candidate selection, account creation, data upload or test execution.

### 3. Governance decisions that precede candidate evaluation

The minimum sequence is:

1. **Purpose and boundary:** close G0-01 and G0-02 before any candidate discussion; otherwise the candidate is being asked to define the system's purpose or accept data that may be prohibited.
2. **Legal and data constraints:** close G0-03 and G0-04 before evaluating regions, service tiers, support access or subprocessors.
3. **Accountability and authorization:** close G0-05 and G0-06 before assessing identity integration, administration, sharing, privileged access or object-level scope.
4. **Trust and audit:** close G0-07, G0-08 and G0-09 before comparing immutability, verification, audit or encryption claims.
5. **Lifecycle and recovery:** close G0-10 and G0-11 before comparing retention, hold, deletion, backup and restore capabilities.
6. **Safe processing and incident:** close G0-12 and G0-13 before evaluating upload, parsing, scanning, redaction, support and breach-response claims.
7. **Exit boundary:** close G0-14 before a candidate can be recommended; portability and deletion are procurement/design constraints, not an afterthought.

The G0 decisions may be prepared in parallel by their accountable authorities, but all applicable requirements must be resolved before candidate comparison is treated as valid. The sequence is a dependency model, not evidence that any decision has been made.

### 4. G1 — candidate evidence dossier and independent verification requirements

For each candidate, require one controlled dossier with a versioned claim-to-requirement matrix. Each claimed capability must state:

- Exact product/service name, SKU/tier, edition, deployment model, region, configuration and feature dependencies (these values remain blank until an authorized evaluation).
- Claim identifier and exact G0 requirement(s) it purports to satisfy.
- Vendor source/document/contract identifier, document version/date, relevant section, scope and exclusions.
- Whether the evidence is marketing, technical documentation, contractual commitment, independent assurance, observed demonstration or controlled test.
- Date collected/reviewed, reviewer role, source authenticity, expiration/review trigger and known limitations.
- Independent verification method, result and linked evidence references.
- Any shared administrative plane, subprocessor, support access, key custody, audit dependency or recovery limitation that creates common-mode risk.

Minimum source classes, in increasing assurance strength (not automatic acceptance):
1. **Marketing or sales assertion:** discovery input only; not proof.
2. **Vendor technical documentation/configuration guide:** defines intended behavior and configuration options; self-published and not independent proof.
3. **Contractual/service commitments and data-processing terms:** evidence of obligations and remedies; not proof that controls operate correctly.
4. **Independent assurance material:** current third-party audit/certification/attestation with scope, criteria, exceptions, period, subservice organizations and bridge/update coverage reviewed. A certificate/logo or executive summary alone is insufficient.
5. **Independent technical validation:** scoped penetration/control report or equivalent with methodology, tested edition/configuration, date and unresolved findings; must be relevant to the actual service boundary.
6. **Controlled candidate-specific verification:** witnessed or independently observed test of the exact intended configuration and required controls, using synthetic data and approved scope. This is required for claims whose behavior depends on configuration, tenant settings, identity, retention, audit, export, backup, restore or deletion.
7. **Operational evidence after separate acceptance:** measured operation, audit/recovery/incident evidence from the approved configured candidate. This is post-selection operational acceptance, not preselection marketing proof.

A stronger source class does not automatically prove every claim. Evidence must match the exact product tier, configuration, geography, feature set, subprocessor and date. Independent reports may exclude critical services or have stale observation periods. Vendor-supplied screenshots or demo accounts remain vendor-controlled evidence unless an independent observer verifies the behavior and configuration.

### 5. Candidate capability claims requiring independent proof

| Capability claim | Minimum independent verification required | Failure / unknown treatment |
|---|---|---|
| **Object-level authorization and isolation** | Test read/write/export/delete across synthetic packages, objects, classes and environments with distinct principals; verify both allowed and denied operations, including administrative and support paths. | Any cross-scope access or unverifiable effective target disqualifies the candidate for the affected class/scope. |
| **Immutability/versioning and provenance** | Attempt unauthorized overwrite/delete/version substitution; independently verify exact bytes, metadata lineage, retention lock semantics, privileged override path and source-to-object binding. | If a privileged administrator can silently rewrite payload and all verification evidence, integrity independence is NOT DEMONSTRATED. |
| **Audit completeness and independence** | Enumerate required events; test failed access, export, permission change, admin action, hold, retention, deletion, restore and logging outage; verify export/checkpoint outside store-admin control. | Missing events, self-controlled checkpoints or unalerted audit failure means fail. |
| **Encryption/key separation** | Verify covered data surfaces (metadata, objects, replicas, exports, backups), key ownership and administrator/decryption separation; test rotation/recovery/revocation under synthetic fixtures. | Marketing statement or encryption-at-rest toggle is insufficient. Shared unrestricted key/admin authority blocks acceptance. |
| **Retention/legal hold/deletion** | Validate policy evaluation, hold freeze/propagation through versions/derivatives/exports/replicas/backups, authorized release, partial deletion and independent verification. | If holds can be bypassed or deletion scope/residual copies cannot be established, fail. |
| **Backup/restore and rollback resistance** | Restore synthetic consistency set; reconcile versions, decisions, revocations, holds, audit and independent watermark; exercise stale/forked snapshot. | Successful backup job or vendor SLA alone is not restore evidence. Stale state reopening writes/disposition is fail. |
| **Quarantine/parser and redaction** | Verify actual format, content isolation, resource limits, non-execution, field-level redaction and leakage tests across all output/export/index surfaces. | Unknown parser behavior, execution, leakage or missing surface inventory blocks payload acceptance. |
| **Incident and support access** | Review contractual notification/response path; independently inspect support/administrator access controls, event traceability, containment and customer exportability. | Undocumented support access or inability to revoke/contain is an unresolved critical gap. |
| **Portability and exit** | Export synthetic objects plus versions, metadata, provenance, audit, policies and holds; verify digests and relationships in an independent reader; exercise key transition and deletion/backup-expiry evidence. | Incomplete export, unverifiable metadata/hold continuity or unverifiable deletion prevents acceptance. |
| **Availability, service continuity and recovery objectives** | Verify contract scope and independently test the relevant recovery behavior under an approved candidate test plan; inspect exclusions and dependencies. | An SLA percentage alone does not establish recoverability, data integrity or the project's actual RPO/RTO. |

### 6. Vendor-neutral candidate comparison and acceptance rubric

The comparison uses **mandatory gates first, comparative scoring second**. High feature scores cannot compensate for a failed mandatory control, prohibited jurisdiction, absent audit independence, unsafe deletion or inability to export evidence.

#### 6.1 Mandatory pass/fail gates

A candidate is INELIGIBLE if any applicable gate is failed, unsupported, contractually excluded or remains unknown:

- Permitted purpose, data classes and jurisdictions.
- Object-level and package/environment access controls, including privileged/support access.
- Integrity/versioning and independent provenance/verification.
- Complete auditable event coverage and independent audit export/checkpoint.
- Approved encryption coverage and separate key custody/recovery.
- Class-specific retention, legal hold and complete disposition semantics.
- Backup/restore of data plus metadata, grants, holds, decisions and audit continuity.
- Quarantine/safe-ingestion/redaction requirements for any permitted payload.
- Incident notification, containment, preservation and access/key revocation.
- Full portability/exit and independently verifiable deletion/backup expiry.
- Contractual terms and subprocessors consistent with approved jurisdiction, support and data-processing boundaries.

Allowed gate outcomes: PASS_EVIDENCED, FAIL, NOT_DEMONSTRATED, NOT_APPLICABLE_WITH_AUTHORITY_BASIS. UNKNOWN or NOT_DEMONSTRATED is not a pass. NOT_APPLICABLE requires an authenticated scope decision and proof that the capability/data class is truly excluded.

#### 6.2 Comparative dimensions after mandatory gates

Only eligible candidates are compared across the following dimensions:

| Dimension | Comparison questions | Evidence quality expected |
|---|---|---|
| Functional fit | Does the candidate support the approved object classes, package mapping, metadata, versioning, search and controlled export without changing the project's purpose? | Exact-tier technical documentation plus independently observed configuration behavior. |
| Security and isolation | How narrowly can data/object permissions, admin roles, service identities and support access be scoped? | Permission matrix, admin/support boundary records and negative access tests. |
| Integrity and traceability | Can source provenance, version lineage, immutable events and independent verification be preserved end-to-end? | Data model/export proof, mutation/override tests and external checkpoint evidence. |
| Audit and operations | Are event coverage, failure alerting, review/export and administrative separation adequate? | Event catalogue, independent audit report and tested export/checkpoint. |
| Key and cryptographic operations | Can customer-approved custody, rotation, recovery, revocation and migration be enforced? | Configuration and key ceremony evidence, independent test and contract boundary. |
| Retention and recovery | Are class policies, hold propagation, restore consistency, rollback resistance and partial deletion observable? | Policy behavior tests, synthetic restore/hold/disposition evidence and recovery terms. |
| Safe ingestion and disclosure | Can the permitted formats be quarantined, parsed safely and redacted across output surfaces? | Parser boundary evidence, test results, redaction surface matrix and reviewer procedure. |
| Incident and resilience | Are escalation, support access, outage handling, recovery and evidence preservation adequate? | Contract/SLA details, incident runbook, scoped independent assessment and controlled exercise. |
| Portability and exit | Can all evidence relationships and governance controls move without vendor lock-in; can exit deletion be verified? | Complete export/import validation, hold/audit continuity test, transition terms and deletion evidence. |
| Operational and economic fit | Are administration effort, integration complexity, service limits, support, cost and exit costs acceptable within approved constraints? | Exact-tier limits, binding quote/terms and independently reviewed workload/operational assumptions. |

No numerical weights or ranking are assigned. Before comparative scoring, the accountable evaluation authority must approve dimension weights, criticality and tie-break rules. Criteria and weights must be frozen for all candidates in the same evaluation round. Changing a weight requires a new recorded evaluation revision, not retrospective adjustment to favor a candidate.

#### 6.3 Scoring and evidence confidence

For every dimension record separately:
- Capability fit: FULL, PARTIAL, GAP, UNKNOWN, or NOT_APPLICABLE_WITH_AUTHORITY_BASIS.
- Evidence confidence: E0 unsupported assertion; E1 self-published description; E2 contractual/technical artifacts; E3 current scoped independent assurance; E4 independently witnessed candidate-specific verification.
- Configuration dependency: required feature/tier/setting/region/subprocessor/support path.
- Residual risk: exact limitation, owner role boundary, compensating control and review/expiry trigger if formally accepted.
- Reviewer result: verified, contested, rejected or not demonstrated.

Evidence levels are descriptive, not additive points. E4 for one configuration does not prove another tier/region; E3 report scope exclusions remain exclusions. Mandatory gates require the evidence threshold specified by the approved requirement; marketing/E0 and self-published/E1 material cannot independently satisfy a high-impact control. Comparative scores can be calculated only for candidates that pass every mandatory gate and only after weights are approved.

### 7. G1 candidate lifecycle and acceptance decision sequence

1. **Evaluation authorization:** governance confirms G0 closure and authorizes a bounded candidate-evaluation process; the authority, permitted reviewers, sources, confidentiality boundary and evaluation record destination are explicit.
2. **Candidate claim dossier:** each candidate supplies exact-tier/service/region/configuration claims and contractual/subprocessor/support details; each claim maps to G0 requirements and known exclusions.
3. **Independent documentary review:** assess report authenticity, scope, period, exceptions, subservice organizations, bridge coverage, contract binding force and source freshness. Record gaps rather than infer.
4. **Mandatory gate screening:** fail or mark NOT_DEMONSTRATED for every unmet/unknown applicable gate. Do not score ineligible candidates as viable.
5. **Comparative evaluation:** only eligible candidates receive dimension-by-dimension comparison under pre-approved frozen weights and constraints. No candidate is chosen by the rubric itself.
6. **Candidate-specific verification plan:** identify configurations, synthetic fixtures, observers, independence boundaries, test cases and evidence sink. Do not create trial accounts or upload data before separate authorization.
7. **Separate proof-of-capability authorization:** authorize only the named candidate, exact tier/configuration, region, synthetic data, test scope, participants, destination and validity window. This is distinct from D16 staging authorization for the MysticOS services.
8. **Operational acceptance:** after selection and separate provisioning authorization, configure the candidate under approved identities and run G1 control tests. Verify access, audit, integrity, keys, retention/holds, backup/restore, redaction, incident and exit.
9. **Selection decision:** an accountable authority records selected candidate, exact service/tier/configuration, restrictions, evidence set, residual risks, review date, exit trigger and conditions. This audit does not make that selection.
10. **Reassessment:** material tier, region, subprocessor, key, retention, audit, support, contract or control change invalidates affected evidence and reopens the relevant G0/G1 assessment.

D16 remains a separate MysticOS isolated-staging authorization. Candidate evaluation or candidate-specific proof does not authorize service tests or production activation.

### 8. Unresolved decisions and current disposition

Still unresolved and explicitly not assigned:
- Evidence purpose, authority, owner and accountable operational custodian.
- Legal/privacy jurisdiction, permitted residency/transfer, controller/processor roles and subprocessors.
- Classification, prohibited data and package/evidence-class scope.
- Human/service identities, role grants, privileged access and audit separation.
- Integrity/immutability policy, provenance trust anchor and independent verification boundary.
- Audit event ownership, independent checkpoint/time source and retention.
- Encryption baseline, key custodian, recovery/rotation/revocation/destruction.
- Per-class retention periods/triggers, legal-hold authority/scope, archive and deletion/backup-expiry rules.
- Backup owner, consistency set, off-host protection, RPO/RTO, key recovery and restore acceptance.
- Quarantine/parser/redaction policy and incident notification/response.
- Portability, export/import fidelity, contract exit and independently verified deletion.
- Candidate products/vendors, service tiers, hosting model, regions, costs, evaluation weights, candidate-evaluation authority and evaluation-store destination.

**Stage 17.8.25.118 disposition**

- G0-01–G0-14 are expressed as governance decision/evidence checklist items with explicit fail-closed candidate-evaluation constraints.
- Established which G0 decisions precede vendor evaluation; Stage 111 governance requirements remain mandatory baseline, not approval.
- Defined a candidate dossier and independent proof requirements for object access, integrity, audit, keys, retention/hold/deletion, restore, ingestion/redaction, incidents, portability and availability.
- Defined a vendor-neutral rubric with non-compensatory mandatory gates, comparative dimensions, evidence confidence levels and pre-approved weighting requirement. No product was searched, named, ranked or selected; no numerical weights assigned.
- G1 lifecycle is separated into evaluation authorization, claim dossier, independent review, mandatory screening, comparative evaluation, separately authorized candidate proof, operational acceptance and formal selection decision.
- No G0 decision is asserted closed by this audit; no G1 candidate is evaluated or accepted. No store, account, resource, trial, vendor contact, collection or D16 authorization was created.
- AT-01–AT-10 remain NOT_RUN and BLOCKED_NOT_AUTHORIZED. EP-01–EP-09 remain OPEN; D01–D16 retain prior statuses. Installer-design entry remains **BLOCKED**; implementation/install remains **NOT AUTHORIZED**; production activation remains **BLOCKED**.
- No Machine 2 inspection, provider/vendor query, external system access, approval creation, deployment-value selection, source/config/manifest change, test/gate execution, store creation, service/SCM/network/data operation, backup/restore or CI activity occurred.

**Stage 17.8.25.118: G0/G1 GOVERNANCE AND CANDIDATE-READINESS RUBRIC RECORDED. NO VENDOR SEARCHED OR SELECTED. NO STORE/ACCOUNT CREATED. NO EVIDENCE COLLECTED. D16 NOT GRANTED. NO PACKAGE CLOSED. INSTALLER-DESIGN ENTRY: BLOCKED. IMPLEMENTATION/INSTALL: NOT AUTHORIZED. PRODUCTION ACTIVATION: BLOCKED.**

### Next stage — 17.8.25.119

Perform a bounded **G0 governance decision-consistency and unresolved-authority map audit**: check whether G0-01–G0-14, EP-01–EP-09 and D01–D16 contain conflicting scopes, duplicate/ambiguous authority boundaries, circular prerequisites or unowned approval dependencies. Produce a decision-to-role matrix and identify which decisions can be made independently versus which must be resolved together. Do not infer role holders, jurisdiction, classification, retention values or policy decisions; do not contact vendors, search products, create a store, authorize candidate evaluation or grant D16. Read GitHub main only.

### Resume phrase

"Continue MysticOS from the 2026-12-16 Machine 2 session. Stage 17.8.25.118 is complete: G0-01–G0-14 are a governance closure checklist, and vendor-neutral G1 candidate evaluation is gated by authenticated purpose/scope, prohibited data, classification, jurisdiction, ownership, access, integrity, audit, keys, retention/holds/deletion, backup/restore, safe ingestion, incident and portability decisions. Independent candidate proof requirements and mandatory non-compensatory gates are defined; comparative weights require prior approval. No product/vendor was searched, named or selected; no store/account/resource was created; no evidence was collected; D16 was not granted. G0 remains unclosed, G1 has no evaluated candidate, AT-01–AT-10 remain NOT_RUN/BLOCKED_NOT_AUTHORIZED, EP-01–EP-09 remain open, installer-design entry remains BLOCKED, implementation/install is NOT AUTHORIZED, and production activation remains BLOCKED. Resume read-only at Stage 17.8.25.119 using GitHub main only."

## Stage 17.8.25.119 — G0 governance decision-consistency and unresolved-authority map audit

**Scope:** reconcile G0-01–G0-14 with EP-01–EP-09 and D01–D16; identify scope overlaps, duplicated or ambiguous authority boundaries, circular prerequisites and unowned role functions. Define a decision-to-role matrix and separate work that can proceed in parallel from decisions that must close as a bundle. This is a repository-only governance analysis. No role holder, approver, jurisdiction, classification, retention value or policy decision is inferred or assigned.

### 1. Reconciliation method and limits

- G0-01–G0-14 are evidence-store governance requirements. EP-01–EP-09 are the nine deployment/evidence packages. D01–D16 are the seven-service decision register and activation/staging decisions.
- A G0 role applies to governance and operation of the evidence repository. A similarly named D/EP role applies to MysticOS service deployment or application data. The role functions may be performed by the same organization only if the authority mandates, resource scope and separation controls explicitly allow it; similarity of labels does not establish authority.
- A G0 control mapping to an EP or D is a dependency/cross-reference, not proof that the EP/D decision is closed. A technical source artifact, runbook or role title is not an authenticated authority decision.
- This audit uses role boundaries only. It does not identify people, organizations, legal regimes, service owners or current approvers.

### 2. G0-to-EP/D consistency matrix

| G0 decision | Related EP packages | Related D decisions | Consistency finding and boundary |
|---|---|---|---|
| **G0-01 Purpose, authority and scope** | EP-01 topology; EP-02 service scope; EP-06 ingress/route boundary; cross-cutting evidence-store scope. | D01, D02, D06; candidate-evaluation authorization under G1. | Compatible but distinct scopes: G0 defines what evidence repository is for; D01/D02/D06 define MysticOS deployment topology, enabled services and ingress. Do not let the repository become a production log sink, secret manager or service data store by implication. |
| **G0-02 Prohibited data and minimization** | EP-03 identity metadata; EP-04 secret handling; EP-06 route outputs; EP-08 data/backup metadata; EP-09 logs. | D03, D04, D06, D07–D14. | Shared minimization requirement, but prohibited payload decisions belong to evidence-store governance. D04 secret delivery and D14 application log redaction do not authorize those values to be stored as evidence. |
| **G0-03 Classification and handling** | EP-01 network/provider records; EP-03 host/ACL identity; EP-04 secret metadata; EP-08 data/backup; EP-09 logs/test output. | D01, D03, D04, D07–D14. | Cross-cutting classification baseline. Application data classification under D07/D12/D13 is input to evidence classification, not a substitute for it. Classification must precede access, export, encryption, retention and redaction rules. |
| **G0-04 Jurisdiction, residency and legal scope** | EP-01 provider/network ownership evidence; EP-04 provider/secret records; EP-08/09 retention and incident records; all packages whose evidence is stored externally. | D01, D04, D07–D12, D13, D14, D16. | No conflict, but a distinct legal/privacy authority dependency is missing from some service decision boundaries. Infrastructure/network ownership under D01 cannot decide data-processing jurisdiction or legal retention on its own. |
| **G0-05 Ownership and accountability** | All EP packages; evidence-store custodian/reviewer/authority/auditor roles. | D01–D16, especially D03/D04/D13/D14/D15 and D16. | Foundational role-charter decision. It is a bootstrap dependency: G0-05 cannot be self-approved by a role whose authority is only being defined. A pre-existing authorized governance mandate must authorize the initial role charter and its independent review. |
| **G0-06 Access and privileged operations** | EP-03 identity/ACL; EP-04 secret access; EP-06 route/object scope; EP-07 lifecycle; EP-08 data; EP-09 logs. | D03, D04, D06–D15. | Three different authorization planes must remain separate: evidence-store object access, Windows service/resource ACLs and application/network ingress authorization. Passing one plane does not satisfy another. |
| **G0-07 Integrity, provenance and versioning** | EP-01 source provenance; EP-03 collector identity; EP-05 artifacts; EP-06 deployed configuration; EP-08 backups; EP-09 audit lineage. | D01, D03, D05, D06, D13–D16. | Shared assurance semantics, but evidence-store integrity is not the same as vendor artifact verification or application backup integrity. The verification anchor must be independent from the administrator able to alter evidence payload and manifest. |
| **G0-08 Audit and independent review** | EP-07 lifecycle audit; EP-08 recovery history; EP-09 logging/observability; cross-cutting store audit. | D13, D14, D15, D16 and service-specific decisions requiring traceability. | Important boundary clarification: G0-08 is the evidence repository's own audit trail and independent checkpoint; D14 is MysticOS service/application logging. D14 logs may be evidence inputs but cannot be the sole audit of evidence-store administration. |
| **G0-09 Encryption and key custody** | EP-04 secret boundary; EP-05 artifact trust; EP-08 backup; EP-09 logging. | D04, D05, D07–D14, D16. | Distinguish encryption/key custody for the evidence repository from application secret delivery (D04), service signing/trust keys (D08/D10) and encryption used by source services. A shared key/admin plane is a common-mode risk requiring explicit review. |
| **G0-10 Retention, legal hold and disposition** | EP-08 data lifecycle; EP-09 logs/audit retention; cross-cutting evidence versions/exports/replicas. | D13, D14, D15, D16. | Evidence-store retention/hold rules are not MysticOS application-data RPO/RTO or log-retention choices. G0 governs stored evidence copies; D13/D14 govern service-owned records and operational logs. Cross-references are required where the same object appears in both domains. |
| **G0-11 Backup, recovery and key continuity** | EP-07 lifecycle/recovery; EP-08 data durability; EP-09 audit continuity. | D13, D14, D15, D16. | Two recovery domains exist: evidence-store recovery (G0-11) and MysticOS service/data recovery (D13). Neither can be assumed to cover the other. Evidence-store recovery must include mandates, decisions, holds, audit/checkpoints and key dependencies, not only object bytes. |
| **G0-12 Redaction, quarantine and safe ingestion** | EP-04 secrets; EP-05 artifact handling; EP-06 route/error boundaries; EP-08 data; EP-09 logs. | D04–D06, D12–D14, D16. | Evidence intake/parser safety is separate from service API input validation. D12 CSDL raw error logging is a source-side issue; G0-12 governs whether resulting logs/evidence are safely ingested and redacted. Neither control substitutes for the other. |
| **G0-13 Incident and compromise response** | All EP packages, especially EP-03/04/05/08/09. | D03–D16, with D16 staging and production-activation impact. | Need two linked incident domains: evidence-store compromise and MysticOS service/host/provider compromise. Define notification and cross-domain evidence preservation without giving the store custodian unilateral incident/authority powers. |
| **G0-14 Portability, exit and deletion proof** | EP-05 artifact evidence; EP-07 lifecycle; EP-08 data/backup; EP-09 logs/audit; all packages relying on retained evidence. | D05, D13, D14, D15, D16. | Evidence repository exit must preserve evidence identity, versions, provenance, audit and hold lineage. It is not equivalent to application rollback or deleting service data. Exit proof must include third-party and backup copies, under approved legal/hold rules. |

### 3. Decision-to-role matrix

Role labels below describe accountable functions, not assigned people. "Decision authority" means the authority explicitly holding the relevant mandate; it is not automatically the package owner, system administrator, repository author or technical reviewer.

| Decision group | Primary decision role boundary | Required concurrence / evidence contributors | Independent review / separation | Unresolved authority risk |
|---|---|---|---|---|
| **G0-01 / purpose and scope** | Evidence-governance decision authority. | Evidence owner; package/service scope owners; security/privacy reviewer. | Independent governance reviewer confirms permitted purpose, exclusions and mandate. | No constituting authority/mandate for the initial governance decision is evidenced. |
| **G0-02 / prohibited data** | Data-classification or information-governance authority. | Data owners; security/privacy; records/retention function. | Package reviewer validates that field-level exclusions and derivative rules are testable. | No owner is identified to resolve a conflict between evidence value and data minimization. |
| **G0-03 / classification** | Classification authority under the applicable information-governance mandate. | Each source/data owner; security/privacy; legal/privacy where personal or regulated data may exist. | Independent reviewer checks aggregation/re-identification and cross-package effects. | No classification scheme or authorized classification owner is evidenced. |
| **G0-04 / jurisdiction and legal scope** | Legal/privacy or equivalent compliance authority. | Contract/vendor owner; data controller/processor boundary; service/data owners; security/privacy. | Independent legal/privacy review where the governing process requires it. | General security or infrastructure authority cannot substitute for jurisdiction/legal authority; no jurisdiction is established. |
| **G0-05 / ownership and role charter** | Pre-existing governance authority with mandate to constitute the evidence-governance role model. | Proposed evidence owner/custodian, decision authority, security/privacy, retention authority and auditor role functions. | Independent reviewer outside the proposed role-holder chain validates separation and delegation. | Circular bootstrap risk: the roles being defined cannot be the sole authority proving their own appointment. |
| **G0-06 / access and privilege** | Access-control authority / resource owner for each evidence class and object scope. | Identity authority; evidence custodian; security/privacy; service identity owner where machine access is required. | Independent access reviewer verifies negative access and emergency access controls. | Store administrator may be able to grant themselves access unless privileged grant/review separation is explicit. |
| **G0-07 / integrity and provenance** | Evidence-integrity/security authority. | Source owner; collector; custodian; key/trust-anchor custodian; technical reviewer. | Independent verifier must not be able to alter the payload and sole manifest/trust anchor being verified. | No independent trust-anchor owner or source-corroboration authority is evidenced. |
| **G0-08 / audit and review** | Audit-policy authority / accountable audit owner. | Evidence custodian; event producers; trusted-time function; incident response owner. | Independent auditor/checkpoint custodian separate from evidence-store and audit-stream administration. | No independent checkpoint owner, trusted time authority or review/alert owner is assigned. |
| **G0-09 / encryption and keys** | Cryptographic/key-governance authority. | Key custodian; evidence-store security owner; backup/recovery owner; privacy/legal authority for recovery/retention implications. | Independent key-access and recovery reviewer; store administrator must not implicitly control unrestricted decryption. | No key owner, recovery authority or compromise/revocation decision path is evidenced. |
| **G0-10 / retention and holds** | Records-retention/legal-hold authority under applicable jurisdiction. | Data/evidence owners; legal/privacy; custodian; incident response owner. | Independent hold-scope/release review; deletion executor separate from hold issuer/release authority. | Legal hold and ordinary retention authority may be different mandates; their precedence and conflict resolution are not established. |
| **G0-11 / backup and recovery** | Evidence-store recovery/backup owner. | Custodian; key custodian; retention authority; audit/checkpoint owner; evidence owner. | Independent restore assessor verifies completeness and watermark reconciliation. | Backup operator cannot be sole attester of restore freshness; no backup owner or independent recovery reviewer is evidenced. |
| **G0-12 / ingestion and redaction** | Evidence-ingestion/security authority. | Data owner; privacy reviewer; parser/processing operator; package reviewer. | Independent redaction/content reviewer confirms both no disclosure and preservation of evidentiary meaning. | No approved format policy, parser owner or final release authority is evidenced. |
| **G0-13 / incidents** | Evidence-store incident-response authority. | Security/privacy; custodian; legal/notification authority; key/access owner; affected data owner. | Independent incident review and evidence-preservation oversight. | No incident commander/escalation mandate or cross-boundary notification owner is evidenced. |
| **G0-14 / portability and exit** | Evidence-governance/contract exit authority. | Evidence owner; custodian; legal/privacy; key custodian; provider/contract owner; retention authority. | Independent export/import and deletion reviewer. | No owner is assigned for proving subprocessor, replica and backup deletion or preserving holds during exit. |
| **G1 / candidate evaluation and selection** | Separately mandated candidate-evaluation/selection authority. | Procurement/contract owner; security/privacy; legal; evidence owner; technical reviewers. | Independent reviewers verify claims; the evaluator cannot self-authorize trial accounts or data ingestion. | G0 closure permits evaluation only; no G1 evaluation authority or evaluation destination is evidenced. |
| **D16 / MysticOS staging** | Staging-environment authority and each applicable service-specific independent authority. | Test owner; service/data owners; security; identity/secret owners; evidence custodian. | Independent staging approvers and evidence reviewer; no implied production approval. | D16 is a distinct authorization and cannot be inferred from G0 closure or G1 candidate evaluation. |

### 4. Unowned and ambiguous authority dependencies

The register defines role boundaries but does not establish that the functions are staffed, mandated or independently controlled. The following are explicit governance gaps, not assumptions about the organization:

1. **Constituting authority:** no authenticated top-level mandate is evidenced to authorize G0-01 and establish the initial role charter in G0-05. The role charter must not bootstrap itself.
2. **Evidence owner versus service/data owner:** the evidence owner decides purpose and custody of evidence; service/data owners control source meaning and source-side data. One role cannot silently assume the other's authority.
3. **Decision authority versus technical reviewer:** package acceptance, policy approval, candidate selection, D16 staging authorization and production activation are separate powers. A technical reviewer cannot grant them by marking evidence ACCEPTED.
4. **Custodian versus access approver:** the custodian may apply approved grants and operate the store but must not be the sole authority to grant/review its own privileged access, erase evidence or alter audit history.
5. **Retention versus legal hold:** ordinary records retention, incident preservation and legal/regulatory hold may arise from different mandates. Precedence, scope, release authority and conflicts must be defined before disposition.
6. **Key custodian versus store administrator:** encryption at rest is not independent if one administrative principal can both alter protected data and obtain unrestricted keys. Key access, recovery and compromise decisions need separate mandate boundaries.
7. **Audit owner versus auditor/checkpoint custodian:** the event producer/store admin cannot be the only verifier of its own audit completeness. Trusted time, checkpoint administration, audit review and alert response are not yet assigned.
8. **Backup owner versus restore assessor:** the operator creating a backup cannot alone certify restore completeness, latest revocations/holds or watermark freshness.
9. **Incident authority versus evidence custodian:** containment and evidence preservation may conflict; a custodian should not unilaterally release holds, notify external parties or redefine the incident impact window.
10. **Portability/exit owner:** deletion and export must cover provider-controlled copies, support/subprocessor paths and immutable backup expiry, requiring a contract/legal boundary as well as a technical operator.
11. **Candidate evaluator versus provisioning authority:** G0 closure may permit a bounded evaluation process but does not authorize trial accounts, integrations, uploads or operational configuration. Those require separate authorization.
12. **G0 versus D16 authority:** evidence-store governance decisions do not authorize MysticOS staging. D16 remains a separate staging/environment and service-approval decision.

### 5. Dependency consistency and apparent cycles

#### 5.1 Governance decision dependencies

| Dependency group | Required order | Reason and cycle treatment |
|---|---|---|
| **Purpose and prohibited content** | G0-01 + G0-02 as a joint scope baseline. | Purpose determines evidence classes; prohibited data constrains purpose and derivatives. They may be drafted in parallel but neither alone closes the store's permitted scope. |
| **Classification and jurisdiction** | G0-03 + G0-04, with both closed before region/provider comparison or evidence ingestion. | Classification informs legal handling; jurisdiction constrains classification, transfer, retention and notification. Neither can be safely inferred from a candidate's hosting option. |
| **Constituting authority and roles** | Pre-existing mandate → G0-05 role charter → G0-06 access/privilege assignments. | Breaks the G0-05 bootstrap cycle. Roles cannot authenticate their own creation; access cannot be granted safely until the mandate/role matrix exists. |
| **Trust plane** | G0-07, G0-08 and G0-09 may be designed in parallel after G0-03/G0-05; close them as a consistent bundle before candidate acceptance. | Integrity, audit and key custody are mutually dependent in implementation but have separable policy requirements. Avoid circularity by defining independent boundaries first, then testing candidate capability against them. |
| **Retention and recovery** | G0-10 policy/hold rules → G0-11 backup/restore consistency and key-recovery contract; G0-08 audit/hold event coverage must be included. | A backup cannot define what must be preserved or for how long. Recovery must preserve the already-defined policy/hold/audit state. Restore proof occurs after candidate configuration, not as a precondition to writing the G0 rule. |
| **Ingestion and incident response** | G0-02/G0-03/G0-05/G0-06 establish allowed data and reviewers → G0-12 ingestion/redaction; G0-13 incident response consumes the resulting event/hold/containment interfaces. | Incident response is designed with G0-08/09/10/11 because it may require audit preservation, key revocation, legal hold and restore. Do not require a real incident to close a policy design. |
| **Portability and exit** | G0-14 consumes G0-07/08/09/10/11/13 requirements. | Exit must preserve provenance, audit, keys, holds, backups and incident/legal restrictions. It can be specified early but cannot be accepted until those interfaces are defined. |

#### 5.2 Apparent circular prerequisites and resolution

- **G0-05 role charter ↔ authority to approve G0-05:** genuine bootstrap risk. Resolve only through an already valid, independently authenticated constituting mandate or governance instrument. If none exists, stop; do not infer authority from repo ownership, contributor identity or job title.
- **G0-07 integrity ↔ G0-09 key custody:** not a policy cycle if G0-07 defines the need for an independent trust anchor and G0-09 defines who controls keys. Candidate tests later prove the chosen control can implement both without a shared failure domain.
- **G0-08 audit ↔ G0-05 auditor appointment:** G0-05 authorizes the auditor role boundary; G0-08 specifies the evidence/audit independence needed. Draft requirements in parallel, but the role mandate must exist before the audit is accepted.
- **G0-10 retention ↔ G0-11 backup:** policy defines what/when to retain; backup defines recoverability of that required set. Avoid requiring an operational restore before retention rules exist.
- **G0-11 backup ↔ G0-09 key recovery:** define key-recovery obligations before candidate backup testing; then validate recoverability with separate authority. Backup must not become the authority that controls key recovery.
- **G0-13 incident response ↔ G0-08 audit/G0-10 hold:** specify notification and containment authority without relying on a live audit system; later candidate tests must prove events and holds are preserved during incident simulation.
- **G0-14 portability ↔ candidate selection:** exit requirements are constraints before selection; exact export/deletion behavior is independently verified after a candidate configuration is separately authorized. Do not use the selected vendor's default export features to define the exit obligation.

There is no unavoidable logical cycle among G0-01–G0-14 if policy decisions, role mandates, candidate capability verification and operational acceptance are kept as separate phases. The G0-05 constituting-authority gap is a hard blocker until independently resolved.

### 6. Decisions that may proceed independently versus decisions that must close together

**May be prepared in parallel, with no implied approval:**
- G0-03 classification analysis and G0-04 legal/jurisdiction analysis, provided each records its assumptions and feeds conflicts back to the other.
- Drafts of G0-07 integrity, G0-08 audit and G0-09 key-custody requirements, provided they converge on independent trust boundaries.
- Source/service-specific EP/D technical inventories, while authority decisions remain open.
- Candidate-neutral test requirement and evidence-envelope refinement; no candidate search or operational collection is implied.

**Must be resolved as coherent bundles before their downstream gate:**
- G0-01 + G0-02: purpose/scope and prohibited-data baseline.
- Pre-existing constituting mandate + G0-05 + G0-06: role authority, accountability and access.
- G0-03 + G0-04: classification and legal/jurisdiction scope.
- G0-07 + G0-08 + G0-09: integrity, audit and key trust boundaries.
- G0-10 + G0-11: retention/hold/disposition and backup/recovery.
- G0-12 + G0-13, informed by G0-02/03/05/06/08/09/10: safe ingestion/redaction and incident response.
- G0-14 with G0-07/08/09/10/11/13: portability and exit.
- All applicable G0-01–G0-14 before G1 candidate comparison; all G0/G1 plus separate exact scope/implementation gates before any operational assurance result is retained.

**Separate and never inferred from G0/G1:**
- D07–D12 service-specific authority and capability decisions.
- D16 MysticOS isolated staging authorization.
- Installer-design entry, implementation/install authorization and production activation.
- Candidate-specific account creation, proof-of-capability trial and store provisioning.

### 7. Scope overlap requiring explicit boundary statements

1. **G0-08 vs D14:** G0-08 governs evidence-store audit events, audit checkpoint and independent review. D14 governs MysticOS service logs. D14 cannot stand in for evidence-store audit.
2. **G0-09 vs D04/D08/D10:** G0-09 governs evidence-store encryption keys. D04 governs service secret delivery; D08/D10 govern service trust/signing material. Do not merge key owners or imply one store administrator should have application secret access.
3. **G0-10/G0-11 vs D13/D14:** G0 governs evidence objects, their replicas and evidence-store backups. D13 governs service data/workbook recovery; D14 governs application logs. Shared copies require cross-reference and compatible holds/retention, not one blended policy.
4. **G0-06 vs D03/D06:** G0 governs access to evidence objects and store administration; D03 governs Windows service/resource ACLs; D06 governs browser/public network ingress and routes. All three boundaries must be independently assessed.
5. **G0-12 vs service input controls:** G0 governs evidence ingestion and parsing. Source service request validation and D12 CSDL error remediation are separate source-side controls.
6. **G1 candidate evaluation vs D16 staging:** G1 evaluates a potential repository candidate under its own bounded authorization. D16 authorizes MysticOS service staging. Neither authorizes the other.

### 8. Stage 17.8.25.119 disposition

- Reconciled G0-01–G0-14 with EP-01–EP-09 and D01–D16, retaining distinct evidence-store, service-data, service-logging, service-secret, Windows ACL and network-ingress boundaries.
- Defined a role-based decision matrix for G0-01–G0-14, G1 candidate evaluation and D16 staging without assigning people or inferring authority.
- Identified 12 unresolved/ambiguous role-authority dependencies, including the G0-05 constituting-authority bootstrap, separate legal/privacy authority, access grant/review separation, key custody, independent audit/time/checkpoint ownership, retention/hold release, backup/restore assessment, incident command and portability/exit.
- Determined there is no unavoidable G0 dependency cycle if policy definition, role mandate, candidate verification and operational acceptance remain distinct. G0-05 has a genuine bootstrap blocker until a pre-existing authenticated constituting mandate is evidenced.
- Classified G0 decisions into parallelizable work and coherent closure bundles; separated G1, D07–D12, D16, installer-design entry, implementation and production activation.
- No authority, owner, role holder, jurisdiction, classification, retention duration, key system, candidate or deployment value was selected. No policy/approval record was created or marked approved.
- No G0 decision is closed by this audit; G1 remains unevaluated. AT-01–AT-10 remain NOT_RUN and BLOCKED_NOT_AUTHORIZED. EP-01–EP-09 remain OPEN; D01–D16 retain prior statuses.
- Installer-design entry remains **BLOCKED**; implementation/install remains **NOT AUTHORIZED**; production activation remains **BLOCKED**.
- No vendor/product search or contact, Machine 2 inspection, external system access, approval creation, deployment-value selection, source/config/manifest change, test/gate execution, store/account/resource creation, evidence collection, service/SCM/network/data operation, backup/restore or CI activity occurred.

**Stage 17.8.25.119: G0/EP/D AUTHORITY-CONSISTENCY MAP RECORDED. ROLE BOUNDARIES AND DEPENDENCIES CLARIFIED. G0-05 CONSTITUTING-AUTHORITY BOOTSTRAP REMAINS OPEN. NO APPROVAL OR POLICY DECISION CREATED. NO PACKAGE CLOSED. INSTALLER-DESIGN ENTRY: BLOCKED. IMPLEMENTATION/INSTALL: NOT AUTHORIZED. PRODUCTION ACTIVATION: BLOCKED.**

### Next stage — 17.8.25.120

Perform a bounded **governance decision-record envelope and approval-workflow semantics audit** for G0-01–G0-14. Define the minimum structure for an authenticated decision record, mandate/ delegation proof, scope and effective period, evidence references, conditions/exceptions, concurrence/dissent, conflict resolution, supersession/revocation and independent review. Specify how the G0-05 bootstrap mandate must be evidenced without inventing an issuer or treating repository access as authority. Do not create or sign decision records, appoint people, select policy values, evaluate vendors, create a store or grant D16. Read GitHub main only.

### Resume phrase

"Continue MysticOS from the 2026-12-16 Machine 2 session. Stage 17.8.25.119 is complete: G0-01–G0-14 were reconciled with EP-01–EP-09 and D01–D16. The audit separated evidence-store controls from MysticOS service logging, service secrets, Windows ACLs, network ingress and application-data recovery; defined a role-based authority matrix; identified 12 unresolved authority/ownership dependencies; and found one genuine bootstrap blocker: G0-05 cannot self-authorize, so a pre-existing authenticated constituting mandate is required. G0 closure bundles and parallel work are mapped; no person, jurisdiction, policy value or authority was assigned. No approval or store was created, no evidence collected, D16 remains ungranted, AT-01–AT-10 remain NOT_RUN/BLOCKED_NOT_AUTHORIZED, EP-01–EP-09 remain open, installer-design entry remains BLOCKED, implementation/install is NOT AUTHORIZED and production activation remains BLOCKED. Resume read-only at Stage 17.8.25.120 using GitHub main only."


## Stage 17.8.25.120 — Governance decision-record envelope and approval-workflow semantics audit

**Scope:** Read-only governance-model audit based on the current `main` handoff and the G0-01–G0-14 / EP-01–EP-09 / D01–D16 authority boundaries already recorded. This stage defines decision-record semantics; it does not create, sign, approve or revoke any real decision.

### 1. Minimum authenticated decision-record envelope

A decision record must be immutable by version and contain, at minimum:

- **Identity:** globally unique decision ID; record version; decision type; stable subject/scope identifier; parent or related decision IDs; creation and last-amended timestamps.
- **Issuer and mandate:** authenticated issuer principal; issuer role; mandate ID and immutable mandate version; delegation chain where applicable; proof that the mandate was valid for this decision type, scope and effective period.
- **Decision semantics:** explicit disposition (APPROVE, REJECT, DEFER, REVOKE, or SUPERSEDE); exact decision statement; in-scope and excluded subjects; conditions; exceptions and their bounded scope; rationale.
- **Evidence basis:** exact evidence-item IDs and immutable versions; package and assessment IDs/versions; source revision/hash; assessment status and freshness at decision time; explicit treatment of contested, superseded, missing or stale evidence.
- **Time validity:** issued-at time, effective-from and effective-until (or explicitly non-expiring with mandate basis), trusted-time provenance, and recorded revocation/supersession time where applicable. Unknown or unverifiable time cannot be treated as valid.
- **Review and concurrence:** required reviewers and their mandate basis; authenticated review outcomes; concurrence, dissent, abstention and unresolved objections; separation-of-duty checks.
- **Integrity and audit:** canonical serialization/version; cryptographic integrity/authentication reference; independent audit-event/checkpoint references; linkage to prior versions without overwriting them.
- **Lifecycle:** PROPOSED, UNDER_REVIEW, VALID, REJECTED, DEFERRED, EXPIRED, REVOKED, SUPERSEDED, or CONTESTED; each transition is a separately attributable, time-stamped event.

A missing mandatory field, invalid signature, untrusted issuer, invalid mandate, ambiguous scope, unresolved mandatory objection, stale evidence, or unverifiable effective period makes the decision **NOT VALID FOR GATE EVALUATION**.

### 2. Mandate and delegation validation

Validation must establish all of the following, not merely that a signature is cryptographically valid:

1. The mandate's issuer had authority to constitute or delegate the role.
2. The mandate itself is authentic, integrity-protected, current and not revoked or superseded.
3. The subject role is authorized for the decision type and exact scope.
4. Every delegation link is explicit, bounded, non-expired and permits the delegated act; no delegation may grant broader authority than its parent.
5. The issuer principal is bound to the role through independently verified identity evidence.
6. The decision time falls within the mandate's validity interval using an accepted trusted-time basis.
7. Required independence and conflict-of-interest constraints are satisfied.
8. The decision's evidence references resolve to exact immutable versions available to the reviewer.

Repository ownership, GitHub write access, commit authorship, branch protection, job title, possession of a signing key, or a technical PASS result are not, alone or together, proof of organizational decision authority.

### 3. G0-05 constituting-authority bootstrap

G0-05 must not authenticate itself. Its prerequisite is a **pre-existing constituting instrument** whose authority is independently verifiable and whose scope explicitly permits establishing the governance charter and initial role mandates.

Minimum bootstrap evidence:
- Exact instrument identifier, version and immutable content digest.
- Issuer identity and independently verifiable issuer mandate/source.
- Explicit power to establish the governance function and appoint/delegate initial roles.
- Applicable scope, jurisdiction or organizational boundary, effective period and revocation status.
- Authenticated acceptance/issuance evidence and independent verification record.
- Explicit limits: the instrument does not automatically approve G0-01–G0-14 policy content, select a vendor, authorize evidence collection, grant D16, or authorize MysticOS deployment.

If no such instrument can be produced and independently validated, G0-05 remains OPEN and all dependent governance approvals remain BLOCKED. Do not infer a constituting authority from the repository, current participants or assumed organizational hierarchy.

### 4. Scope, conditions, exceptions and concurrence

- Scope must identify exact decision subjects and boundaries; wildcard or inherited scope is prohibited unless the mandate explicitly allows it and the expansion is enumerated.
- Conditions must be objectively testable, assigned to an accountable role boundary, and state the evidence required and deadline/validity rule.
- An exception must identify the exact requirement waived, permitted scope, rationale, compensating control, authority permitting the exception, expiry and review trigger. A mandatory legal/security prohibition cannot be waived by a lower-level decision.
- Concurrence is recorded per required reviewer and their own mandate. Silence is not concurrence.
- Dissent and abstention remain first-class immutable records. A required unresolved dissent blocks validity unless the governing mandate explicitly defines a resolution path and the path is completed.
- A technical reviewer may report evidence quality or test results but cannot convert that assessment into policy approval or deployment authorization.

### 5. Conflict, supersession, expiry and revocation

- Conflicting valid-looking decisions are both retained and marked CONTESTED until a separately authorized conflict resolver issues a scoped resolution. No last-write-wins rule.
- Supersession creates a directed link from the new decision to each predecessor, records the exact replaced scope and effective boundary, and preserves predecessor history.
- Partial supersession must split scope explicitly; unaffected predecessor scope remains valid only if its mandate, evidence and time validity remain current.
- Expiry is deterministic from the signed effective interval; absent/untrusted time produces INDETERMINATE, not an assumed-valid result.
- Revocation is a distinct authenticated event referencing the target decision, revoker mandate, scope, reason and effective time. Revocation must propagate to dependent decisions and gate evaluations.
- Any change to referenced evidence, mandate, source revision, policy baseline or trust anchor triggers a dependency re-evaluation. Dependent decisions become STALE/INDETERMINATE until revalidated; they are not silently grandfathered.
- A revoked or superseded decision remains auditable and must never be physically overwritten to conceal its prior effect.

### 6. Independent review and gate evaluation

Decision validity and gate readiness are separate predicates:

- **Decision validity:** authenticated issuer + valid mandate/delegation + unambiguous scope + current time validity + required concurrence + intact audit linkage.
- **Evidence sufficiency:** exact evidence versions satisfy the relevant acceptance criteria and freshness rules.
- **Gate eligibility:** all required decisions and evidence are valid, current, non-contested and applicable to the exact gate.
- **Gate authorization:** a distinct, explicit decision from the authority empowered for that gate.

No combination of technical evidence, reviewer concurrence or repository commits can substitute for the explicit gate authorization. G0/G1 decisions do not imply D16; D16 does not imply installer-design entry, implementation/install or production activation.

### 7. G0-05/G0-01–G0-14 workflow and fail-closed outcomes

1. Obtain and independently validate the pre-existing constituting instrument.
2. Establish the role charter and bounded mandate/delegation graph under that instrument.
3. Verify role identity, separation of duties and conflicts of interest.
4. Prepare G0 decisions with exact evidence versions, conditions and reviewer requirements.
5. Resolve mandatory dissent/conflicts through the explicitly authorized resolver.
6. Independently review decision authenticity, mandate, scope, time and evidence references.
7. Record each decision outcome and audit event as immutable, versioned records.
8. Re-evaluate dependent decisions and gates whenever evidence, mandate, policy or trust changes.

Fail closed as follows:
- No valid constituting instrument: G0-05 OPEN; G0 approvals cannot be accepted.
- Mandate or delegation absent/expired/revoked: decision INVALID.
- Scope ambiguity or overbroad delegation: decision INVALID for the affected scope.
- Required reviewer missing or unresolved mandatory dissent: UNDER_REVIEW/CONTESTED; no gate pass.
- Conflicting decisions without authorized resolution: CONTESTED; no gate pass.
- Evidence stale, contested, unavailable or superseded: decision/gate INDETERMINATE pending reassessment.
- Revocation or supersession: invalidate dependent gate conclusions within the affected scope and re-evaluate.
- Audit/integrity/time verification failure: decision NOT VALID FOR GATE EVALUATION.

### 8. Stage 17.8.25.120 disposition

- Defined a minimum immutable, authenticated decision-record envelope and independent mandate/delegation validation requirements.
- Specified the G0-05 bootstrap requirement: a pre-existing, independently authenticated constituting instrument; repository access and technical contribution are not authority.
- Defined scope, conditions, exceptions, concurrence, dissent, conflict resolution, supersession, expiry, revocation and independent review semantics.
- Separated decision validity, evidence sufficiency, gate eligibility and explicit gate authorization.
- No issuer, approver, role holder, mandate, jurisdiction, policy value or exception was identified or created. No decision was signed, approved, revoked or superseded.
- G0-01–G0-14 remain OPEN; G1 remains unevaluated; G0-05 bootstrap remains BLOCKED pending external authenticated mandate evidence.
- AT-01–AT-10 remain NOT_RUN / BLOCKED_NOT_AUTHORIZED; EP-01–EP-09 remain OPEN; D16 remains NOT GRANTED.
- Installer-design entry remains **BLOCKED**; implementation/install remains **NOT AUTHORIZED**; production activation remains **BLOCKED**.
- No vendor search/contact, store creation, evidence collection, Machine 2 inspection, source/config/manifest change, test/gate execution, service/SCM/network/data operation, backup/restore or CI activity occurred.

**Stage 17.8.25.120: DECISION-RECORD AND APPROVAL-WORKFLOW SEMANTICS RECORDED. G0-05 REQUIRES A PRE-EXISTING INDEPENDENTLY AUTHENTICATED CONSTITUTING INSTRUMENT. NO APPROVAL OR AUTHORITY WAS CREATED. NO PACKAGE CLOSED. INSTALLER-DESIGN ENTRY: BLOCKED. IMPLEMENTATION/INSTALL: NOT AUTHORIZED. PRODUCTION ACTIVATION: BLOCKED.**

### Next stage — 17.8.25.121

Perform a bounded **decision-to-gate evaluation and revocation-propagation audit**. Define the dependency graph and invalidation behavior from G0-01–G0-14 and G1 through EP-01–EP-09, D01–D16, AT-01–AT-10, installer-design entry, implementation/install and production activation. Include partial-scope decisions, evidence-version drift, mandate revocation, conflicting authorities, stale technical assessments and re-authorization requirements. Do not create decision records, assign authorities, grant D16, run tests or implement automation. Read GitHub main only.


## Stage 17.8.25.121 — Decision-to-gate evaluation and revocation-propagation audit

**Scope:** Read-only dependency and invalidation audit across G0-01–G0-14, G1, EP-01–EP-09, D01–D16, AT-01–AT-10, installer-design entry, implementation/install and production activation. This stage defines how a gate conclusion loses eligibility when its inputs change; it does not create decisions, execute tests or authorize any operation.

### 1. Evaluation graph and separation of control planes

The dependency graph is a directed, version-pinned graph. Every edge records the input record/version, the dependent assessment or decision, the scope intersection, and the invalidation rule. A downstream state is never inferred from a parent label alone.

```text
Pre-existing constituting instrument
                 |
             G0-05 mandate
                 |
       G0-01..G0-14 governance
          /              \
         /                \
 G1 candidate-evaluation   EP-01..EP-09 technical evidence
 authority + bounded       |      |         |
 candidate scope           |      |         +--> EP-07/08/09 design interfaces
         |                 |      +------------> EP-03/04/05 privilege/secrets/artifact
 AT-01..AT-10 candidate    +-------------------> EP-01/02/06 topology/scope/edge
 assurance results                              |
         |                                       v
         |                              D01-D06, D13/D14,
         |                              D15 design decisions
         |                                       |
         |                          installer-design entry review
         |                                       |
         |                         separate implementation/install
         |                              authorization + evidence
         |                                       |
         +--> evidence-store candidate            |
              selection/acceptance                |
                                                  v
                          D07-D12 service-specific decisions
                          + D16 MysticOS staging authorization
                          + Windows integration/recovery evidence
                                                  |
                                                  v
                                      production activation review
```

This is a logical prerequisite graph, not an assertion that all package evidence must be collected only after G0 closure. Repository-only technical inventories may be prepared earlier under their existing read-only boundary. However, formal evidence-store governance acceptance, candidate evaluation, operational collection and candidate trials require their own valid mandates and bounded authorizations.

**Three non-substitutable tracks:**
- **G1 / AT track:** bounded evaluation and assurance of a prospective evidence-store candidate. G1 does not approve MysticOS routes, services, installation or staging.
- **EP / D track:** deployment-design evidence and decisions. EP technical completeness does not itself grant authority; each applicable D decision must be validly approved.
- **D16 track:** explicit MysticOS isolated-staging authorization with exact environment, services, identities, data, tests and time bounds. G0, G1 or AT results do not grant D16; D16 does not grant production activation.

### 2. Gate registry and required upstream conditions

| Gate / decision layer | Required inputs before eligible review | Invalidating changes and fail-closed outcome |
|---|---|---|
| **G0 governance closure** | Valid pre-existing constituting instrument; G0-05 role/mandate graph; applicable G0 decisions with authenticated issuers, exact scope, current time validity, required concurrence and immutable evidence references. | Instrument/mandate revocation, role/delegation conflict, scope ambiguity, evidence basis drift or unresolved mandatory dissent: affected decision becomes INVALID, STALE or CONTESTED; G0 bundle cannot be treated as closed. |
| **G1 candidate evaluation** | Applicable G0 decisions closed as a coherent governance set; separately mandated evaluator; candidate-neutral acceptance criteria; exact candidate and evaluation scope; separately authorized account/trial or other operational action where required. | Evaluator mandate change, candidate/version/configuration change, material provider claim drift, legal/jurisdiction change or unresolved candidate conflict: candidate assessment becomes STALE/INDETERMINATE; no selection or provisioning authority is inferred. |
| **EP-01 / D01** | Topology/FQDN/DNS/ingress/TLS/host evidence with provenance, scope and freshness; authorized topology decision. | DNS, edge, address, tunnel, certificate or host topology change: affected topology assessment and dependent D02/D06/D15 and gate conclusions stale. |
| **EP-02 / D02** | Service inclusion/exclusion matrix, dependency DAG, optional-service disposition and Vite-only disposition; scope authority. | Service set, dependency, consumer or release-boundary change: D02 and affected service branches must be reassessed; no optional service is implicitly included. |
| **EP-03 / D03** | Identity/SID model, per-path ACL matrix, inheritance and access-test evidence; privilege authority. | SID/account, path, inheritance, binary/data location or access model change: D03 and dependent D04/D07–D12/D15 conclusions become stale for affected resources. |
| **EP-04 / D04** | Secret inventory/classification, custody and delivery interfaces, rotation/revocation/recovery roles; secret authority. | Secret class, consumer, delivery channel, vault/key boundary or custody mandate change: dependent service approvals and tests require reassessment; exposed/revoked secret cannot remain accepted. |
| **EP-05 / D05** | Pinned artifact identity, authenticated provenance, signature/checksum policy, immutable storage and rollback compatibility; artifact trust authority. | Artifact digest/version, source, signer, trust anchor, build provenance or update policy change: artifact acceptance and all dependent implementation/staging/production conclusions are invalidated for that artifact. |
| **EP-06 / D06** | Exact route/method allowlist, default-deny proof, edge trust/proxy/TLS/Origin/Cookie boundaries and negative tests; route-boundary authority. | Any route, method, proxy peer/header, TLS, origin, cookie, edge config or upstream change: D06 and affected exposure conclusions stale; unknown/internal routes remain denied. |
| **EP-07 / D15** | Lifecycle state machine, identity/privilege model, dependency order, bounded stop/recovery, rollback and Windows integration evidence; lifecycle authority. | Wrapper, service identity, dependency graph, timeout, recovery action, installer or rollback change: D15 and affected operational acceptance require reassessment. |
| **EP-08 / D13 design interface** | Data inventory, owner boundary, path classification, quiesce/close/backup/restore handoff and SQLite consistency requirements. | Data path, persistence, owner, DB format, WAL behavior or recovery interface change: affected design interface and later recovery evidence stale. Operational RPO/RTO, retention and restore proof remain activation evidence. |
| **EP-09 / D14 design interface** | Event classes, redaction boundary, sink interface, access/rotation owner and prohibited-data policy; includes CSDL raw-error issue. | Log schema, sink, redaction rule, path/query behavior, access or retention interface change: affected assessment stale. Operational sink, rotation, access review, alerts and restore proof remain activation evidence. |
| **Installer-design entry** | D01–D06 and D15 valid for the same proposed release boundary; D13/D14 owner and interface closure; applicable EP assessments current; separate entry review. | Any prerequisite becomes invalid/stale/contested, or scope/topology/identity/artifact/route/lifecycle assumption changes: entry eligibility is withdrawn pending a new review. Entry is not implementation authority. |
| **Implementation/install authorization** | Valid design-entry outcome; explicit implementation scope; artifact/source review; required code/test/security evidence; bounded elevated consent and change/rollback plan; explicit implementation authority. | Scope, source, artifact, privilege, change window, consent or rollback plan changes: authorization expires or becomes invalid for the changed scope; new authorization is required before action. |
| **D07–D12 service-specific decisions** | Applicable D03/D04/D06/D13/D14/D15 foundations plus each service-specific authority and evidence: Founder authority, Reality trust, Zalo provider/callback, Council consumer/auth, Excel Encryption route/token, Excel CSDL workbook/classification/ACL/logging. | Service config, trust/key, provider registration, consumer, route/token, workbook or owner changes invalidate only the intersecting service branch, while shared prerequisites may invalidate multiple branches. |
| **AT-01–AT-10 candidate assurance** | G0 governance applicable to evidence handling; G1 evaluation mandate and exact candidate trial scope; approved test plan/fixtures/observers/quarantine; per-test prerequisites from G0–G8; separately permitted operations. AT-10 requires explicit destructive-disposition scope and fully verified synthetic-only target. | Candidate/version/config, test harness/fixture, observer identity, trust/time basis, policy or test acceptance criteria change: prior result is historical but STALE/INVALIDATED for current candidate acceptance. |
| **D16 MysticOS staging** | Exact staging environment, service scope and DAG, identities/ACLs, secret boundary, artifact hashes, routes, data classification, test/rollback plan, independent service-specific approvals and staging authority. | Any environment, artifact, service, identity, secret, route, data, test or time-scope change outside authorization requires fresh D16 authorization. No production exposure is implied. |
| **Production activation** | Valid implementation/install completion; applicable D07–D15 decisions; D16 staging result and independent approvals; Windows SCM/identity/ACL, route/TLS, backup/restore, logging, recovery and rollback evidence for exact release/configuration. | Any critical evidence or authority invalidation, staging deviation, artifact/config drift, unresolved incident/hold or failed recovery proof blocks activation until reassessment and new explicit authorization. |

### 3. Invalidation semantics

Use the following distinct outcomes; do not collapse them into a single boolean:

- **INVALID:** a required assertion was false at the relevant time or the issuer/mandate/scope was invalid. Affected decision cannot authorize a gate.
- **STALE:** evidence, source revision, configuration, policy or environment changed after assessment. Reassessment is required.
- **CONTESTED:** two or more materially conflicting authority/evidence assertions remain unresolved. No gate pass.
- **INDETERMINATE:** required evidence, trusted time, revocation status or provenance cannot be established. No gate pass.
- **SUPERSEDED:** a newer version/decision replaces the exact scope; the predecessor remains historical and may remain relevant to unaffected scope.
- **REVOKED:** an authorized revocation event terminates validity for its stated scope/effective time; dependent conclusions are re-evaluated.
- **VALID_FOR_SCOPE:** all validity and evidence predicates hold for the exact scope and time. This is not itself gate authorization.

A change event must traverse the dependency graph from changed node to all reachable dependent nodes, intersecting each edge with the changed scope. The engine or reviewer must retain the traversal result, affected node/version set, reason, event time and independent reviewer. Until traversal completes, affected downstream gates are INDETERMINATE rather than presumed current.

### 4. Partial-scope decision and evidence changes

- Every decision and evidence record must state a normalized, reviewable scope. Partial approval/revocation must identify the included and excluded service IDs, environments, artifact/configuration versions, data classes, routes or operations as applicable.
- Propagate invalidation only along dependency edges whose scopes intersect the changed scope.
- Preserve unaffected scope only when its evidence, mandate, trust boundary, configuration and effective period are independently shown to remain valid.
- If scope cannot be decomposed reliably, treat the entire parent scope as affected.
- A partial supersession creates explicit child scope records or equivalent immutable scope partitions; never silently edit a prior decision's scope.
- Shared prerequisites (for example D03 identity model, D04 secret boundary, D06 route architecture, D13 data recovery or D14 logging interface) may fan out to several service branches. An affected shared prerequisite invalidates every dependent branch within the scope intersection.

### 5. Evidence-version drift and technical-assessment invalidation

The following changes require a new assessment or explicit documented proof of non-impact:

1. **Repository source:** commit, tree, blob, lockfile, package script, configuration or generated artifact changes. Repository-only evidence must pin exact commit/blob/config hashes; a branch name such as `main` is not a permanent evidence identity.
2. **Host/runtime:** OS build, Node/npm, installed package, service identity/SID, ACL, installed binary, service registration, port owner or machine configuration changes.
3. **Network/provider:** DNS answer, public reachability, tunnel/provider, router/edge, certificate, proxy trust, OAuth app/callback or remote consumer changes.
4. **Secret/trust:** key rotation/revocation, signer/trust-anchor change, secret version/delivery, credential compromise or recovery event.
5. **Data/recovery:** data path/classification, DB schema/WAL behavior, workbook, backup set, retention/hold, restore point or rollback compatibility changes.
6. **Assessment apparatus:** fixture, test harness, parser, observer, trusted-time source, acceptance criteria or evidence serializer changes.
7. **Governance:** mandate, delegation, role independence, jurisdiction, classification, retention or decision-scope change.

A technical PASS is immutable historical test evidence for its recorded inputs. It is not proof that the current inputs still pass. Mark the assessment STALE/INVALIDATED for the new scope; do not mutate the original result.

### 6. Mandate revocation, authority conflict and downstream propagation

**Mandate revocation:**
- Record an authenticated revocation event with issuer mandate, exact revoked mandate/delegation IDs, scope and effective time.
- Find every decision signed under the revoked mandate or any descendant delegation in the affected scope/time.
- Mark those decisions INVALID or INDETERMINATE as the revocation semantics require; retain their original signed records and historical effect.
- Traverse all package assessments, D decisions, AT acceptance conclusions and gate evaluations that reference or depend on those decisions.
- Block further action immediately for affected scope. Re-authorize only after a valid successor mandate/decision and a fresh independent review; a later mandate does not retroactively legitimize an earlier unauthorized act.

**Conflicting authority:**
- Never use timestamp ordering, repository write order or last-write-wins to choose between claims.
- Mark the affected decision set CONTESTED; preserve both records and mandate chains.
- Only a conflict resolver with independently verified, superior or expressly delegated authority for that exact conflict may resolve it.
- If the resolver's own mandate is disputed, the conflict remains unresolved and all dependent gates stay blocked.

**Stale technical assessments:**
- Preserve the original PASS/FAIL and its input fingerprint.
- Create a new assessment version against the new inputs and acceptance criteria.
- A re-run is not automatically sufficient where the trust anchor, source integrity, observer independence or test harness itself is disputed; those prerequisites must first be independently re-established.

### 7. Re-authorization requirements by gate

- **G0:** revalidate only affected decisions and coherent closure bundles. G0-05 mandate or constituting-instrument invalidation reopens every role/decision dependent on that authority; no local reviewer may self-reconstitute it.
- **G1:** a new candidate, material candidate version/configuration, evaluator mandate or evaluation scope requires a new bounded G1 authorization. G0 validity alone does not authorize candidate account creation, data upload or operational trial.
- **EP/D01–D15:** refresh technical evidence for changed inputs, then obtain a new or amended decision from the authority valid for that exact scope. D13/D14 design-interface closure must not be mistaken for operational recovery/logging acceptance.
- **Installer-design entry:** repeat the entry review when any D01–D06/D15 prerequisite or D13/D14 design interface changes materially. No implementation action is permitted by the entry result.
- **Implementation/install:** obtain fresh explicit authorization when source, artifact, scope, elevated operation, change window or rollback plan changes outside the signed envelope.
- **AT-01–AT-10:** bind each result to candidate/version, config, fixture, harness, observer, trust/time and policy versions. Reauthorize changed candidate tests. AT-10 needs a specific authorization for the synthetic target and deletion/disposition action; it cannot be inferred from other AT permissions.
- **D16:** issue a new staging authorization for changed environment/service/artifact/identity/secret/route/data/test boundaries. Prior D16 cannot be widened by implementation convenience or by a successful G1/AT result.
- **Production activation:** require a new explicit activation decision after any material release/configuration/authority/evidence change or staging deviation. Staging approval and implementation completion are necessary evidence, not activation authority.

### 8. Dependency propagation examples

| Trigger | Immediate affected nodes | Downstream consequence |
|---|---|---|
| G0-05 constituting instrument cannot be authenticated or is revoked | G0-05 and mandates/delegations deriving from it | G0 decisions relying on those mandates, G1, formal EP acceptance, AT acceptance, D decisions and all dependent gate conclusions become blocked/invalid for affected scope. Historical records remain preserved. |
| D03 service SID or ACL model changes | EP-03, D03 and identity-dependent EP/D assessments | Affected D04/D07–D12/D15 conclusions, implementation eligibility, D16 and production review become stale pending access re-verification. |
| D05 artifact digest changes | EP-05, D05 and artifact acceptance | Build/test results, implementation authorization, D16 and production evidence tied to old artifact cannot qualify the new artifact. |
| D06 proxy peer or route allowlist changes | EP-06 and D06 | Edge negative tests and affected service exposure conclusions stale; browser ingress remains default-deny until reapproved. |
| D13 data owner/path/WAL recovery changes | EP-08/D13 and relevant data recovery assessments | Backup/restore and nonce/workbook recovery evidence for affected services stale; production activation blocked where applicable. |
| AT test harness or independent observer compromised | Affected AT results and candidate acceptance assessment | Results become INVALIDATED/INDETERMINATE; candidate acceptance cannot rely on them until observer/harness trust is re-established and tests are reauthorized. |
| D16 environment differs from authorized staging envelope | D16 applicability and all staging results for changed scope | No staging PASS can support production activation for the deviating environment until new authorization and evidence exist. |

### 9. Consistency checks and fail-closed invariants

1. No gate may consume an unversioned evidence reference or a decision without a verifiable mandate chain.
2. No downstream gate may be more permissive in scope, time or operation than any prerequisite decision.
3. A revoked parent mandate invalidates dependent authority unless a separately valid mandate independently supports the decision; no automatic inheritance.
4. An evidence change invalidates assessments and gate conclusions that depend on that evidence, but does not erase or rewrite the original source record.
5. A technical PASS, G1 candidate acceptance, D16 staging approval, installer-design entry or implementation authorization never substitutes for a distinct downstream authorization.
6. G1/AT evidence-store evaluation and D16 MysticOS staging remain separate trust and authorization domains.
7. If graph traversal, scope intersection, trusted time, revocation lookup or independent audit cannot be completed, affected downstream gate state is INDETERMINATE and action is blocked.
8. No re-authorization is retroactive. Work performed outside a valid authorization remains unauthorized even if a later decision approves a similar scope.

### 10. Stage 17.8.25.121 disposition

- Defined a version-pinned dependency graph from G0/G1 through EP/D/AT and the separate installer-design, implementation/install, D16 staging and production-activation gates.
- Distinguished G1/AT evidence-store candidate evaluation from D16 MysticOS service staging; neither authorization substitutes for the other.
- Established INVALID, STALE, CONTESTED, INDETERMINATE, SUPERSEDED, REVOKED and VALID_FOR_SCOPE semantics, with immutable historical records.
- Defined scope-intersection propagation, partial-scope treatment, evidence/source/runtime/provider/trust/data/test/governance drift handling, mandate-revocation propagation and conflict-resolution boundaries.
- Specified gate-specific reassessment and re-authorization requirements, including the stricter exact-scope requirement for AT-10 and D16.
- No gate was evaluated or closed; no decision, mandate, authority or approval was created or changed. G0-01–G0-14 remain OPEN; G1 remains unevaluated; EP-01–EP-09 remain OPEN; AT-01–AT-10 remain NOT_RUN / BLOCKED_NOT_AUTHORIZED; D16 remains NOT GRANTED.
- Installer-design entry remains **BLOCKED**; implementation/install remains **NOT AUTHORIZED**; production activation remains **BLOCKED**.
- No vendor/candidate search or contact, store/account/resource creation, evidence collection, Machine 2 inspection, source/config/manifest change, test/gate execution, service/SCM/network/data operation, backup/restore or CI activity occurred.

**Stage 17.8.25.121: DECISION-TO-GATE DEPENDENCY AND REVOCATION PROPAGATION RULES RECORDED. PARTIAL-SCOPE AND EVIDENCE-DRIFT INVALIDATION DEFINED. G1/AT AND D16 AUTHORIZATION DOMAINS KEPT SEPARATE. NO GATE CLOSED OR AUTHORITY CREATED. INSTALLER-DESIGN ENTRY: BLOCKED. IMPLEMENTATION/INSTALL: NOT AUTHORIZED. PRODUCTION ACTIVATION: BLOCKED.**

### Next stage — 17.8.25.122

Perform a bounded **gate-evaluation evidence and review-provenance audit**. Specify the minimum evaluation snapshot required to prove which immutable evidence, decision versions, mandate/delegation versions, source revisions, time/revocation observations, scope intersections and independent reviews were used for each gate conclusion. Define reproducibility, reviewer challenge and re-evaluation records, including how an auditor can independently reconstruct an earlier gate result without trusting the original evaluator or mutable current state. Do not create evaluation snapshots, approvals or evidence; do not run tests, authorize D16 or implement automation. Read GitHub main only.


## Stage 17.8.25.122 — Gate-evaluation evidence and review-provenance audit

**Scope:** Define a minimum immutable evaluation snapshot and independent reconstruction protocol for historical gate conclusions. This is a logical assurance specification only. No evaluation snapshot, approval, evidence object, store or automation is created.

### 1. Evaluation snapshot purpose and boundary

An evaluation snapshot is a time-bounded, immutable record of one evaluator's conclusion for one exact gate, scope and decision point. It must permit an independent reviewer to reconstruct:
- which gate rule and acceptance criteria were applied;
- which exact evidence, package assessment, decision and mandate versions were inputs;
- which source/configuration/artifact revisions those inputs described;
- what the evaluator knew about time validity, revocation, supersession and conflicts at the evaluation cut-off;
- which dependency edges and scope intersections were traversed;
- which required inputs were absent, stale, contested, inaccessible or out of scope;
- who evaluated, who independently reviewed/challenged, and what each concluded.

A snapshot records an **evaluation assertion**, not an authorization. `VALID_FOR_SCOPE` means only that the recorded prerequisites were found valid for the stated scope/time under the stated rule set. The gate can proceed only when a separate, authenticated gate authority issues the required explicit authorization. A snapshot cannot confer authority on its evaluator or reviewer.

### 2. Minimum immutable snapshot envelope

Each snapshot requires the following fields or linked immutable records:

| Area | Required contents |
|---|---|
| Snapshot identity | Globally unique evaluation ID; immutable snapshot version; gate ID/type; evaluation attempt; parent/superseded snapshot IDs; canonical record format/version. |
| Gate scope | Exact normalized subject, service(s), environment, release/artifact/configuration, data classes, routes/operations, jurisdiction where applicable, explicit exclusions and scope hash. |
| Evaluation time | Evaluation cut-off and completion times; trusted-time source/reference; time uncertainty; time-zone/clock basis; freshness window and policy version. |
| Evaluator identity | Authenticated principal, role, mandate/delegation IDs and immutable versions, evaluator tool/process identity and declared conflicts. |
| Rule set | Exact gate acceptance criteria, policy/rule-set ID and version, dependency-graph version, evaluator implementation/version and configuration digest. |
| Inputs | Complete input manifest of immutable evidence, assessment, decision, mandate, revocation, supersession, conflict and authorization references with versions, content digests, source provenance and scope. |
| Negative/unknown inputs | Required-but-missing items, inaccessible records, rejected/untrusted sources, unresolved conflicts, unknown revocation status and incomplete query/graph results. Absence must be explicit, not silently omitted. |
| Dependency closure | Exact dependency nodes and edges visited, edge versions, scope intersections, excluded branches and unresolved edges, plus traversal completeness proof. |
| Observed state | Point-in-time observations of signatures, mandates, revocation/supersession status, trusted time, source revisions, policy and environment. Each observation identifies its source, time, authenticity and integrity proof. |
| Findings | Per-criterion status, supporting/rebutting input references, rationale, detected contradictions, freshness determination and residual uncertainty. |
| Outcome | NOT_EVALUATED, INDETERMINATE, FAIL, CONTESTED, STALE, VALID_FOR_SCOPE or other explicitly versioned result; no ambiguous boolean PASS field. |
| Review | Independent reviewer identity/mandate, review scope, reconstruction method, input differences, challenge records, disposition and timestamp. |
| Integrity/audit | Canonical serialization rules, snapshot digest, authentication/signature references, independent checkpoint/audit references, retention classification and immutable creation event. |

The input manifest must be closed and reproducible. A digest without retrievable content or a stable independently resolvable reference is insufficient. Sensitive source payloads should not be copied into the snapshot when a protected immutable reference and digest can establish identity; prohibited secret values remain excluded.

### 3. Input-manifest and source pinning rules

- Pin repository evidence by exact commit plus tree/blob or content digest and path; a branch name, moving tag or current file URL is not sufficient.
- Pin deployed artifacts by immutable digest, signer/trust-anchor version, build provenance and configuration digest. Version labels alone are insufficient.
- Pin host/runtime observations by machine/environment identity, OS/runtime/package versions, collection time and signed source record. A current observation cannot be substituted for a historical one.
- Pin governance records by exact decision, mandate, delegation, revocation, supersession and conflict record IDs and versions, including their authenticated status evidence.
- Pin technical assessments by exact result version and complete input fingerprint, including fixtures, harness, observer, trusted-time source and acceptance criteria.
- Pin vendor/provider/network assertions by source identity, exact document/config/response version or digest, observation time and authenticity evidence. Where a historical external source cannot be independently recovered, mark the corresponding historical assertion INDETERMINATE rather than reconstructing it from today's state.
- Record both positive assertions and negative query results with query scope, source coverage and completeness. A missing search result does not prove that no record exists unless the source interface and search completeness are independently established.

### 4. Time and revocation observations

The snapshot must distinguish:
- **valid-at-evaluation:** mandate/decision was observed valid at the recorded cut-off;
- **revoked-effective-before-cut-off:** revocation was effective before evaluation and must invalidate the dependency;
- **revoked-after-cut-off:** preserve the historical evaluation as an observation made before the later revocation, then mark its present-day usability for current action as invalid/stale for the affected scope;
- **revocation-status-unknown:** no gate eligibility;
- **time-source-invalid or excessive uncertainty:** no gate eligibility.

For each status observation retain the queried authority/source, query scope, response/event reference, observation timestamp, trusted-time provenance, signature/integrity evidence and any known propagation delay. A later revocation must not falsify what was observed historically; it must, however, invalidate present reliance on the affected decision and trigger a new evaluation. Historical truth and current authorization are distinct questions.

### 5. Deterministic reconstruction requirements

An independent reconstruction must be possible without relying on the original evaluator's mutable workspace or current repository state. It requires:
1. Canonical serialization and normalization rules for scope, timestamps, identifiers and digests.
2. The exact versioned acceptance criteria and dependency-graph rules.
3. The complete immutable input set or independently retrievable, integrity-verified references.
4. The original point-in-time observations for mandate, revocation, trusted time, source/configuration and external dependencies.
5. The evaluator implementation/version or a separately specified reference procedure sufficient to reproduce the decision logic.
6. Recorded ordering rules, conflict semantics, scope-intersection algorithm and freshness calculations.
7. All negative findings, missing inputs and query-coverage limitations.
8. An independent comparison of reconstructed per-criterion results and final outcome to the original snapshot.

Reconstruction has two separate modes:
- **Historical reproduction:** determine whether the original conclusion follows from the exact inputs and observations available at the original evaluation cut-off.
- **Current re-evaluation:** determine whether those inputs and decisions remain valid now, incorporating later revocations, supersessions, evidence drift, policy changes and new conflicts.

A successful historical reproduction does not imply current eligibility. A current re-evaluation must produce a new snapshot and retain a link to the historical one.

### 6. Independent reviewer protocol

The independent reviewer must:
- have a valid mandate covering the gate and review scope;
- be organizationally and technically independent of the evaluator and any administrator able to alter the relevant evidence, rules, time source or audit trail;
- obtain the snapshot and all referenced immutable inputs through independently controlled read access;
- verify snapshot signature/digest and checkpoint linkage before trusting its contents;
- independently resolve the manifest, verify content digests and provenance, and identify missing/unavailable references;
- reconstruct dependency closure and scope intersections rather than accepting the evaluator's summary;
- independently assess mandate/delegation validity, revocation observations, trusted-time quality and source/version pinning;
- reproduce per-criterion results and compare them with the recorded findings;
- record all differences, dissent and limits; never silently repair the original snapshot.

Reviewer outcomes are distinct:
- **CONFIRMED:** independently reconstructed result and provenance match within declared deterministic tolerances.
- **CONFIRMED_WITH_LIMITATIONS:** result matches, but disclosed source coverage or historical observability limits remain.
- **CHALLENGED:** material inconsistency, unsupported assertion, missing input or divergent reconstruction exists.
- **INDETERMINATE:** reconstruction cannot be completed reliably.
- **REJECTED:** snapshot integrity, provenance, evaluator authority or result is demonstrably invalid.

A reviewer must not approve their own evaluation or treat another reviewer's concurrence as gate authorization.

### 7. Challenge, correction and reassessment records

A challenge is a separate immutable record referencing the exact snapshot and disputed criterion/input. It includes:
- challenger identity and review mandate;
- issue type (integrity, provenance, scope, time, authority, completeness, rule interpretation, calculation, conflict or other controlled category);
- exact evidence/decision/version references and affected scope;
- reproducible explanation and supporting or rebutting records;
- requested containment/invalidation scope;
- response, resolution authority and resolution evidence;
- outcome and links to any replacement snapshot.

While a material challenge is unresolved, the affected evaluation is CHALLENGED/CONTESTED and cannot support a gate action. A non-material challenge may be closed only with documented rationale and authorized independent review.

Corrections never edit the snapshot in place. A corrected or reassessed result receives a new evaluation ID/version, cites the prior snapshot, describes the delta and carries a fresh full input manifest. The prior snapshot remains available as the historical record and is marked SUPERSEDED, INVALIDATED or otherwise appropriately classified without erasure.

### 8. Re-evaluation triggers and invalidation matrix

| Trigger | Required snapshot treatment | Gate consequence |
|---|---|---|
| New or revoked mandate/delegation | Capture new authenticated status observation and exact mandate graph; reassess all decisions relying on affected mandate scope. | Affected snapshot STALE/INVALIDATED or INDETERMINATE; no action pending fresh evaluation. |
| Evidence blob/version/digest changes or becomes unavailable | Preserve original reference and digest; create a new manifest and verify replacement evidence independently. | Historical snapshot remains reproducible only if original bytes/provenance remain available; current gate requires reevaluation. |
| Source commit, artifact or configuration drift | Add new source/artifact fingerprints and repeat affected criteria and dependency traversal. | Prior result does not qualify the changed release/environment. |
| Policy, acceptance criteria or dependency graph changes | Pin new rule version and explain semantic delta; re-evaluate all affected criteria. | No silent reinterpretation of prior results under new rules. |
| Trusted-time or revocation source compromised/unavailable | Mark time/revocation observations untrusted; independently re-establish source and query completeness. | INDETERMINATE until trusted observation and full re-evaluation. |
| New conflicting authority/evidence record | Preserve both inputs, add conflict reference and scope intersection. | CONTESTED for affected scope; no last-write-wins. |
| Reviewer challenge upheld | Link challenge and resolution; create replacement snapshot and rerun dependent gate traversal. | Original snapshot remains challenged/invalidated historically; affected gate blocked until re-review. |
| Dependency graph traversal incomplete | Record unresolved nodes/edges and source coverage. | INDETERMINATE; incomplete closure cannot pass. |

### 9. Distinct audit trail and anti-common-mode requirements

The evaluator, evidence custodian, mandate/revocation source, trusted-time source, checkpoint/audit custodian and independent reviewer must not all collapse into one uncontrolled administrative boundary. Where technical separation is unavailable or unproven, disclose the common-mode dependency and treat the corresponding assurance claim as unverified.

The snapshot's integrity proof must not depend solely on the same principal or store administrator that can replace both snapshot bytes and the only verification key. A hash chain without an independently protected checkpoint is insufficient to prove completeness or prevent truncation. Review evidence must reference checkpoints or external attestations independently controlled from the evaluator.

The evaluation process must also protect against:
- selective omission of adverse or revoked inputs;
- replay of an old valid snapshot for a new scope or time;
- substitution of a newer source object behind an unchanged display name;
- time-of-check/time-of-use races between revocation lookup and gate action;
- evaluator downgrade to a weaker rule-set or serializer;
- circular review where the reviewer relies only on evaluator-generated summaries;
- export/redaction that removes dissent, limitations or negative findings.

Before an action is taken, the gate authority must validate that the snapshot remains current for the exact scope and that no later revocation/change event has superseded its cut-off. The snapshot is evidence for a decision, not a perpetual capability token.

### 10. Stage 17.8.25.122 disposition

- Defined the immutable evaluation snapshot envelope, including exact gate scope, rules, evaluator mandate, complete input manifest, negative/unknown inputs, dependency closure, point-in-time observations, findings, result, independent review and integrity/checkpoint references.
- Defined repository/source/artifact/configuration/assessment pinning and the requirement to record incomplete query coverage rather than equating absence of search results with absence of records.
- Separated historical reproduction from current re-evaluation, with trusted-time and revocation observations preserved as point-in-time evidence.
- Defined independent reconstruction, reviewer outcomes, immutable challenge/correction records and reassessment triggers.
- Identified common-mode risks involving evaluator, custodian, revocation authority, trusted time, checkpoint administrator and reviewer; a hash chain alone is not proof of independent completeness.
- No evaluation snapshot, challenge, review, approval, evidence record or mandate was created. No gate was evaluated or closed.
- G0-01–G0-14 remain OPEN; G1 remains unevaluated; EP-01–EP-09 remain OPEN; AT-01–AT-10 remain NOT_RUN / BLOCKED_NOT_AUTHORIZED; D16 remains NOT GRANTED.
- Installer-design entry remains **BLOCKED**; implementation/install remains **NOT AUTHORIZED**; production activation remains **BLOCKED**.
- No candidate/vendor search or contact, store/account/resource creation, evidence collection, Machine 2 inspection, source/config/manifest change, test/gate execution, service/SCM/network/data operation, backup/restore or CI activity occurred.

**Stage 17.8.25.122: IMMUTABLE GATE-EVALUATION SNAPSHOT AND INDEPENDENT RECONSTRUCTION REQUIREMENTS RECORDED. HISTORICAL REPRODUCTION SEPARATED FROM CURRENT RE-EVALUATION. CHALLENGE/REVIEW PROVENANCE AND COMMON-MODE LIMITS DEFINED. NO SNAPSHOT OR APPROVAL CREATED; NO GATE CLOSED. INSTALLER-DESIGN ENTRY: BLOCKED. IMPLEMENTATION/INSTALL: NOT AUTHORIZED. PRODUCTION ACTIVATION: BLOCKED.**

### Next stage — 17.8.25.123

Perform a bounded **evaluation-snapshot threat and adversarial review audit**. Test the specification on paper against snapshot omission/substitution, incomplete revocation feeds, clock rollback, scope aliasing, dependency-graph truncation, evaluator/reviewer collusion, canonicalization ambiguity, replay across gates/environments, stale snapshot reuse and challenge suppression. Define attack preconditions, detectable artifacts, independent verification and fail-closed consequences. Do not create snapshots, fabricate evidence or approvals, run tests, authorize D16 or implement automation. Read GitHub main only.


## Stage 17.8.25.123 — Evaluation-snapshot threat and adversarial review audit

**Scope:** Paper-based adversarial analysis of the Stage 122 evaluation-snapshot model. Threat cases cover omission/substitution, incomplete revocation feeds, clock rollback, scope aliasing, dependency-graph truncation, evaluator/reviewer collusion, canonicalization ambiguity, cross-gate/environment replay, stale snapshot reuse and challenge suppression. This is a threat-model review, not an execution or penetration test.

### 1. Security objectives and protected properties

An acceptable evaluation snapshot must preserve all of these properties:

1. **Authenticity:** evaluator identity, mandate, decision inputs and status observations are attributable to independently verifiable principals/sources.
2. **Completeness:** all mandatory inputs, adverse findings, unknowns, conflicts and dependency branches are represented; missing input is not silently treated as absent or satisfied.
3. **Integrity:** snapshot bytes, referenced evidence versions, scope, rule set, findings and review events cannot be altered without detectable invalidation.
4. **Temporal validity:** evaluation cut-off, trusted-time uncertainty, mandate validity and revocation status are independently supportable.
5. **Scope binding:** a result is usable only for the exact gate, object, environment, release, configuration, services, data classes and operations assessed.
6. **Dependency closure:** no prerequisite node, edge, scope intersection or revocation dependency can be omitted from the evaluation.
7. **Review independence:** the reviewer can reconstruct from original immutable inputs and independent sources, not merely endorse evaluator output.
8. **Challenge visibility:** a material challenge cannot be hidden, deleted, downgraded or bypassed while the result remains eligible for action.
9. **Historical/current separation:** historical reproduction cannot be replayed as proof of current authorization.
10. **Non-escalation:** a snapshot or review result cannot grant authority beyond the decision mandate or gate authorization explicitly held by the relevant authority.

### 2. Adversarial threat catalogue

| ID / threat | Preconditions and attack path | Detectable artifacts / independent verification | Fail-closed consequence |
|---|---|---|---|
| **AS-01 Snapshot omission** | Evaluator or compromised collector excludes an adverse evidence item, failed assessment, dissent, unresolved challenge, missing record or revoked decision from the manifest. | Compare the snapshot manifest against independently enumerated source inventories, append-only intake/audit sequence, package requirements, dependency graph and query-coverage proofs. Look for sequence gaps, unexplained count differences, missing mandatory references and unrepresented negative findings. | Completeness cannot be established: snapshot INDETERMINATE or CHALLENGED; gate blocked. |
| **AS-02 Evidence/input substitution** | Attacker replaces evidence bytes, a decision/mandate version, source blob, artifact, configuration or external assertion while retaining a display name, mutable URL or version label. | Re-fetch by immutable ID/version from an independently controlled source; compare content digest, signature, source provenance, canonical path and recorded artifact/build/configuration fingerprints. Verify trust-anchor version independently. | Any digest/provenance mismatch invalidates the affected input and every dependent assessment/gate within intersecting scope. |
| **AS-03 Incomplete revocation feed or query coverage** | Revocation source is filtered, stale, partitioned, compromised or queried only for a subset of issuers/delegations; evaluator records “no revocation” without proving complete coverage. | Inspect signed query request/response, issuer and delegation inventory, pagination/cursor completion, source watermark, propagation SLA, signed checkpoint and independent status query. Reconcile revocation events against all mandates in the decision graph. | Revocation status UNKNOWN/INDETERMINATE; no gate eligibility. A partial feed cannot establish absence of revocation. |
| **AS-04 Clock rollback / time-source manipulation** | Evaluator or host clock moves backward, time source is compromised, timestamp precision/time zone is ambiguous, or time uncertainty crosses mandate/expiry boundary. | Compare signed time attestations from an independent time authority, monotonic sequence/checkpoint observations, event ordering, source receipt timestamps and clock uncertainty. Detect non-monotonic time, conflicting offsets or impossible ordering. | Temporal validity INDETERMINATE; snapshots across affected interval cannot support action until independent time basis is restored and reevaluated. |
| **AS-05 Scope aliasing / normalization collision** | Different gate scopes normalize to the same text/hash, wildcard or default values expand unexpectedly, Unicode/path/case/URL encodings collide, or exclusions are omitted. | Independently canonicalize typed scope fields; compare pre- and post-normalization representations; test boundary cases for case, Unicode normalization, path separators, URL percent-encoding, default ports, wildcard expansion and empty/null distinctions. Require schema/version and domain-separated scope digest. | Scope equivalence cannot be proven: reject the snapshot for the requested scope; do not widen or infer scope. |
| **AS-06 Dependency-graph truncation** | Evaluator stops traversal early, omits a prerequisite edge/node, uses a stale graph version, or prunes an “optional” branch that is mandatory for the requested scope. | Recompute graph closure from the pinned graph independently; compare node/edge counts and versions; verify required package-to-decision-to-gate edges; inspect unresolved-edge list and traversal completion proof. | Incomplete closure => INDETERMINATE; downstream gate blocked. |
| **AS-07 Evaluator/reviewer collusion or common-mode compromise** | Same principal, administrator, key custodian, organization or mutable workspace controls evaluation and review; reviewer relies only on evaluator-generated summaries; identities are nominally distinct but share credentials/privilege. | Independently verify identities, mandate chain, privileged access and administrative separation; retrieve inputs via separate read path; inspect signed attestations/checkpoints from independent custodians; compare reviewer reconstruction artifacts with raw source objects. | Independence unproven: no CONFIRMED status; mark INDETERMINATE/CHALLENGED and block gate acceptance. |
| **AS-08 Canonicalization ambiguity** | Multiple encodings or serializer versions represent the same apparent record differently; duplicate keys, ambiguous number/time encoding, Unicode differences or parser disagreement alter signed meaning. | Recompute canonical bytes with the exact pinned standard/version; reject duplicate/unknown critical fields; compare independent implementations; verify schema and serializer digest; test round-trip determinism and signature input boundaries. | Signature/digest meaning is ambiguous: record invalid for gate evaluation; require a new canonical snapshot. |
| **AS-09 Cross-gate / cross-environment replay** | A valid snapshot from G1, another gate, service, host, tenant, staging environment, artifact or time window is presented as evidence for a different request. | Verify cryptographic binding of gate ID, scope digest, audience/purpose, environment, candidate/artifact, nonce/challenge (where used), issue time and expiry; compare all values to the requesting gate's signed envelope. | Audience/scope mismatch => reject replay; no transfer of authorization or acceptance. |
| **AS-10 Stale snapshot reuse / TOCTOU** | A previously valid snapshot is reused after mandate revocation, evidence drift, artifact change, configuration change or new incident/challenge between evaluation and action. | At action time, re-query independent revocation/change watermarks and compare them with snapshot cut-off; inspect event-stream completeness and freshness window; check exact release/config/environment fingerprint. | Snapshot not current => STALE/INDETERMINATE; block action and create a new evaluation. |
| **AS-11 Challenge suppression or downgrade** | Evaluator/custodian hides, deletes, delays or relabels a material challenge as non-material; challenge intake is not independently visible to gate authority. | Reconcile challenge intake receipts, independent notification/audit records, append-only sequence, reviewer correspondence and gate action timestamps. Verify disposition authority and rationale. | Any unresolved or unaccounted material challenge => CONTESTED; gate remains blocked. |
| **AS-12 Negative-result laundering** | Failed, rejected, inaccessible or incomplete inputs are summarized as “not applicable”, omitted from totals, or converted to warnings without authorized rule basis. | Recompute per-criterion status from raw evidence and versioned rules; compare failure/unknown counts, exclusion rationale, policy exception records and signed reviewer findings. | Unsupported conversion is invalid; preserve FAIL/UNKNOWN and block eligibility. |
| **AS-13 Manifest/reference substitution after review** | Snapshot digest is valid but mutable referenced objects resolve to different content later, or reviewer and action executor resolve references from different replicas. | Resolve all references by immutable version and digest; compare independent replica/checkpoint state; verify content-addressed retrieval and retention of original bytes. | Reference identity cannot be proven => INDETERMINATE; no action until exact version is recovered. |
| **AS-14 Truncation/fork of audit or checkpoint history** | Store administrator or attacker forks history, presents an older valid checkpoint, suppresses later events or controls the only checkpoint key. | Compare independent checkpoint witnesses, monotonic sequence/watermark, cross-domain receipts and off-boundary audit copies; request consistency proofs from more than one independent observer. | History completeness unproven; all conclusions after the last trusted common checkpoint are INDETERMINATE. |
| **AS-15 Rule/evaluator downgrade** | Snapshot claims a weaker or old acceptance rule, serializer or evaluator version after a stronger rule became effective; a mutable alias resolves to older code. | Pin rule/evaluator/serializer digests and effective intervals; compare to independent policy release history and mandate; inspect deployment/build provenance and downgrade events. | Disallowed version => INVALID for current gate; historical reproduction remains separate. |
| **AS-16 Selective time-of-check/time-of-use race** | Revocation/change occurs after lookup but before the protected action; evaluator's cut-off is treated as a continuing lease. | Require gate authority to perform a fresh bounded status check immediately before action, bind result to a short validity window/action ID and record the check result; reconcile later events and propagation delay. | If freshness window expires or status source is unavailable, action is blocked. Snapshot alone is not a capability token. |

### 3. Compound attack paths and control interactions

Single-control verification is insufficient where one attacker can combine capabilities:

- **AS-01 + AS-03 + AS-14:** omit a revocation event, exploit incomplete feed pagination and truncate the audit trail. Detection requires an independent mandate inventory, completeness watermark and checkpoint witness, not simply a signed snapshot.
- **AS-04 + AS-10 + AS-16:** roll back time, reuse an old snapshot and race a revocation before action. Gate authority must use an independent time basis and fresh pre-action revocation/change check.
- **AS-05 + AS-09:** exploit scope canonicalization to replay a valid result across an environment or gate. Gate identity and typed scope must be bound into domain-separated canonical bytes.
- **AS-06 + AS-07:** colluding evaluator/reviewer omit the dependency branch and both endorse the incomplete closure. Independent reconstruction must start from the separately controlled authoritative graph and mandatory gate criteria.
- **AS-02 + AS-08 + AS-13:** substitute source bytes, exploit serialization ambiguity and rely on mutable references. Require exact canonical payload, immutable content digest, independently resolvable version and pinned parser/serializer.
- **AS-11 + AS-12:** suppress a challenge and launder the associated failure as an accepted exception. Challenge intake and exception authorization must be separate auditable sources and independently reconciled.
- **AS-07 + AS-14 + AS-15:** one administrative boundary controls evaluator, reviewer, checkpoint and rule release. Distinct names or signatures do not establish independence if the same privileged actor can alter all trust anchors.

No individual hash, signature, append-only claim or second reviewer alone closes these compound paths. Controls must be independently administered and cross-checked.

### 4. Required verification evidence and adversarial review procedure

Before any future snapshot specification could be accepted for use, an authorized independent reviewer would require:

1. **Threat-to-field coverage:** every attack class maps to specific mandatory snapshot fields, trusted source observations and a documented rejection condition.
2. **Independent input enumeration:** separately derive expected source, decision, mandate, challenge and dependency inventories; compare completeness, pagination and watermarks.
3. **Cryptographic and canonicalization review:** reproduce the exact canonical bytes, digest/signature validation and domain separation with an independent implementation.
4. **Scope adversarial review:** test typed scope normalization, exclusions, wildcards, Unicode/path/URL variants, null/empty/default values and cross-gate/environment boundaries.
5. **Temporal/revocation review:** reconcile signed time attestations, revocation feed completeness, propagation delay, event ordering and pre-action freshness.
6. **Graph closure review:** independently calculate transitive prerequisites and scope intersections from the pinned authoritative graph; verify no edge or node is silently omitted.
7. **Separation-of-duty review:** inspect principal/mandate/admin capabilities, key custody, reviewer access path and common-mode dependencies; role labels alone are insufficient.
8. **Challenge and audit review:** reconcile all intake receipts, adverse findings, challenge records, checkpoint history and final dispositions; verify none were hidden or downgraded.
9. **Replay and freshness review:** verify audience, gate, scope, environment, artifact/configuration, validity interval and one-time/action binding as applicable; perform current revocation/change checks.
10. **Reconstruction report:** retain per-threat outcome, inputs and versions inspected, independent method, limitations, unresolved findings and reviewer identity/mandate.

This procedure specifies future assurance evidence only. It does not authorize red-team access, production interaction, candidate testing or creation of attack fixtures in any live system.

### 5. Detection limitations and residual risks

- A compromised authoritative source can emit internally consistent but false assertions; independent transport or signatures do not prove truth of source content.
- Two or more nominally independent observers may share the same identity provider, administrator, cloud account, time source, legal control or recovery key. Independence requires failure-domain analysis, not a role-name count.
- Revocation completeness is difficult to prove when the authority has no authenticated sequence/watermark or when disconnected issuers can create offline delegations.
- Historical reconstruction can be impossible if original bytes, policy versions, trust anchors, time attestations or external source responses were not retained. Current records cannot safely fill those historical gaps.
- Hashes prove byte equality relative to a trusted digest, not source legitimacy, capture completeness, semantic correctness or absence of omitted records.
- A challenge intake path can itself be suppressed; independent receipts and escalation paths are necessary, but their governance authority remains unassigned.
- There can be an unavoidable interval between the final revocation lookup and action. The future design must bound this interval and fail closed when the status source or freshness guarantee is unavailable; no zero-risk assertion is made.

### 6. Threat disposition rules

- A detected mismatch of immutable content, canonical bytes, signature, source identity or scope binding is **INVALID** for the affected snapshot/scope.
- Missing, incomplete or stale revocation/time/dependency information is **INDETERMINATE**, not “no issue found”.
- Unresolved contradictory evidence, authority or challenges are **CONTESTED**.
- Any material input/rule/environment drift is **STALE** until a new snapshot is independently reviewed.
- Unproven evaluator/reviewer independence, checkpoint completeness or challenge visibility prevents **CONFIRMED** status.
- Any cross-gate, cross-environment or cross-release use without exact scope/audience match is a replay and must be rejected.
- A confirmed historical snapshot never bypasses current pre-action revocation/change validation or a distinct gate authorization.
- Residual uncertainty is recorded explicitly; it cannot be converted to PASS through a generic risk acceptance unless a valid mandate explicitly allows the specific bounded exception and that exception itself is independently reviewed.

### 7. Stage 17.8.25.123 disposition

- Evaluated the Stage 122 snapshot specification on paper against 16 adversarial threat classes, including omission/substitution, revocation-feed gaps, time rollback, scope aliasing, graph truncation, collusion/common-mode compromise, canonicalization ambiguity, replay, stale reuse, challenge suppression, negative-result laundering, reference substitution, audit fork/truncation, rule downgrade and TOCTOU.
- Defined preconditions, detectable artifacts, independent verification and fail-closed consequences for each class.
- Added compound attack-path analysis to show why hashes, signatures, append-only claims or a second reviewer alone are not sufficient.
- Identified residual limits in authoritative-source truth, independence failure domains, revocation completeness, historical reconstruction and the unavoidable pre-action freshness interval.
- No snapshot, evidence, challenge, approval, test fixture or authorization was created. No attack was executed and no operational system was accessed.
- G0-01–G0-14 remain OPEN; G1 remains unevaluated; EP-01–EP-09 remain OPEN; AT-01–AT-10 remain NOT_RUN / BLOCKED_NOT_AUTHORIZED; D16 remains NOT GRANTED.
- Installer-design entry remains **BLOCKED**; implementation/install remains **NOT AUTHORIZED**; production activation remains **BLOCKED**.
- No vendor/candidate search or contact, store/account/resource creation, Machine 2 inspection, source/config/manifest change, test/gate execution, service/SCM/network/data operation, backup/restore or CI activity occurred.

**Stage 17.8.25.123: EVALUATION-SNAPSHOT ADVERSARIAL THREAT MODEL RECORDED. 16 THREAT CLASSES AND COMPOUND ATTACK PATHS MAPPED TO INDEPENDENT VERIFICATION AND FAIL-CLOSED OUTCOMES. RESIDUAL LIMITS DOCUMENTED. NO ATTACK OR TEST EXECUTED; NO SNAPSHOT OR APPROVAL CREATED; NO GATE CLOSED. INSTALLER-DESIGN ENTRY: BLOCKED. IMPLEMENTATION/INSTALL: NOT AUTHORIZED. PRODUCTION ACTIVATION: BLOCKED.**

### Next stage — 17.8.25.124

Perform a bounded **snapshot assurance-control coverage and residual-risk prioritization audit**. Map AS-01–AS-16 and the compound paths to Stage 122 snapshot fields, G0 governance controls, EP-01–EP-09, D01–D16 and AT-01–AT-10 where applicable. Identify single points of failure, controls that are merely assertions rather than independently verifiable evidence, and minimum non-substitutable control bundles. Prioritize gaps by consequence and dependency reach without assigning numerical risk scores or accepting residual risk. Do not implement or execute controls, create evidence/snapshots/approvals, run tests, authorize D16 or choose a store/vendor. Read GitHub main only.


## Stage 17.8.25.124 — Snapshot assurance-control coverage and residual-risk prioritization audit

**Scope:** Read-only traceability audit mapping AS-01–AS-16 and compound paths to the Stage 122 snapshot envelope, G0 governance, EP-01–EP-09, D01–D16 and AT-01–AT-10. Prioritization is qualitative by consequence and dependency reach; no numerical risk score or residual-risk acceptance is assigned. The mappings below describe required control coverage, not implemented or independently verified controls.

### 1. Coverage classification

Use four distinct meanings:

- **Specified:** a requirement or review procedure is described in the handoff.
- **Mapped:** the requirement is linked to a governance decision, package, deployment decision or future assurance test.
- **Independently evidenced:** an authenticated and integrity-protected record from a separate trust/administrative boundary proves the control operated for the exact scope and time.
- **Operationally accepted:** the authorized decision authority accepts the independently reviewed evidence for a precisely bounded gate.

At the end of Stage 17.8.25.124, snapshot/adversarial controls are **specified and mapped only**. No Stage 122 snapshot, G0 governance approval, G1 candidate decision, AT result, independent checkpoint, reviewer attestation, D16 authorization or operational control evidence has been created or verified. Therefore, do not describe any control as implemented, independently evidenced, accepted or PASS.

### 2. AS-01–AS-16 threat-to-control coverage matrix

| Threat | Stage 122 snapshot fields / mandatory control | Governance and package mapping | D / AT mapping | Coverage and principal gap |
|---|---|---|---|---|
| **AS-01 Omission** | Complete positive/negative input manifest; required-but-missing list; source inventory; query-coverage and dependency-closure proof; append-only intake receipts. | G0-07 integrity, G0-08 audit, G0-12 ingestion; EP-08 data inventory, EP-09 audit/log interface. | D13/D14; AT-07 audit continuity, AT-01 object scope, AT-05 quarantine. | **Specified/mapped.** No independent authoritative inventory or completeness watermark exists in evidence. A self-authored manifest cannot prove it omitted nothing. |
| **AS-02 Substitution** | Immutable item/version/digest, source provenance, signer/trust-anchor version, artifact/configuration fingerprints, immutable retrieval. | G0-07 integrity, G0-09 key custody; EP-05 artifact provenance, EP-08 evidence preservation. | D05; AT-02 provenance/integrity. | **Specified/mapped.** No independently controlled source object, trust anchor, artifact pin or verification result has been established for a store candidate. Hash-only evidence is insufficient. |
| **AS-03 Revocation-feed gap** | Issuer/delegation inventory, signed query/response, cursor completion, source watermark, propagation bound, independent status observations. | G0-05 mandate, G0-06 access, G0-08 audit, G0-13 incident. | D03/D04/D07–D12/D15 as applicable; AT-03 role/mandate, AT-07 audit. | **Partially specified.** No authoritative revocation source, completeness protocol, watermark or offline-delegation reconciliation evidence is established. “No revocation found” is not proof of absence. |
| **AS-04 Time rollback** | Trusted-time provenance, uncertainty, monotonic event/checkpoint sequence, signed time attestations and event ordering. | G0-07 integrity, G0-08 audit, G0-05 mandate validity. | D03/D05/D15; AT-03 and AT-07. | **Specified/mapped.** No independent time authority, fallback policy, maximum uncertainty or signed time evidence is selected or verified. |
| **AS-05 Scope aliasing** | Typed scope fields; versioned canonicalization; pre/post-normalization form; domain-separated scope digest; explicit null/empty/default/exclusion semantics. | G0-01 purpose/scope, G0-02 prohibited content, G0-03 classification; EP-01/02/06. | D01/D02/D06 and all service-specific D gates; AT-01 object scope, AT-04 replay. | **Specified/mapped.** No canonical scope schema or independently cross-implemented normalization proof exists. String equality or a scope hash alone is not sufficient. |
| **AS-06 Graph truncation** | Pinned graph/rule versions; full node/edge inventory; traversal-completion proof; unresolved-edge list; independently recomputed closure and scope intersection. | G0-05 mandate dependencies, G0-07 integrity, G0-08 audit; EP-02 scope/DAG and all EP packages. | D02/D15 and all downstream gates; AT-07 audit continuity. | **Partially specified.** Graph semantics are documented, but no authoritative immutable graph source, completeness watermark or independent closure implementation is evidenced. |
| **AS-07 Collusion/common mode** | Evaluator/reviewer identities and mandates; privilege/failure-domain map; independent retrieval path; reviewer reconstruction artifacts; external checkpoints. | G0-05 roles, G0-06 privileged access, G0-08 independent audit, G0-09 key separation, G0-13 incident. | D03/D04/D15; AT-03 role separation, AT-07 audit. | **Specified/mapped; critical evidence absent.** Distinct role names do not establish distinct principals, administrators, credentials, recovery keys or legal control. |
| **AS-08 Canonicalization ambiguity** | Exact canonical serialization/schema version; serializer digest; duplicate/unknown-critical-field handling; independent implementation comparison; signed canonical bytes. | G0-07 integrity, G0-08 audit; EP-05 artifact/source provenance. | D05/D15; AT-02 provenance/integrity. | **Specified/mapped.** No selected canonical standard, pinned serializer implementation or independent conformance evidence exists. |
| **AS-09 Cross-gate/environment replay** | Gate/audience, exact scope, environment, candidate/artifact/configuration, purpose, issue/expiry and challenge/action binding in authenticated snapshot. | G0-01 scope, G0-05 mandate, G0-06 access; EP-01/02/05/06. | D01/D02/D05/D06/D16; AT-01 scope, AT-04 replay. | **Specified/mapped.** No accepted typed scope/audience contract or operational anti-replay evidence exists. G1/AT and D16 must remain separate audiences. |
| **AS-10 Stale snapshot reuse** | Snapshot cut-off, freshness rule, change/revocation watermark and pre-action status recheck. | G0-07 integrity, G0-08 audit, G0-10 retention/holds, G0-13 incidents. | D05/D06/D13–D15/D16; AT-07/08/09. | **Specified/mapped.** No event-complete change feed, freshness bound or pre-action check mechanism is operationally evidenced. |
| **AS-11 Challenge suppression** | Independent challenge intake receipt, append-only sequence, notifications, disposition authority, resolution evidence and reviewer linkage. | G0-05 mandate, G0-08 audit, G0-12 ingestion, G0-13 incident. | D14/D15; AT-07 audit continuity. | **Partially specified.** Challenge states are defined, but there is no independent intake channel, receipt/watermark, escalation mandate or suppression-detection evidence. |
| **AS-12 Negative-result laundering** | Per-criterion result, adverse evidence references, explicit exclusions/exception mandate, missing/unknown list and independent recomputation. | G0-01/02 scope, G0-05 authority, G0-07 integrity, G0-08 audit, G0-12 redaction/ingestion. | D02/D06/D07–D12; AT-01/02/05/06/07 as applicable. | **Specified/mapped.** No executed independent reconciliation or evidence that evaluator output preserves every failure/unknown exists. |
| **AS-13 Reference substitution** | Content-addressed immutable references; retained exact bytes; independent replica/checkpoint comparison; stable version resolution. | G0-07 integrity, G0-08 audit, G0-10 retention, G0-11 recovery, G0-14 exit. | D05/D13/D14/D15; AT-02/07/08. | **Specified/mapped.** No evidence store, retention contract, replica consistency proof or recovery test is established. |
| **AS-14 Audit fork/truncation** | Independent checkpoints/witnesses, monotonic sequence/watermark, cross-domain receipts, consistency proofs and off-boundary audit copy. | G0-07 integrity, G0-08 audit, G0-09 keys, G0-11 recovery, G0-14 exit. | D14/D15; AT-07 audit continuity, AT-08 restore rollback. | **Specified/mapped; critical evidence absent.** No independently administered checkpoint custodian, witness set, checkpoint frequency or recovery proof is selected. |
| **AS-15 Rule/evaluator downgrade** | Pinned criteria, dependency graph, evaluator and serializer digests/effective intervals; policy release history; downgrade event audit. | G0-05 mandate, G0-07 integrity, G0-08 audit; EP-05 artifact provenance. | D05/D15; AT-02/07. | **Specified/mapped.** No authoritative policy-release history or signed, immutable evaluator/rule build provenance is evidenced. |
| **AS-16 Pre-action TOCTOU** | Fresh bounded revocation/change status check, trusted time, action ID, validity window and action result receipt. | G0-05 mandate, G0-07 integrity, G0-08 audit, G0-13 incident. | D03–D06/D15/D16 and production activation; AT-03/04/07. | **Specified/mapped.** No revocation SLA, action-bound authorization interface or measured lookup-to-action bound exists. Zero-risk cannot be claimed. |

### 3. Compound attack-path coverage

| Compound path | Non-substitutable control bundle | Mapping | Residual single point / unproven element |
|---|---|---|---|
| **AS-01 + AS-03 + AS-14** Omit revocation, exploit feed gap, truncate history. | Independently enumerated decision/mandate inventory **and** complete revocation watermark **and** independent checkpoint/witness history **and** manifest-to-inventory reconciliation. | G0-05/07/08; EP-09; D14; AT-07. | If the authority exposes no complete authenticated event sequence or the witness is controlled by the store admin, completeness remains unprovable. |
| **AS-04 + AS-10 + AS-16** Roll back time, reuse stale snapshot, race revocation. | Independent trusted time **and** complete change/revocation observation **and** short action-bound freshness check **and** post-action audit receipt. | G0-05/07/08/13; EP-09; D15/D16; AT-03/07. | Time and revocation sources may share the same provider/admin or have unknown propagation delay. |
| **AS-05 + AS-09** Scope aliasing permits replay. | Typed canonical scope **and** domain-separated gate/audience binding **and** independent canonicalization comparison **and** exact artifact/environment match. | G0-01/03/05/06; EP-01/02/06; D01/D02/D06/D16; AT-01/04. | No canonical schema or independent implementation exists. |
| **AS-06 + AS-07** Colluding evaluator/reviewer truncate graph. | Independently governed graph source **and** independently recomputed closure **and** distinct principals/administrators **and** raw-input reviewer access. | G0-05/06/08; EP-02; D02/D15; AT-03/07. | If the same authority controls graph publication and reviewer access, the graph's completeness cannot be independently established. |
| **AS-02 + AS-08 + AS-13** Substitute source, exploit serialization, redirect reference. | Immutable content retention **and** canonical signed bytes **and** pinned serializer/trust anchor **and** independent reference resolution. | G0-07/09/10/11; EP-05/08; D05/D13; AT-02/08. | Digest trust, key custody and object retention remain coupled until separate custody and restore evidence exist. |
| **AS-11 + AS-12** Suppress challenge and launder failure. | Independent challenge intake receipt **and** immutable adverse-result record **and** authorized exception record **and** reviewer reconciliation. | G0-05/08/12/13; EP-09; D14/D15; AT-06/07. | No independent challenge-intake authority or operational receipt path is evidenced. |
| **AS-07 + AS-14 + AS-15** One admin controls reviewer, checkpoint and rule release. | Independent role/identity boundary **and** separate key/checkpoint custody **and** externally pinned rule/evaluator provenance **and** independent reconstruction. | G0-05/06/07/08/09; EP-03/05/09; D03/D05/D14/D15; AT-02/03/07. | A common identity provider, privileged administrator or recovery key may collapse nominal separations. |

### 4. Minimum non-substitutable control bundles

The following bundles are minimum conditions for a future assurance claim. No single control, signature, hash or policy statement substitutes for the whole bundle.

**CB-01 — Authority and identity provenance**
- Pre-existing constituting instrument and independently verifiable issuer mandate (G0-05).
- Mandate/delegation graph, exact scope, effective period and revocation observations.
- Identity-to-role binding and privileged access/failure-domain evidence (G0-06).
- Independent conflict-of-interest and separation-of-duty review.
- Fail-closed: without this bundle no G0 approval, evaluator/reviewer mandate or downstream authority is valid.

**CB-02 — Complete evidence inventory and immutable provenance**
- Enumerated source/package/decision inventory with query-coverage and cursor/watermark proof.
- Intake receipts, immutable version/content digest and source provenance.
- Independent retrieval and digest/signature verification from separately administered source/object storage.
- Retention/recovery proof for exact referenced versions.
- Fail-closed: a self-authored manifest or digest without independently retrievable original bytes cannot prove completeness or identity.

**CB-03 — Trusted chronology and revocation completeness**
- Authenticated independent time attestations with uncertainty and monotonic ordering.
- Complete mandate/delegation inventory and authenticated revocation event sequence/watermark.
- Independently queried status and bounded propagation/freshness guarantee.
- Fresh pre-action check bound to the exact gate/action and post-action receipt.
- Fail-closed: unknown time, partial feed, stale watermark or unavailable status means INDETERMINATE.

**CB-04 — Typed scope, canonical form and dependency closure**
- Versioned typed scope schema with explicit exclusions/null/default semantics.
- Canonicalization and domain-separated digest with independently compared implementation.
- Pinned acceptance rules, evaluator/serializer and graph version.
- Independent graph closure, scope-intersection and completeness calculation.
- Fail-closed: ambiguous scope, unsupported serializer or incomplete graph means INVALID/INDETERMINATE.

**CB-05 — Independent audit, reviewer and challenge visibility**
- Distinct principals and administrative failure domains for evaluator, custodian, checkpoint, key, reviewer and challenge intake.
- Independently witnessed checkpoint history and monotonic sequence/consistency proofs.
- Reviewer access to raw immutable inputs and ability to reconstruct without evaluator summary.
- Independent challenge intake/receipt, escalation and immutable resolution.
- Fail-closed: role labels without privilege separation, self-attested append-only logs or hidden challenge intake do not satisfy the bundle.

**CB-06 — Recovery, hold and disposition continuity**
- Retention/legal-hold authority and exact object/replica/derivative inventory.
- Consistent backup and key recovery; independent restore/rollback assessment.
- Hold propagation and disposition authorization/evidence, including replica/export/backup treatment.
- Independent deletion/disposition completeness review.
- Fail-closed: backup success without restore proof, or a deletion receipt without complete inventory/hold check, cannot close this bundle.

**CB-07 — Gate-specific binding and non-escalation**
- Snapshot bound to exact gate/audience, scope, environment, candidate/artifact/configuration, policy version and validity interval.
- Distinct decision/authorization from the authority for that gate.
- Revalidation of upstream status and scope immediately before action.
- Immutable action receipt and linkage to the snapshot/authorization.
- Fail-closed: G1/AT acceptance never grants D16; D16 never grants production activation; historical snapshot never becomes a capability token.

### 5. Single points of failure and common-mode dependencies

These are unresolved structural dependencies, not claims that a particular provider or person currently controls them:

1. **Constituting authority (G0-05):** without a pre-existing authenticated instrument there is no valid bootstrap for role mandates. No downstream governance process can self-cure this gap.
2. **Mandate/revocation authority:** if one source controls issuance, delegation and revocation but provides no authenticated complete inventory/watermark, authority status cannot be established independently.
3. **Trusted time:** one time provider or host clock used by evaluator, revocation source and checkpoint witness creates a common-mode temporal failure.
4. **Identity provider and privileged administrator:** separately named evaluator, reviewer and custodian accounts may still share credential reset, directory administration, recovery or impersonation authority.
5. **Evidence-store/object administrator:** if this principal can modify object bytes, manifests, retention, keys and audit, integrity and completeness become self-attested.
6. **Checkpoint key/witness:** one key or one witness under the store administrator's control cannot independently prove audit continuity or prevent truncation/fork.
7. **Authoritative dependency graph/rule publisher:** if the evaluator and reviewer both consume a mutable graph or rule alias from one administrator, agreement does not prove completeness or correct version.
8. **Challenge intake/escalation:** a single intake channel controlled by the evaluator/custodian can suppress challenges before they appear in the snapshot.
9. **Backup and recovery key boundary:** one operator controlling backup, encryption key recovery and restore acceptance can conceal missing or rolled-back evidence.
10. **External source/vendor assertion:** a provider's signed claim may be authentic as a provider statement but does not independently prove the underlying service behavior or completeness of provider-side copies.

Any accepted architecture must identify and mitigate these common-mode dependencies or explicitly report the corresponding assurance property as unproven. No named provider, person, identity system, jurisdiction or trust anchor is selected here.

### 6. Qualitative residual-gap priority

Priorities reflect consequence and dependency reach, not likelihood, numerical scoring or formal risk acceptance.

**Priority A — System-wide gate blockers**
- G0-05 constituting authority and the validity of all role/mandate chains.
- Complete revocation/status evidence and trustworthy time.
- Independent evidence inventory, immutable source retrieval and audit/checkpoint continuity.
- Independent reviewer/administrator separation and challenge visibility.
- Correct typed scope and full dependency closure.
- These gaps can invalidate every downstream G0/G1/EP/D/AT conclusion. No package or gate can be treated as formally accepted while applicable gaps remain.

**Priority B — Broad release and service-boundary blockers**
- Artifact/build/serializer/rule provenance and downgrade resistance (EP-05/D05).
- Identity/ACL, secret custody and route-boundary evidence (EP-03/04/06; D03/D04/D06).
- Lifecycle/recovery/logging design and operational evidence (EP-07/08/09; D13/D14/D15).
- These gaps affect implementation eligibility and multiple service branches, and must be resolved for the exact release/environment.

**Priority C — Service-specific and candidate-specific blockers**
- Founder, Reality, Zalo, Council Bridge, Excel Encryption and Excel CSDL authority/configuration branches (D07–D12).
- Candidate-specific evidence-store capability and AT-01–AT-10 results under a separate bounded G1 authorization.
- D16 exact staging scope and service-specific independent approvals.
- These are not lower in security importance; their dependency reach is narrower and must not be used to bypass Priority A/B prerequisites.

**Priority D — Operational lifecycle proof**
- Retention expiry, legal hold, backup/restore, key recovery, replica/export deletion, incident response, challenge escalation and portability/exit.
- Required before relevant operational acceptance/activation; policy prose or vendor capability claims alone are not proof.

No residual risk is accepted by this prioritization. Unknown impact, unavailable evidence or unresolved common-mode dependency remains OPEN/INDETERMINATE.

### 7. Package and decision-register coverage summary

| Package / decision area | Principal snapshot threats covered | Required independent evidence beyond policy prose |
|---|---|---|
| **EP-01 / D01 topology** | AS-05, AS-09, AS-10, AS-16 | Exact environment/FQDN/edge/certificate/proxy observations, time-bounded source evidence and independently verified scope binding. |
| **EP-02 / D02 service scope and DAG** | AS-01, AS-05, AS-06, AS-09 | Complete service/consumer inventory, authoritative DAG version, exclusions and independent closure calculation. |
| **EP-03 / D03 identity and ACL** | AS-03, AS-07, AS-09, AS-16 | Verified principals/SIDs, effective ACL/access results, privilege and recovery-administrator separation. |
| **EP-04 / D04 secret custody** | AS-02, AS-03, AS-07, AS-10 | Secret version/custody mandate and rotation/revocation/recovery evidence without disclosing secret values. |
| **EP-05 / D05 artifact provenance** | AS-02, AS-08, AS-13, AS-15 | Independently verified artifact digest, signer, trust anchor, build provenance, serializer/evaluator pin and rollback compatibility. |
| **EP-06 / D06 edge routes** | AS-05, AS-09, AS-10, AS-16 | Exact route/method/proxy configuration, default-deny positive/negative evidence and current environment binding. |
| **EP-07 / D15 lifecycle** | AS-03, AS-04, AS-07, AS-10, AS-14, AS-16 | SCM/service identity, bounded lifecycle evidence, independent audit/recovery receipts and rollback/reboot proof. |
| **EP-08 / D13 data recovery** | AS-02, AS-10, AS-13, AS-14 | Data-owner inventory, SQLite-consistent backup, independently witnessed restore/rollback and exact version retention. |
| **EP-09 / D14 observability** | AS-01, AS-03, AS-04, AS-11, AS-12, AS-14, AS-16 | Complete event sequence, trusted timestamps, independent checkpoints, redaction tests, challenge/incident linkage and restore evidence. |

D07–D12 remain service-specific approval branches and cannot be inferred from package mapping alone. AT-01–AT-10 are prospective candidate assurance tests: AT-01 object scope; AT-02 provenance/integrity; AT-03 role separation; AT-04 replay; AT-05 quarantine; AT-06 redaction; AT-07 audit continuity; AT-08 restore rollback; AT-09 hold propagation; AT-10 disposition. Their planned coverage is useful but none has been run, and no AT result proves MysticOS service readiness or grants D16.

### 8. Stage 17.8.25.124 disposition

- Mapped all 16 snapshot threats and seven compound attack paths to snapshot fields, governance requirements, evidence packages, deployment decisions and future AT assurance tests.
- Classified each mapping as specified/mapped versus independently evidenced/operationally accepted; no control was represented as implemented or verified.
- Defined seven non-substitutable control bundles: authority/identity; evidence inventory/provenance; trusted chronology/revocation; scope/canonicalization/dependency closure; independent audit/reviewer/challenge; recovery/hold/disposition; gate-specific binding/non-escalation.
- Identified ten common-mode/single-point dependencies, including G0-05 bootstrap, mandate/revocation source, trusted time, identity/privileged administration, evidence-store administration, checkpoint custody, graph/rule publisher, challenge intake, backup/key recovery and provider assertions.
- Prioritized gaps qualitatively by system-wide, broad release, service/candidate-specific and operational-lifecycle consequence. No numeric score or residual-risk acceptance was assigned.
- G0-01–G0-14 remain OPEN; G1 remains unevaluated; EP-01–EP-09 remain OPEN; AT-01–AT-10 remain NOT_RUN / BLOCKED_NOT_AUTHORIZED; D16 remains NOT GRANTED.
- Installer-design entry remains **BLOCKED**; implementation/install remains **NOT AUTHORIZED**; production activation remains **BLOCKED**.
- No provider/vendor or candidate selected, no control implemented or executed, no evidence/snapshot/approval created, no Machine 2 inspection, no source/config/manifest change, no test/gate execution, no service/SCM/network/data operation, no backup/restore and no CI activity occurred.

**Stage 17.8.25.124: SNAPSHOT THREAT-TO-CONTROL COVERAGE AND QUALITATIVE RESIDUAL-GAP PRIORITY RECORDED. SEVEN NON-SUBSTITUTABLE CONTROL BUNDLES AND TEN COMMON-MODE DEPENDENCIES IDENTIFIED. ALL CONTROL COVERAGE REMAINS SPECIFIED/MAPPED ONLY; NO INDEPENDENT OPERATIONAL EVIDENCE OR RISK ACCEPTANCE. NO GATE CLOSED. INSTALLER-DESIGN ENTRY: BLOCKED. IMPLEMENTATION/INSTALL: NOT AUTHORIZED. PRODUCTION ACTIVATION: BLOCKED.**

### Next stage — 17.8.25.125

Perform a bounded **independent-control evidence qualification and trust-boundary feasibility audit**. For CB-01–CB-07, specify the minimum evidence artifact, authoritative source class, independent verification method, freshness/retention requirement, failure-domain separation and accountable authority boundary required to move from “specified/mapped” to “independently evidenced.” Identify requirements that cannot be evidenced without first closing G0-05 or authorizing a separate collection/evaluation activity. Do not select providers, identities, jurisdictions, stores or trust anchors; do not collect/create evidence, implement controls, run tests, grant D16 or accept residual risk. Read GitHub main only.


## Stage 17.8.25.125 — Independent-control evidence qualification and trust-boundary feasibility audit

**Scope:** Qualify the minimum evidence and trust-boundary conditions needed to move CB-01–CB-07 from SPECIFIED/MAPPED to INDEPENDENTLY EVIDENCED. For each bundle, define artifact classes, authoritative source classes, independent verification, freshness/retention, failure-domain separation and accountable authority boundaries. Identify prerequisites blocked by G0-05 or separate collection/evaluation authorization. This is a requirements audit only: no external authority, identity, vendor, jurisdiction, store or trust anchor is selected; no evidence is collected or created.

### 1. Evidence qualification ladder

The following states are distinct and must not be collapsed:

1. **SPECIFIED:** requirement and acceptance condition are documented.
2. **MAPPED:** requirement is linked to a control bundle, package, decision and relevant threat.
3. **COLLECTION-ELIGIBLE:** a valid collection authorization exists for the exact source, collector, purpose, scope, data class, method and time window; this state does not prove collection occurred.
4. **COLLECTED:** the authorized source returned an identifiable artifact and capture receipt. Collection metadata, query scope and completeness limitations are retained.
5. **INTEGRITY-VERIFIED:** exact bytes/version, source authenticity, digest/signature and capture chain have been independently checked.
6. **INDEPENDENTLY-REVIEWED:** a separately mandated reviewer reconstructed the relevant claim from source material and recorded limitations/challenges.
7. **INDEPENDENTLY-EVIDENCED:** the evidence is sufficient, current, independently verified and the relevant administrative/failure domains are demonstrably separated for the exact scope and time.
8. **OPERATIONALLY-ACCEPTED:** the authority for the exact downstream gate explicitly accepts the evidence and records the decision. This does not authorize a different gate or operation.

A state transition requires its own evidence and authority. Repository prose may support SPECIFIED or MAPPED; it cannot by itself prove external identity, actual ACL, revocation completeness, trusted time, active backup/restore, independent audit or operational acceptance. COLLECTION-ELIGIBLE must never be inferred from technical collectability.

### 2. Common qualification envelope for every control bundle

Every evidence artifact used to close a CB requirement must carry or link to:

- unique artifact ID and immutable version/content digest;
- exact claim and control criterion supported, with explicit exclusions and scope intersection;
- source class, issuing system/authority, source record identifier and source-side version;
- collector identity and mandate, collection authorization ID/version, method/query and capture time;
- authenticity and integrity validation method, verification outcome and independent verifier;
- trusted-time reference and uncertainty, plus source freshness/validity interval;
- completeness indicator: full inventory, pagination/cursor completion, watermark or explicit coverage limitation;
- sensitivity/classification, prohibited-content screening and redaction record;
- custody, storage location reference, access boundary and audit/checkpoint references (without selecting a store);
- retention/deletion/hold classification and any legal or incident hold;
- failure-domain map for issuer, collector, verifier, custodian, key administrator, time source and audit witness;
- challenge/contradiction links, supersession state and known residual uncertainty.

A digest without independently retrievable exact bytes, a screenshot without source context, a repository statement without source authority, or a signed provider claim without independent verification proves only the existence of that artifact/claim, not the underlying proposition.

### 3. CB-01 — Authority and identity provenance

**Minimum evidence artifacts**
- Pre-existing constituting instrument with immutable identifier, exact version/content digest, issuance and effective dates, defined organizational/scope boundary and explicit authority to constitute the governance function and establish initial roles.
- Issuer identity proof and the issuer's own superior mandate/authority chain; authenticated issuance/acceptance record; independent source-side confirmation.
- Mandate and delegation register covering role, principal, decision types, scope, effective period, delegation depth/constraints, conflict rules and revocation/supersession events.
- Identity-to-role binding proof from the authoritative identity/appointment source; current privileged-role and recovery/admin access inventory.
- Separation-of-duty and conflict-of-interest assessment, including who can issue, revoke, administer, recover and independently review the mandate system.

**Authoritative source class**
- Organizational/legal/governance instrument source with authority to constitute the governance body.
- Identity/appointment authority for principal-to-role binding.
- Mandate issuer/revocation authority for current validity and delegation status.
- Independent audit/verification source for authenticity and source-side status.

**Independent verification**
- Verify instrument signature/seal and issuer authority using a source independent from the repository or the person presenting the instrument.
- Confirm issuer mandate and delegation chain up to an already valid constituting source; verify effective time and revocation status independently.
- Confirm principal binding and privileged access using separately controlled identity administration evidence.
- Reconcile the mandate inventory and revocation history; inspect completeness watermark and offline-delegation handling.
- Reviewer must not be appointed solely by the role charter being reviewed or controlled by the same principal/admin who issued the mandate.

**Freshness and retention**
- Constituting instrument and immutable historical versions: retain for the lifetime of all decisions relying on them plus the applicable governance/audit retention period; preserve revoked/superseded versions.
- Principal-role bindings, privileged membership, delegations and revocation status: query at decision time and again before protected action; record source watermark and freshness bound.
- Any change to issuer authority, principal, role, delegation, scope or revocation status invalidates affected downstream mandate conclusions.

**Failure-domain separation**
- Constituting issuer, mandate registry administrator, identity administrator, collector, verifier and independent auditor must be separately controlled or their common-mode dependency explicitly treated as an unproven assurance gap.
- Repository owner, GitHub writer, commit author or document custodian cannot serve as the sole authority verifier.

**Accountable authority boundary**
- Constituting authority approves the governance instrument and initial role charter.
- Each mandate issuer approves only delegations within its own valid authority.
- Identity administrator attests principal binding, not policy authority.
- Independent reviewer verifies provenance and independence, but does not create authority.

**Prerequisite and disposition**
- **Hard G0-05 blocker:** no CB-01 closure without a pre-existing, independently authenticated constituting instrument. G0-05 cannot self-authorize.
- Retrieving or validating that instrument from an external/organizational authority requires a separately authorized, scoped collection request unless it is already lawfully supplied as an authorized input.
- Status: SPECIFIED/MAPPED only; not independently evidenced.

### 4. CB-02 — Complete evidence inventory and immutable provenance

**Minimum evidence artifacts**
- Source and object inventory with stable IDs, source versions, item counts, inclusion/exclusion rationale and data classification.
- Query specification, collection authorization, capture receipt, pagination/cursor completion, source watermark and explicit query-coverage limitations.
- Original immutable bytes or independently retrievable source references, content digests, source signatures/attestations and verification records.
- Append-only intake sequence/checkpoint and custody/access event references.
- Retention/versioning, replica and backup inventory sufficient to prove continued availability of the exact referenced version.

**Authoritative source class**
- Source system of record for each evidence item.
- Source-side inventory/API/export/audit interface for completeness and sequence/watermark.
- Independently administered object/version custody system for retained exact bytes.
- Separately controlled integrity/checkpoint authority.

**Independent verification**
- Independently derive the expected item inventory and compare IDs, counts, source sequence and exclusions against the collector manifest.
- Re-fetch a sample or all critical objects by immutable identity through a separately controlled read path and verify exact digest/signature.
- Verify cursor completion, watermark continuity, missing ranges and error responses; a successful HTTP response or empty query is not a completeness proof.
- Compare source-side sequence to intake and checkpoint history; inspect custody and replica divergence.
- A second reviewer using the same mutable export or same administrator-controlled object store is not independent verification.

**Freshness and retention**
- Inventory and source watermark are point-in-time observations; refresh at each defined evidence cut-off and whenever source records, scope or retention state changes.
- Preserve exact bytes and provenance for at least the decision/review/appeal and applicable hold period; exact periods remain unselected until G0 retention/jurisdiction decisions close.
- Retention expiry must not remove an object referenced by an active decision, challenge, legal hold or required historical reconstruction.

**Failure-domain separation**
- Source operator, collector, object custodian, manifest writer, integrity-key custodian and checkpoint witness must not all share one administrative control.
- The collector cannot be the sole authority for source completeness and cannot rewrite the only copy of collected evidence.

**Accountable authority boundary**
- Source/data owner authorizes disclosure and defines source meaning.
- Collection authority approves scope/method and prohibited-data boundary.
- Custodian protects accepted objects under approved policy.
- Independent verifier attests completeness/integrity; package reviewer decides evidentiary sufficiency.

**Prerequisite and disposition**
- G0-01/02/03/05/06/07/08/10/11 define purpose, classification, authority, access, integrity, audit, retention and recovery constraints.
- Repository-only inventory analysis may be performed read-only within existing access, but external source queries, host inspection, exports, evidence ingestion or cross-system reconciliation need scoped collection authorization.
- Status: SPECIFIED/MAPPED only; no authoritative inventory, watermark, immutable custody or restore proof exists.

### 5. CB-03 — Trusted chronology and revocation completeness

**Minimum evidence artifacts**
- Trusted-time authority statement and exact time-source identity/version, signed time attestations, precision/uncertainty, availability and failure behavior.
- Issuer/delegation inventory and authenticated revocation event sequence, cursor/watermark, source coverage and propagation-delay statement.
- Independent status query request/response tied to exact mandate IDs and evaluation/action scope.
- Monotonic checkpoint/event ordering evidence and pre-action freshness/action receipt.
- Fallback and discrepancy records documenting unavailable, partitioned or conflicting time/revocation sources.

**Authoritative source class**
- Time authority independent of evaluator host clock and store administrator.
- Mandate/revocation authority with control over the relevant issuer population.
- Independent checkpoint/audit source to corroborate sequence and observation order.
- Gate authority for the final bounded action-time check.

**Independent verification**
- Verify time attestations and signer trust independently; compare more than one failure domain where required by the future policy.
- Reconcile revocation inventory against every issuer, parent mandate and descendant delegation in scope; verify pagination, watermarks, offline issuance and propagation bounds.
- Compare source event order with independent checkpoint sequence and capture receipts.
- Re-query current status immediately before action and link the observation to the exact action ID and short validity window.
- If complete coverage cannot be proved, record UNKNOWN rather than “not revoked”.

**Freshness and retention**
- Time attestation must be captured at each evaluation and protected action; precision/uncertainty must be within a future approved bound.
- Revocation status must be no older than the approved freshness/propagation bound; that bound cannot be invented in this audit.
- Preserve signed historical time, revocation query, response, watermark and action receipts for the full dependent decision/audit period.

**Failure-domain separation**
- Evaluator host clock, time provider, revocation issuer, checkpoint witness and action authority must not share a single administrator or signing/recovery key without explicit disclosure and compensating independent evidence.
- A revocation authority cannot be the only verifier of its own query completeness.

**Accountable authority boundary**
- G0-05 mandate authority defines issuer/delegation validity and revocation mandate.
- G0-07/08 policy authorities define integrity/audit requirements.
- Time-source operator attests time service operation.
- Independent reviewer verifies source integrity and coverage.
- Gate authority performs the final action-time validity check; no evidence custodian can silently extend the freshness window.

**Prerequisite and disposition**
- Valid G0-05 role/mandate authority is required to identify who may issue/revoke mandates and who may query status.
- Selection of a time authority, revocation source or completeness protocol and collection of their records require governance decisions and separately authorized source collection.
- Status: SPECIFIED/MAPPED only; no time authority, revocation feed, watermark or freshness SLA is established.

### 6. CB-04 — Typed scope, canonical form and dependency closure

**Minimum evidence artifacts**
- Versioned typed schema for gate, subject, service, candidate, environment, release/artifact/configuration, data class, route/operation, jurisdiction, validity period, inclusion and exclusion.
- Canonicalization specification and serializer/parser version/digest; explicit Unicode, case, path, URL, null/empty/default, wildcard, numeric, time and duplicate-field rules.
- Canonical input/output test vectors and independent implementation/conformance report.
- Immutable acceptance-criteria and dependency-graph version with complete node/edge inventory.
- Independent transitive-closure and scope-intersection report including exclusions, unresolved edges and traversal completeness proof.
- Snapshot-bound gate/audience/scope digest using domain-separated semantics.

**Authoritative source class**
- Governance-approved scope and classification policy.
- Mandated gate owner for the gate's allowed scope/audience.
- Version-controlled policy/graph source with authenticated release provenance.
- Independent implementation/reviewer source for canonicalization and graph reconstruction.

**Independent verification**
- Verify schema and policy release mandate; independently canonicalize the same typed input and compare byte-for-byte/digest.
- Reject ambiguous or duplicate critical fields; test boundary cases using synthetic values only after a separately authorized test scope exists.
- Recompute dependency closure from an independently obtained authoritative graph and compare every required node/edge and scope intersection.
- Verify that downstream scope does not exceed prerequisite scope and that G1/AT audience cannot be confused with D16 or production activation.
- Inspect serializer/evaluator provenance and downgrade history separately from the snapshot creator.

**Freshness and retention**
- Schema, policy, graph and serializer versions are immutable and pinned per evaluation.
- Re-evaluate whenever schema, gate scope, service graph, policy, serializer or canonicalization rules change.
- Retain old schemas, rule versions and test vectors for every historical snapshot's reconstruction period.

**Failure-domain separation**
- Rule/graph publisher must be distinct from evaluator and independent reviewer; a shared GitHub/repository administrator is a common-mode risk unless a separately protected release authority and immutable external attestation exist.
- Independent implementation must not merely wrap the evaluator's own normalization library.

**Accountable authority boundary**
- G0-01/03 authority approves purpose/classification scope.
- G0-05 establishes who can approve gate/rule roles.
- Each gate authority approves its own exact scope and audience.
- Technical schema maintainers propose canonicalization; independent reviewers verify it; neither may self-approve policy expansion.

**Prerequisite and disposition**
- Repository-only drafting and static cross-reference analysis may be completed within the existing read-only boundary.
- Formal scope policy approval requires valid G0 authority; conformance execution, external graph/source collection and operational binding require separate authorization.
- Status: SPECIFIED/MAPPED only; no approved schema, independent canonicalizer or authoritative graph evidence exists.

### 7. CB-05 — Independent audit, reviewer and challenge visibility

**Minimum evidence artifacts**
- Mandated role/principal matrix and privilege/failure-domain diagram for evaluator, collector, custodian, key administrator, checkpoint witness, reviewer, challenge intake and escalation.
- Effective access and privilege inventory, including credential reset, emergency access, recovery, impersonation, administrator and subprocessor paths.
- Independent checkpoint/witness records with sequence, consistency proof, source identity, signing-key custody and retention.
- Reviewer raw-input retrieval receipts and independent reconstruction report.
- Challenge intake receipts, sequence/watermark, notification/escalation evidence, disposition authority and immutable resolution records.
- Conflict-of-interest declarations and periodic access/reviewer independence attestations.

**Authoritative source class**
- G0-05 constituting/mandate authority for role appointment and reviewer/challenge authority.
- Identity and privileged-access administration source for effective entitlements.
- Independent audit/checkpoint witness for history continuity.
- Challenge intake source independent from evaluator/custodian.
- Gate authority for review sufficiency and challenge disposition.

**Independent verification**
- Inspect effective privileges and administrative recovery paths, not just nominal role names.
- Verify checkpoint signatures, independent witness receipts, monotonic sequence and consistency proofs from separate trust domains.
- Retrieve original source objects through a read path not administered by the evaluator; reproduce critical findings.
- Reconcile challenge receipts to snapshot challenge manifest, notifications, gate actions and final disposition.
- Confirm reviewer cannot modify evidence, rules, time source, checkpoint or challenge intake and cannot approve their own mandate.

**Freshness and retention**
- Privilege/role/credential-recovery and reviewer conflict status must be checked at evaluation and before review/action, with a documented periodic review policy.
- Checkpoint and challenge sequence must be current to an authenticated watermark; preserve all history through applicable retention and active holds.
- Role revocation or privilege drift invalidates affected review attestations and dependent snapshots.

**Failure-domain separation**
- Evaluator, custodian, identity administrator, key custodian, checkpoint witness, reviewer and challenge intake/escalation must be separated across principals and relevant administrative/recovery boundaries.
- Multiple accounts controlled by one root administrator do not establish independent review.
- If independent challenge intake cannot be established, challenge visibility remains unproven.

**Accountable authority boundary**
- Constituting/mandate authority appoints roles and resolves their remit.
- Security/access authority controls privileged access and independent access review.
- Audit/checkpoint authority owns continuity proofs, not evidence content decisions.
- Challenge authority receives and routes challenges; gate decision authority resolves their effect.
- Independent reviewer reports findings and cannot authorize the underlying gate.

**Prerequisite and disposition**
- G0-05 is a hard prerequisite for valid role appointment, independent reviewer mandate and challenge/dispute authority.
- Effective IAM/privileged access, audit logs and external checkpoint records require separately authorized collection from their actual administrators.
- Status: SPECIFIED/MAPPED only; role labels and policy text do not prove separation or operational audit continuity.

### 8. CB-06 — Recovery, hold and disposition continuity

**Minimum evidence artifacts**
- Approved classification, retention schedule, legal/incident hold policy and precedence/release authority.
- Data/object/replica/derivative/export/subprocessor/backup inventory linked to immutable item IDs and versions.
- Backup consistency manifest, source watermark, encryption/key version and custody record.
- Independent restore report that reconciles object inventory, versions, holds, revocations, audit checkpoints and source watermarks.
- Hold propagation receipts for replicas, exports and backups; release authorization with exact scope.
- Disposition plan, pre-disposition hold/inventory check, execution receipt, post-disposition verification and exception list covering all copies.
- Key recovery/rotation and incident containment records where required.

**Authoritative source class**
- Records-retention/legal/privacy authority for retention and hold obligations.
- Evidence/data owner for record ownership and source inventory.
- Backup/recovery operator for execution records.
- Independent restore assessor and independent deletion/disposition reviewer.
- Provider/subprocessor contractual records for externally controlled copies, where relevant.

**Independent verification**
- Reconcile logical object inventory to backup sets, replicas, derivatives, exports and provider copies; verify no active hold is omitted.
- Validate SQLite/WAL-aware or other source-appropriate consistency; restore into an isolated authorized environment and compare item counts, digests, versions, sequence/watermarks and hold/revocation state.
- Verify key recovery separately from backup operator and establish that no single operator can both suppress evidence and certify completeness.
- Before disposition, independently query legal/incident holds and all object relationships; after disposition, verify every in-scope copy and record exceptions. Key destruction alone is not deletion proof.
- Destructive disposition testing requires an exact synthetic-only target, independent approval and its own bounded authorization; AT-10 cannot be inferred from AT-08 or general store access.

**Freshness and retention**
- Retention/hold policy remains current for jurisdiction and record class; actual durations must remain unselected until approved.
- Backup and restore evidence must identify the exact backup generation, source watermark, key version and restore point.
- Restore proof must be refreshed after material schema, encryption, replication, backup, key or provider change.
- Preserve hold, release, backup and disposition events for the required legal/audit period; no deletion while a hold or unresolved challenge applies.

**Failure-domain separation**
- Hold issuer/release authority, backup operator, key custodian, evidence custodian, restore assessor and deletion executor/reviewer must be separate where their powers could defeat one another.
- Backup administrator cannot be sole restore assessor; deletion executor cannot be sole hold verifier.
- Provider-controlled copies need contract and independent evidence beyond a provider self-attestation where assurance requires it.

**Accountable authority boundary**
- Legal/records/privacy authority defines classification-specific retention, hold and release rules.
- Evidence owner defines the object set and source meaning.
- Backup operator executes approved backup/restore.
- Independent assessor validates restore completeness.
- Disposition authority approves exact destruction scope; separate reviewer verifies outcome.

**Prerequisite and disposition**
- Requires G0-05 mandate legitimacy, G0-03/04 classification/jurisdiction, G0-10 retention/hold, G0-11 recovery, G0-08 audit, G0-09 key and G0-14 exit decisions.
- Policy and interface requirements can be specified without a live store; real backup, restore, hold propagation, deletion and provider-copy verification require a selected/authorized environment, separately scoped collection and specific operation authorization.
- Status: SPECIFIED/MAPPED only; no retention period, backup/restore evidence, legal hold, deletion proof or key recovery boundary is established.

### 9. CB-07 — Gate-specific binding and non-escalation

**Minimum evidence artifacts**
- Exact gate authorization record with gate ID, audience/purpose, scope, environment, artifact/configuration, included/excluded operations, validity interval, conditions and authority mandate.
- Evaluation snapshot and independent review linked by immutable IDs/digests.
- Fresh upstream decision/mandate/revocation/evidence status observations and scope-intersection result immediately before action.
- Action request ID, authorization binding, executor identity/mandate, execution start/result receipt and post-action audit/checkpoint.
- Explicit next-gate separation record demonstrating that the current authorization does not grant a different gate.

**Authoritative source class**
- Authority empowered for the exact gate: candidate-evaluation authority for G1; each service/staging authority for D16; separate implementation/install and production-activation authorities.
- Independent revocation/status sources for prerequisite decisions.
- Execution system/SCM/host/edge record for actual action result.
- Independent audit/checkpoint source for action receipt completeness.

**Independent verification**
- Verify authority mandate and exact scope/audience; reject scope expansion and cross-gate substitution.
- Independently resolve all prerequisite snapshots and current status at action time.
- Compare authorized artifact/config/environment with actual executor observation and action receipt.
- Confirm result receipt is independently checkpointed and that downstream authorization is separately issued.
- Reconcile denied/failed actions as well as successful actions; absence of a success event does not prove no attempt occurred unless action-source coverage is complete.

**Freshness and retention**
- Authorization is valid only within its explicit effective interval and action scope; no implicit renewal.
- Pre-action status check must be within a future approved freshness bound and tied to the same action ID.
- Preserve authorization, snapshot, status lookup, execution, denied-attempt and post-action records for the full gate/audit/incident/hold retention period.
- Environment, artifact, service, route, identity, secret, data, test or time-window drift triggers re-authorization.

**Failure-domain separation**
- Gate authority, evaluator/reviewer, execution operator, host/SCM administrator and audit witness require separate powers and records.
- A technical PASS or executor success message cannot self-issue the authorization or independently attest its own completeness.
- G1/AT candidate evaluation, D16 MysticOS staging, implementation/install and production activation must use distinct authorization scopes and audiences.

**Accountable authority boundary**
- G1 evaluator/selection authority controls only bounded evidence-store candidate evaluation.
- AT test authority authorizes only the exact candidate test and fixtures, including separate destructive AT-10.
- D16 authority authorizes only the named MysticOS staging environment and service scope.
- Implementation/install authority and production activation authority remain separate and explicit.
- Independent reviewer verifies evidence and mandate but does not authorize the action.

**Prerequisite and disposition**
- Every gate requires its own valid authority and separately scoped operation/collection authorization where data or system interaction occurs.
- G0-05 is required to establish legitimate organizational roles, but it does not automatically grant G1, D16, implementation or production authority.
- Status: SPECIFIED/MAPPED only; no gate-specific authority, action receipt or operational binding has been created.

### 10. Collection and evaluation authorization boundary

Before collecting external/host/provider/store evidence or performing assurance operations, record a distinct authorization with, at minimum:

- issuing authority and authenticated mandate/delegation;
- purpose and exact decision/gate being supported;
- named source class and source endpoint/system identity, but no secret values;
- authorized collector principal and independent reviewer;
- exact record types/data classes, date range, systems, services and environments;
- approved method/query, rate/impact bounds, read/write/destructive classification and prohibited actions;
- collection window, trusted-time basis, expiry and revocation mechanism;
- storage/custody destination under an already approved governance boundary;
- minimization/redaction/quarantine and incident/hold handling;
- evidence receipt, completeness/watermark expectation, failure behavior and stop conditions;
- retention/deletion obligation and independent audit requirements.

The authorization must be approved before the collection/operation and cannot be retroactively inferred from an audit request or a successful technical action. Collection authorization is not evidence that collection occurred. It does not authorize unrelated sources, broader date ranges, production access, secret retrieval, service lifecycle changes, DNS/router/firewall actions, database/workbook copying or destructive tests.

### 11. G0-05 dependency and what can be advanced without it

**Cannot become independently evidenced or formally accepted before G0-05 is resolved:**
- CB-01 constituting/role/mandate validity itself.
- Appointment and authority of collectors, custodians, evaluators, reviewers, checkpoint custodians, challenge handlers, hold/release authorities and gate approvers.
- Formal G0 policy decisions and any G1 candidate-evaluation mandate.
- Claims of independent role separation or legitimate approval of evidence-store access, key, retention, audit and recovery boundaries.
- Any external/host/store collection that requires a governance-authorized collector and approved custody destination.

**Can be prepared as non-authoritative, read-only design work without claiming closure:**
- Repository-only mapping of existing files, source revisions and already visible policy statements.
- Draft typed schema, canonicalization requirements, dependency tables and synthetic test-vector specifications.
- Candidate-neutral evidence checklists, threat mappings and collection-authorization templates.
- Identification of source classes, role boundaries and missing evidence without querying those sources or assigning roles.
- Static verification of already supplied public repository content under existing read access.

**Requires separate authorization even after G0-05:**
- Querying organizational/legal authority sources; identity directory and privileged-access records; external time/revocation services; host/SCM/NTFS; provider consoles; artifact signing infrastructure; backup/object stores; checkpoint/audit systems; legal-hold or subprocessor records.
- Creating candidate accounts, uploading data, provisioning a store, configuring keys, installing agents or changing ACLs.
- Running AT-01–AT-10, especially destructive AT-10; staging under D16; any MysticOS install/start/stop/recovery or production activation.
- Any source access outside the current repository-read scope, even if technically read-only, unless the applicable collection authorization permits it.

### 12. Qualification decision table

| Bundle | Current level | Evidence needed to advance | Hard prerequisite / blocker |
|---|---|---|---|
| **CB-01 Authority/identity** | SPECIFIED/MAPPED | Independently authenticated constituting instrument, issuer chain, mandate/delegation and identity-binding evidence; privilege separation review. | G0-05 bootstrap; external authority verification collection authorization. |
| **CB-02 Inventory/provenance** | SPECIFIED/MAPPED | Authoritative inventory/watermark, immutable exact objects, capture receipts, independent retrieval/digest verification, retention and restore reference. | Valid collector/custodian mandate and approved destination; source-specific collection authorization. |
| **CB-03 Time/revocation** | SPECIFIED/MAPPED | Independent time attestations, full issuer/delegation inventory, signed revocation sequence/watermark, bounded freshness and action-time query evidence. | G0-05 role authority; time/revocation source decisions and collection authorization. |
| **CB-04 Scope/canonicalization/graph** | SPECIFIED/MAPPED | Approved typed scope/rule/graph versions, independently implemented canonicalizer, independent closure/conformance report. | G0-01/03/05 and gate-specific scope authority; separate test/verification authorization for execution. |
| **CB-05 Audit/reviewer/challenge** | SPECIFIED/MAPPED | Mandated distinct principals, effective privilege/failure-domain evidence, external checkpoints, independent raw-input reconstruction, challenge receipts. | G0-05 role mandates and G0-06/08 governance; separate source collection authorization. |
| **CB-06 Recovery/hold/disposition** | SPECIFIED/MAPPED | Approved retention/hold policy, object/replica inventory, consistent backup, independent restore, hold propagation and deletion completeness evidence. | G0-03/04/05/08/09/10/11/14; environment and operation-specific authorization; AT-10 scope for destructive tests. |
| **CB-07 Gate binding** | SPECIFIED/MAPPED | Gate-specific mandate/authorization, immutable snapshot/review, current pre-action status, exact executor/action receipt and separate downstream approval. | Valid G0-05 governance base plus separate G1, D16, implementation and activation authorities as applicable. |

### 13. Stage 17.8.25.125 disposition

- Defined an evidence qualification ladder from SPECIFIED through MAPPED, COLLECTION-ELIGIBLE, COLLECTED, INTEGRITY-VERIFIED, INDEPENDENTLY-REVIEWED, INDEPENDENTLY-EVIDENCED and OPERATIONALLY-ACCEPTED.
- Specified minimum evidence artifacts, source classes, independent verification, freshness/retention, failure-domain separation and authority boundaries for CB-01–CB-07.
- Confirmed the G0-05 bootstrap is a hard prerequisite for legitimate role appointment, formal governance acceptance, evaluator/reviewer/collector mandates and independent-control claims.
- Distinguished repository-only read-only design work from external/host/provider/store evidence collection and from test, configuration, provisioning or destructive operations.
- Defined a collection/evaluation authorization envelope and prohibited retroactive authorization or treating collection eligibility as proof of collection.
- No source was queried beyond the repository handoff; no authority, identity, jurisdiction, time source, revocation source, store, provider, candidate or trust anchor was selected.
- No evidence was collected or created; no control was implemented or executed; no collection authorization, decision or approval was issued.
- G0-01–G0-14 remain OPEN; G1 remains unevaluated; EP-01–EP-09 remain OPEN; AT-01–AT-10 remain NOT_RUN / BLOCKED_NOT_AUTHORIZED; D16 remains NOT GRANTED.
- Installer-design entry remains **BLOCKED**; implementation/install remains **NOT AUTHORIZED**; production activation remains **BLOCKED**.
- No Machine 2 inspection, source/config/manifest change, test/gate execution, service/SCM/network/data operation, backup/restore or CI activity occurred.

**Stage 17.8.25.125: INDEPENDENT-CONTROL EVIDENCE QUALIFICATION FOR CB-01–CB-07 RECORDED. G0-05 IDENTIFIED AS HARD AUTHORITY BOOTSTRAP PREREQUISITE. REPOSITORY-ONLY DESIGN WORK SEPARATED FROM EXTERNAL COLLECTION AND OPERATIONAL AUTHORIZATION. ALL BUNDLES REMAIN SPECIFIED/MAPPED ONLY. NO EVIDENCE, AUTHORIZATION OR APPROVAL CREATED. NO GATE CLOSED. INSTALLER-DESIGN ENTRY: BLOCKED. IMPLEMENTATION/INSTALL: NOT AUTHORIZED. PRODUCTION ACTIVATION: BLOCKED.**

### Next stage — 17.8.25.126

Perform a bounded **collection-authorization readiness and evidence-source request matrix audit**. Convert the CB-01–CB-07 qualification requirements into source-class request entries with exact purpose, minimum fields, prohibited payload, scope boundary, completeness/watermark expectation, freshness, independent verifier, custody prerequisites and stop conditions. Distinguish requests that cannot be issued before G0-05 from repository-only read-only evidence already available. Do not send requests, query external/host systems, collect evidence, select a store/provider, create authorizations, run tests, grant D16 or implement controls. Read GitHub main only.


## Stage 17.8.25.126 — Collection-authorization readiness and evidence-source request matrix audit

**Scope:** Convert CB-01–CB-07 evidence qualification into source-class request entries. This stage defines future request content, boundaries and stop rules only. No request is sent, no source is queried beyond the current repository handoff, no evidence is collected, and no collection authorization is created.

### 1. Request-entry semantics

Each matrix row below is a **request template**, not an issued request, approval or permission. A request may move to an authorized state only after:
- the issuing authority and its mandate/delegation are independently authenticated;
- G0-05 bootstrap and applicable G0 decisions are valid for the purpose and scope;
- the source owner confirms the lawful/organizational basis and the exact disclosure boundary;
- collector, independent verifier and custody roles are validly appointed and separated;
- an approved evidence custody destination, classification, retention, access, hold, incident and deletion boundary exists;
- a separate collection authorization identifies the source, exact records, date range, method, environment, time window, prohibited operations, stop conditions and audit obligations.

A request template, technical ability to access a source, or repository write permission does not authorize collection. **COLLECTION-ELIGIBLE** is not COLLECTED. A source response is not proof of completeness until coverage and integrity are independently verified.

### 2. Common minimum request envelope

Every future request entry must include:

1. Request ID/version and status (DRAFT_ONLY, BLOCKED_GOVERNANCE, READY_FOR_AUTHORITY_REVIEW, AUTHORIZED, REJECTED, EXPIRED, REVOKED, CLOSED).
2. Purpose and exact gate/control bundle being supported.
3. Requesting authority, authenticated mandate/delegation, source owner and collection authorization reference.
4. Exact source system/record class and responsible source-owner role; no guessed person, address, provider or endpoint.
5. Exact scope: organization/tenant, service/environment, object/record identifiers, date/time range, version, data class and explicit exclusions.
6. Minimum fields and expected artifact shape, including provenance, integrity and completeness metadata.
7. Approved collection method/query, pagination/cursor rules, read/write/destructive classification, rate/impact bound and collection window.
8. Prohibited payload, minimization, redaction, quarantine and handling of unexpected sensitive content.
9. Freshness rule, source watermark/sequence expectation, trusted-time basis and known propagation delay.
10. Independent verifier role boundary and independent verification procedure.
11. Approved custody destination/reference, encryption/key boundary, access log and retention/hold/deletion rule.
12. Stop conditions, failure behavior, escalation route and final receipt/completeness record.

Unspecified required values remain explicit blockers. They must not be filled by collector inference or default configuration.

### 3. Evidence-source request matrix

| ID / source class | CB coverage and purpose | Minimum fields requested | Prohibited payload / hard scope | Completeness, freshness and independent verification | Prerequisite, custody and stop conditions |
|---|---|---|---|---|---|
| **RQ-01 Repository evidence (existing read scope)** | CB-02/04/07. Pin existing repository statements, source/config revisions, manifests, decision registers and document history relevant to EP/D. | Repository full name; exact ref/commit/tree/blob; path; content digest; retrieval time; file version; relevant line/section; retrieval result and limitations. | No secrets, private keys, tokens, local uncommitted data, unrelated files or inference from branch name alone. Scope restricted to already authorized repository read access. | Pin exact commit/tree/blob; re-fetch critical artifacts; reconcile paths/refs and commit ancestry. Current branch contents are not a historical substitute for pinned prior blobs. Refresh after each relevant main change. | Existing repository read access only; no additional collection authority claimed. Stop if access expands beyond granted repository scope, content contains unexpected secrets, ref is unresolved or content integrity cannot be established. Current handoff is the only repository evidence inspected in this stage. |
| **RQ-02 Constituting instrument and issuer authority** | CB-01; establish G0-05 bootstrap and authenticate the issuer's power to constitute the governance function. | Instrument ID/version/digest; issuer identity and superior mandate references; explicit constituting/delegation power; organizational/scope boundary; issue/effective/expiry dates; revocation status; authentication/issuance record; source verification receipt. | No personal identity documents beyond minimum necessary fields; no unrelated personnel records, credentials, signatures' private keys or confidential material outside the authorized instrument. Do not infer authority from GitHub, job title or possession of a key. | Verify authenticity against a source independent of the presenter/repository; follow issuer mandate chain; query revocation at the relevant evaluation time and retain signed response/watermark. Verify exact instrument bytes and effective interval. | **BLOCKED until a pre-existing constituting instrument and valid authority to request/receive it are established.** G0-05 cannot self-authorize. Stop if issuer authority is circular, scope does not include governance constitution, signature is unverifiable, revocation status is unknown or source owner cannot lawfully disclose. |
| **RQ-03 Mandate, delegation and identity binding** | CB-01/03/05/07; establish role-to-principal binding and valid delegation/revocation. | Mandate/delegation IDs and versions; role and decision types; principal stable identifier; scope; issuer/parent mandate; effective/expiry times; delegation depth/constraints; revocation/supersession events; privilege/recovery-role summary; source watermark. | No passwords, authentication factors, session cookies, private/signing keys, full HR/personnel files or unrelated group memberships. Request only scope-relevant identity/entitlement assertions. | Reconcile complete issuer/delegation inventory, pagination and watermark; independently validate source signatures and principal binding; query status at evaluation and pre-action time. Refresh after any role, account, delegation or privilege change and before protected action. | **BLOCKED for formal role appointment/collection until G0-05 is closed.** Requires separately authorized identity/mandate source query and custody boundary. Stop on ambiguous principal mapping, incomplete inventory, unknown revocation, overbroad disclosure or common administrator controlling issuer and verifier. |
| **RQ-04 Trusted time and chronology** | CB-03/05/07; establish time basis, uncertainty and event ordering. | Time authority identity/version; signed attestation; UTC instant and precision; uncertainty bound; sequence/monotonic counter; validity interval; health/exception status; capture receipt and signer chain. | No broad telemetry, user/device tracking or unrelated time-service logs. No reliance on unauthenticated local wall-clock output as trusted time. | Independently validate signature/certificate chain and compare with a separate approved time/checkpoint source; record uncertainty and source freshness. Capture at each evaluation and protected action per future approved policy. | **BLOCKED pending G0-05 role authority, source selection/approval and separate collection authorization.** Stop on invalid signature, rollback/non-monotonic sequence, excessive/unknown uncertainty, source outage or shared unmitigated admin boundary. |
| **RQ-05 Revocation, conflict and status event inventory** | CB-01/03/05/07; prove mandate/decision status and detect revoked, superseded or conflicting records. | Issuer inventory; mandate/decision IDs and versions; event IDs/types; effective and observed times; scope; parent/delegation links; cursor/page completion; source watermark; signature; conflict/supersession references; error/coverage record. | No secret credential material, unrelated governance cases or confidential payloads not required to establish status. Do not request only a single ID if the complete authority population is necessary to prove coverage. | Reconcile all in-scope issuers and descendants; validate pagination, continuity, watermark, offline delegation policy and propagation delay; compare with an independent checkpoint/source. Query at cut-off and before action. | **BLOCKED until G0-05 identifies valid issuer/revocation authorities and collector mandate.** Stop if no completeness watermark, partial issuer coverage, unresolved fork, unknown propagation or issuer controls the only verification path. |
| **RQ-06 Evidence-origin source inventory and source records** | CB-02/04/05; establish completeness, source truth and immutable provenance for evidence items. | Source system ID/version; record ID/version; source-owner role; creation/update times; source sequence; classification; immutable digest/signature; capture/export method; count and cursor/watermark; explicit exclusions/errors. | No live DB/workbook contents, credentials, secret files, tokens, unrelated personal data, unrestricted environment dumps or records outside exact approved decision scope. | Independently enumerate expected source records; reconcile count/range/sequence and omissions; retrieve exact versions and verify digests/signatures through separate read path. Freshness tied to source mutation rate and evaluation cut-off; missing cursor completion is INDETERMINATE. | **BLOCKED until source owner, lawful scope, collector mandate and custody destination are approved.** Stop on unexpected sensitive payload, source mismatch, incomplete export, unexplained sequence gaps, mutable references or inability to preserve exact bytes. |
| **RQ-07 Evidence-object custody, key and integrity administration** | CB-02/05/06; prove immutable retention, object identity, access separation and key custody. | Object/version IDs; content digest; storage-policy/version; retention/hold flag; access/administrator role inventory; key ID/version and custody/recovery role assertions; immutable audit receipts; replica/version references; backup generation. | No raw encryption keys, recovery secrets, credentials, unrelated object names/content or broad admin export. Ask for key metadata and custody evidence, never key values. | Independently retrieve a controlled exact object/version; verify digest and policy, reconcile access/audit records, inspect who can alter objects, retention, keys and logs; corroborate from separate checkpoint/replica. Refresh on policy, key, admin or provider change. | **BLOCKED until G0-05 and G0-06/07/08/09/10/11 governance plus approved custody destination are established.** Stop if one admin can alter bytes and sole verification key/checkpoint, retention is mutable without audit, or source cannot provide immutable version evidence. |
| **RQ-08 Identity directory and effective privilege/access records** | CB-01/05 and EP-03/D03; prove actual principals, memberships, effective rights and administrative recovery paths. | Stable principal/SID; account type/status; service identity binding; relevant group/role membership; ACL/resource identifier and effective rights; inheritance; privileged/admin/recovery roles; observation time/source version; access test result reference where authorized. | No passwords, tokens, private keys, full user profiles, unrelated memberships, personal data outside scope or secrets. No ACL mutation or account creation. | Independently query authoritative identity/ACL source and compare declared model to effective rights; include inherited permissions and emergency/recovery principals; verify source completeness and current status. Host-level access tests require separate authorization and synthetic/non-sensitive resources. | **BLOCKED for formal role/identity approval until G0-05/G0-06 and source collection authorization.** Stop on unknown SID mapping, incomplete inheritance, unexpected broad privilege, production-impacting probe or request requiring a permission change. |
| **RQ-09 Artifact/build/signing provenance** | CB-02/04/07 and EP-05/D05; prove exact artifact/source provenance and signer trust. | Artifact digest/size/type; build ID; source commit/tree; dependency lockfile digest; build provenance; signer/certificate/key ID; trust-anchor version; signature verification result; creation and revocation status; rollback compatibility reference. | No private signing keys, tokens, proprietary source beyond approved scope, unrelated binaries or installation/update action. | Fetch exact artifact through independently controlled source; recompute digest; validate signature and signer chain using a separately governed trust policy; compare reproducible build/provenance where available; verify signer/revocation status at relevant time. | **BLOCKED pending G0-05 mandate for artifact-trust approval and G0-07/09 trust/key governance; exact artifact-source collection separately authorized.** Stop on mutable/latest alias, unsigned artifact, unverifiable signer, revoked trust anchor or digest mismatch. |
| **RQ-10 Independent audit/checkpoint/challenge source** | CB-02/03/05/07 and EP-09/D14; prove event continuity, independent witnessing and challenge visibility. | Checkpoint ID/sequence; prior checkpoint link; event range/watermark; signer/witness identity and mandate; timestamp/time proof; consistency proof; challenge receipt ID/sequence; notification/escalation/disposition references; retention state. | No unrelated audit payloads, secret values, full message content or unredacted sensitive event data. Request required metadata and exact in-scope event records only. | Verify checkpoint signatures and consistency through a second independent witness; compare source event sequence, intake receipts and challenge records; establish query coverage/watermark and detect gaps/forks. Reviewer independently retrieves original inputs. | **BLOCKED pending G0-05 role appointment and G0-08/13 audit/challenge authority, with separate source authorization.** Stop if witness shares store administrator/key, event sequence is truncated, challenge intake is not independently visible or source completeness is unknown. |
| **RQ-11 Classification, retention, legal hold and exit obligations** | CB-06 and G0-03/04/10/14; prove applicable scope, retention, hold, release and exit obligations. | Approved policy/instrument ID/version; jurisdiction/scope; data class; retention trigger/duration; hold issuer/release role; precedence/conflict rules; transfer/subprocessor constraints; export/deletion obligation; policy effective/review dates. | No unrelated case facts, privileged legal advice, personal data or complete contract corpus unless specifically necessary and authorized. No assumed jurisdiction or legal interpretation. | Verify issuer mandate and applicability to exact data class/jurisdiction; reconcile policy version/effective period and subsequent amendments; independent legal/privacy review where required. Provider claims do not replace contract or source evidence. | **BLOCKED pending G0-05 and G0-03/04/10/14 authority decisions plus authorized legal/privacy source access.** Stop on conflicting mandates, unknown jurisdiction, unresolved hold precedence or unverified policy version. |
| **RQ-12 Backup, restore, replica and disposition evidence** | CB-02/06 and G0-08/09/10/11/14; prove recoverability, hold continuity and complete disposition. | Backup ID/generation; source inventory/watermark; object/version count and digest manifest; consistency/quiesce method; WAL/SHM or equivalent handling; key ID/version (no key value); replica/export/subprocessor inventory; restore report; hold state; disposition scope/receipt/exception list. | No live DB/workbook content, secret/key material, production restore, deletion, overwrite or mutation. Only metadata and already authorized synthetic evidence within exact scope. | Independently reconcile backup manifest against source inventory and audit checkpoints; restore to an authorized isolated environment and verify hashes/counts/holds/revocations; inspect every in-scope replica/export; independent disposition review. | **BLOCKED pending G0-05/08/09/10/11/14, approved environment and separate backup/restore/AT-10 authorization.** Stop on WAL inconsistency, unknown object copy, active hold, missing key provenance, production impact or incomplete deletion inventory. |
| **RQ-13 Gate, staging and action execution receipts** | CB-07 and D01–D16; prove exact authorization, actual action scope and non-escalation. | Gate ID/audience; signed decision/mandate; scope digest; environment/artifact/config; operation list/exclusions; validity interval; pre-action revocation/change check; action/request ID; executor identity; start/end/status; denied/failed attempt receipts; post-action checkpoint. | No production operation, install/start/stop/recovery, route exposure, credential values or actions outside a separately approved exact scope. This request template does not authorize staging or deployment. | Independently compare gate authorization with host/SCM/edge execution records; verify source coverage for failed/denied attempts and post-action receipt; fresh status check must be bound to same action ID. | **BLOCKED until the exact gate authority exists.** G1 candidate evaluation, AT tests, D16 staging, implementation/install and production activation require separate mandates and authorizations. Stop on any scope/environment/artifact mismatch or expired/revoked prerequisite. |

### 4. Repository-only evidence already available versus unavailable evidence

**Available under current repository read scope (not newly collected in this stage):**
- The handoff itself, including G0-01–G0-14, EP-01–EP-09, D01–D16, CB-01–CB-07, AS-01–AS-16 and AT-01–AT-10 specifications.
- Existing source-controlled manifests, route inventories, operations design, health contracts, service adapter audit, runbooks and validators previously cited in earlier stages.
- Exact repository commit/blob references can be pinned from GitHub when a specific claim is reviewed.

These repository artifacts support design/specification and bounded source-history assertions only. They do not prove organizational authority, external source truth, current host identity/ACL, provider configuration, actual artifact custody, independent time/revocation, backup/restore, legal holds, challenge channel or deployed audit separation.

**Not available without separate source authorization and collection:**
- Constituting instrument, issuer mandate and organizational identity/appointment records.
- Effective identity directory, privileged access, service SID and host ACL evidence.
- Trusted-time and complete revocation/mandate event sources.
- External evidence source inventories, object-store policies, key custody, checkpoints and audit/challenge feeds.
- Vendor/provider/subprocessor, legal/retention, backup/restore and replica/deletion records.
- Gate authority, staging/SCM execution and action receipts.

No negative claim about the existence of these records is made; they were not queried.

### 5. Request readiness classes and ordering

- **R0 — Repository read only:** RQ-01, within existing repository permissions; exact refs, hashes and scope still required. Does not establish organizational approval.
- **R1 — Governance bootstrap:** RQ-02 first. It remains blocked until an independently valid pre-existing constituting instrument and legitimate request/receipt authority are established.
- **R2 — Role and trust foundation:** RQ-03, RQ-04, RQ-05 and RQ-08 only after G0-05 and applicable G0-06/07/08/09 decisions; each requires separate source authorization and independent verification.
- **R3 — Evidence custody and source qualification:** RQ-06, RQ-07, RQ-09 and RQ-10 after purpose/classification, collector/custodian roles, approved destination, integrity/key/audit boundaries and source-owner authorization are in place.
- **R4 — Retention and recovery:** RQ-11 and RQ-12 after jurisdiction/classification/retention/hold/key/recovery/exit authority decisions and a specifically authorized isolated environment.
- **R5 — Gate/action evidence:** RQ-13 only after the exact G1, AT, D16, implementation or production-activation authority has been separately issued. A request for one gate cannot be reused for another.

This ordering is a prerequisite graph, not permission to initiate R1–R5 automatically when the preceding level is documented. Each request still requires independent mandate validation and a source-specific collection authorization.

### 6. Mandatory stop conditions across all requests

Stop without collecting or expanding scope when any of the following occurs:
- G0-05 constituting instrument or the requester's mandate is missing, disputed, expired, revoked or unverifiable.
- Source owner, lawful basis, jurisdiction, classification or data subject scope is unresolved.
- No approved custody destination, access boundary, retention/hold/deletion rule or incident path exists.
- Collector, verifier, custodian or source administrator roles cannot be separated for the claim being made.
- Request would disclose passwords, tokens, cookies, private/signing keys, raw secret files, unrestricted environment dumps, live DB/workbook content or unrelated personal data.
- Source query lacks complete pagination, cursor, source watermark, inventory or an explainable coverage limitation.
- Timestamp, source version, signature, digest, identity or mandate status cannot be independently verified.
- A source response contradicts another authoritative record or reveals a material challenge, incident or hold; preserve the contradiction and escalate rather than resolving it by inference.
- Operation would mutate a source, alter ACLs/configuration, create an account/store/key, install an agent, run a test, delete data, change network exposure or affect production without its distinct exact authorization.
- Collection exceeds authorized time window, system, record class, date range, method, volume or impact bound.

### 7. Source-request traceability to control bundles

| Bundle | Request entries required | Authorization/verification dependency |
|---|---|---|
| **CB-01 Authority/identity** | RQ-02, RQ-03, RQ-08 | G0-05 first; issuer and identity verification independent of repository/presenter. |
| **CB-02 Inventory/provenance** | RQ-01, RQ-06, RQ-07, RQ-09, RQ-10, RQ-12 | Approved source owner, collector and custody boundary; exact object inventory and watermark. |
| **CB-03 Time/revocation** | RQ-03, RQ-04, RQ-05, RQ-10 | G0-05 issuer authority; independent time and revocation source completeness. |
| **CB-04 Scope/canonicalization/graph** | RQ-01, RQ-06, RQ-09, RQ-13 | Approved scope and graph authority; separate conformance execution authorization. |
| **CB-05 Audit/reviewer/challenge** | RQ-03, RQ-08, RQ-10 | G0-05 mandates; separate identity, checkpoint, reviewer and challenge intake sources. |
| **CB-06 Recovery/hold/disposition** | RQ-07, RQ-10, RQ-11, RQ-12 | G0-03/04/05/08/09/10/11/14; separately authorized restore and destructive operations. |
| **CB-07 Gate binding/non-escalation** | RQ-03, RQ-05, RQ-09, RQ-10, RQ-13 | Distinct authority per gate; current status and exact action receipt. |

### 8. Stage 17.8.25.126 disposition

- Converted CB-01–CB-07 requirements into 13 source-class request templates (RQ-01–RQ-13), each with purpose, minimum fields, prohibited payload, scope, completeness/freshness, independent verification, custody prerequisite and stop conditions.
- Explicitly classified repository-only read access (RQ-01) separately from organizational authority, identity, host, provider, trust, storage, legal, backup/restore and execution sources that have not been queried.
- Made RQ-02 constituting-instrument verification the first hard governance blocker. RQ-03–RQ-13 remain blocked by applicable G0-05, downstream governance and source-specific collection/operation authorization.
- Defined a staged request ordering R0–R5 without granting automatic authorization when a prior stage is documented.
- No request was sent; no external/host/provider/store/legal system was queried; no evidence or authorization was collected or created; no provider, candidate, identity, jurisdiction, store or trust anchor was selected.
- G0-01–G0-14 remain OPEN; G1 remains unevaluated; EP-01–EP-09 remain OPEN; CB-01–CB-07 remain SPECIFIED/MAPPED only; AT-01–AT-10 remain NOT_RUN / BLOCKED_NOT_AUTHORIZED; D16 remains NOT GRANTED.
- Installer-design entry remains **BLOCKED**; implementation/install remains **NOT AUTHORIZED**; production activation remains **BLOCKED**.
- No Machine 2 inspection, source/config/manifest change, test/gate execution, service/SCM/network/data operation, backup/restore or CI activity occurred.

**Stage 17.8.25.126: SOURCE-CLASS COLLECTION REQUEST MATRIX RQ-01–RQ-13 RECORDED. REPOSITORY-ONLY EVIDENCE SEPARATED FROM EXTERNAL/HOST/PROVIDER/CUSTODY COLLECTION. G0-05 IDENTIFIED AS FIRST HARD AUTHORITY BLOCKER; ALL OTHER REQUESTS REQUIRE SEPARATE SOURCE-SCOPED AUTHORIZATION. NO REQUEST SENT, NO EVIDENCE COLLECTED, NO APPROVAL CREATED. NO GATE CLOSED. INSTALLER-DESIGN ENTRY: BLOCKED. IMPLEMENTATION/INSTALL: NOT AUTHORIZED. PRODUCTION ACTIVATION: BLOCKED.**

### Next stage — 17.8.25.127

Perform a bounded **request-matrix completeness, minimization and authorization-conflict audit**. Check RQ-01–RQ-13 for duplicate requests, missing source classes, overbroad fields, prohibited data exposure, conflicting collection/operation powers, unclear completeness assertions and unowned stop/escalation paths. Define a least-data request profile and a request-to-authorization consistency check. Do not send requests, query external/host systems, collect evidence, create authorizations, select a store/provider, run tests or grant D16. Read GitHub main only.


## Stage 17.8.25.127 — Request-matrix completeness, minimization and authorization-conflict audit

**Scope:** Audit RQ-01–RQ-13 for overlap, missing source classes, excessive fields, prohibited data exposure, collection-versus-operation ambiguity, completeness claims and unowned stop/escalation paths. Define a least-data profile and request-to-authorization consistency test. This is a documentation-only audit. No request is sent and no source beyond the current GitHub handoff is queried.

### 1. Matrix audit conclusions

RQ-01–RQ-13 cover repository, constituting authority, identity/mandates, trusted time, revocation, evidence origins, object/key custody, host identity/ACL, artifact provenance, audit/checkpoint/challenge, legal/retention, backup/restore/disposition and gate execution receipts.

The matrix has adequate coverage of the seven CB bundles at a conceptual level, but four gaps prevent calling it a complete source-request inventory:

1. **Topology and edge operational evidence:** RQ-01 contains repository configuration and RQ-13 contains action receipts, but neither separately requests authoritative DNS, address/ingress, edge/proxy, certificate/renewal and network-provider observations for EP-01/EP-06 and D01/D06.
2. **Installed service/runtime and SCM state:** RQ-08 covers identity/ACL and RQ-13 covers action receipts, but no request isolates the actual installed service inventory, executable/configuration identity, process/listener ownership, health contract, dependency ordering and SCM recovery state needed for D02/D15 and staging/activation.
3. **Service-specific external authority/provider assertions:** RQ-03/RQ-09 cover identity and artifact trust generically, but the source evidence for Founder authority, Reality trust anchor/baseline, Zalo provider registration/callback, Council Bridge consumer authorization, Excel Encryption consumer/token policy and Excel CSDL workbook ownership/source classification is not separately scoped. These are conditional branches D07–D12; they must remain absent/unapproved until their own decisions exist.
4. **Authoritative policy/rule/graph publication:** RQ-01 pins repository content, but the matrix does not clearly distinguish repository publication from the mandate-authorized source of policy, acceptance criteria, dependency graph, canonical schema and effective-version history. A pinned Git commit proves repository content, not that an organization authorized it as binding policy.

Add request templates RQ-14–RQ-17 for those missing source classes. They are conditional request definitions only, not new permissions or a decision to include optional services.

### 2. Duplicate/overlap resolution without losing evidence boundaries

Overlapping requests are retained where they prove different propositions. Use shared immutable object IDs and request correlation IDs rather than merging the records:

| Overlap | Shared fields to correlate | Non-overlapping proposition that must remain separate |
|---|---|---|
| **RQ-03 vs RQ-08** | Principal ID, role/mandate ID, observation time, source/watermark, relevant scope. | RQ-03 proves mandate/delegation and authority binding; RQ-08 proves effective directory membership, SID, ACL and privileged access. A valid mandate does not prove effective access, and effective access does not prove authority. |
| **RQ-04 vs RQ-05 vs RQ-10** | Trusted-time reference, event/sequence ID, source watermark, signature and observation time. | RQ-04 proves time-source assertions; RQ-05 proves issuer/mandate revocation state; RQ-10 proves audit/checkpoint/challenge sequence continuity. One source cannot self-certify all three. |
| **RQ-06 vs RQ-07 vs RQ-12** | Evidence/object ID, immutable version, digest, source watermark, custody and backup references. | RQ-06 proves source inventory/origin; RQ-07 proves stored-object custody, access and key metadata; RQ-12 proves backup/restore, hold propagation and disposition of copies. Inventory, custody and recovery are different control claims. |
| **RQ-07 vs RQ-09** | Artifact/object digest, signer/key ID and trust-anchor version. | RQ-07 proves custody and integrity of the stored object; RQ-09 proves build/source provenance and signer authorization. A correctly stored artifact may still be untrusted. |
| **RQ-10 vs RQ-13** | Authorization ID, action/request ID, actor, event/checkpoint ID and time. | RQ-10 proves audit/challenge source continuity; RQ-13 proves an exact gate authorization was bound to an actual execution attempt/result. An action receipt alone does not prove complete audit history. |
| **RQ-11 vs RQ-12** | Data class, jurisdiction, hold ID, object/replica inventory and policy version. | RQ-11 proves governing retention/hold/exit obligations; RQ-12 proves those obligations propagated to concrete backups, replicas, exports and disposition operations. |
| **RQ-01 vs RQ-16** | Exact commit/tree/blob and policy/graph/schema version. | RQ-01 proves what the repository contains; RQ-16 proves that the relevant policy/rule/graph version was properly issued, approved and effective. |

No request should ask for the same raw payload twice merely because two control bundles reference it. A single authorized source artifact may be referenced by several requests, but each request must retain its own claim, scope, reviewer and acceptance result.

### 3. Least-data request profile

Use the following minimization order for every future request:

1. **Decision metadata first:** request stable record IDs, versions, state, scope, effective dates, issuer role, source sequence and digest before requesting any underlying content.
2. **Pseudonymous principal reference:** prefer stable internal principal/SID references and role assertions. Request a person's name or direct identifier only where identity binding cannot otherwise be independently established and the applicable authority approves it.
3. **No secret values:** request key IDs, versions, custody roles, rotation/revocation events and verification results, never private keys, passwords, tokens, cookies, recovery phrases or raw secret files.
4. **No business payload by default:** request metadata, object counts, schema/version, digests and source-side receipts rather than database rows, workbook cells, message bodies, customer records or application content.
5. **Bounded time and source:** exact record classes, date/time window, environment, tenant, service and object IDs; no broad exports, unrestricted logs or full-directory dumps.
6. **Redact by construction:** exclude unrelated fields at the source query where possible. If unexpected sensitive content is returned, stop, quarantine under an already approved process and escalate; do not continue parsing or copy it into the evidence package.
7. **Preserve evidentiary meaning:** redaction must not remove signer identity proof, sequence/watermark, adverse status, scope, time or provenance fields needed to test the claim. Record every redaction rule and its effect.
8. **Separate metadata from payload:** use content digest plus a protected immutable reference when the reviewer does not need the raw payload. Retrieve payload only under a separately justified, authorized request.
9. **Explicit exclusions:** state source classes, fields, date ranges and related systems that are not requested. Silence is not permission to collect them.
10. **Retention minimization:** specify why each field and retained copy is needed, when the purpose expires, and how holds or historical reconstruction override ordinary deletion.

Least-data profile does not mean removing fields necessary to prove completeness. If source completeness requires a sequence, count, cursor or watermark, that metadata is mandatory; if unavailable, record the limitation and fail closed rather than substituting a broad content export.

### 4. Collection and operation authority conflict audit

A single request/authorization must not combine unrelated powers. The following authority dimensions remain distinct:

- **DISCLOSE:** source owner permits release of identified records.
- **COLLECT/READ:** collector may query or export the exact source and scope.
- **CUSTODY/STORE:** custodian may receive and retain the resulting evidence under an approved policy.
- **VERIFY:** independent reviewer may inspect exact evidence and source attestations.
- **TEST:** test authority permits the named test, fixture, candidate, environment and side effects.
- **CONFIGURE/PROVISION:** separate authority for account/store/key/configuration/resource creation or modification.
- **LIFECYCLE:** separate authority for install/start/stop/restart/recover/update/remove or SCM actions.
- **DISPOSE/DELETE:** separate destructive authority with hold/inventory checks and an exact target.
- **STAGE/ACTIVATE:** D16 staging and production activation are distinct decisions.

The authority matrix must state which powers are explicitly granted and which are prohibited. “Read-only collection” does not imply permission to create an account, attach an agent, change a setting, test connectivity against an unapproved endpoint, execute a restore, or alter ACLs. Permission to store evidence does not imply permission to disclose or decrypt source content. A verifier cannot grant its own test access. A gate authority cannot enlarge a source owner's disclosure authority.

### 5. Request-to-authorization consistency check

Before any future request is issued or executed, validate the request envelope against its authorization as a deterministic allowlist check:

| Check | Required equality/subset rule | Fail-closed result |
|---|---|---|
| Issuer/mandate | Authorization issuer and delegation chain must validate for the exact request purpose and operation. | REJECT if absent, expired, revoked, contested or out of mandate. |
| Source identity | Requested source system and owner must be explicitly listed in authorization. | REJECT unlisted or aliased source. |
| Purpose/gate | Request purpose must equal an authorized purpose/gate; no implied secondary purpose. | REJECT purpose drift or cross-gate reuse. |
| Scope | Requested systems, services, tenants, objects, fields, date range and environments must be a subset of the authorized scope; exclusions must remain excluded. | REJECT any expansion, wildcard ambiguity or missing boundary. |
| Data class/payload | Every requested field must be permitted by the classification and minimization policy; prohibited values must be excluded. | REJECT prohibited or unclassified fields; stop/quarantine unexpected returns. |
| Method/side effects | Query method, API, export, rate, resource impact and read/write/destructive behavior must match the authorization. | REJECT method substitution, mutation, unapproved probe or destructive effect. |
| Collector/verifier/custodian | Actual principals and mandates must match their distinct assigned roles and permitted actions. | REJECT role substitution or failed separation-of-duty check. |
| Time/freshness | Current trusted time must fall within the authorization window; status and revocation observations must satisfy the approved freshness bound. | EXPIRE/REJECT when time or revocation status is unknown/stale. |
| Custody/retention | Destination, classification, encryption/access boundary, hold/retention and deletion rules must match an approved custody decision. | REJECT if destination or custody terms are unresolved. |
| Completeness | Query must return required counts/cursors/watermarks or explicitly record an accepted limitation; no unbounded inference from an empty response. | INDETERMINATE if completeness cannot be assessed. |
| Stop/escalation | Each stop reason must map to an authorized role boundary and an available escalation path. | BLOCK before collection if stop authority or escalation recipient is unassigned. |
| Revocation/recheck | Authorization must remain valid at execution start and, for long operations, at defined checkpoints; action receipt links exact request and authorization. | STOP and preserve partial receipt if revoked/expired or status unavailable. |

The decision result must be one of AUTHORIZED_FOR_EXACT_SCOPE, REJECTED, EXPIRED, REVOKED, CONTESTED or INDETERMINATE. A generic approved flag is not sufficient. The check records the exact request version and authorization version and never edits either source record.

### 6. Stop and escalation ownership model

No person or team is assigned by this audit. Before a request can be issued, mandate records must identify role boundaries for:

- **Collector/operator:** immediately pauses the query/operation on a stop condition, preserves a minimal safe receipt and does not widen scope.
- **Source owner:** can refuse disclosure, stop source-side extraction and report source-integrity or completeness concerns.
- **Evidence custodian:** quarantines unexpected payload only under the approved handling process; blocks ingestion if classification/custody is unclear.
- **Security/incident authority:** receives suspected compromise, credential exposure, privilege bypass, tampering or unauthorized access.
- **Privacy/legal/records authority:** resolves personal-data, jurisdiction, legal-hold, disclosure, retention and deletion conflicts.
- **Independent reviewer:** records challenge or evidence-quality objection and requests suspension; cannot self-authorize continuation.
- **Gate/authorization authority:** decides whether the request or downstream action remains authorized and issues any replacement authorization.
- **Escalation/continuity authority:** resolves an unavailable, conflicted or compromised primary role through a separately mandated alternate; it cannot be inferred from operational convenience.

Mandatory rules:
- If a stop condition occurs and the relevant authority is unavailable, the operation remains stopped.
- The collector cannot waive a stop condition, extend scope, or accept residual risk.
- An unresolved conflict between source owner, custodian, security/privacy and gate authority remains BLOCKED until the separately mandated resolver acts.
- Suspected secret disclosure or source compromise triggers containment and incident handling; do not copy the affected payload into the handoff.
- No escalation path may route solely to the person or administrator whose conduct is being challenged.
- If no role is validly appointed under G0-05, the corresponding stop/escalation path is unowned and the request cannot become COLLECTION-ELIGIBLE.

### 7. Additional source classes required to close matrix gaps

The following entries extend the request matrix. They remain templates only and are not authorizations.

| ID / source class | CB / downstream use | Least-data fields | Verification and completeness | Prerequisite / stop condition |
|---|---|---|---|---|
| **RQ-14 Topology, DNS, network edge and certificate operations** | EP-01/06; D01/D06; CB-04/07. | Exact FQDN/zone and record type/value/TTL; authoritative zone/source identity; observed DNS answer and time; edge/tunnel/provider identifier; route/method/upstream config version; certificate fingerprint/issuer/validity/renewal status; proxy peer/header trust metadata; reachability result and test identity. No credentials or full network inventory. | Verify DNS ownership and record provenance from authoritative source; compare resolver observations and TTL; pin edge config/certificate fingerprints; inspect route allowlist and renewal status from separate operator/audit evidence. Negative/positive probes require distinct test authorization and exact endpoint/rate bound. | Requires G0-05, D01/D06 authority and source-owner collection authorization. No DNS/router/firewall/TLS/edge mutation, public probe or route exposure. Stop on ambiguous ownership, unknown topology, expired cert, untrusted proxy or production-impacting method. |
| **RQ-15 Installed service, runtime, SCM and health state** | EP-02/07/08/09; D02/D03/D13/D14/D15; CB-01/03/05/07. | Service ID/name; installed/not-installed state; executable/config digest and path class; service account/SID; start type/dependency/recovery settings; runtime version; process/listener owner; health endpoint contract/result; last lifecycle event and event watermark; observation host/build/time. | Read from authoritative SCM/host inventory and independently compare service config, process tree/listener owner and health contract. Record query coverage and denied/missing services. Any active health probe or process interaction must be separately authorized. | Requires G0-05, source owner and bounded host collection authorization; no install/start/stop/restart/recovery, ACL change, process termination, port change or config mutation. Stop if read method has side effects or scope expands beyond named host/service. |
| **RQ-16 Authoritative policy, rule, schema and dependency-graph publication** | CB-04/07; G0 governance, EP-02/05, all D/AT gate evaluation. | Policy/graph/schema ID/version; issuer mandate reference; approved/effective interval; exact content digest; repository commit/tree/blob if source-controlled; release/signature/checkpoint; supersession/revocation state; publication scope and required consumers. | Verify issuer authority and approval chain independently; compare publication artifact to exact repository bytes; verify release history, signer and revocation status; independently enumerate effective versions and supersession links. GitHub commit alone proves content, not policy approval. | Requires G0-05 and applicable policy/gate authority. Stop if source of authority is ambiguous, publication status is unverified, mutable aliases replace immutable versions or issuer and verifier share an unmitigated administrative boundary. |
| **RQ-17 Service-specific external authority/provider/consumer records** | Conditional D07–D12 and CB-01/03/04/07. | Per-service only: Founder authority/credential-record identifiers and status (no credential values); Reality trust-anchor/fingerprint/baseline/target-allowlist IDs; Zalo app registration status, exact callback/origin and provider verification receipt; Council consumer identity/authorization/trust reference; Excel Encryption token-policy/version and consumer/route scope (no token); Excel CSDL workbook owner, immutable source/version, classification and permitted access mode. | Verify each assertion with the authoritative issuer/provider/source owner and independent mandate/status query; pin exact registration/config/workbook versions and expiry/revocation; compare to service-specific D decision scope. Provider dashboard screenshots alone are not sufficient without source identity/time/completeness. | Conditional only after D07–D12 are separately approved and G0-05/source-specific collection authorization exists. No provider activation, secret retrieval, callback change, token issuance, route exposure, workbook download or service call. If optional service is not approved, its source request remains NOT_APPLICABLE_BY_AUTHORITY rather than silently activated. |

### 8. Revised request matrix disposition and least-data profile by request

- **RQ-01:** repository metadata and pinned source content only; no broad clone/export requirement. Read scope remains the linked repository.
- **RQ-02:** exact constituting instrument and issuer chain only; no general personnel/legal archive.
- **RQ-03:** mandate/delegation and role binding fields; principal identifiers minimized, no authentication factors.
- **RQ-04:** signed time attestation, precision/uncertainty and sequence only; no broad telemetry.
- **RQ-05:** complete in-scope status/revocation event metadata and coverage watermark; no unrelated governance case payload.
- **RQ-06:** source IDs, versions, counts, digests, provenance and cursor; content only when an exact claim cannot be verified from metadata.
- **RQ-07:** object/key metadata, access roles, immutable receipts and policy version; never key material or unrelated object payload.
- **RQ-08:** effective SID/ACL/group/admin assertions for named resources; no full user profile or directory dump.
- **RQ-09:** exact artifact/build/signer provenance; no private signing key or unrelated binary.
- **RQ-10:** checkpoint/event/challenge metadata and exact relevant records; no broad unredacted log export.
- **RQ-11:** applicable policy/contract clauses, scope, retention/hold/exit obligations; no unrelated privileged advice or full case files.
- **RQ-12:** backup/restore/replica/hold manifests and report; no live DB/workbook content or destructive action without separate authority.
- **RQ-13:** exact authorization and execution/denial receipts; no broad production command history.
- **RQ-14:** named topology, edge, DNS and certificate metadata; no network-wide inventory or mutation.
- **RQ-15:** named service/host inventory and runtime/SCM/health metadata; no lifecycle action.
- **RQ-16:** exact approved policy/rule/graph/schema version and issuer chain; no mutable latest alias.
- **RQ-17:** only the approved service-specific authority/provider assertion; no credentials, tokens, secret values or optional-service activation.

### 9. Stage 17.8.25.127 disposition

- Audited RQ-01–RQ-13 overlap and preserved distinct claims for mandate versus effective access; time versus revocation versus audit; source inventory versus object custody versus restore; artifact storage versus build/signer provenance; audit continuity versus action execution; and retention policy versus concrete backup/hold/disposition.
- Identified missing request source classes for topology/DNS/edge/certificates (RQ-14), installed service/runtime/SCM/health state (RQ-15), authoritative policy/rule/schema/graph publication (RQ-16), and conditional service-specific external authority/provider/consumer records (RQ-17).
- Defined a least-data profile emphasizing metadata first, pseudonymous principal identifiers, no secret values, no live DB/workbook/business payload by default, bounded source/time scope, source-side minimization, explicit exclusions and retention minimization.
- Separated DISCLOSE, COLLECT/READ, CUSTODY/STORE, VERIFY, TEST, CONFIGURE/PROVISION, LIFECYCLE, DISPOSE/DELETE, STAGE and ACTIVATE powers. No request can imply another power.
- Defined deterministic request-to-authorization consistency checks across issuer, source, purpose, scope, data class, method/side effects, principals, time, custody, completeness, stop/escalation and revocation.
- Defined stop/escalation role boundaries and the rule that no operation continues when the relevant authority is unavailable or unassigned. No people or organizations were named.
- No request was sent; no source outside the current GitHub handoff was queried; no evidence, authorization, role or approval was created; no store/provider/identity/jurisdiction/trust anchor was selected.
- G0-01–G0-14 remain OPEN; G1 remains unevaluated; EP-01–EP-09 remain OPEN; CB-01–CB-07 remain SPECIFIED/MAPPED only; RQ-01–RQ-17 remain templates, not issued requests; AT-01–AT-10 remain NOT_RUN / BLOCKED_NOT_AUTHORIZED; D16 remains NOT GRANTED.
- Installer-design entry remains **BLOCKED**; implementation/install remains **NOT AUTHORIZED**; production activation remains **BLOCKED**.
- No Machine 2 inspection, source/config/manifest change, test/gate execution, service/SCM/network/data operation, backup/restore or CI activity occurred.

**Stage 17.8.25.127: REQUEST MATRIX AUDITED AND EXTENDED TO RQ-01–RQ-17. DUPLICATE CLAIMS SEPARATED; LEAST-DATA PROFILE AND REQUEST/AUTHORIZATION CONSISTENCY CHECK DEFINED. COLLECTION/OPERATION POWERS KEPT DISTINCT; STOP/ESCALATION AUTHORITY GAPS FAIL CLOSED. NO REQUEST SENT, NO EVIDENCE OR APPROVAL CREATED. NO GATE CLOSED. INSTALLER-DESIGN ENTRY: BLOCKED. IMPLEMENTATION/INSTALL: NOT AUTHORIZED. PRODUCTION ACTIVATION: BLOCKED.**

### Next stage — 17.8.25.128

Perform a bounded **request-to-control and request-to-gate traceability reconciliation** for RQ-01–RQ-17. Verify every request has a specific control claim, authority boundary, package/decision consumer, acceptance criterion, freshness/revocation dependency and stop path; identify requests with no consumer or consumers with no request. Define change-impact behavior when a request, field, source, policy or authorization changes. Do not send requests, query external/host systems, collect evidence, create authorizations, select a store/provider, run tests or grant D16. Read GitHub main only.


## Stage 17.8.25.128 — Request-to-control and request-to-gate traceability reconciliation

**Scope:** Reconcile RQ-01–RQ-17 against CB-01–CB-07, EP-01–EP-09, D01–D16 and the G0/G1, AT, installer-design, implementation/install, D16 staging and production-activation gates. For each request, identify the claim, authority boundary, consumer, acceptance condition, freshness/revocation dependency and stop path. Define change-impact behavior. This is a repository-only design audit; no request is sent and no external source is queried.

### 1. Reconciliation rules

A request is traceable only when all of these links are explicit and versioned:

1. **Claim:** one or more bounded propositions the requested records are intended to establish.
2. **Authority:** who may authorize disclosure, collection, custody, verification, testing or action; these powers remain distinct.
3. **Consumer:** exact CB, EP, D decision or gate criterion that consumes the resulting evidence.
4. **Acceptance:** objective fields, completeness proof, provenance, freshness, independent verification and explicit negative/unknown outcomes.
5. **Validity dependencies:** source revision, policy/rule version, mandate/revocation status, trusted time, scope and relevant configuration.
6. **Stop path:** condition that blocks collection or use, role boundary expected to receive the issue, and escalation dependency. An unappointed role is an unowned stop path and therefore a blocker.

A request may support several consumers, but each consumer retains a distinct acceptance result. Reusing the same source artifact is permitted only by immutable reference and only when its scope, provenance, classification, freshness and retention satisfy each consumer. A request template never grants authority by itself.

### 2. RQ-01–RQ-17 traceability matrix

| Request | Control claim / authority boundary | Consumers and gate use | Minimum acceptance condition | Freshness / revocation dependency | Stop path |
|---|---|---|---|---|---|
| **RQ-01 Repository evidence** | Establish exact repository content and source history. Existing repository read access only; no external collection or organizational approval implied. | CB-02/04/07; EP-02/05/06/07/08/09; D02/D05/D06/D13/D14/D15; supports repository portions of G0 preparation and installer-design entry review. | Exact repository, commit, tree/blob, path, digest and retrieval result; relevant content must be complete and pinned. Branch head alone is not historical proof. | Re-fetch when main changes; preserve the original commit/blob reference. Superseding commits do not alter the historical source. Any policy/approval claim also requires RQ-16. | Stop on unresolved ref, digest mismatch, missing file, unexpected secret or scope expansion beyond repository read. Escalate via repository/security handling; no inferred organizational authority. |
| **RQ-02 Constituting instrument** | Prove that a pre-existing issuer has authority to constitute the governance function and initial role mandates. | CB-01; G0-05 bootstrap; prerequisite to formal G0 closure, legitimate collector/reviewer appointment and downstream authority. | Authenticated exact instrument and digest; issuer identity and superior mandate; explicit constituting power; scope/effective period; independent verification and revocation status. | Validity at each dependent decision; re-query issuer mandate/revocation before relying on a later decision. Preserve superseded/revoked instrument versions. | Hard stop if unavailable, circular, unauthenticated, outside scope or revocation unknown. No self-constitution or inference from GitHub ownership. |
| **RQ-03 Mandate/delegation/identity binding** | Prove who holds each role and the exact authority, scope and period delegated. Does not prove effective OS access. | CB-01/03/05/07; G0-05/G0-06; supports G1, evidence collection, reviews, D decisions, AT authority, D16 and later activation only within mandate. | Complete mandate/delegation graph; issuer chain; role/principal binding; decision types; scope; effective/expiry; revocation/supersession status; complete inventory/watermark. | Current status at evaluation and pre-action; refresh after principal, role, delegation, privilege or issuer changes. | Stop on missing mandate, ambiguous principal, incomplete issuer inventory, unknown revocation or overbroad delegation. G0-05 remains prerequisite. |
| **RQ-04 Trusted time/chronology** | Establish reliable evaluation/action time and uncertainty. Time provider attests time only; it does not validate authority or audit completeness. | CB-03/05/07; snapshot validity; mandate expiry; G0/G1/EP/D/AT gate evaluation; installer, implementation, D16 and production time windows. | Signed attestation, source identity, precision/uncertainty, sequence/monotonicity, validity interval, signature verification and independent corroboration. | Capture at evaluation and action; reject stale status or uncertainty beyond an approved bound. Trust-source/key revocation or compromise invalidates affected time observations. | Stop on rollback, invalid signature, unknown/excessive uncertainty, unavailable source or shared unmitigated time/admin boundary. |
| **RQ-05 Revocation/conflict/status inventory** | Prove mandate and decision status, including revocation, conflict and supersession. Does not prove audit history completeness by itself. | CB-01/03/05/07; G0/G1 decisions; all EP/D/AT and downstream gate snapshots that depend on mandate/decision status. | Full in-scope issuer/delegation inventory; authenticated event sequence; cursor completion and watermark; effective/observed time; scope; parent links; conflicts and errors. | Query at snapshot cut-off and again before protected action; freshness depends on approved propagation bound. New event or incomplete feed invalidates current usability. | Stop if feed is partial, watermark missing, issuer population unknown, fork/conflict unresolved or source controls its only verifier. |
| **RQ-06 Evidence-origin inventory/records** | Prove which source records exist and the origin/version of each requested evidence object. Source owner controls disclosure and meaning. | CB-02/04/05; EP-02/05/08/09; D02/D05/D13/D14; gate input manifests and AT results where candidate evidence is in scope. | Source ID/version; object ID/version; source sequence/count; classification; provenance; digest/signature; cursor/watermark; exclusions/errors; independent inventory reconciliation. | Fresh at defined source cut-off; source mutation, deletion, versioning or ownership change requires new inventory or non-impact assessment. | Stop on unexpected sensitive payload, incomplete cursor, unexplained sequence gaps, mutable reference or absent source-owner/disclosure authority. |
| **RQ-07 Evidence-object custody/key/integrity** | Prove object immutability, storage policy, access boundary and key-custody separation. Does not prove source truth or artifact origin. | CB-02/05/06; G0-07/08/09/10/11/14; evidence-store candidate acceptance and historical snapshot retention. | Exact object/version/digest; storage/retention policy; access/admin roles; key metadata/custody; immutable receipts; replica/backup references; independent retrieval and checkpoint corroboration. | Refresh on key, policy, admin, provider, replica or retention changes; verify holds/revocation before disposition. | Stop if one administrator can change object bytes and sole verification key/checkpoint, retention is mutable without audit, or exact version cannot be retrieved. |
| **RQ-08 Effective identity/ACL/privilege** | Prove actual principal, SID, effective group membership, inheritance and privileged/recovery rights. Does not prove mandate legitimacy. | CB-01/05; EP-03/07; D03/D15; service identity and access prerequisites for D07–D12, implementation and D16. | Named resource and principal; SID; effective rights including inheritance; service identity; admin/recovery roles; source/time; complete scope; independent interpretation or authorized access test. | Refresh on account, group, SID, ACL, path, inheritance, host or recovery-role change and immediately before relevant action. | Stop on unresolved SID mapping, unknown inheritance, unexpected broad privilege, production-impacting probe or missing host collection authorization. |
| **RQ-09 Artifact/build/signing provenance** | Prove exact binary/source/build identity and signer/trust authorization. Does not prove safe runtime behavior or custody after storage. | CB-02/04/07; EP-05; D05; Caddy/WinSW and application artifacts; implementation, D16 and production release evidence. | Exact digest/size; source commit/tree; lockfile/build provenance; signer/certificate/key ID; trust-anchor version; signature and revocation result; rollback compatibility. | Revalidate on artifact, source, dependency, signer, trust-anchor, build pipeline or revocation change. Pin exact digest in every downstream authorization. | Stop on mutable latest alias, unsigned artifact, digest mismatch, unknown/revoked signer or missing artifact-trust authority. |
| **RQ-10 Audit/checkpoint/challenge source** | Prove event continuity, independent witness/checkpoint and challenge intake/disposition. Does not prove every underlying source record exists. | CB-02/03/05/07; EP-09; D14; AT-07; gate snapshot/review/incident and action-receipt reconciliation. | Signed checkpoint chain; event range/watermark; witness mandate; trusted time; consistency proof; challenge receipt sequence; notification/disposition links; retention state. | Current through snapshot/action cut-off; refresh on new events, challenge, checkpoint fork, key rotation or witness change. | Stop when witness shares store admin/key, sequence is truncated, challenge intake is not independently visible or watermark is stale/incomplete. |
| **RQ-11 Classification/retention/legal-hold/exit** | Prove applicable policy obligations for exact data class/jurisdiction. Legal/privacy authority controls interpretation and hold; this request does not itself impose or release a hold. | CB-06; G0-03/04/10/14; EP-08/09; D13/D14 and production recovery/retention/exit acceptance. | Exact approved policy/instrument/version; issuer mandate; data class/jurisdiction/scope; retention trigger/duration; hold/release authority and precedence; transfer/subprocessor/export/deletion terms. | Refresh on policy amendment, jurisdiction/data-class change, new hold, release or contract change. Preserve historical version for decisions made under it. | Stop on unknown jurisdiction, conflicting authority, unverified policy, unresolved hold precedence or missing legal/privacy mandate. |
| **RQ-12 Backup/restore/replica/disposition** | Prove recovery and copy/hold/disposition continuity. Backup operator supplies execution records; independent assessor validates restore. | CB-02/06; G0-08/09/10/11/14; EP-08/09; D13/D14; AT-08 restore rollback, AT-09 hold propagation and AT-10 disposition; production activation. | Exact backup generation/source watermark/object digest inventory; consistency method; key ID/version; complete replica/export list; isolated restore report; hold state; disposition receipts and exceptions. | Tied to exact backup, schema, key, source watermark and restore point; refresh after any material data, key, replication or provider change. Hold status checked at restore/disposition time. | Stop on WAL inconsistency, unknown copy, active/unresolved hold, missing key provenance, production impact or incomplete replica/deletion inventory. AT-10 requires separate destructive authorization. |
| **RQ-13 Gate/action execution receipts** | Prove exact gate authorization was bound to an action and show execution/denial result. Execution record does not authorize itself. | CB-07; G1/AT candidate operations, D16 staging, implementation/install and production activation, each as separate gate audience. | Signed decision/mandate; exact gate/scope/environment/artifact/config; operation and exclusions; validity; pre-action status; action ID/executor; start/end/result; denied attempts; post-action checkpoint. | Recheck authority/revocation immediately before action and at authorized checkpoints; expire on scope/time/config/mandate drift. | Stop on mismatch, expiry, revocation, missing gate authority, absent action receipt or any attempt to reuse a different gate's authorization. |
| **RQ-14 Topology/DNS/edge/certificate** | Prove actual deployment topology and ingress/edge state. Network/source owner controls disclosure and changes; this is read evidence only. | CB-04/07; EP-01/06; D01/D06; installer-design entry and production exposure review. | Authoritative zone/record identity, FQDN/answer/TTL/time, ingress/provider/edge config version, exact routes/upstreams/proxy peers, certificate fingerprint/issuer/validity/renewal and source coverage. | DNS TTL and topology observations refreshed at gate review and after network, edge, certificate or provider change; revocation of cert/trust anchor checked before activation. | Stop on unknown topology/ownership, untrusted proxy, expired/near-expiry certificate without approved renewal evidence, ambiguous route or probe/mutation without separate authorization. |
| **RQ-15 Installed service/runtime/SCM/health** | Prove actual service inventory, binary/config identity, service identity, dependencies, lifecycle/recovery and health contract. Host operator controls source query; no lifecycle power implied. | CB-01/03/05/07; EP-02/03/07/08/09; D02/D03/D13/D14/D15; Windows integration, D16 and production activation evidence. | Exact host/build/time; service ID/state; executable/config digest; SID; start/dependency/recovery settings; runtime; process/listener owner; health contract/result; event watermark and query coverage. | Refresh after reboot, OS/runtime/package, service/config, SID/ACL, port owner, recovery setting or lifecycle event changes. Health observation freshness must be defined by its gate. | Stop if query has side effects, process/listener ownership is ambiguous, source coverage is incomplete or operation would start/stop/recover/change a service. |
| **RQ-16 Authoritative policy/rule/schema/graph publication** | Prove which policy, acceptance criteria, scope schema and dependency graph are binding and effective. Git repository proves content only. | CB-04/07; G0 policy closure; EP-02/05; all D/AT and gate evaluation snapshots; installer-design entry. | Immutable content digest/version; issuer mandate; approval/effective interval; supersession/revocation state; publication signature/checkpoint; consumers and exact repository commit/tree/blob if applicable. | Revalidate policy/graph status at every evaluation and on new publication/revocation; retain prior versions for historical reconstruction. | Stop if issuing authority cannot be verified, policy is only a mutable alias, effective version is ambiguous or issuer/publisher and verifier share an unmitigated boundary. |
| **RQ-17 Service-specific authority/provider/consumer** | Prove only the approved external authority/configuration assertion for an individually approved service; provider attestation does not replace service authority. | CB-01/03/04/07; conditional D07 Founder, D08 Reality, D09 Zalo, D10 Council Bridge, D11 Excel Encryption, D12 Excel CSDL; relevant service-specific staging/activation gates. | Service-specific issuer/source record, exact registration/trust/consumer/workbook version, status, scope, callback/route/target where applicable, expiry/revocation and independent verification. | Refresh on key/trust/provider app/callback/consumer/route/token policy/workbook/source owner change and before use. Optional service remains not applicable unless explicitly authorized. | Stop if service decision is absent, provider/issuer cannot authenticate, secret value is requested, callback/route/token/workbook would be changed or service would be activated. |

### 3. Consumer-to-request reverse coverage

The reverse audit asks whether every control consumer has at least one request capable of supplying its required evidence, not merely a general document reference.

| Consumer / gate | Request coverage | Residual gap / qualification |
|---|---|---|
| **CB-01 Authority and identity** | RQ-02, RQ-03, RQ-08, RQ-16 | Constituting instrument and source-side identity/mandate proof remain unavailable until G0-05 and separate source authorization. |
| **CB-02 Inventory and provenance** | RQ-01, RQ-06, RQ-07, RQ-09, RQ-10, RQ-12 | Complete source inventory, immutable custody, independent retrieval and retention/restore evidence require RQ-06/07/12 sources and approved custody. |
| **CB-03 Trusted time and revocation** | RQ-03, RQ-04, RQ-05, RQ-10, RQ-15 | Actual host/service event-time evidence also requires RQ-15; time/revocation provider and completeness remain unselected. |
| **CB-04 Scope/canonicalization/graph** | RQ-01, RQ-06, RQ-09, RQ-14, RQ-16 | Independent canonicalizer and graph-closure conformance artifact is not a source request alone; it requires a separately approved technical verification activity. |
| **CB-05 Independent audit/reviewer/challenge** | RQ-03, RQ-08, RQ-10, RQ-15 | Effective admin separation and independent challenge intake require real IAM/audit/host evidence, not role descriptions. |
| **CB-06 Recovery/hold/disposition** | RQ-07, RQ-10, RQ-11, RQ-12 | Legal interpretation, complete provider/subprocessor inventory and destructive disposition proof require distinct authority and authorized environment; AT-10 remains blocked. |
| **CB-07 Gate binding/non-escalation** | RQ-03, RQ-05, RQ-09, RQ-10, RQ-13, RQ-14, RQ-15, RQ-16, RQ-17 | RQ-13 proves action receipts only after a valid gate authorization exists; no request creates G1, D16, implementation or production authority. |
| **EP-01 / D01 topology** | RQ-14, RQ-01, RQ-16 | Requires source-owner DNS/edge/certificate evidence and a separate topology decision; no values selected. |
| **EP-02 / D02 service scope/DAG** | RQ-01, RQ-15, RQ-16 | Consumer/dependency inventory needs independent service/consumer source coverage; repository inventory alone may be incomplete. |
| **EP-03 / D03 identity/ACL** | RQ-03, RQ-08, RQ-15 | Mandate, effective access and installed service SID must each be proved; one record cannot substitute for the others. |
| **EP-04 / D04 secrets** | RQ-03, RQ-07, RQ-17 | RQ-17 is conditional for service consumers; a separate protected secret-delivery interface/custody assessment remains required. No secret values are requested. |
| **EP-05 / D05 artifacts** | RQ-01, RQ-07, RQ-09, RQ-16 | Repository source, stored object, signer/build provenance and authorized policy are separate propositions. |
| **EP-06 / D06 routes/edge** | RQ-14, RQ-15, RQ-16 | Requires actual route/upstream configuration plus service listener inventory and policy approval; route tests require separate test authority. |
| **EP-07 / D15 lifecycle** | RQ-08, RQ-10, RQ-14, RQ-15, RQ-16 | SCM/service inventory, lifecycle audit, edge dependencies and approved lifecycle rules need independent sources. Actual reboot/recovery tests remain separate. |
| **EP-08 / D13 data recovery** | RQ-06, RQ-07, RQ-11, RQ-12, RQ-15 | Source inventory, object custody, policy/holds, restore proof and installed data-path/service owner are all required; no live DB/workbook payload by default. |
| **EP-09 / D14 logging** | RQ-10, RQ-11, RQ-12, RQ-15, RQ-16 | Audit/checkpoint source, retention/hold policy, log backup/restore, actual service logging configuration and approved policy version required. |
| **D07–D12 service branches** | RQ-03, RQ-08, RQ-09, RQ-14, RQ-15, RQ-17 as applicable | Conditional and service-specific; no branch is approved by generic request coverage. |
| **G1 candidate evaluation** | RQ-02/03/04/05/06/07/09/10/11/12/16 as applicable | G1 evaluator mandate, candidate-specific source claims, authorized test/account and custody destination still required. G0 does not auto-authorize trial or upload. |
| **AT-01–AT-10** | RQ-05/06/07/08/09/10/11/12/16 as applicable | Request evidence supports test prerequisites/results but cannot replace test plan, fixture/harness/observer authorization or actual test execution. AT-10 has a separate destructive scope. |
| **D16 staging** | RQ-03/05/08/09/10/13/14/15/16/17 as applicable | D16 requires a distinct exact-scope decision, service-specific approvals and implementation/staging evidence; request templates do not grant staging. |
| **Installer-design entry** | RQ-01/14/15/16 plus evidence for EP-01–EP-09 | D01–D06/D15 and D13/D14 design interfaces must close and receive a separate entry review; repository pinning is not approval. |
| **Implementation/install** | RQ-08/09/13/15/16 and relevant EP/D evidence | Requires separate implementation authorization, change/rollback plan, elevated consent and code/test review; no lifecycle operation follows from collection. |
| **Production activation** | RQ-03–RQ-17 as applicable | Requires valid implementation outcome, D07–D15, D16 staging, Windows integration/recovery, route/TLS, logging and backup/restore evidence plus separate activation authority. |

### 4. Requests without a valid consumer and consumer gaps without a request

**No request is completely orphaned**, but several fields are conditional and must not be collected by default:
- RQ-17 applies only to service branches whose D07–D12 decisions explicitly include them.
- RQ-12 disposition fields apply only to an authorized destructive/recovery scope; they do not authorize deletion.
- RQ-13 execution receipts apply only after the exact gate authority has issued an authorization.

**Consumer gaps that remain despite request coverage:**
1. **Independent canonicalizer and graph-closure implementation evidence:** RQ-16 identifies the authoritative schema/graph, but no request alone proves an independent implementation conforms. Requires an explicitly authorized verification activity with synthetic vectors and independent reviewer.
2. **Challenge intake completeness:** RQ-10 asks for receipts and sequence, but no separate independent authority/operational evidence proves every challenge can reach that intake channel. This is a CB-05 governance and source-availability blocker.
3. **Incident detection/response and notification evidence:** G0-13 is referenced through RQ-10/RQ-11, but there is no distinct request for incident ownership, detection source, containment/notification event sequence, escalation and post-incident review. Add RQ-18 below.
4. **Independent source truth for service/provider assertions:** RQ-17 collects issuer/provider records, but a provider-signed statement cannot independently prove provider-side operational truth or source completeness. This is a verification limitation, not solved by adding more provider fields.
5. **Negative/denied attempt inventory:** RQ-13 includes denied/failed attempts, but no request explicitly proves executor-side event-feed completeness across all attempt channels. It must be included in RQ-15/RQ-10 source coverage or a future bounded extension if the source architecture requires separate audit domains.
6. **Caddy-specific health/route denial evidence:** RQ-15 can record health state, including absence, but cannot create the missing Caddy health contract. A source-side design/implementation decision and separately authorized verification remain prerequisites.
7. **Collection destination governance:** RQ-07 describes custody evidence, but no request can establish an approved destination before G0 defines the custody boundary and a separate store-selection/operational decision exists. This is an upstream governance dependency, not a request-field omission.

**RQ-18 — Incident detection, response, notification and escalation source (template only)**
- **Consumer:** G0-13; CB-05/06; EP-09/D14; D15 lifecycle/recovery; affected G0/G1/EP/D/AT/D16/production decisions.
- **Minimum fields:** incident ID/classification; detection/source ID; affected scope/time window; event and containment sequence; incident commander role/mandate; notification/escalation event IDs and times; key/access revocation links; hold/preservation references; decision/approval links; post-incident review outcome; source watermark and immutable digest.
- **Prohibited payload:** passwords, tokens, private keys, raw secret files, unrestricted logs, full personal records, unrelated incident details, live DB/workbook/business payload. Sensitive incident content remains in its separately governed source; request metadata and exact relevant redacted records only.
- **Authority boundary:** incident authority controls incident declaration/containment; legal/privacy authority controls notification/hold obligations; source owner controls disclosure; independent reviewer validates chronology and scope; gate authority decides impact on downstream authorization.
- **Freshness/verification:** complete event sequence and watermark; trusted time; verify notification/containment chronology against independent audit/checkpoint and revocation records; refresh after new incident events or scope amendments.
- **Stop/escalation:** unresolved incident, unavailable incident authority, unverified containment, active hold or suspected evidence compromise blocks affected collection/action. No notification or remediation is executed by this request.
- **Prerequisites:** G0-05, G0-08, G0-10 and G0-13 mandates plus separate source-specific collection authorization. No request is sent.

### 5. Change-impact and invalidation rules

Every request is immutable by version. A modified request creates a new version and explicit supersession link; it does not edit prior requests or the authorizations/evidence already referencing them.

| Change trigger | Immediate impact | Downstream invalidation/review rule |
|---|---|---|
| **Request purpose/gate changes** | New request version and new authority evaluation. | Any authorization for the previous purpose is unusable for the new purpose; reevaluate affected CB, EP, D and gate consumer. |
| **Source identity/owner/endpoint changes** | Source provenance and disclosure boundary change. | Reauthenticate source owner, reauthorize collection, re-establish inventory/watermark and integrity; prior evidence cannot silently qualify the replacement source. |
| **Field added or granularity widened** | Potential new data class/disclosure and minimization impact. | Treat as scope expansion; require classification/privacy review and amended/new authorization before collection. No retroactive coverage. |
| **Field removed or redacted more strongly** | A required acceptance field may disappear. | Recompute criterion coverage; if signer, sequence, scope, time, adverse status or completeness proof is lost, result becomes INDETERMINATE/FAIL for affected consumer. |
| **Field semantics/schema/normalization changes** | Canonical meaning may differ despite same field name. | Pin new schema/serializer, compare semantic mapping, rerun conformance and invalidate dependent scope/digest/evaluation snapshots. |
| **Date range, tenant, service or environment changes** | Collection scope changes. | Require new authorization and source completeness check; partial overlap does not transfer approval to excluded scope. |
| **Query method/API/export changes** | Side effects, pagination or completeness may change. | Reassess read/write classification, rate/impact, cursor/watermark semantics and source-owner permission; stop until authorized. |
| **Source policy, version, revocation or trust anchor changes** | Source result may no longer be authentic/current. | Revalidate source chain and all dependent evidence; unknown status becomes INDETERMINATE. |
| **Authorization narrowed, expired or revoked** | Collection permission ceases for the affected scope/time. | Stop immediately; retain minimal authorized receipt; mark uncollected remainder BLOCKED and dependent conclusions stale/invalid. No later authorization cures prior unauthorized activity. |
| **Custody destination, key, retention or hold changes** | Evidence handling boundary changes. | Suspend ingestion/transfer; requalify custody, access, retention, checkpoint and recovery; do not move objects to an unapproved destination. |
| **Completeness watermark/sequence changes or gap found** | Manifest completeness assertion is challenged. | Reconcile source and intake sequences; affected snapshots/assessments become INDETERMINATE or CONTESTED until independently resolved. |
| **Stop/escalation role or mandate changes** | Stop path may be unowned or misrouted. | Block request execution until alternate role, mandate and independent escalation route are valid. |
| **Policy/acceptance rule/dependency graph changes** | Consumer criteria and downstream closure change. | Pin new effective version; traverse dependency graph; reassess every intersecting request consumer and gate. |
| **New challenge/incident/legal hold** | Evidence may be contested or subject to preservation. | Mark affected scope CONTESTED/ON_HOLD; suspend disposition and dependent gate action until authorized resolution. |

Change impact is scope-sensitive: invalidate only consumers whose scope intersects the changed request/evidence, but if scope cannot be reliably partitioned, invalidate the whole parent scope. Historical evidence and snapshots remain immutable and auditable; current eligibility must be reassessed.

### 6. Request-to-consumer acceptance record

A future reconciliation record for each request/consumer pair must contain:
- request ID/version and consumer ID/version;
- exact control claim and authority boundary;
- referenced evidence IDs/versions and provenance;
- acceptance criteria and criterion-level result;
- source watermark, trusted-time and freshness determination;
- mandate/revocation observations;
- independent verifier and challenge state;
- request/authorization scope intersection and side-effect classification;
- stop/escalation route status;
- decision: ELIGIBLE_FOR_REVIEW, ACCEPTED_FOR_SCOPE, REJECTED, STALE, CONTESTED or INDETERMINATE.

An evidence item may be reused across consumers only when each pair has its own scope and acceptance record. ACCEPTED_FOR_SCOPE is technical/evidentiary acceptance, never a substitute for G0, G1, D16, implementation or production authority.

### 7. Stage 17.8.25.128 disposition

- Reconciled RQ-01–RQ-17 in both directions against CB-01–CB-07, EP-01–EP-09, D01–D16 and G0/G1, AT, installer-design, implementation/install, D16 staging and production activation.
- Defined per-request control claim, authority boundary, consumer, acceptance condition, freshness/revocation dependency and stop path.
- Preserved distinct claims across overlapping requests; no request is fully orphaned, but RQ-17/RQ-12/RQ-13 remain strictly conditional by service, disposition scope and gate authorization.
- Identified consumer gaps for independent canonicalizer/graph-closure verification, challenge intake completeness, incident response/notification evidence, provider/source truth, denied-attempt inventory, Caddy health contract and approved custody destination.
- Added RQ-18 as a template for incident detection, response, notification and escalation evidence under G0-13/CB-05/06/EP-09/D14/D15. It is not an issued request.
- Defined request versioning and change-impact invalidation for purpose, source, fields, schema, scope, method, policy, authorization, custody, watermark, stop roles, challenges and incidents.
- No request was sent; no source outside the current repository handoff was queried; no evidence, reconciliation record, authorization or approval was created; no authority, store, provider, identity, jurisdiction or trust anchor was selected.
- G0-01–G0-14 remain OPEN; G1 remains unevaluated; EP-01–EP-09 remain OPEN; CB-01–CB-07 remain SPECIFIED/MAPPED only; RQ-01–RQ-18 remain templates, not issued requests; AT-01–AT-10 remain NOT_RUN / BLOCKED_NOT_AUTHORIZED; D16 remains NOT GRANTED.
- Installer-design entry remains **BLOCKED**; implementation/install remains **NOT AUTHORIZED**; production activation remains **BLOCKED**.
- No Machine 2 inspection, source/config/manifest change, test/gate execution, service/SCM/network/data operation, backup/restore or CI activity occurred.

**Stage 17.8.25.128: REQUEST-TO-CONTROL/GATE TRACEABILITY RECONCILED FOR RQ-01–RQ-17. CONSUMER GAPS IDENTIFIED; RQ-18 INCIDENT RESPONSE TEMPLATE ADDED. REQUEST VERSION/CHANGE-IMPACT INVALIDATION RULES DEFINED. NO REQUEST OR AUTHORIZATION ISSUED; NO EVIDENCE COLLECTED; NO GATE CLOSED. INSTALLER-DESIGN ENTRY: BLOCKED. IMPLEMENTATION/INSTALL: NOT AUTHORIZED. PRODUCTION ACTIVATION: BLOCKED.**

### Next stage — 17.8.25.129

Perform a bounded **incident-evidence, challenge and legal-hold interaction consistency audit** across RQ-10/RQ-11/RQ-12/RQ-18, G0-08/G0-10/G0-13/G0-14, CB-05/06 and AT-07/09/10. Define event ordering, preservation priority, notification versus disclosure boundaries, hold creation/release authority, challenge/incident conflict handling, backup/replica propagation and disposition blocking. Identify whether a single event or authority can suppress both the audit record and the hold/challenge path. Do not declare, notify or respond to an incident, create or release a hold, send requests, collect evidence, run tests, perform disposition, authorize D16 or implement controls. Read GitHub main only.


## Stage 17.8.25.129 — Incident-evidence, challenge and legal-hold interaction consistency audit

**Scope:** Reconcile RQ-10/RQ-11/RQ-12/RQ-18, G0-08/G0-10/G0-13/G0-14, CB-05/CB-06 and AT-07/AT-09/AT-10. Define event ordering, preservation priority, notification versus disclosure boundaries, hold authority, incident/challenge conflicts, backup/replica propagation and disposition blocks. Identify common authority that could suppress audit and hold/challenge paths. This is a paper-based governance consistency audit; no incident is declared, notified or handled, no hold is created/released, and no data is collected or deleted.

### 1. Core consistency findings

1. **Incident, challenge, audit and legal hold are separate records and authority domains.** One incident record must not replace the challenge record, audit event, legal hold instrument, notification decision or evidence-preservation receipt.
2. **Preservation and notification are parallel workstreams, not a serial dependency.** Preservation of potentially relevant evidence should begin under an already valid preservation authority while the legal/privacy authority independently determines notification duties and content. Notification uncertainty must not silently authorize disclosure or suspend an applicable legal deadline.
3. **A hold is a scoped legal/records instruction, not an ordinary status flag.** Its issuer, legal/records mandate, target records, effective time, scope, precedence, release conditions and audit trail must be authenticated. Custodians can enforce an authorized hold but cannot invent, broaden, release or override it.
4. **An incident does not automatically create a legal hold, and a challenge does not automatically prove misconduct.** Incident preservation, challenge review and legal hold have distinct triggers and decision authorities; each may independently block disposition.
5. **A release instruction is not sufficient if another active hold, incident preservation requirement, unresolved challenge or retention minimum still applies.** Disposition requires the intersection of all applicable constraints to be clear.
6. **No one administrative principal may control the sole audit channel and the sole hold/challenge channel.** If the same principal can suppress both event capture and preservation/hold evidence, the assurance boundary is defeated.
7. **AT-07, AT-09 and AT-10 prove different properties.** Audit continuity does not prove hold propagation; hold propagation does not prove deletion completeness; successful disposition does not prove that the audit history was complete.

### 2. Event model and minimum ordering semantics

The following events must remain separately identifiable and immutably linked where applicable:

| Event | Minimum event content | Authority / producer boundary | Required links |
|---|---|---|---|
| **Incident detected** | Incident ID, detection source, observed time, affected scope, severity/classification proposal, detector/source identity and confidence/limitations. | Detection source records observation; incident authority determines formal incident classification. | Source event IDs, affected evidence/service IDs, initial preservation request if applicable. |
| **Incident declared/classified** | Decision ID, incident authority mandate, classification, scope, effective time, rationale and review/expiry conditions. | Authorized incident authority; not collector or custodian. | Detection event(s), mandate, related challenges, preservation and notification assessments. |
| **Evidence-preservation instruction** | Instruction ID, issuer mandate, exact object/source/time scope, preservation action allowed, expiry/review condition and prohibited operations. | Authorized evidence/incident/records authority under its mandate; custodian only executes. | Incident/challenge IDs, affected evidence inventory, custody receipt and audit event. |
| **Challenge submitted** | Challenge ID, challenger/mandate, target snapshot/decision/evidence version, issue type, scope and submission time. | Independent challenge intake accepts and sequences; challenger need not control target evidence. | Receipt, referenced versions, requested suspension/invalidation and reviewer assignment. |
| **Challenge acknowledged/routed** | Receipt sequence, acknowledgement time, responsible role boundary, routing status and any access restrictions. | Intake/escalation authority independent from evaluator/custodian under review. | Original challenge, notification record, audit checkpoint and target gate status. |
| **Legal/records hold issued** | Hold ID/version, authorized issuer and mandate, legal/records basis reference, exact in-scope objects/classes/time, effective time, precedence, review/release conditions and authenticated instrument. | Separate legal/records hold authority; no self-issued hold by evidence custodian. | Object/source inventory, replicas/derivatives/backups, affected decisions and propagation acknowledgements. |
| **Hold propagated** | Per-destination receipt, object/version set, destination identity, policy state, sequence/time, failures and unresolved copies. | Each custodian/provider records application; independent reviewer reconciles. | Parent hold ID/version, full destination inventory, audit/checkpoint and exception records. |
| **Notification assessed/authorized/sent** | Duty/trigger analysis, authorized decision, recipients/category, minimum necessary fields, legal basis, content version, sender, sent/failed receipt and time. | Legal/privacy/notification authority decides; authorized sender transmits; source owner controls disclosure of its records. | Incident/hold/challenge IDs, approved content digest, recipient scope and delivery receipt. |
| **Backup/restore/replica event** | Generation, source watermark, content/object manifest, consistency method, key ID/version, destination, time, operator and outcome. | Backup operator executes only authorized operation; independent assessor verifies. | Hold state at capture/restore, checkpoint, source inventory, replica/derivative map and restore assessment. |
| **Hold reviewed/amended/released** | Review or release decision ID, issuer mandate, exact changed scope, reason, effective time, unresolved overlapping holds and independent review. | Original or separately mandated hold authority; execution/custodian cannot self-release. | Original hold, propagation receipts, legal/records basis, challenge/incident state and release acknowledgements. |
| **Disposition proposed/executed/verified** | Exact objects/versions/copies, authority, hold-check snapshot, retention check, execution receipt, exceptions, post-action verification and independent reviewer. | Separate disposition authority, executor and independent verifier. | All holds/releases, inventory, backups/replicas/exports, challenges/incidents, source watermark and audit checkpoint. |

**Ordering rules:**
- Preserve both **event time** (when the source says the event occurred) and **observation/receipt time** (when an independent system received it). Never overwrite one with the other.
- Use trusted-time attestations plus monotonic source/checkpoint sequence and explicit causal links. Wall-clock timestamp order alone is insufficient.
- If clocks disagree, sequence is non-monotonic, a source is offline, or an event arrives late, retain the contradiction and classify ordering as INDETERMINATE until independently reconciled.
- Hold effective time, hold issuance time and local propagation time are separate fields. A late-arriving authenticated hold may apply to an earlier effective period according to its valid instrument; do not infer retroactivity without that instrument.
- A challenge may refer to a snapshot that predates its submission. The historic snapshot remains unchanged; current gate usability is marked CHALLENGED/CONTESTED for the intersecting scope until resolved.
- Every state transition is a new event with actor, mandate, previous state, new state, scope, reason, trusted time, source sequence and independent audit reference.

### 3. Preservation priority and parallel workstreams

The required conceptual handling order is:

1. **Detect and record:** preserve the minimal detection receipt, source identity, observed time and scope. Do not copy unnecessary incident payload into the evidence record.
2. **Contain under existing authority:** any containment operation must have an already valid incident/security mandate and exact scope. This audit grants no containment permission.
3. **Preserve candidate evidence:** identify potentially relevant sources/objects and place them under an authorized preservation process. Do not alter, delete, overwrite or normalize source originals. Capture provenance and custody receipts.
4. **Open independent challenge path:** where an evaluation, authority or evidence object is disputed, create a separately sequenced challenge record; do not route only through the evaluator or custodian being challenged.
5. **Assess legal/records hold:** the designated legal/records authority decides whether a hold is required, its basis, scope, effective time and release conditions. Incident status alone is not that decision.
6. **Assess notifications in parallel:** legal/privacy authority independently determines whether notification is required, to whom, by when and what minimum information may be disclosed. Preserve the decision and deadline analysis.
7. **Reconcile all copies and dependencies:** map primary objects, derivatives, exports, replicas, backups, provider/subprocessor copies and checkpoint records; confirm preservation/hold propagation.
8. **Permit disposition only after all blockers clear:** an authorized disposition decision must prove retention expiry/permission, no active or ambiguous hold, no unresolved challenge/incident preservation requirement, complete copy inventory and successful independent review.

This is not permission to delay a legally required notification until preservation work completes. It is also not permission to disclose full evidence because a notification deadline exists. The applicable authority determines the lawful minimum disclosure and deadline; preservation and notification records remain separate.

### 4. Notification versus disclosure boundary

These concepts must not be conflated:

- **Notification decision:** whether a specified recipient must be informed, under which mandate/basis, by what deadline and with what minimum content.
- **Notification execution:** a bounded message sent by an authorized sender; evidence consists of the approved content version and delivery/failure receipt.
- **Evidence disclosure:** release of underlying evidence records or payloads to a recipient. This requires source-owner disclosure authority, classification/legal review and an exact record/field scope.
- **Regulatory/customer/partner communication:** each recipient category may have different authority, content, deadline and approval requirements; one generic incident approval cannot be assumed to cover all.
- **Internal escalation:** notification to a designated role for containment/review; it does not imply permission to share all source payloads or secrets.

Minimum controls:
- Record recipient class, purpose, legal basis/mandate, deadline, approved content digest, minimum fields, redaction and sender authority.
- Keep the notification artifact separate from raw evidence and secret material.
- A notification receipt proves that a message was sent/delivered to the recorded recipient, not that all required recipients were covered or that the legal analysis was correct.
- A source owner's disclosure refusal or a privacy restriction must be escalated to the authorized legal/privacy and gate authority; an incident commander or evidence custodian cannot override it unilaterally.
- If notification authority, deadline or recipient scope is unresolved, mark the decision INDETERMINATE and escalate. Do not invent a legal obligation or silently omit the unresolved issue.

### 5. Hold creation, scope, precedence and release authority

**Creation**
- Only an independently authenticated legal/records authority or another expressly mandated hold issuer may issue a formal hold.
- The hold must name exact record classes, object/source/time scope, relevant derivatives/copies, effective time, basis reference, review trigger and expiry/release criteria.
- A provisional operational preservation action, where lawfully permitted, must be represented separately from a formal legal hold and must identify its own authority and expiry. It cannot be relabeled as a legal hold.
- The custodian may place an authorized hold flag or preservation control into effect but may not determine the legal scope or create authority.

**Precedence**
- If two applicable holds overlap, preserve the union of their in-scope objects until a valid authority resolves the conflict.
- If one hold is broader, longer or issued by a disputed authority, do not choose by timestamp or administrative convenience. Preserve the potentially covered records and mark the conflicting scope CONTESTED.
- An incident preservation instruction, unresolved challenge, minimum retention rule or contractual preservation obligation may independently prevent disposition even when no legal hold is found.
- A release of one hold does not release another hold or terminate independent retention/incident/challenge requirements.

**Amendment/release**
- Only the original hold authority or a separately valid successor/delegate with explicit release power may amend/release within the exact scope.
- Release must be authenticated, versioned, reasoned, time-bounded and independently reviewed; it references the original hold and lists excluded/unreleased portions.
- Propagation of release must be independently acknowledged by every known replica, export, backup, provider/subprocessor and custodian. Missing acknowledgement keeps that copy ON_HOLD/UNKNOWN.
- No automatic expiry or deletion follows from a date field unless the governing instrument explicitly defines that effect and the current status is independently verified.
- A custodian, backup operator, incident responder, evaluator or deletion executor cannot release a hold merely because the originating incident is closed.

### 6. Incident/challenge/hold conflict handling

| Conflict | Required treatment | Fail-closed result |
|---|---|---|
| Incident marked confidential but challenge concerns evidence integrity or authority | Preserve challenge metadata and route it to an independently mandated reviewer; restrict payload access according to classification without suppressing the challenge. | Challenge remains OPEN/CONTESTED; affected gate cannot rely on the challenged snapshot. |
| Incident authority asks to delete records while legal hold may apply | Incident containment and legal/records determination are separate; no disposition until all applicable holds and retention requirements are resolved. | DISPOSITION BLOCKED. |
| Hold issuer and source owner disagree on scope | Preserve the union of potentially covered objects; escalate to a valid conflict resolver; do not let source owner silently narrow a valid hold or let custodian expand it without authority. | Affected scope ON_HOLD/CONTESTED. |
| Challenge asks to preserve a snapshot while incident response restricts access | Preserve immutable version and independent audit metadata; access restriction is separate from preservation. | Retain object; reviewer access only through valid scope/mandate. |
| Hold release arrives while a challenge or incident preservation remains active | Release applies only to the named hold; independent challenge/incident/retention blockers remain. | No disposition until all blockers separately clear. |
| Notification deadline conflicts with evidence confidentiality | Legal/privacy authority determines minimum necessary disclosure and recipients; raw payload stays restricted absent separate disclosure authority. | Notification decision remains time-critical but bounded; disclosure scope is not expanded. |
| Backup/replica is unreachable during hold propagation | Record destination as UNKNOWN/NOT_ACKNOWLEDGED and preserve the parent hold; escalate to owner/provider under valid mandate. | Global completeness not claimed; affected disposition blocked. |
| Two authorities issue contradictory instructions | Preserve both authenticated records and their scope; use only an independently verified conflict resolver with explicit superior/delegated authority. | CONTESTED; no last-write-wins. |
| Challenge alleges the incident/hold authority is itself compromised | Route to an independent alternate mandate path; preserve all records and avoid relying solely on the challenged authority for closure. | Authority status INDETERMINATE; affected actions blocked. |

### 7. Backup, replica and disposition propagation

A hold or preservation requirement must be mapped across the complete evidence-copy graph:

- primary object and immutable versions;
- transformed/redacted derivatives and generated reports;
- exports/downloads and reviewer working copies;
- replicas, caches and synchronized regions;
- backup generations and offline/immutable copies;
- provider/subprocessor support or disaster-recovery copies;
- evidence manifests, audit checkpoints, challenge records and evaluation snapshots that describe the object.

For each destination, retain destination identity, object/version reference, hold/preservation policy version, propagation request/receipt, time/sequence, result and exception. A parent acknowledgement is not proof every child copy is protected.

**Backup**
- Backup must preserve source identity, exact version, content digest, event sequence/watermark, trusted-time reference, hold state and key version/custody metadata.
- A backup taken before a hold or revocation may be stale for current operational recovery; restore must replay/reconcile later hold, revocation and audit events before use or disposition.
- A backup taken after a hold must prove that the hold state and complete source inventory were included.
- WAL/SHM or equivalent transactional consistency must be respected for the source system; a file-copy receipt alone is not a consistency proof.

**Restore**
- Restore into an authorized isolated environment only, with exact backup and key versions.
- Reconcile object IDs/counts/digests, sequence/watermarks, holds/releases, challenges, revocations and checkpoint state against independent current sources.
- Restored records inherit applicable active holds and preservation constraints; restore must never silently clear a hold or treat backup age as legal expiry.
- Restore success is separate from proof of freshness and completeness.

**Disposition**
- Before any deletion, independently enumerate all copies and derivatives, query every relevant hold/challenge/incident/retention source, validate the decision mandate and scope, and preserve the pre-disposition manifest/checkpoint.
- Execute only after a distinct disposition authorization; verify each copy's result and record failures/unknown copies.
- Missing replica/provider acknowledgement, unknown backup coverage, active hold, unresolved challenge or incomplete source inventory blocks a global deletion-complete claim.
- Key destruction may be one cryptographic control but is not by itself proof that every copy, export, cache or plaintext derivative was deleted.
- AT-10 must use a synthetic-only target, exact destructive authorization and independent post-disposition verification; AT-07 or AT-09 success cannot substitute.

### 8. Single-authority suppression and common-mode analysis

A critical common-mode failure exists if one principal or administrative boundary can:
- declare/classify an incident and control all incident event producers;
- modify or suppress the only audit/checkpoint stream;
- control challenge intake, routing or disposition;
- issue and release holds, or modify hold state at the store;
- administer evidence objects, replicas, backups and deletion;
- control the only encryption/recovery key and the only verifier;
- appoint or impersonate the reviewer or conflict resolver.

Under that model, the same authority could suppress the audit record of an event, prevent a challenge from being received, avoid a hold, then certify that no preservation constraint exists. A hash chain or policy document administered by the same principal does not close this path.

Minimum non-substitutable separation:
1. incident declaration/containment authority;
2. legal/records hold creation/release authority;
3. source-owner disclosure authority;
4. evidence custody and backup operator;
5. identity/key administrator;
6. audit/checkpoint witness independent of store administration;
7. challenge intake/escalation authority independent of the challenged actor;
8. disposition executor;
9. independent hold/disposition reviewer;
10. gate authority deciding the effect on downstream authorization.

These are role boundaries, not assigned people. Distinct usernames are insufficient if the same root administrator, credential recovery function, key custodian or provider support path controls them. Failure-domain independence must be evidenced from effective privileges and recovery paths. If this separation is unavailable or unproven, the corresponding assurance claim remains INDETERMINATE and disposition is blocked.

### 9. AT-07 / AT-09 / AT-10 assurance boundary

| Test | Property it can establish if separately authorized and passed | What it does not establish |
|---|---|---|
| **AT-07 Audit continuity** | A defined synthetic event sequence is recorded, checkpointed and independently detected when altered/truncated under the tested boundary. | Does not prove every incident/challenge is submitted, legal holds are valid, all replicas receive holds or deletion is complete. |
| **AT-09 Hold propagation** | A specified synthetic hold is propagated to the enumerated test copies and missing acknowledgements/blocked disposition are detected. | Does not prove the legal authority of a real hold, complete provider/subprocessor inventory outside test scope, audit continuity or disposition completeness. |
| **AT-10 Disposition** | A specifically authorized synthetic target is dispositioned according to the tested scope and independently verified, with exceptions reported. | Does not prove no unenumerated copies exist, a real legal hold was validly released, or global deletion outside the exact test inventory. |

Future assurance prerequisites:
- AT-07: G0-05/06/08, independent event/checkpoint and time sources, synthetic event scope, observer independence and separate test authorization.
- AT-09: AT-07 audit prerequisites plus G0-10 hold authority model, complete synthetic copy graph, propagation receipts and independent hold reviewer.
- AT-10: AT-07/09 prerequisites, exact synthetic-only target, confirmed no real-data linkage, hold/retention clearance and separate destructive authorization with independent pre/post inventory.
- No test can be run merely because its request template or control mapping exists. D16 MysticOS staging remains separate from evidence-store candidate tests.

### 10. Request/control consistency updates

- **RQ-10** remains the source for independent audit/checkpoint/challenge receipts; it must represent intake sequence, source watermark, challenge receipt and reviewer/notification links without absorbing the legal decision itself.
- **RQ-11** remains the source for approved retention/legal-hold/exit instruments, issuer mandate, precedence and release rules; it does not create or release a hold.
- **RQ-12** remains the source for concrete object/replica/backup/restore/propagation/disposition receipts; it cannot establish the legal meaning or authority of a hold by itself.
- **RQ-18** remains the source for incident detection/classification, containment, notification and escalation event references; notification decision and evidence disclosure remain separate.
- **G0-08** governs audit/checkpoint integrity and independent review; **G0-10** governs retention/hold authority and lifecycle; **G0-13** governs incident declaration/response/notification; **G0-14** governs portability/exit and copy/deletion obligations.
- **CB-05** requires independent audit, reviewer and challenge visibility; **CB-06** requires retention, hold, recovery and disposition continuity.
- Shared IDs and references are allowed, but each source claim, authority, acceptance result and scope remain separately versioned. No record is accepted merely because it is linked from another.

### 11. Stage 17.8.25.129 disposition

- Reconciled RQ-10/RQ-11/RQ-12/RQ-18 with G0-08/G0-10/G0-13/G0-14, CB-05/CB-06 and AT-07/AT-09/AT-10.
- Defined independent event records and ordering semantics for detection, incident classification, preservation instruction, challenge intake, hold issue/propagation, notification, backup/restore, hold release and disposition.
- Established separate event time and observation/receipt time; trusted-time and monotonic source/checkpoint sequence are required. Contradictory or incomplete chronology remains INDETERMINATE.
- Separated preservation and notification as parallel workstreams; notification is not evidence disclosure, and neither incident classification nor challenge submission automatically creates a legal hold.
- Defined hold creation, scope, precedence, amendment/release and per-replica acknowledgement requirements. An unresolved hold, challenge, incident-preservation instruction or retention obligation blocks disposition.
- Defined conflict handling and copy-graph propagation across originals, derivatives, exports, replicas, backups, providers/subprocessors, manifests and checkpoints.
- Identified the critical single-authority suppression path and ten non-substitutable role boundaries; role labels without effective privilege/failure-domain evidence do not establish independence.
- Clarified AT-07, AT-09 and AT-10 as distinct assurance properties with separate prerequisites; none has been run or authorized.
- No incident declared, notification sent, hold created/amended/released, evidence collected, backup/restoration performed, object disposed or test executed.
- G0-01–G0-14 remain OPEN; G1 remains unevaluated; EP-01–EP-09 remain OPEN; CB-01–CB-07 remain SPECIFIED/MAPPED only; RQ-01–RQ-18 remain templates, not issued requests; AT-01–AT-10 remain NOT_RUN / BLOCKED_NOT_AUTHORIZED; D16 remains NOT GRANTED.
- Installer-design entry remains **BLOCKED**; implementation/install remains **NOT AUTHORIZED**; production activation remains **BLOCKED**.
- No external/host/provider/legal system was queried; no Machine 2 inspection, source/config/manifest change, service/SCM/network/data operation, backup/restore or CI activity occurred.

**Stage 17.8.25.129: INCIDENT/CHALLENGE/LEGAL-HOLD INTERACTION MODEL RECORDED. EVENT ORDERING, PARALLEL PRESERVATION/NOTIFICATION, HOLD AUTHORITY, COPY PROPAGATION AND DISPOSITION BLOCKERS DEFINED. SINGLE-AUTHORITY SUPPRESSION PATH IDENTIFIED. AT-07/09/10 BOUNDARIES KEPT DISTINCT. NO INCIDENT OR HOLD ACTION, NO EVIDENCE COLLECTION, NO TEST, NO GATE CLOSED. INSTALLER-DESIGN ENTRY: BLOCKED. IMPLEMENTATION/INSTALL: NOT AUTHORIZED. PRODUCTION ACTIVATION: BLOCKED.**

### Next stage — 17.8.25.130

Perform a bounded **hold-scope and copy-inventory completeness model audit**. Define the logical object/copy graph for originals, versions, derivatives, exports, caches, replicas, backup generations, provider/subprocessor copies, snapshots and audit references; specify discovery completeness, unknown-copy handling, hold propagation acknowledgement, restore reconciliation and disposition proof. Identify graph mutation, orphan-copy and unenumerated-subprocessor failure modes. Do not enumerate real copies, query providers, create/release holds, perform backups/restores/deletion, run AT-07/09/10, authorize D16 or implement controls. Read GitHub main only.


## Stage 17.8.25.130 — Hold-scope and copy-inventory completeness model audit

**Scope:** Define a logical object/copy graph for originals, immutable versions, derivatives, exports, caches, replicas, backup generations, provider/subprocessor copies, snapshots and audit references. Specify bounded discovery completeness, unknown-copy handling, hold propagation, restore reconciliation and disposition proof. Identify graph mutation, orphan-copy and unenumerated-subprocessor failures. This is a model audit only: no real copy is enumerated, no provider is queried, no hold is created/released, no backup/restore/deletion is performed, and no AT test or D16 staging is authorized.

### 1. Foundational model: separate content lineage from custody/location

A single generic "copy" relation is insufficient. Maintain two linked but distinct graph views:

- **Content-lineage graph:** which immutable object version was created from, transformed from, redacted from or restored from another version.
- **Custody/location graph:** where each physical/logical representation, replica, cache, export, backup member or provider-controlled copy exists or is believed to exist, who controls it, and which lifecycle/hold actions apply.

A third **reference/dependency relation** records manifests, evaluation snapshots, decision records, audit checkpoints and challenge records that refer to an object without necessarily containing its payload. A reference must not be misclassified as a payload copy, but it may itself require preservation because it proves provenance, review or disposition.

The graph is versioned and event-sourced. Nodes and relationships are never silently overwritten or removed; changes append events with source, actor/mandate, event time, observation time, scope, reason and integrity/checkpoint reference. An object may have many representations and many applicable holds.

### 2. Logical node types and stable identity

| Node type | Required identity and attributes | Purpose / distinction |
|---|---|---|
| **LogicalEvidenceObject** | Stable logical object ID; owner/source authority reference; classification; creation provenance; permitted purpose/scope; retention class. | Represents the evidentiary subject, not a particular file or copy. |
| **ImmutableObjectVersion** | Object ID + version ID; content digest/algorithm; byte length or representation metadata; source sequence; creation event/time; authenticity/provenance; schema/format version. | Identifies exact immutable content. Changed bytes or semantic content require a new version. |
| **Representation** | Representation ID; parent object-version reference; media/serialization/redaction transform; transform version/digest; resulting content digest; operator/authority; time. | Captures an encoding or transformed form without pretending it is the original. |
| **CopyInstance** | Globally stable copy ID; exact object-version/representation ID; copy kind; location/source-system ID; controller/owner role; status; creation/last-observed event; digest or integrity evidence. | A distinct stored, transferred, cached or materialized instance. Unknown location cannot be represented as known merely because a copy ID exists. |
| **DerivativeObject** | New logical object/version ID; exact parent version(s); transform/derivation purpose; transformation code/config digest; redaction map reference; source/target classification; creator authority. | A new evidentiary object derived from one or more parent versions. It has its own retention/hold and identity while retaining lineage. |
| **Export/TransferInstance** | Transfer ID; source copy; recipient/destination identity; exact object/version set; export format/transform; scope; sender/receiver authority; sent/received receipts; expiry/return/deletion obligations. | Records a boundary crossing; a completed send does not prove the recipient has no further copies. |
| **CacheInstance** | Cache ID/location/controller; object/version or representation; cache class; expiry/eviction policy; persistence/backup behavior; invalidation/hold capability; last observation. | Caches may be ephemeral but are not assumed absent or deleted until their control and lifecycle are proven. |
| **ReplicaInstance** | Replica ID; provider/region/account boundary where known; source copy/version; replication mode/lag; sequence/watermark; controller; hold/retention capability; last acknowledgement. | Independently controlled or synchronized copy with its own replication and hold status. |
| **BackupGeneration / BackupMember** | Backup ID/generation; immutable member ID; source inventory/watermark; exact object/version set; consistency/quiesce method; key ID/version; integrity manifest; destination/controller; retention/immutability; restore point. | A backup is a collection/container and each member retains its own object/version lineage. Backup age does not establish present hold state. |
| **ProviderCopy / SubprocessorCopy** | Provider/subprocessor entity reference; service/function; contract/subprocessor schedule reference; logical/physical copy class; source/parent; region/account if disclosed; retention/deletion/hold interface; assurance source and coverage limitations. | Represents provider-controlled or subprocessor-controlled copies, including support, disaster recovery, analytics or service-generated copies. Unknown inventory remains explicit. |
| **EvaluationSnapshot / ManifestReference** | Snapshot/manifest ID/version/digest; exact referenced object versions; evaluation scope; retention/hold state; reference relationship. | Usually a reference to evidence, not a payload copy; preserve it where required for historical reconstruction. |
| **Audit/Challenge/DecisionRecord** | Record ID/version/digest; event sequence; target object/scope references; issuer/mandate; retention/hold state. | A separate record whose existence and linkage may be necessary to prove the object's history, challenge or disposition. |
| **Hold / PreservationInstruction** | Hold ID/version; issuer mandate; basis reference; typed scope; effective/issued/review/release times; precedence/status; target graph query/version; exceptions. | Authority instruction with temporal scope, not an object copy or a store-local flag. |
| **PropagationObligation / Acknowledgement** | Obligation ID; hold/version; destination and target copy set; policy/action; sent/received times; source sequence; result; signer; error/exception. | Records per-destination propagation and receipt; parent acknowledgement is not child-copy proof. |
| **DispositionEvent / Verification** | Event ID; authority/mandate; exact target copy IDs and versions; pre-check manifest; operation/result; post-check proof; exceptions and reviewer. | Records a bounded action and verification; never implies deletion of unenumerated copies. |

Stable IDs must be globally unambiguous within a declared namespace and must not be reused after deletion, expiry or provider migration. Display names, filenames, URLs and provider object keys alone are not durable identity.

### 3. Relationship types and graph constraints

**Content-lineage edges**
- `REPRESENTS`: Representation refers to exact immutable object version.
- `DERIVED_FROM`: derivative version is created from one or more exact parent versions.
- `TRANSFORMED_FROM`: a transformed/redacted representation records the exact source version and transform.
- `RESTORED_FROM`: restored instance/version is materialized from an exact backup generation/member and restore point.
- `SUPERSEDES_VERSION`: a new logical version replaces an earlier version for an explicitly bounded scope; old version remains preserved and referenceable.

**Custody/location edges**
- `STORED_AS`: object version/representation is materialized as a CopyInstance.
- `EXPORTED_TO`: transfer creates or may create recipient-side copy instances.
- `REPLICATED_TO`: source copy/version is reproduced in a replica boundary.
- `CACHED_AT`: a cache may hold the object/representation for a bounded policy interval.
- `INCLUDED_IN_BACKUP`: exact CopyInstance/version is represented by a BackupMember.
- `MATERIALIZED_AT`: restore or extraction created a new copy in a destination boundary.
- `CONTROLLED_BY`: identifies an accountable source/provider/operator boundary; it is not proof that the controller disclosed every copy.

**Reference/authority edges**
- `REFERENCES`: snapshot, manifest, decision, audit or challenge record points to exact object/version/copy.
- `SUBJECT_TO_HOLD`: an exact object/copy/scope intersects a hold version and effective interval.
- `PROPAGATION_REQUIRED_TO` and `ACKNOWLEDGED_BY`: per-destination hold obligations and receipts.
- `DISPOSITION_COVERS`: disposition event includes exact copy/version targets and bounded exclusions.
- `RESTORE_RECONCILED_WITH`: restore result is reconciled with post-backup hold, revocation and audit events.

**Graph invariants**
1. Every edge has a stable ID, type/schema version, source and target IDs/versions, authority/source provenance, event time, observation time and integrity reference.
2. Content-lineage edges such as DERIVED_FROM and TRANSFORMED_FROM must be acyclic. A cycle is a graph integrity error. RESTORED_FROM is a temporal materialization relation and must point to an earlier backup generation/restore point; it must not rewrite the original lineage.
3. Custody/location edges may form legitimate distribution relationships, but every path must terminate in known controlled destinations or explicit UNKNOWN/UNACKNOWLEDGED nodes. A graph with an unexplained endpoint is not complete.
4. One object version may have many copy instances; one backup may contain many members; one hold may intersect many objects/copies; one copy may be subject to multiple overlapping holds.
5. Hold scope is evaluated against immutable object/version and copy relationships at the applicable effective time, not only against a current filename or location.
6. A missing parent, unknown owner, unresolved destination or dangling reference is an orphan/unknown edge, not a reason to silently drop the node.
7. Graph snapshots are immutable and versioned. New copies, transfers, transformations, restore operations, provider discoveries or relationship corrections create new graph versions and change events.
8. Deletion or expiry changes the copy lifecycle status but does not erase identity, lineage, hold, disposition or audit references required for reconstruction.

### 4. Discovery completeness: prove a bounded universe, not an absolute negative

No graph can prove "no other copy exists" merely by listing known storage locations. Completeness must be expressed as a bounded claim for a declared source universe, time cut-off, object scope and set of discovery methods.

**Required discovery domains**
- Original/source systems and their version/history stores.
- Application-generated derivatives, reports, redacted outputs and temporary files.
- Ingestion/quarantine areas, processing workspaces and reviewer working copies.
- Download/export/transfer endpoints and recipient-side delivery records.
- Primary stores, replicas, caches, search/index layers and synchronized regions.
- Backup generations, snapshots, offline/immutable vaults and disaster-recovery environments.
- Provider-managed support, telemetry, diagnostics, abuse/security review and service recovery copies where applicable and contractually disclosed.
- Subprocessors and onward processors, including regional/contracted copy boundaries.
- Audit/checkpoint/challenge/decision/snapshot references and any payload-bearing logs.
- Retired, migrated, restored, archived or decommissioned systems whose copies may persist.

**Completeness evidence for each discovery domain**
- Authoritative owner/controller inventory and its scope/version.
- Query method, exact source and date cut-off, cursor/pagination completion, count and monotonic watermark/sequence.
- Known copy-generation/transfer/replication events reconciled against discovered instances.
- Contract/configuration/subprocessor disclosure and copy/deletion interfaces where provider-controlled.
- Independent verifier's source coverage assessment, known blind spots and failure-domain analysis.
- Negative search results with scope, query semantics, source availability and completeness limitation; empty result is not absence proof.
- Cross-domain reconciliation: source object counts/digests to derivatives, exports, replicas, backup members, restored copies and provider/subprocessor disclosures.

The result is **COMPLETE_FOR_DECLARED_UNIVERSE_AND_CUTOFF** only when each mandatory domain has an authoritative source, adequate discovery coverage, integrity evidence and independent review. This label is not an absolute proof that hidden or undisclosed copies do not exist. Any out-of-scope or undisclosed processing path must remain a documented limitation.

### 5. Unknown, inaccessible, orphan and unenumerated copies

Use distinct statuses:
- **KNOWN_PRESENT:** exact copy instance and controller/location verified.
- **KNOWN_ABSENT_FOR_SCOPE:** authoritative source proves the copy is absent for a declared scope and cut-off with complete coverage.
- **UNKNOWN:** existence/location/owner cannot be established.
- **UNREACHABLE:** destination exists or is contractually expected but cannot be queried/acknowledged.
- **ORPHANED:** copy or reference exists without a resolvable parent, owner, source or lineage.
- **DISCLOSED_BUT_UNVERIFIED:** provider/source claims a copy class, but independent inventory or custody proof is missing.
- **OUT_OF_SCOPE:** excluded by an explicit authorized boundary; cannot be treated as deleted or harmless if a hold/obligation may apply.
- **DISPOSITION_PENDING / DISPOSITION_FAILED:** action has not completed or verification failed.
- **DISPOSITION_VERIFIED_FOR_SCOPE:** exact enumerated target copies are independently verified disposed; this is not global deletion completeness unless inventory scope is complete.

Mandatory treatment:
- UNKNOWN, UNREACHABLE, ORPHANED or DISCLOSED_BUT_UNVERIFIED copies intersecting a hold remain **HOLD_STATUS_UNKNOWN/ON_HOLD** until resolved. Do not release or delete their parent object on the assumption the copy is absent.
- A copy with missing parent/lineage is quarantined from acceptance and disposition; preserve the orphan record and investigate through an authorized path.
- A provider that does not enumerate support/DR/subprocessor copies creates an explicit coverage gap; its signed general assurance statement does not convert the copy inventory to complete.
- A destination excluded from the current collection scope remains an unresolved boundary, not a KNOWN_ABSENT result.
- If the graph cannot establish whether a copy contains held material, the affected object/scope remains blocked from disposition. Use data minimization and separate disclosure authority when resolving the uncertainty.

### 6. Hold-scope evaluation and propagation algorithm

A future implementation/reviewer would follow this logical sequence:

1. **Pin the hold:** authenticate hold ID/version, issuer mandate, effective interval, record classes, source/object predicates, exclusions, jurisdiction and scope digest.
2. **Pin the graph snapshot:** select a complete graph version with declared cut-off, domain inventory, watermarks, query limitations and independent verification.
3. **Resolve scope intersection:** evaluate each LogicalEvidenceObject, immutable version, representation and CopyInstance against the hold's typed predicate and effective interval.
4. **Expand through lineage and custody:** traverse required derivatives, exports, replicas, caches, backup members, provider/subprocessor copies and relevant references. Distinguish payload copies from reference-only nodes but preserve each as required.
5. **Create per-destination obligations:** one obligation per destination/controller and exact object/version set. Grouping is allowed only when destination, controller, policy and acknowledgement semantics are identical.
6. **Record dispatch and acknowledgement separately:** sent, received, applied and independently verified are distinct states. A response that merely received the request does not prove the hold was applied to all target copies.
7. **Reconcile failures and unknowns:** any unreachable, undisclosed, orphaned, unsupported or unacknowledged copy remains UNKNOWN/ON_HOLD and appears in the exception set.
8. **Independently review closure:** compare obligations to the complete destination graph and verify no target was omitted; record exact scope, watermark and limitations.

**Propagation states:** NOT_REQUIRED_WITH_EVIDENCE, REQUIRED, DISPATCHED, RECEIVED, APPLIED, VERIFIED, FAILED, UNREACHABLE, UNKNOWN, CONTESTED. Only VERIFIED satisfies the propagation requirement for that exact destination/scope. NOT_REQUIRED_WITH_EVIDENCE requires an independently verifiable reason; it is not a default.

### 7. Backup and restore reconciliation

A backup is a point-in-time graph projection, not the current copy universe.

**Backup manifest minimum**
- Backup generation ID, source graph version/cut-off and source watermarks.
- Exact object-version, representation and CopyInstance membership.
- Content digests, consistency/quiesce method and source transaction sequence.
- Hold/challenge/incident/retention state captured at backup time.
- Key ID/version and independent custody/recovery references, never raw key values.
- Destination/controller, immutability/retention policy and backup completion/exception receipts.

**Restore reconciliation**
1. Authenticate the exact backup generation and its immutable manifest.
2. Restore only within a separately authorized isolated environment and operation scope.
3. Reconstruct the historical graph from the backup manifest; preserve original IDs and identify newly materialized restore copies with new CopyInstance IDs.
4. Replay/reconcile hold creation, amendment/release, challenge, incident, revocation, retention and audit events after the backup cut-off from independent authoritative sources.
5. Compare source and restored inventories by object IDs, versions, digests, copy relationships, sequence/watermarks and known exceptions.
6. Confirm that active holds and preservation constraints are applied to restored copies; restore must not reset a hold or turn an expired backup date into permission to delete.
7. Record missing events, absent source coverage, key mismatch, graph fork, digest mismatch and partial restore explicitly; unresolved discrepancies yield INDETERMINATE.
8. Obtain independent reviewer confirmation before the restored graph can be used for disposition or gate evidence.

Backup success, restore success and current hold completeness are three different claims. None implies the other.

### 8. Disposition proof and global-completeness boundary

Disposition is a per-copy action with a separate global completeness assertion.

**Per-copy disposition proof**
- Authorized disposition decision and issuer mandate.
- Exact object/version/copy IDs and graph version.
- Pre-action scope and copy inventory digest.
- Current hold, challenge, incident-preservation, retention and revocation checks.
- Exact operation and executor identity/mandate.
- Source/destination execution receipt, trusted time and sequence.
- Post-action independent verification appropriate to copy type (deletion, expiry, cryptographic erasure, recipient confirmation or other approved method).
- Residuals: inaccessible copies, provider/subprocessor exceptions, caches awaiting expiry, immutable backup generations and legal/technical restrictions.
- Independent review and audit checkpoint.

**Global disposition-completeness claim** may be made only when:
- The declared discovery universe is approved and each mandatory domain has verified coverage.
- Every graph leaf/copy has a verified disposition state or a valid documented retention/hold exception.
- Every export/recipient and provider/subprocessor boundary has a complete inventory and applicable acknowledgement or independently justified non-applicability.
- Every backup generation, cache and restore branch is represented; expired/immutable copies have evidence of expiry/retention handling rather than omission.
- No active/ambiguous hold, unresolved challenge, incident preservation or minimum retention rule blocks deletion.
- All event sequences and checkpoints reconcile through the disposition cut-off.
- An independent reviewer verifies both per-copy outcomes and graph completeness.

If any domain is unknown or a child copy lacks acknowledgement, only a bounded result such as **DISPOSITION_VERIFIED_FOR_ENUMERATED_COPIES** may be recorded. Do not claim global deletion complete. Key destruction alone is not copy inventory or deletion proof.

### 9. Graph mutation, orphan and subprocessor threat cases

| Threat | Preconditions / failure | Detection and reconciliation evidence | Fail-closed consequence |
|---|---|---|---|
| **Copy created after graph cut-off** | Export, cache, backup, replica or derivative is created after inventory snapshot but before hold/disposition. | Compare source event watermark and transfer/transform/backup sequences with graph cut-off; refresh graph and hold propagation before action. | Graph snapshot STALE; affected disposition blocked. |
| **Unregistered transformation** | Parser/redaction/report job creates derivative without a lineage event. | Reconcile job/run receipts, object creation sequences, storage inventories and output manifests; compare input/output counts/digests. | ORPHANED derivative; preserve and investigate; no completeness claim. |
| **Export recipient not enumerated** | A delivery endpoint or recipient creates onward copies not disclosed in sender inventory. | Reconcile transfer receipts with recipient acknowledgement, onward-transfer terms and recipient copy inventory. | Destination UNKNOWN/UNREACHABLE; parent scope remains held; global disposition blocked. |
| **Cache or temporary workspace omitted** | Cache, worker scratch, retry queue or reviewer download persists outside primary store. | Compare application/worker/cache config and actual storage inventory, expiry/eviction receipts and backup inclusion. | Unknown copy remains ON_HOLD/UNKNOWN until independently resolved. |
| **Replica lag/fork** | Replica misses events or diverges from primary sequence. | Compare replication watermark, object digest/version and checkpoint consistency; identify lag and branch divergence. | Replica UNVERIFIED; hold propagation not closed; restore/disposition blocked. |
| **Backup generation omitted** | Offline/immutable or disaster-recovery generation is absent from inventory. | Reconcile backup catalog, schedule/execution receipts, retention records, key metadata and provider DR disclosures. | Copy universe incomplete; no global deletion claim. |
| **Provider/subprocessor opacity** | Provider contract or support path does not disclose all copy classes, subprocessors or backup expiry. | Contract/subprocessor schedule, provider copy inventory, audit evidence and independently verified deletion/hold interface; enumerate unknown clauses. | DISCLOSED_BUT_UNVERIFIED/UNKNOWN; affected object remains blocked from global disposition. |
| **Orphaned copy/reference** | Copy node has no parent, owner or source event; reference points to missing object version. | Verify stable IDs/digests against source inventory, event sequence and transfer/restore receipts; retain orphan link and exception. | No silent garbage collection; preserve until authorized resolution. |
| **Graph edge tampering** | Relationship is added/removed or scope altered without event/checkpoint. | Compare immutable graph versions, edge IDs, signatures, independent checkpoints and source event receipts. | Graph integrity invalid; all dependent hold/restore/disposition conclusions INDETERMINATE. |
| **Hold propagation race** | Copy is created after propagation traversal but before acknowledgement/closure. | Recheck graph/source watermarks at close; require a bounded quiescence or continuous-event barrier defined by future policy. | Propagation cannot be marked VERIFIED until no in-scope unprocessed event remains. |
| **Restore branch loses later hold** | Backup predates hold; restored system replays only data, not later hold events. | Reconcile post-backup authoritative hold/revocation/challenge event stream and checkpoint watermark. | Restored copy HOLD_STATUS_UNKNOWN; no disposition or gate use. |
| **Subprocessor/contract transition** | Provider changes subprocessors, regions, support flows or retention after prior inventory. | Compare dated contract/subprocessor versions and provider change notices with graph domain inventory and source watermark. | RQ-11/RQ-12 and graph assessment STALE; re-inventory and reauthorize. |

### 10. Non-substitutable acceptance bundles for copy completeness

- **CG-01 Identity and lineage:** stable object/version/copy IDs + authenticated creation/transform/transfer/restore events + acyclic content lineage + immutable digests.
- **CG-02 Destination universe:** approved source/destination domain inventory + provider/subprocessor disclosure + complete cursors/watermarks + explicit out-of-scope/unknown list.
- **CG-03 Hold mapping:** authenticated hold instrument + typed scope/effective time + graph snapshot version + per-destination obligations and acknowledgements.
- **CG-04 Event freshness:** trusted time + monotonic source sequence + graph cut-off + late-event reconciliation + pre-action recheck.
- **CG-05 Backup/restore continuity:** immutable backup manifest + exact key metadata/custody + isolated restore evidence + post-backup hold/challenge/revocation replay + independent comparison.
- **CG-06 Disposition completeness:** complete declared universe + every copy/leaf state + active-hold/retention/challenge checks + per-copy deletion/expiry receipt + independent post-action verification.
- **CG-07 Independent oversight:** separate source owners, custodian, provider/admin, hold authority, checkpoint witness, disposition executor and reviewer; externally corroborated checkpoints and challenge visibility.

A pass in CG-01 cannot replace CG-02; a complete destination list cannot prove CG-03 propagation; CG-03 cannot replace CG-05 restore reconciliation; and per-copy CG-06 cannot establish global completeness without CG-02 and CG-07. All applicable bundles are mandatory for the corresponding claim.

### 11. Scope, authority and test boundaries

- **G0-08** governs audit/checkpoint integrity; **G0-10** governs retention/hold/disposition authority; **G0-11** backup/recovery; **G0-14** portability/exit and provider-copy obligations.
- **G0-05** remains prerequisite for legitimate hold, custodian, provider-review, checkpoint and disposition role mandates.
- **RQ-10** supplies audit/checkpoint/challenge source requests; **RQ-11** supplies retention/hold/contract instruments; **RQ-12** supplies concrete copy/backup/restore/replica/disposition evidence; **RQ-18** supplies incident and preservation event references.
- **CB-05** requires independent audit/reviewer/challenge; **CB-06** requires copy, hold, recovery and disposition continuity.
- **AT-07** can test a synthetic audit stream; **AT-09** can test hold propagation across an enumerated synthetic copy graph; **AT-10** can test disposition for an exact synthetic target. None proves an unenumerated real-world copy universe or grants D16.
- Actual provider inventory, real copy enumeration, legal hold, backup/restore, or deletion requires separately authenticated authority and source-/operation-specific authorization. None is permitted by this stage.

### 12. Stage 17.8.25.130 disposition

- Defined separate content-lineage, custody/location and reference/dependency graph views, with typed nodes/edges and immutable mutation history.
- Specified stable identity for logical objects, immutable versions, representations, derivatives, copy instances, exports, caches, replicas, backup members, provider/subprocessor copies, snapshots, audit/challenge references, holds, propagation obligations and disposition events.
- Defined bounded discovery completeness across source systems, workspaces, exports, caches, replicas, backup generations, provider/subprocessor paths and reference records. Absolute absence of hidden copies is not claimed.
- Established UNKNOWN, UNREACHABLE, ORPHANED, DISCLOSED_BUT_UNVERIFIED and other copy states; unresolved copies intersecting a hold remain HOLD_STATUS_UNKNOWN/ON_HOLD and block global disposition.
- Defined per-destination hold propagation and acknowledgement states, backup manifest requirements, post-backup hold/revocation replay during restore and per-copy versus global disposition proof.
- Identified graph mutation, post-cutoff copy creation, unregistered derivatives, export recipient, cache/workspace, replica fork, backup omission, provider opacity, orphan, edge tampering, propagation race, restore branch and subprocessor-transition failures.
- Defined seven non-substitutable copy-completeness bundles CG-01–CG-07.
- No real object/copy graph was enumerated; no provider or subprocessor was queried; no hold was created/released; no backup, restore, deletion or test occurred; no store/provider/identity/jurisdiction was selected.
- G0-01–G0-14 remain OPEN; G1 remains unevaluated; EP-01–EP-09 remain OPEN; CB-01–CB-07 remain SPECIFIED/MAPPED only; RQ-01–RQ-18 remain templates, not issued requests; AT-01–AT-10 remain NOT_RUN / BLOCKED_NOT_AUTHORIZED; D16 remains NOT GRANTED.
- Installer-design entry remains **BLOCKED**; implementation/install remains **NOT AUTHORIZED**; production activation remains **BLOCKED**.
- No external/host/provider/legal system was queried; no Machine 2 inspection, source/config/manifest change, service/SCM/network/data operation, backup/restore, disposition or CI activity occurred.

**Stage 17.8.25.130: HOLD-SCOPE AND COPY-INVENTORY GRAPH MODEL RECORDED. CONTENT LINEAGE SEPARATED FROM CUSTODY/LOCATION AND REFERENCE GRAPHS. UNKNOWN/ORPHAN/UNREACHABLE COPIES BLOCK GLOBAL DISPOSITION. HOLD PROPAGATION, BACKUP/RESTORE RECONCILIATION AND PER-COPY/GLOBAL DISPOSITION PROOF DEFINED. SEVEN NON-SUBSTITUTABLE COPY-COMPLETENESS BUNDLES CG-01–CG-07 RECORDED. NO REAL COPIES ENUMERATED; NO HOLD/BACKUP/RESTORE/DELETE/TEST. NO GATE CLOSED. INSTALLER-DESIGN ENTRY: BLOCKED. IMPLEMENTATION/INSTALL: NOT AUTHORIZED. PRODUCTION ACTIVATION: BLOCKED.**

### Next stage — 17.8.25.131

Perform a bounded **copy-graph schema integrity and temporal consistency audit**. Check node/edge identity, lineage acyclicity, custody-location reachability, temporal hold-scope evaluation, late-arriving events, backup/restore branch semantics, duplicate/aliased copies, tombstone retention and graph-version migration. Define invariants and synthetic-only conformance cases, including expected INDETERMINATE behavior. Do not create a schema/store, enumerate real copies, query providers, create/release holds, perform backup/restore/deletion, run tests, authorize D16 or implement controls. Read GitHub main only.
