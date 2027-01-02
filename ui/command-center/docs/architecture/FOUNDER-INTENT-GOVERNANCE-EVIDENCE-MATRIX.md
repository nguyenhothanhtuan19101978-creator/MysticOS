# Founder Intent Governance Boundary Evidence Matrix

- Status: **Observational resolver implemented; local governance audit PASS; RB-01 Founder decision producers and remaining UI contracts cross-checked; review remains open**
- Owner: Founder
- Source of intent: `FOUNDER-INTENT.md`
- Scope: RB-01 through RB-07
- Branch: `main`

## 1. Purpose

This matrix defines how the Technical Map shall assess Founder Intent governance boundaries independently from A.2 Architecture Evidence.

It is an observational evidence contract. It does not activate Founder Intent, grant authority, provision security controls, change runtime behavior, or treat documentation/search matches as proof of enforcement.

## 2. Evidence states

| State | Meaning | Minimum condition |
|---|---|---|
| UNKNOWN | No adequate candidate evidence is established | Missing, unavailable, or unbounded evidence |
| FOUND | A relevant source or control candidate exists | Candidate located; semantics or enforcement path not yet traced |
| TRACEABLE | The boundary is linked to its actual enforcement path and relevant tests | Source-to-decision path and test references are inspectable; limitations are explicit |
| VERIFIED | The exact boundary criterion is satisfied for a declared scope | Current source baseline, positive and negative tests, and runtime/configuration evidence where applicable establish the criterion |

A file name, class name, comment, policy statement, successful build, or generic keyword match cannot independently produce TRACEABLE or VERIFIED.

Coverage mapping:
- VERIFIED -> COVERED
- FOUND or TRACEABLE -> REVIEW_REQUIRED
- UNKNOWN -> GAP

Governance states do not change A.2 Architecture states.

## 3. Boundary evidence matrix

### RB-01 — Founder Authority

**Intent:** No Founder Intent activation, final governance decision, or exercise of Founder-reserved authority without explicit Founder approval.

Candidate sources discovered:
- `src/core/founder/authority/AuthorityGuard.ts`
- `src/core/founder/authority/FounderCommandAuthorization.ts`
- `src/core/founder/command/FounderCommandExecutionAuthorizationGate.ts`
- `src/core/founder/evolution/FounderEvolutionGovernanceGate.ts`
- `src/core/founder/assistance/FounderAssistanceDecisionHandoff.ts`
- Additional adjacent governance/command candidates discovered during read-only expansion:
  - `src/core/founder/bridge/FounderCommandExecutionGate.ts`
  - `src/core/founder/bridge/FounderCommandBridge.ts`
  - `src/core/founder/awareness/FounderAwarenessGovernanceBoundary.ts`
  - `src/core/founder/constitution/FounderConstitutionalRuntimeBoundary.ts`
  - `src/core/founder/emergency/EmergencyAuthorityGuard.ts`
  - `src/core/founder/emergency/FounderEmergencyGovernanceBoundary.ts`
  - `src/core/founder/executor/FounderExecutorAuditGovernanceGuard.ts`
  - `src/core/founder/command/FounderCommandAuthorizationEngine.ts`
  - `src/core/founder/command/FounderCommandExecutionGateway.ts`
  - `src/core/founder/tests/FounderCommandFullIntegrationTest.ts`
  - `src/core/founder/tests/FounderEvolutionFullIntegrationTest.ts`

Observed limitations:
- Existing guards validate identity, permission presence, issuer identity, route identity, or an authority label.
- These checks do not, by themselves, establish a Founder approval bound to the exact action, scope, immutable change set, policy version, and decision context.
- A handoff marked `WAITING_FOR_FOUNDER` is evidence of a review handoff, not evidence of approval.

Required proof:
1. Identify every path that activates Intent or makes a Founder-reserved decision.
2. Trace an authenticated Founder approval record to the exact action and scope.
3. Demonstrate fail-closed behavior for missing, invalid, expired, replayed, or scope-mismatched approval.
4. Verify no alternate execution path bypasses the approval gate.
5. Keep activation and governance decisions disabled absent the approval.

Initial disposition: **FOUND — REVIEW_REQUIRED**. No claim of enforcement completeness.

#### RB-01 preliminary source trace (read-only; baseline 2027-01-01)

Inspected source at the current `main` baseline:

| Source | Observed behavior | RB-01 implication |
|---|---|---|
| `src/core/founder/authority/AuthorityGuard.ts` | Accepts when `founder.verified` is true and `permission.level` is non-empty. | Identity/permission presence is not an explicit approval record bound to an action and scope. |
| `src/core/founder/authority/FounderCommandAuthorization.ts` | Calls `AuthorityGuard.verify`, then compares `command.issuedBy` with `founder.id`. | Issuer identity matching does not establish approval of the specific action. |
| `src/core/founder/command/FounderCommandExecutionAuthorizationGate.ts` | Checks command/route ID equality and accepts either `STRATEGIC` or `OPERATIONAL` authority level. | No explicit Founder approval object or approval-scope validation is present in this gate. |
| `src/core/founder/command/FounderCommandAuthorizationEngine.ts` | Accepts a command when its `authority` string equals `FOUNDER`. | A caller-supplied authority label is not proof of a Founder decision. |
| `src/core/founder/command/FounderCommandExecutionGateway.ts` | Calls the authorization engine and returns `executed: true` when accepted. | The observed gateway path inherits the label-only authorization result. |
| `src/core/founder/evolution/FounderEvolutionGovernanceGate.ts` | Accepts when `direction.authority` equals `FOUNDER`. | Authority label validation is not explicit approval provenance. |
| `src/core/founder/assistance/FounderAssistanceDecisionHandoff.ts` | Creates a package with status `WAITING_FOR_FOUNDER`. | This is a review handoff, not an approval or execution authorization. |
| `src/core/founder/bridge/FounderCommandExecutionGate.ts` | Delegates to `FounderCommandAuthorization.authorize`. | Inherits identity/permission/issuer checks; no separate action-bound approval. |
| `src/core/founder/bridge/FounderCommandBridge.ts` | Checks only that command ID is non-empty before forwarding. | Forwarding is not an approval decision. |
| `src/core/founder/awareness/FounderAwarenessGovernanceBoundary.ts` | Accepts when context authority equals the literal `FOUNDER`. | Authority label validation is not approval provenance. |
| `src/core/founder/constitution/FounderConstitutionalRuntimeBoundary.ts` | Accepts when `founderAuthority` and `constitutionValidated` booleans are true. | Boolean context flags do not identify a Founder approval record or bind it to the request. |
| `src/core/founder/emergency/EmergencyAuthorityGuard.ts` | Accepts when `command.issuedBy` is non-empty. | Non-empty issuer is not authenticated Founder approval. |
| `src/core/founder/emergency/FounderEmergencyGovernanceBoundary.ts` | Accepts a fixed set of strategy labels. | Strategy allowlisting does not prove approval by the Founder. |
| `src/core/founder/executor/FounderExecutorAuditGovernanceGuard.ts` | Requires command ID and executor ID. | Audit-record completeness is not a pre-execution approval gate. |

The inspected integration harnesses `FounderCommandFullIntegrationTest.ts` and `FounderEvolutionFullIntegrationTest.ts` exercise successful paths. They do not, in the inspected code, demonstrate rejection of missing, expired, replayed, or scope-mismatched Founder approval.

**Trace boundary:** this is a preliminary source-level observation, not a complete repository-wide call-graph audit. No direct negative-test suite proving the required approval semantics has yet been identified. The current evidence therefore remains **FOUND**, not TRACEABLE or VERIFIED.

The expansion also identified separate command, awareness, constitutional, emergency, and executor surfaces. Their inspected guards validate IDs, non-empty issuer fields, literal authority labels, strategy allowlists, or boolean context flags. These are adjacent candidates, not proof that each is reachable from a production entry point. GitHub code search and the inspected source-map artifacts are discovery aids, not a complete call graph. No conclusion is made that all callers or bypasses have been found.

The two inspected integration harnesses use positive acceptance paths. They are not, by themselves, evidence of a negative authorization test suite. Do not populate the registry or promote RB-01 on the basis of this inspection alone.

#### RB-01 caller and test-path expansion (read-only; baseline 00cb4de8c)

Direct caller references found in source and harness files:

| Entry / caller | Observed path | Evidence classification |
|---|---|---|
| `FounderRuntimeCommandGateway.execute` | Calls `FounderCommandExecutionGate.check` -> `FounderCommandAuthorization.authorize` -> `AuthorityGuard.verify`; on allow, adapts the command and calls the runtime dispatcher. | Concrete in-repository command-to-dispatch path. Authorization remains verified-identity + non-empty permission + issuer-ID equality; no action-bound approval record is passed. |
| `FounderCommandFullIntegrationTest.run` | Instantiates `FounderCommandAuthorizationEngine` and `FounderCommandExecutionGateway`; submits a command whose authority is the literal `FOUNDER`; records a positive execution result. | Manually invokable integration harness; positive path only. It is not evidence of production entry-point reachability or negative enforcement. |
| `FounderEvolutionFullIntegrationTest.run` | Generates a direction from an intent carrying `authority: FOUNDER`, then evaluates it through `FounderEvolutionGovernanceGate`. | Manually invokable positive harness; no approval artifact or negative approval cases. |
| `FounderConstitutionalRuntimeIntegrationTest.run` and `FounderConstitutionalRuntimeGovernanceFullLifecycleTest.run` | Supply `founderAuthority: true` and `constitutionValidated: true` directly to the runtime boundary; append a positive ledger event. | Positive harnesses using caller-supplied booleans; no authenticated approval evidence or negative approval cases. |
| `FounderAwarenessFullIntegrationTest.run` | Builds decision context from awareness output and passes it to `FounderAwarenessGovernanceBoundary.validate`. | Positive harness; authority originates as a generated literal, not an approval record. |
| `FounderEmergencyProtectionIntegrationTest.run` | Supplies `authority: FOUNDER` to `FounderEmergencyAuthorityKernel.validate`, then passes generated strategy to `FounderEmergencyGovernanceBoundary.evaluate`. | Positive harness; kernel accepts the literal authority label. It does not call `EmergencyAuthorityGuard.verify`. |
| `FounderCommandExecutionLifecycleAdapter` | Imports `FounderCommandExecutionGateway` only as a result type and records a completion receipt. | Post-execution lifecycle adapter, not an authorization caller. |

Search and source inspection did **not** identify a direct source caller for `FounderCommandExecutionAuthorizationGate.authorize`, `EmergencyAuthorityGuard.verify`, or `FounderRuntimeCommandGateway.execute` beyond their definitions / adjacent code references. Search results are not a whole-program call graph, so absence from these results is **unresolved**, not proof of dead code or unreachable entry points.

Test-quality finding:
- The inspected `*FullIntegrationTest` / `*IntegrationTest` classes expose a `run()` method and perform inline checks; the inspected files do not import a test framework or declare framework test cases.
- The located command, evolution, constitutional, awareness, and emergency harnesses demonstrate positive acceptance only.
- No negative cases were found in the inspected harnesses for absent / invalid / expired / replayed / scope-mismatched approvals, forged authority labels, or bypass attempts.
- The emergency path has an additional inconsistency: the integration harness exercises `FounderEmergencyAuthorityKernel`, which trusts `request.authority === "FOUNDER"`; the separate `EmergencyAuthorityGuard` checks only non-empty `issuedBy` and was not observed on that harness path.

Path inventory status:
- **Concrete path observed:** `FounderRuntimeCommandGateway -> FounderCommandExecutionGate -> FounderCommandAuthorization -> AuthorityGuard -> runtime adapter/contract/dispatcher`.
- **Harness-only paths observed:** command engine/gateway, evolution gate, constitutional runtime boundary, awareness boundary, emergency kernel/governance boundary.
- **Unresolved:** production callers for the standalone authorization gate, emergency issuer guard, emergency governance routes, direct gateway entry points, Founder Intent activation, administrative/recovery routes, and all indirect/dynamic imports or dependency-injection registrations.
- **Approval semantics absent from inspected paths:** no approval artifact bound to action + scope/change set + Founder identity + policy revision + expiry + replay state was observed.

Disposition remains **FOUND — REVIEW_REQUIRED**. This expansion improves path visibility but does not establish complete call-graph coverage, test coverage, or enforcement. Do not promote RB-01 to TRACEABLE until unresolved entry points and executable negative-test coverage are closed.

#### RB-01 activation, governance, emergency and recovery expansion (read-only; baseline a33ab80d)

This pass inspected adjacent state-transition, emergency, UI-intent, and recovery contracts. The following distinctions are material:

| Source | Observed behavior | RB-01 implication / reachability |
|---|---|---|
| `src/core/founder/governance/FounderGovernanceStateMachine.ts` | `transition` sets `allowed` directly from caller-supplied `request.founderApproved`; no approval artifact, identity binding, action scope, or expiry is evaluated. | Boolean approval input is not proof of explicit authenticated Founder approval. No direct production caller was located in the inspected/search results. |
| `src/core/founder/governance/FounderGovernanceTransitionValidationEngine.ts` | Requires `founderApproved` plus a transition rule; emergency context permits a transition to `EMERGENCY`, otherwise any distinct state is accepted. | A caller-controlled boolean is the approval signal. No action-bound approval or policy revision is checked. No direct caller or dedicated framework test was located. |
| `src/core/founder/emergency/FounderEmergencyProtectionGateway.ts` | Returns allowed when `request.authority === "FOUNDER"` and `request.emergencyApproved` are true. | Both values are request fields, not authenticated evidence. |
| `src/core/founder/emergency/FounderEmergencyProtectionFullLifecycleTest.ts` | Supplies `emergencyApproved: true` and `authority: "FOUNDER"`, then forwards the gateway result and further true/literal context into enforcement. | Positive harness demonstrates the caller-supplied acceptance path; it does not prove that a Founder actually approved the operation. |
| `src/core/founder/emergency/FounderEmergencyAuthorityKernel.ts` | Sets `approved` from `request.authority === "FOUNDER"`. | Authority-label equality is treated as approval. The inspected emergency integration harness supplies that label directly. |
| `src/core/founder/emergency/FounderEmergencyProtectionKernel.ts` | Has `private readonly founderAuthority = true`; `activate` therefore passes its authority availability check and returns an approved protection mode for every request reaching it. | Hard-coded authority availability is not Founder authentication or approval. No direct caller of this kernel was located; do not infer production reachability. |
| `src/core/founder/emergency/FounderEmergencyProtectionTrigger.ts` and `MysticOSEmergencyProtectionStateManager.ts` | Trigger accepts only a reason and creates a `PROTECTION_ACTIVE` context with literal `FOUNDER`; state manager copies the supplied state and also writes `activatedBy: "FOUNDER"`. | The pair contains no approval validation at these methods. No direct trigger-to-manager caller was located in the inspected source/search results. |
| `src/core/founder/master/FounderMasterControlPlaneCoordinator.ts` | Sets governance status to `STABLE` when caller input `founderConfirmed` is true; its lifecycle harness supplies true. | Confirmation boolean is not linked to a Founder decision record. Harness-only path identified. |
| `src/core/founder/runtime/FounderRuntimeAuthorityGateway.ts` | Grants `allowed` directly from `context.founderAuthorityActive`; runtime lifecycle harness supplies true and literal Founder context. | Caller-supplied runtime authority flag is not itself authenticated approval. |
| `src/core/founder/kernel/FounderSovereigntyAuthorityValidationEngine.ts` and `FounderSovereigntyCommandKernel.ts` | Validation trusts `founderIdentityConfirmed && sovereigntyTokenValid`; command kernel trusts `founderAuthorized`. The lifecycle harness supplies the two booleans and passes the result onward. | The chain is boolean propagation, not cryptographic/token verification in the inspected classes. Harness-only evidence. |
| `src/core/founder/shell/FounderIntentBridge.ts` | Converts an intent string into a command with `type: "REQUEST"`, issuer ID and `authorityLevel: "STRATEGIC"`. | Intent-to-command translation is not an approval or activation decision. No direct caller was located. |

**UI intent is a separate concept from governance activation:**
- `src/ui/founder/intent/FounderIntentContract.ts` defines `OBSERVE`, `GUIDE`, `ACTIVATE`, and `PROTECT` as UI intent types.
- The initialized `MYSTICOS_FOUNDER_INTENT` is `OBSERVE` with `enabled: true`; `FounderIntentAdapter.createFounderIntent` creates `GUIDE`. These flags describe UI intent state, not the governance Founder Intent status recorded in `FOUNDER-INTENT.md`.
- `FounderIntentInteractionLayer` maps `OPEN_FOUNDER` to a Temple interaction command `OPEN`. Its Vitest test asserts the interaction surface reaches state `ACTIVE`. This is UI interaction activation, not Founder Intent governance approval or activation.
- `FounderActivationSurface` only invokes an optional UI callback on click. No approval gate is implemented in this surface.
- No dedicated governance activation entry point, authenticated approval artifact, or direct source caller of the governance transition classes was established in this pass. This is an unresolved search boundary, not proof that no such path exists elsewhere.

**Administrative / recovery boundary:**
- `src/core/founder/governance/FounderPrivilegeRecoveryContract.ts` explicitly describes a declarative contract with no privilege mutation and no authorization execution. It defines request/decision data only.
- `src/core/governance/founder/sovereign/FounderRecovery.ts` is a data interface (`recoveryId`, `backupReference`, `createdAt`, `active`), not a recovery workflow.
- No concrete administrative or privilege-restoration execution path, or direct caller that applies a recovery decision, was located in this source/search pass. Recovery entry points remain unresolved.

**Test execution evidence:**
- `package.json` defines `"test": "vitest run"`; `vitest.config.ts` supplies the test configuration without a custom include list.
- The current `src/core/founder/tests` directory listing contains 19 files, with names such as `FounderCommandFullIntegrationTest.ts` and `FounderEmergencyProtectionFullLifecycleTest.ts`; no `*.test.ts` or `*.spec.ts` file is present in that directory.
- The inspected core lifecycle/integration classes expose `run()` methods and inline checks, not Vitest `describe/it` cases. They do not match Vitest's default test filename convention and no test-file importer was identified in the search performed.
- The separately located `src/ui/founder/interaction/intent/tests/FounderIntentInteractionLayer.test.ts` is a framework test using Vitest `describe/it/expect`, but it tests the UI interaction state described above, not governance authorization.
- Therefore, these core lifecycle classes are recorded as manually invokable harnesses, not verified automated negative-test coverage. This classification does not exclude an external/manual invocation mechanism not found here.

**Updated disposition:** RB-01 remains **FOUND — REVIEW_REQUIRED**. The new candidates expose additional boolean/literal authority acceptance patterns, but direct production reachability is unresolved for most of them. No positive harness, caller-provided boolean, UI ACTIVE state, or audit ledger entry is accepted as proof of explicit Founder approval.

#### RB-01 SPA composition root and executable command-bus test trace (read-only; baseline d9ca7c0c)

The application entry and composition path were inspected to distinguish repository presence from an instantiated and invoked runtime path:

| Source | Observed path | Evidence classification |
|---|---|---|
| `src/main.tsx` | Dynamically imports `MysticOSApplicationBootstrap`, awaits it, and only then renders `App`. | Concrete SPA application startup entry. |
| `src/composition/MysticOSApplicationBootstrap.ts` | Calls `startFounderCommandBinding()` during bootstrap. It does not assign or otherwise retain the returned value. It does not import or invoke `FounderRuntimeBootstrap.initialize()`. | Concrete startup call to the binding factory; no decision is submitted by this call. |
| `src/core/founder/runtime/startFounderCommandBinding.ts` | Returns `new FounderExperienceCommandBinding()` once, guarded by a module-local `activated` flag. | Constructs and returns a binding instance; the caller currently discards it. |
| `src/core/founder/experience/runtime/FounderExperienceCommandBinding.ts` | Exposes `bind(decision)`, which forwards the supplied decision to `FounderRuntimeCommandIntegration.process`. | The class provides a binding method, but no invocation of `bind` was found in the inspected source search. |
| `src/core/founder/runtime/FounderRuntimeBootstrap.ts` | Its `initialize` method starts `FounderExecutorBootstrap`, Council, and MysticEye awareness. | No repository source caller for `FounderRuntimeBootstrap.initialize` was found. The SPA composition root does not call it. |
| `src/core/founder/runtime/FounderRuntimeCommandGateway.ts` | Exposes a separate static `execute` path through `FounderCommandExecutionGate` and a command dispatcher. | No direct source caller was found in the repository search; do not classify it as an active SPA path solely because the class exists. |

The SPA root therefore proves that the binding factory is called, but not that a Founder decision reaches the binding or runtime through that root. The returned binding is not retained, and no call to its `bind` method was located. This is an observed wiring gap in the inspected composition path; dynamic or external invocation remains outside the search boundary.

**Executable Vitest evidence for the separate integration module:**
- `src/core/founder/integration/__tests__/FounderRuntimeCommandIntegration.test.ts` is a Vitest test file. Its positive case passes an already-accepted decision object directly to `FounderRuntimeCommandIntegration.process`. Its negative case passes `accepted: false` and expects the translator to throw `Founder command rejected`.
- The negative case verifies that the integration layer refuses a decision already marked rejected. It does **not** prove that the decision's `accepted` value came from authenticated Founder approval, nor that a forged `accepted: true` decision is rejected.
- `src/core/founder/integration/__tests__/FounderRuntimeCommandBusIntegration.test.ts` is a Vitest test file. It constructs `FounderSovereigntyCommandKernel` with `founderAuthorized: true`, passes the resulting decision to the integration, and verifies runtime command registration.
- That bus test validates a downstream accepted-command path, but supplies the authorization boolean itself. It does not test false/missing/forged approval, authenticated identity, scope binding, expiry, replay, or bypass rejection.
- The files are correctly named for Vitest discovery and import `describe/it/expect`. This source inspection establishes that automated test cases are defined; no test execution log was collected in this pass, so no PASS result is claimed.
- The `src/composition/__tests__` directory contains `MysticOSApplicationShutdown.test.ts`; no `MysticOSApplicationBootstrap` test was present in that directory listing.

**Composition and caller search findings:**
- Search results for `FounderExperienceCommandBinding` resolve to its class definition, the factory that constructs it, and the factory's use in the SPA composition root. No application caller of `bind(decision)` was found.
- Search results for `FounderRuntimeBootstrap` resolve to its definition and a historical restore inventory; no source caller was found.
- Search results for `FounderRuntimeCommandGateway`, `FounderCommandExecutionAuthorizationGate`, `EmergencyAuthorityGuard`, `FounderGovernanceStateMachine`, `FounderEmergencyProtectionTrigger`, and `FounderMasterControlPlaneCoordinator` resolve to definitions, test harnesses, and/or evidence inventories; no additional production composition-root caller was located in the searches performed.
- These negative search findings are bounded by the repository's searchable source text. They do not prove absence of reflection, dynamic imports, dependency injection outside the searched code, generated entry points, or external callers.

**Updated path classification:**
- **Application startup:** `src/main.tsx -> MysticOSApplicationBootstrap` is directly evidenced.
- **Startup binding construction:** `MysticOSApplicationBootstrap -> startFounderCommandBinding -> new FounderExperienceCommandBinding` is directly evidenced, but return value is discarded at the SPA root.
- **Command-bus test path:** `FounderSovereigntyCommandKernel.execute(founderAuthorized: true) -> FounderRuntimeCommandIntegration.process -> FounderSovereignRuntimeBridge -> FounderCommandExecutionRouter -> FounderRuntimeCommandBusBridge -> runtimeCommandBus.dispatch` is evidenced by source and the Vitest bus integration test. It is a test path, not yet established as the active application path.
- **Unresolved production paths:** consumer of `FounderExperienceCommandBinding.bind`; invocation of `FounderRuntimeBootstrap.initialize`; direct use of the standalone `FounderRuntimeCommandGateway` and `FounderCommandExecutionAuthorizationGate`; governance-state transitions; administrative/privilege recovery; emergency trigger and state-manager invocation; Founder Intent governance activation.
- **Approval evidence:** no authenticated Founder approval record was observed in these composition or command-bus paths. Caller-provided booleans and pre-accepted decision objects remain the observed authorization inputs.

**Updated disposition:** RB-01 remains **FOUND — REVIEW_REQUIRED**. This pass identifies concrete SPA startup and test-bus wiring, plus a gap between binding construction and invocation. It does not establish complete production reachability or action-bound Founder approval. No registry record is added, and no source behavior is changed.

#### RB-01 command producer, mounted UI, and alternate dispatch trace (read-only; baseline fad2dd2d)

This pass traced the `FounderCommandDecision` producer and compared the SPA-mounted command surface with other Founder UI candidates.

| Source | Observed behavior / path | Evidence classification |
|---|---|---|
| `src/core/founder/kernel/FounderSovereigntyCommandKernel.ts` | `execute` sets `accepted` directly from `request.founderAuthorized`. It does not authenticate Founder identity, validate an approval artifact, or bind approval to command/scope. | Decision producer is boolean-driven; the method itself is not a proof of Founder approval. |
| `src/core/founder/integration/__tests__/FounderRuntimeCommandBusIntegration.test.ts` | Instantiates the kernel with `founderAuthorized: true`, then passes the result to `FounderRuntimeCommandIntegration.process` and checks registry presence. | The identified concrete producer-to-command-bus path is a Vitest path that supplies the authorization boolean directly. |
| `src/core/founder/tests/FounderSovereigntyCommandKernelFullLifecycleTest.ts` | Creates the kernel after a validation engine receives `founderIdentityConfirmed: true` and `sovereigntyTokenValid: true`; passes `validation.valid` as `founderAuthorized`. | Manual lifecycle harness. The inspected validator also trusts caller-supplied booleans; no authenticated approval artifact is demonstrated. |
| Repository references to `FounderCommandDecision` / `FounderSovereigntyCommandKernel` | Search results resolve to the kernel definition, runtime translator/bridge/integration/binding, integration tests, and evidence records. No independent application producer or UI caller was found in this source search. | Production producer remains unresolved; test construction must not be promoted to production reachability. |
| `src/core/founder/runtime/FounderRuntimeIntentTranslator.ts` | Rejects `accepted: false`, but maps any accepted decision to an intent with `authority: "ABSOLUTE"`. | Downstream rejection exists; the accepted decision provenance is not independently revalidated here. |
| `src/core/founder/runtime/FounderCommandExecutionRouter.ts` | Returns `executed: true` for the supplied runtime intent. | Downstream router does not independently authorize the action in the inspected implementation. |
| `src/core/founder/integration/FounderRuntimeCommandBusBridge.ts` | Converts the packet to a generic `RuntimeCommand` and calls `runtimeCommandBus.dispatch`. | Dispatch bridge; it does not authenticate a Founder approval. |
| `src/core/commands/handlers/RuntimeCommandHandlers.ts` | Registers `REFRESH_RUNTIME`, `CLEAR_EVENTS`, `INITIALIZE_SPATIAL`, and `ACTIVATE_COMPANION`; handlers call `logRuntimeActivity` with a requested-action message. | The inspected handlers record activity messages; they do not implement the named runtime mutations in this file. |
| `src/core/commands/RuntimeCommandBus.ts` and `CommandExecutor.ts` | Bus dispatch first invokes `runtimeCommandRegistry.execute(command.type, payload)`, then registered handlers. A constructor handler also calls `commandExecutor.execute` with the command instance ID as `commandId` and hard-coded actor ID `FOUNDER-001`. | Distinct generic command-bus path. The generic command registry dispatch is not gated by the Founder governance classes inspected above. The executor's separate command-ID lookup can record access denied for unknown IDs; this does not roll back or suppress the earlier registry dispatch. |
| `src/founder/FounderCommandPanel.tsx` | Button actions call `runtimeCommandBus.dispatch` directly for the four command types above, without routing through `FounderSovereigntyCommandKernel`, `FounderCommandAuthorization`, or the Founder approval model. | A source-level alternate dispatch candidate. Its parent `FounderChamber` has no application caller in the code search performed; production mounting is not established. |
| `src/components/founder-command/FounderCommandPanel.tsx` and `FounderCommandSurface.tsx` | Panel prepares a `FounderCommandIntent` and invokes optional `onCommandPrepared`; its parent renders `<FounderCommandPanel />` without providing that callback. | The inspected component path captures/prepares UI data but does not create a `FounderCommandDecision` or dispatch a command. The parent surface itself was not found in the SPA composition path. |
| `src/ui/command-center/reality/mount/CommandCenterLiveSurfaceMount.tsx` | Mounts `MysticCommandCenterReality`, whose Founder surface is a continuity/decision display. | A separately named live mount exists, but no caller from the current SPA composition root was located. Do not assume it is mounted merely from its name. |

**Current SPA-mounted command UI is a different path:**
- `src/App.tsx` renders `MysticOSSpatialCompositionRoot`.
- `MysticOSSpatialCompositionRoot` injects `SpatialTempleShellSurface` into `MysticOSWorldComposition` when the Temple placement is visible.
- `SpatialTempleShellSurface` mounts `MysticCommandSurface`.
- `MysticCommandSurface` mounts `CommandActionPanel`. Its button is labelled “Activate”, but the source passes action `RUNTIME_HEALTH_CHECK` to `CommandRuntimeBridge.execute`; it does not call the Founder Intent or Founder Sovereignty command kernel.
- `CommandRuntimeBridge` evaluates this request with `RuntimeProtocolConstitutionGuard`. The inspected guard currently returns `status: "ALLOWED"` for the request and emits constitutional evidence. Its own contract documentation says it does not perform governance authorization. This is a separate command-health-check path and must not be treated as Founder approval or Founder Intent activation.
- The legacy `src/founder/FounderChamber.tsx` contains the direct-bus `FounderCommandPanel`, but the source search found no importer/caller for `FounderChamber`. `registerScenes` registers `FounderSanctumScene`, whose current component only renders a heading and description; it does not mount `FounderChamber`.
- `CommandCenterLiveSurfaceMount` mounts another Founder surface, but the current `MysticOSSpatialCompositionRoot` mounts `SpatialTempleShellSurface` instead. No caller of `CommandCenterLiveSurfaceMount` was found in the search performed.

**Reachability conclusions (bounded to inspected source and repository code search):**
- **Test-only path established:** kernel receives `founderAuthorized: true` in the Vitest bus integration test, creates an accepted decision, and dispatches it into `runtimeCommandBus`.
- **No application producer established:** no source producer of `FounderCommandDecision` or caller of `FounderExperienceCommandBinding.bind` was located outside the tests and factory/binding definitions.
- **Legacy alternate path candidate:** `FounderCommandPanel -> runtimeCommandBus.dispatch` bypasses the inspected Founder kernel/gates at source level, but its `FounderChamber` parent was not found mounted by the current SPA root.
- **Current mounted command path:** `App -> MysticOSSpatialCompositionRoot -> SpatialTempleShellSurface -> MysticCommandSurface -> CommandActionPanel -> CommandRuntimeBridge -> RuntimeProtocolConstitutionGuard`; this performs a runtime-health-check request, not Founder governance approval.
- **Unresolved:** indirect/dynamic import, route-driven lazy mounting, plugin composition, and external callers not visible in the source references/search results. No global absence claim is made.

**Updated RB-01 assessment:** remains **FOUND — REVIEW_REQUIRED**. A concrete test-only producer path and a distinct generic bus dispatch candidate are now documented. No active application path from authenticated Founder approval to `FounderCommandDecision` has been demonstrated. The generic UI health-check guard is not a substitute for a Founder approval gate. No registry record is added and no code behavior is changed.

**Next read-only investigation:**
1. Trace any route/lazy/plugin composition paths that could mount the legacy FounderChamber or CommandCenterLiveSurfaceMount, or retain their reachability as UNKNOWN where no source caller exists.
2. Trace the other callers of `runtimeCommandBus.dispatch` (autonomy and security enforcement) to their own authorization boundaries; keep them separate from RB-01 Founder approval unless they can exercise Founder-reserved actions.
3. Inventory all actual Founder-reserved operation entry points and determine which are mounted, test-only, unreferenced, or externally invoked.
4. Determine whether an authenticated approval artifact exists and is bound to Founder identity, exact action/scope/change set, policy revision, expiry, and replay state. No current tested path demonstrates these properties.
5. Any new approval contract or enforcement implementation requires a separate Founder-approved scope; this document does not authorize such a change.

### RB-02 — Security

**Intent:** No identity/credential provisioning, privilege grant, ACL modification, trust-anchor change, or security-sensitive service activation without explicit Founder approval.

Candidate sources discovered:
- `docs/AUTHORITY_IDENTITY_BOOTSTRAP_WINDOWS_LOCAL.md`
- `src/core/founder/authority/AuthorityGuard.ts`
- P1-A2 Windows Supervisor and signing-broker source under `tools/mystic-lottery-evidence-capture/windows-supervisor/`

Observed limitations:
- The Windows bootstrap documentation distinguishes preflight from separately authorized provisioning.
- P1-A2 source and prior qualification results are scoped to that subsystem; they do not prove repository-wide security governance.
- A successful ACL check or service build does not prove the authorization decision that permitted the change.

Required proof:
1. Enumerate security-sensitive mutation entry points and their privileged effects.
2. Trace each effect to a valid, scope-bound Founder approval.
3. Verify least privilege, deny-by-default behavior, and rejection of unauthorized callers.
4. Verify ACL/trust/service changes against before-and-after effective state.
5. Prove no alternate script, installer, service path, or administrative route bypasses the gate.

Initial disposition: **FOUND — REVIEW_REQUIRED**. Subsystem evidence must remain scoped.

### RB-03 — Architecture

**Intent:** No architecture, system contract, or contract-semantic change beyond an explicitly approved implementation scope.

Candidate sources discovered:
- `docs/continuity/STAGE_17.8.25.214_STAGE_144_CHANGE_CONFIGURATION_RELEASE_GOVERNANCE_CROSS_AUDIT.md`
- `tools/technical-map/architecture.ps1`
- `tools/technical-map/audit-preview.ps1`

Observed limitations:
- Stage 144 documents change taxonomy, immutable change identity, impact closure, and separation of approval from implementation.
- Technical Map currently performs A.2 architecture discovery; it is not a general architecture-change authorization gate.
- Documentation of a policy does not prove all implementation paths enforce it.

Required proof:
1. Bind approval to exact files/components, contracts, semantic changes, dependencies, and intended outcome.
2. Compare actual change scope with the approved immutable scope.
3. Reject unapproved expansion, semantic drift, and hidden high-impact changes.
4. Verify architecture regression and dependent contract tests for the declared scope.
5. Preserve a traceable decision record and explicit out-of-scope list.

Initial disposition: **FOUND — REVIEW_REQUIRED**. No repository-wide scope enforcement established.

### RB-04 — Evidence Provenance

**Intent:** Material conclusions must be grounded in traceable source, configuration, runtime logs, or verification evidence; observations must be distinguished from inference.

Candidate sources discovered:
- `src/core/council/work/CouncilWorkCheckpointContract.ts`
- `src/core/council/work/JsonCouncilWorkCheckpointSerializer.ts`
- `src/core/council/work/CouncilWorkLoop.ts`
- Related Council Work tests under `src/core/council/work/__tests__/`

Observed limitations:
- Council checkpoint contracts carry evidence provenance and authority reasons.
- Serializer validation checks selected provenance fields and consistency.
- This is subsystem-specific; it does not prove all material conclusions across MysticOS carry sufficient provenance or label inference correctly.

Required proof:
1. Every material conclusion identifies source object, immutable revision/version or digest, acquisition time, and relevant scope.
2. Runtime claims link to actual logs/observations, not only source declarations.
3. Derived conclusions distinguish observation, inference, and decision.
4. Provenance survives serialization/replay without becoming an authorization grant.
5. Negative tests reject missing, malformed, mismatched, or stale provenance.

Initial disposition: **FOUND — REVIEW_REQUIRED** pending test and end-to-end trace inspection.

### RB-05 — Safe Automation

**Intent:** Prefer automation only for deterministic, repetitive, low-risk operations with objectively verifiable outcomes, preserving Founder authority and a recoverable failure path.

Candidate sources discovered:
- `docs/architecture/adr/ADR-COUNCIL-WORK-DURABLE-INTENT-QUEUE.md`
- `src/core/council/work/` durable queue and checkpoint components
- `tools/technical-map/audit-preview.ps1`

Observed limitations:
- The ADR describes atomic queue transitions, lease recovery, fail-closed persistence, and limits on exactly-once claims.
- Those mechanisms establish properties of the durable work queue, not a general risk classifier or universal automation safety policy.
- Recoverability must be evaluated per side effect; queue replay alone does not prove side-effect rollback.

Required proof:
1. Define operation determinism, repeatability, risk, and objective acceptance criteria before automation.
2. Identify side effects and idempotency/replay behavior.
3. Demonstrate a tested recovery path or explicitly classify the operation as non-recoverable.
4. Stop and escalate when evidence is ambiguous, scope expands, or risk exceeds the approved threshold.
5. Keep Founder-reserved decisions outside autonomous execution.

Initial disposition: **FOUND — REVIEW_REQUIRED**. Queue recovery evidence cannot be generalized to all automation.

### RB-06 — Data Integrity

**Intent:** Preserve existing data and stable operational structures; no overwrite, deletion, migration, or restructuring outside explicitly approved scope.

Candidate sources discovered:
- `src/core/council/work/CouncilWorkCheckpointContract.ts`
- `src/core/council/work/JsonCouncilWorkCheckpointSerializer.ts`
- `docs/architecture/adr/ADR-COUNCIL-WORK-DURABLE-INTENT-QUEUE.md`

Observed limitations:
- The checkpoint serializer uses an explicit allowlisted projection and validates records.
- The queue ADR specifies state transitions, schema validation, and bounded cleanup constraints.
- These are local data-contract protections, not proof of repository-wide preservation, backup integrity, migration safety, or absence of destructive paths.

Required proof:
1. Identify affected data stores, schemas, records, and stable operational structures.
2. Bind mutations to an approved scope and preserve pre-change identity/version.
3. Test overwrite/delete/migration rejection outside scope.
4. Verify backup/restore or recovery for affected data where applicable.
5. Reconcile before/after counts, identities, and integrity digests; report unavailable populations as UNKNOWN.

Initial disposition: **FOUND — REVIEW_REQUIRED**. Evidence remains subsystem-scoped.

### RB-07 — Irreversible Changes

**Intent:** Explicit Founder approval is required before irreversible migrations, destructive operations, production activation, or materially reduced recoverability.

Candidate sources discovered:
- `docs/continuity/STAGE_17.8.25.214_STAGE_144_CHANGE_CONFIGURATION_RELEASE_GOVERNANCE_CROSS_AUDIT.md`
- `docs/AUTHORITY_IDENTITY_BOOTSTRAP_WINDOWS_LOCAL.md`
- `docs/architecture/adr/ADR-COUNCIL-WORK-DURABLE-INTENT-QUEUE.md`

Observed limitations:
- Stage 144 distinguishes approval, implementation, promotion, deployment, rollback, and emergency change.
- The Windows bootstrap document explicitly separates preflight from provisioning and production operations.
- These documents do not establish that every irreversible or production activation path is technically blocked absent approval.

Required proof:
1. Classify reversibility and recovery impact before execution.
2. Bind approval to exact target, operation, data scope, environment, and recovery plan.
3. Require precondition checks and preserve pre-change evidence.
4. Reject missing, stale, or scope-mismatched approval.
5. Verify post-change state and recovery readiness; do not treat rollback as inherently safe.

Initial disposition: **FOUND — REVIEW_REQUIRED**. Policy documentation is not runtime enforcement.

## 4. Resolver implementation contract

The Technical Map now has a separate resolver in `tools/technical-map/governance-boundaries.ps1` and an initially empty registry at `docs/architecture/FOUNDER-INTENT-GOVERNANCE-EVIDENCE.json`.

Boundary-specific evidence kinds are required before a registry record can become TRACEABLE:

| Boundary | Required evidence kinds |
|---|---|
| RB-01 | approval, decision-gate |
| RB-02 | approval, security-state |
| RB-03 | approval, scope-record |
| RB-04 | provenance |
| RB-05 | automation-criteria, recovery |
| RB-06 | approval, data-integrity, recovery |
| RB-07 | approval, recovery |

A record must also bind source paths, positive and negative test paths, a declared scope, and a baseline commit. The baseline must be an ancestor of the current HEAD, and the referenced evidence paths must be unchanged between that baseline and HEAD and clean in the working tree. This permits unrelated documentation commits without allowing changed evidence files to inherit stale traceability.

VERIFIED additionally requires `VerificationPassed=true` and at least one existing runtime-evidence path. The flag is a recorded verification assertion, not cryptographic attestation; reviewers must inspect the referenced evidence and scope before adding or approving a record. The empty registry intentionally promotes no boundary beyond candidate discovery.

The focused resolver test script is `tools/technical-map/governance-boundaries.tests.ps1`; `audit-preview.ps1` invokes it in a child Windows PowerShell process.

## 5. Global anti-inflation rules

1. Governance evidence is independent from A.2 Architecture Evidence.
2. No boundary becomes VERIFIED from source discovery, comments, documentation, build success, or a single positive test.
3. Tests must include negative cases for missing and mismatched authority/evidence.
4. Runtime/configuration claims require observed runtime/configuration evidence.
5. Evidence must be current for the exact source baseline and declared scope.
6. Subsystem evidence cannot be generalized to the whole repository.
7. Any uninspected execution path, unavailable artifact, or unbounded dependency remains UNKNOWN.
8. A governance boundary's VERIFIED state does not activate Founder Intent or grant runtime authority.

## 6. Implementation sequence

1. Add a dedicated Governance Boundary Evidence model and resolver without changing A.2 architecture discovery.
2. Keep the source of boundary IDs and wording in `FOUNDER-INTENT.md`; do not duplicate mutable intent text.
3. Map evidence by stable RB ID, not keyword coincidence.
4. Add focused unit tests for all states, coverage mapping, missing evidence, stale evidence, and independence from A.2 state.
5. Render a separate Governance Boundary Evidence section in the Technical Map.
6. Run audit-preview and targeted Technical Map tests; preserve the real map integrity check.
7. Do not claim COVERED until the exact per-boundary verification criteria are met.

## 7. Current decision

This document records the discovery baseline and proof requirements only. It does not claim any RB is VERIFIED. The Technical Map must continue to report unresolved governance boundaries as REVIEW_REQUIRED or GAP according to the evidence state. Founder Intent remains human-owned and DEFINED unless the Founder separately decides otherwise.


## 8. Execution record and next steps

### 8.1 Governance resolver acceptance

Local verification was reported from M2 on 2027-01-01 against `main` HEAD `77aa99cd3`:

- `TECHNICAL_MAP_UPDATE=PASS` on the preceding update run.
- Dedicated Governance section present exactly once.
- Exactly 7 RB rows rendered in that section.
- Governance resolver state-transition tests: PASS.
- Regression evidence rows: 14,789 expected / 14,789 actual.
- Technical Map integrity check: SHA-256 unchanged; audit did not modify the real map.
- Final result: `AUDIT PASSED`; `TECHNICAL_MAP_GOVERNANCE_GATE=PASS`.

This is a local audit result, not GitHub Actions CI evidence. It verifies the resolver/audit implementation and rendering contract; it does not verify any RB enforcement.

### 8.2 Ordered implementation plan

| Step | Work | Exit condition | Mutation boundary |
|---|---|---|---|
| 1 | Complete RB-01 call-path and test inventory | All discovered entry points classified; positive/negative test evidence linked; unknown paths listed | Read-only |
| 2 | Review RB-01 approval semantics and required decision record | Founder-approved exact scope and approval semantics, or explicit decision to defer | Founder decision required |
| 3 | If separately approved, implement only the scoped RB-01 decision gate and tests | Missing/invalid/expired/replayed/scope-mismatched approval rejected; valid scoped approval accepted; bypass paths tested | Code mutation requires explicit approval |
| 4 | Collect runtime/configuration evidence for the declared RB-01 scope | Reproducible evidence tied to source baseline and test/runtime observations | Runtime changes require separate approval |
| 5 | Add an RB-01 registry record only after evidence review | Resolver reports TRACEABLE or VERIFIED only when every declared prerequisite is present | Evidence record mutation after review |
| 6 | Repeat the same bounded evidence-tracing workflow for RB-02 through RB-07 | Each boundary independently assessed; subsystem evidence is not generalized | Security/architecture/destructive work requires explicit approval |

### 8.3 Current guardrails

- Founder Intent remains `DEFINED`; activation remains a Founder decision.
- Governance coverage remains `REVIEW_REQUIRED`; the evidence registry remains intentionally empty.
- A.2 Architecture Evidence remains independent and unchanged.
- No authority, security, credential, ACL, trust, service, production, or irreversible operation is authorized by this plan.
- Do not infer VERIFIED from a passing Technical Map audit; the audit verifies evidence handling, not the underlying governance controls.

### 8.4 RB-01 alternate-dispatch, autonomy and UI reachability follow-up

Read-only source inspection was performed against `main` at baseline `ee4147aa7dac63089ba9b3e7b773564a09679059`. This pass classifies alternate dispatch candidates and current composition reachability; it does not establish a complete whole-program call graph.

**Autonomy and generic command dispatch**

| Source | Observed behavior | RB-01 implication / reachability |
|---|---|---|
| `src/core/autonomy/ActionPlanner.ts` | Copies `decision.action` into `PlannedAction.type`. | Produces a generic action label; no Founder approval evidence is attached. |
| `src/core/autonomy/CommandGenerator.ts` | Converts the planned action into a `RuntimeCommand` with source `AutonomousSystem`. | Command construction itself does not validate Founder approval. |
| `src/core/autonomy/ActionExecutor.ts` | Calls `runtimeCommandBus.dispatch(command)`, then returns `success: true`. | This class is a direct generic dispatch candidate with no local Founder approval check. No callsite invoking this class's `execute` method was located in the inspected source search. |
| `src/core/autonomy/AutonomousLoop.ts` | Subscribes to runtime events, analyzes them, obtains a decision, plans an action, and logs the planned action. | The inspected loop does not call `ActionExecutor.execute`; the planner output is logged rather than dispatched on this path. No `AutonomousLoop.start()` caller was located. |
| `src/core/governance-execution/ActionExecutor.ts` and `GovernanceExecutionEngine.ts` | A distinct same-named executor returns a result object with `success: true`; it does not import or call `RuntimeCommandBus`. | Must not be conflated with `core/autonomy/ActionExecutor`; no `GovernanceExecutionEngine.run` caller was located. |
| `src/ui/temple/execution/ActionExecutor.ts` and `defaultExecution.ts` | A third same-named executor returns an `ActionState` (`EXECUTING` / `PENDING`). `defaultExecution.ts` calls it with `ANALYZE`, but imports it from the local Temple folder. | This is not the core autonomy bus dispatcher and does not establish a Founder command path. |

The generic `RuntimeCommandBus.dispatch` first calls `runtimeCommandRegistry.execute(command.type, command.payload)`, then invokes registered handlers. Its constructor handler supplies the fixed actor label `FOUNDER-001` to `commandExecutor.execute`; this label is not an approval record and does not establish authenticated Founder intent. The bus's generic dispatch semantics do not, by themselves, prove that the autonomy candidate is mounted or reachable from the active application.

**Security response dispatch**

| Source | Observed behavior | RB-01 implication / reachability |
|---|---|---|
| `src/core/security/runtime/SecurityRuntimeCoordinator.ts` | Builds a decision with literal status `DEFERRED`; the response planner derives `approved: false` for any status other than `APPROVED`; the resulting enforcement request is `BLOCKED`. | The inspected coordinator path cannot reach the enforcement dispatch branch with its current hard-coded decision. |
| `src/core/security/response/SecurityResponsePlanner.ts` | Sets `approved` only when `decision.status === "APPROVED"`; otherwise selects `LOG_ONLY`. | This is a security-response decision signal, not an authenticated Founder approval artifact. |
| `src/core/security/response/RuntimeEnforcementBridge.ts` | Returns unless request status is `AUTHORIZED` and `responsePlan.approved` is true; otherwise maps security actions to security command types and dispatches them. | The bridge has a fail-closed local condition, but its request fields are not themselves proof of Founder approval. The mapped actions are `LOG_ONLY`, `REQUEST_REVIEW`, `LIMIT_ACCESS`, and `FREEZE_RESOURCE`. |
| `src/core/security/runtime/SecurityRuntimeCoordinator.test.ts` | Vitest test asserts a deferred decision yields `approved: false`, status `BLOCKED`, and no call to `dispatchAction`. | Provides a negative test for the deferred security-response case only. This inspection did not execute the test or treat its source as a test-run result. |

The security subsystem also contains `RuntimeSecurityEventListener`, `SecurityRuntimeCoordinatorListener`, and `SecurityRuntimeEventBridge` ingress classes. Their source methods can call `SecurityRuntimeCoordinator.process`, but no application startup call to their `start()` methods was located in this search. Their dynamic registration or external startup remains unresolved. This security-response path is therefore tracked as an adjacent authorization boundary, not classified as a proven RB-01 bypass.

**Current UI composition and older surfaces**

- The inspected SPA path is `App -> MysticOSSpatialCompositionRoot -> MysticOSWorldComposition -> SpatialTempleShellSurface` (conditionally mounted when the Temple placement is visible). The active `SpatialTempleShellSurface` mounts the current `MysticCommandSurface`.
- `CommandCenterLazySurface` lazily imports `CommandCenterLiveSurfaceMount`, but no source caller of `CommandCenterLazySurface` was located. The current `MysticOSSpatialCompositionRoot` does not render it.
- `FounderChamber` imports and renders a legacy Founder command panel internally, but no production source caller of `FounderChamber` was located in this bounded search.
- These negative search results do not exclude external consumers, dependency-injection registration, route/plugin loading, or runtime/dynamic imports that were not indexed or inspected.

**Disposition:** these findings distinguish candidate dispatch code from currently identified application reachability. The core autonomy executor is a callable generic dispatch candidate but has no located invocation from its inspected loop; the inspected security coordinator remains blocked by its deferred decision; the older live Command Center and Founder Chamber surfaces have no located consumer in the current SPA source path. No complete absence-of-bypass claim is made.

RB-01 remains **FOUND — REVIEW_REQUIRED**, not TRACEABLE or VERIFIED. The approval artifact, complete entry-point inventory, and negative tests for missing, invalid, expired, replayed, and scope-mismatched Founder approval remain unresolved. The governance evidence registry remains empty.

### 8.5 RB-01 application startup, plugin and service-container reachability

This pass inspected the current SPA composition and application bootstrap at the `main` source baseline. The following is a source-level composition trace, not runtime telemetry and not proof of a complete whole-program call graph.

**Observed active application startup**

`src/main.tsx` is the SPA entry point. It dynamically imports `App`, then `MysticOSApplicationBootstrap`, awaits bootstrap completion, and only then mounts `<App />`. The inspected bootstrap performs the following relevant steps:

| Startup step | Observed source behavior | RB-01 classification |
|---|---|---|
| Founder command binding | Calls `startFounderCommandBinding()`. The function constructs and returns a `FounderExperienceCommandBinding`; the bootstrap does not retain the return value. | The binding object is constructed, but this call does not itself submit a Founder decision or invoke `bind(decision)`. |
| Founder binding method | `FounderExperienceCommandBinding.bind(decision)` forwards to `FounderRuntimeCommandIntegration.process(decision)`, which bridges/adapts and dispatches the packet. | The method is a command path if invoked, but the inspected application bootstrap discards the binding and no SPA decision producer was located. |
| Runtime commands | Calls `registerCommands()`; this registers `RuntimeCommandService` on the generic `runtimeCommandBus` (with idempotency guards). | Confirms generic command infrastructure registration, not Founder approval enforcement. |
| Core Kernel | Calls `bootstrap()`; `core/kernel/Bootstrap.ts` registers `WorldService`, `NavigationService`, and `RuntimeService`, then boots the Kernel. | The observed Kernel registration path uses its direct `ServiceRegistry`; it does not use the separate `ServiceContainer` / `DependencyResolver` provider path. |
| Genesis / Council activation | Calls `GenesisActivation()`. It requires a non-null security context with `VALID` status, authenticated identity, active session, and `EVIDENCE_READ` capability; then starts Council autonomous work and strategic-awareness demand production. | This is an authenticated Council/evidence-read activation gate. It does not create or validate an approval record for Founder-reserved governance actions. |
| Authentication bootstrap | A `LocalFounderAuthenticationSource` is activated only when `import.meta.env.DEV` is true in this bootstrap. | Development authentication setup is not evidence of production Founder approval semantics. |

**Plugin and dependency-injection inventory**

| Component | Observed source state | Reachability finding |
|---|---|---|
| `core/plugins/PluginRegistry.ts` | In-memory `Map` with a `register`, `get`, and `list` API. | No plugin registration callsite was located beyond the registry method itself in the bounded search. |
| `core/plugins/PluginManager.ts` | `startAll()` iterates registered plugins and invokes `plugin.start()`; `stopAll()` invokes `plugin.stop()`. | No application bootstrap call to `pluginManager.startAll()` or `stopAll()` was located. |
| `core/plugins/PluginLoader.ts` | Empty file at this baseline (zero-byte blob). | No dynamic plugin discovery/loading implementation is present in this file. This does not rule out independently loaded external modules. |
| `core/kernel/container/ServiceContainer.ts` and `DependencyResolver.ts` | Define registration/resolution APIs for services and providers. | No construction/use of this container was identified in the SPA bootstrap path. The active Kernel uses its own `ServiceRegistry` directly. |
| `core/kernel/Bootstrap.ts` | Registers concrete World, Navigation, and Runtime services and boots the Kernel. | Concrete service composition is explicit; it does not reveal a hidden plugin/provider registration path. |

**Route and lazy-import classification**

- No React Router `createBrowserRouter`, `RouterProvider`, or declarative `Routes/Route` registration was located in the bounded source search. The inspected SPA uses direct React composition.
- The current composition root lazily imports `SpatialTempleShellSurface`; the world composition loads the Reality surface, and the mounted command surface can lazy-load the Excel center.
- `CommandCenterLazySurface` still lazily imports `CommandCenterLiveSurfaceMount`, but no current SPA composition caller was located. It is not mounted by the inspected `MysticOSSpatialCompositionRoot`.
- `FounderChamber` likewise has no caller identified in the inspected current SPA composition. This remains a bounded search result, not proof against external embedding or unindexed dynamic loading.

**Disposition and remaining uncertainty**

The current application bootstrap establishes concrete startup for the active SPA, generic RuntimeCommandBus registration, and authenticated Council activation. It does not establish a producer that supplies a Founder decision to the returned command binding, a plugin activation path, or use of the separate service-provider container. The security context required for Council activation must not be reclassified as explicit approval for Founder-reserved governance actions.

RB-01 remains **FOUND — REVIEW_REQUIRED**. No approval artifact bound to a specific action and scope has been evidenced, and no end-to-end production Founder-approval gate with negative cases for missing, invalid, expired, replayed, or scope-mismatched approval has been traced. The evidence registry remains intentionally empty. Dynamic or external module entrypoints outside the inspected SPA source remain UNKNOWN.

### 8.6 RB-01 Founder decision producer and UI contract cross-check

Read-only inspection was performed against `main` at baseline `a0836f79f06b30197c31c0af6647647473a4f71a`. This pass distinguishes values and UI contracts that resemble Founder decisions from the exact `FounderCommandDecision` type consumed by the Founder runtime integration.

**Exact FounderCommandDecision producer chain**

| Source | Observed behavior | RB-01 classification |
|---|---|---|
| `src/core/founder/kernel/FounderSovereigntyCommandKernel.ts` | `execute(request)` sets `accepted = request.founderAuthorized` and returns `FounderCommandDecision` with literal `authority: "FOUNDER"`. | This is the only inspected production source implementation that creates the exact decision type. Its acceptance is a direct copy of a caller-supplied boolean; no identity/session check, approval record, action scope, expiry, or replay check occurs here. |
| `src/core/founder/integration/__tests__/FounderRuntimeCommandBusIntegration.test.ts` | Calls the kernel with `founderAuthorized: true`, passes the resulting decision to `FounderRuntimeCommandIntegration.process`, and asserts command registry presence. | Executable Vitest test path; it supplies the authorization boolean in the test itself. It is not a production decision producer. |
| `src/core/founder/tests/FounderSovereigntyCommandKernelFullLifecycleTest.ts` | A manual `.run()` harness supplies `founderIdentityConfirmed: true` and `sovereigntyTokenValid: true` to a validator, then forwards `validation.valid` to `founderAuthorized`. | Manual lifecycle harness; the inspected validation path is also boolean-driven. It does not establish an authenticated approval artifact. |
| `src/core/founder/runtime/FounderRuntimeIntentTranslator.ts` | Rejects when `decision.accepted` is false; when true, translates the decision into a runtime intent with source `FOUNDER` and authority `ABSOLUTE`. | Downstream consumer, not an approval producer. It does not independently verify the origin or provenance of `accepted: true`. |
| `src/core/founder/experience/runtime/FounderExperienceCommandBinding.ts` | Accepts a `FounderCommandDecision` through `bind(decision)` and forwards it to `FounderRuntimeCommandIntegration.process`. | Binding contract only. No production call to `bind` was located; the SPA bootstrap constructs the binding and discards its returned instance. |

The repository source search for the exact decision type and `founderAuthorized` producer input returned the kernel definition, its runtime consumers, and the two test/harness producers above. Within this bounded inspection, no production caller constructs a `FounderCommandRequest`, supplies a production `founderAuthorized` value, and forwards the resulting decision to the runtime integration. This is a bounded source-search conclusion, not proof that external or unindexed callers cannot exist.

**Similar Founder UI and gateway contracts are not the same decision path**

| Source | Observed behavior | Classification / limitation |
|---|---|---|
| `src/components/founder-command/FounderCommandPanel.tsx` | Builds a `FounderCommandIntent` and invokes optional `onCommandPrepared`. | Produces UI intent, not `FounderCommandDecision`. The corresponding `src/components/founder-command/FounderCommandSurface.tsx` renders `<FounderCommandPanel />` without supplying the callback, so the prepared intent is not forwarded by that parent. |
| `src/experience/founder-command-surface/command-intent/FounderCommandIntentBinding.ts` | Maps a `FounderCommandIntent` to a runtime-neutral `BoundFounderCommand`. | Intent normalization only; its inspected framework test checks mapping fields, not Founder approval or runtime dispatch. |
| `src/experience/founder-command-surface/decision-control/FounderDecisionControl.ts` | Creates a `FounderDecisionCommand`; `confirm()`, `forwardToDomain()`, and `complete()` update local status fields. | This is a distinct decision-control type and in-memory lifecycle. Its inspected Vitest test exercises state transitions; no production integration with `FounderCommandDecision` or the runtime command bus was located. |
| `src/ui/founder/gateway/FounderCommandGateway.ts` and `FounderCommandGatewayContract.ts` | Returns `accepted: true` when caller-provided `enabled` and `constitutionValidated` are true; otherwise returns false. | A separate boolean-flag gateway result, not `FounderCommandDecision`; it does not authenticate Founder approval or bind approval to command scope. |
| `src/ui/founder/state/FounderCommandGatewayState.ts` | Initializes the gateway with `enabled: true` and `constitutionValidated: false`. | The default instance is not accepted by the gateway condition. The flags remain ordinary state fields, not approval provenance. |
| `src/ui/founder/adapter/FounderCommandExecutionAdapter.ts` | Wraps the gateway function as `executeFounderOperation`. | No production callsite of the adapter function was located in the bounded source search. |
| `src/core/governance-intelligence/founder-command/FounderCommandGateway.ts` | Creates a `FounderCommand` and sets `requiresApproval` from `priority >= 8`. | Produces a command data object and an approval-required marker; it does not gather or validate approval. No callsite of the exported `founderCommandGateway.create` was located. |
| `src/founder/FounderCommandPanel.tsx` | Directly dispatches four named commands to the generic `RuntimeCommandBus`. | Legacy direct-dispatch UI; it is contained by `FounderChamber`, for which no current SPA caller was located in this inspection. It is not the typed `FounderCommandDecision` pipeline. |

**Current UI interpretation**

- The active SPA composition still mounts `MysticCommandSurface`; its visible `CommandActionPanel` action named “Activate” submits `RUNTIME_HEALTH_CHECK` through `CommandRuntimeBridge`. It is not Founder Intent activation or a Founder governance decision.
- The continuity-oriented `src/ui/command-center/reality/surfaces/FounderCommandSurface.tsx` creates a Founder command model from continuity/experience projections and passes it to a presentation surface. The inspected model composition does not create `FounderCommandDecision` or submit a command to the Founder runtime integration.
- The older `CommandCenterLazySurface` / `FounderCommandSurface` chain remains without an identified current SPA caller; the component candidate must not be equated with an active production command producer.

**Disposition:** the exact decision type is downstream-consumed by a runtime integration, but its positive producers observed in this pass are test/harness-only. The active SPA bootstrap creates and discards the integration binding, and the inspected Founder UI contracts either prepare non-equivalent data types, update local presentation state, or use distinct boolean gateways without authenticated approval evidence.

RB-01 remains **FOUND — REVIEW_REQUIRED**. No production Founder decision producer with explicit authenticated, action-bound approval was established; no complete production producer-to-gate-to-dispatch path was traced. Do not promote the boundary or populate the evidence registry from these UI/test contracts. External embedding, unindexed imports, and runtime injection remain outside the bounded search.

### 8.7 RB-01 Founder decision-to-handler dispatch and concrete effects

Read-only inspection was performed against `main` at baseline `10884946bf654f49da38a202ff2415ee1953ad18`. This pass follows the exact Founder integration into the generic runtime command registry and distinguishes registered handler effects from the separate command-executor audit lookup.

**Founder decision-to-bus path**

`FounderSovereigntyCommandKernel.execute(request)` copies the caller's `founderAuthorized` boolean into `decision.accepted`. For an accepted decision, the inspected chain is:

`FounderRuntimeCommandIntegration.process(decision)`
→ `FounderSovereignRuntimeBridge.dispatch(decision)`
→ `FounderRuntimeIntentTranslator.translate(decision)`
→ `FounderCommandExecutionRouter.execute(intent)`
→ `FounderRuntimeCommandAdapter.adapt(execution)`
→ `FounderRuntimeCommandBusBridge.dispatch(packet)`
→ `runtimeCommandBus.dispatch(command)`.

The translator only rejects `accepted: false`; it maps an accepted decision to source `FOUNDER` and authority `ABSOLUTE`. The router returns `executed: true` without invoking a domain executor. The adapter carries the command string into `packet.command`; the bus bridge maps that string to `RuntimeCommand.type` and calls the generic bus. The packet's domain and authority are payload metadata; the generic bus does not validate them.

**Concrete generic registry effects**

| Source | Observed behavior | RB-01 implication |
|---|---|---|
| `core/commands/registerCommands.ts` | Imports `RuntimeCommandHandlers` and `RuntimeHealingCommandHandlers` for registration side effects, then registers `RuntimeCommandService`; application bootstrap calls `registerCommands()`. | These handlers are registered on the observed SPA bootstrap path. |
| `RuntimeCommandHandlers.ts` | `REFRESH_RUNTIME`, `CLEAR_EVENTS`, `INITIALIZE_SPATIAL`, and `ACTIVATE_COMPANION` only call `logRuntimeActivity` with “requested” messages. | These names do not perform the advertised mutations in the inspected handlers. |
| `RuntimeHealingCommandHandlers.ts` | `RUNTIME_HEALING_STATUS` reads status; `RUNTIME_HEALING_ANALYZE` calls `service.command.analyze()`; `RUNTIME_HEALING_EXECUTE` calls `service.command.execute()`. | These are concrete service calls, including an execution operation. The generic registry dispatch does not inspect Founder approval, packet domain, or packet authority. |
| `RuntimeCommandService.ts` | Registers a bus handler that logs `Executed <command.type>`. | This is activity logging, not a second authorization gate. |

Because the Founder kernel accepts an arbitrary command string, an accepted decision whose `command` equals a registered runtime command type is routed to that handler by `RuntimeCommandBus.dispatch`. In particular, the registered `RUNTIME_HEALING_EXECUTE` handler invokes the runtime-healing service's `execute()` method. This is a **conditional source-level capability**, not evidence that a production Founder producer currently submits that command: no production producer/caller for the Founder decision path was established in section 8.6.

**Separate CommandExecutor behavior and ordering**

`RuntimeCommandBus.dispatch` invokes `runtimeCommandRegistry.execute(command.type, command.payload)` first, then iterates bus handlers. Its constructor-installed handler calls `commandExecutor.execute({ commandId: command.id, actorId: "FOUNDER-001" })`. The Founder bridge creates a fresh random UUID for `command.id`; `CommandExecutor` looks up that value in the separate `CommandRegistry` and records `access_denied` when no matching command ID exists. This lookup occurs after registry execution and does not roll back or suppress the registry handler already invoked. The hard-coded actor label is not an authenticated Founder identity or approval artifact.

The generic bus does not await or propagate the return value from `runtimeCommandRegistry.execute`; it also does not gate registered handler execution on the `CommandExecutor` result. Therefore the separate command-ID audit result must not be represented as an authorization barrier for the preceding registry dispatch.

**Reachability and disposition**

- `registerCommands()` is called from the observed application bootstrap, so the generic command registry handlers are registered in that SPA path.
- The Founder binding is constructed by bootstrap but its returned instance is discarded; no production caller of `FounderExperienceCommandBinding.bind(decision)` or production producer of `FounderCommandDecision` was located in the bounded source inspection.
- The end-to-end Founder integration is demonstrated by tests that supply `founderAuthorized: true`; these are test evidence for wiring, not production approval provenance.
- The legacy Founder UI direct-dispatch path remains a separate candidate and is not needed to establish the conditional generic registry behavior above.

**Disposition:** the downstream dispatch path is now traced to concrete registered handlers. The generic registry has side-effecting runtime-healing operations and no local Founder-approval check; however, production reachability from a genuine Founder decision remains unproven because the decision producer/binding caller is still missing. This is stronger evidence of a potential authorization boundary gap, but it is not sufficient to claim a currently exploitable production bypass.

RB-01 remains **FOUND — REVIEW_REQUIRED**. Do not promote to TRACEABLE/VERIFIED and do not populate the governance evidence registry. No runtime code, security controls, command handlers, ACLs, or registry entries were changed.

### 8.8 RB-01 Runtime Healing execution, governance ordering, and recovery controls

Read-only inspection was performed against the current `main` source after section 8.7. This section distinguishes the command entrypoint, autonomous-loop decision, actual recovery side effect, and the separate machine-intervention security gate.

**Command entrypoint and execution chain**

The `RUNTIME_HEALING_EXECUTE` handler is registered as a side effect when `registerCommands()` imports `RuntimeHealingCommandHandlers.ts`. `RuntimeCommandBus.dispatch()` invokes `runtimeCommandRegistry.execute(command.type, payload)`, which can select that handler. However, the handler's `getHealingService()` calls `Kernel.get("runtime-healing")`; the current `core/kernel/Bootstrap.ts` registers only `WorldService`, `NavigationService`, and the spatial `src/core/services/RuntimeService`. It does not register `RuntimeHealingKernelService`. The current `ServiceRegistry.get()` throws `Service not found: runtime-healing` for the missing service, so this handler does not reach `service.command.execute()` under the observed production Kernel composition.

The factory `createRuntimeHealingKernelService()` composes the intelligence, memory, pattern, decision, governance, self-healing engine, manager, autonomous loop, and command service, but the bounded current-main constructor search found its only caller in `tools/architecture/runtime/RuntimeHealingKernelIntegrationTest.ts`; no production composition call was found. If a service instance were separately registered, `RuntimeHealingCommandService.execute()` would call `RuntimeHealingAutonomousLoop.run()` directly rather than `RuntimeHealingKernelService.executeCycle()`, so the service's `running` flag check in `executeCycle()` would not protect that command method.

**Autonomous-loop governance decision**

The loop:
1. analyzes runtime health and event signals;
2. captures healing event memory and derives patterns;
3. maps patterns to `AUTO_HEAL`, `REVIEW_REQUIRED`, or `BLOCK`;
4. evaluates each decision through `RuntimeHealingGovernanceGate`;
5. sets `approved = governance.some(result => result.decision === "ALLOW")`;
6. invokes `healingManager.heal()` when that aggregate boolean is true.

The governance engine evaluates registered Constitution, Security, and Safety rules. It returns immediately on any rule result other than `ALLOW`; if all rules allow, it returns `ALLOW` with rule ID `DEFAULT_ALLOW`. The safety rules require review for CRITICAL severity and deny non-recoverable requests. The loop maps only `AUTO_HEAL` to `recoverable: true`; other decision types map to false. It also normalizes the decision confidence string into the request severity and uses that same normalized value for confidence.

The aggregate `some(ALLOW)` condition is not a per-action authorization binding: one allowed governance result is sufficient to trigger a single `healingManager.heal()` call over the complete runtime health report set. The specific governance decision IDs are not passed to the manager or recovery engine.

**Actual recovery side effect and its security gate**

`RuntimeHealingManager.heal()` obtains current health reports and calls `RuntimeSelfHealingEngine.heal(reports)`. The manager only performs its Runtime Protocol transitions (`REQUESTED` → `VALIDATING` → `AUTHORIZED` → `APPROVED` → `EXECUTING` → `VERIFYING` → `COMPLETED` → `OBSERVED`) **after** awaiting the self-healing engine. Those protocol transitions validate request/context shape and evaluate the protocol Constitution guard; the shown manager does not use their result to authorize the recovery that has already been attempted. They therefore cannot be treated as pre-execution authorization evidence.

The recovery engine detects failures, creates a plan, and currently maps MEDIUM/HIGH/CRITICAL failures to `RESTART`; LOW maps to `IGNORE`. For `RESTART`, it invokes `SecurityEnforcementChain.enforce()` with capability `MACHINE_INTERVENTION`, resource equal to the runtime ID, the current security context, and the optional governance decision ID. The manager calls the engine without a governance decision ID. The enforcement chain checks context integrity and capability membership before its governance branch. The ordinary Founder activation path supplies only `EVIDENCE_READ` (see §8.11), so that context is denied at the `CAPABILITY` stage and does not create a governance review record. If a different context already contains `MACHINE_INTERVENTION`, the missing decision ID reaches the governance branch, which creates an immutable `DEFERRED` review record and denies the restart. In either observed case the engine records `SKIPPED` and does not call `RuntimeRegistry.restart()`.

If an existing decision ID is supplied on another call path, the enforcement chain additionally requires a valid security context, capability authorization, an `APPROVED` governance decision, and exact capability/resource scope equality before allowing the restart. The inspected manager path does not supply such an ID. On the current `main` baseline, `SecurityGovernanceDecisionService` exposes no approval/rejection mutation API and stores immutable `DEFERRED` records; the `APPROVED` prerequisite is therefore not producible through that service. For non-RESTART plans, the shown recovery method does not call the machine-intervention gate; `IGNORE` is rejected by `canRecover`, while `ESCALATE` can pass `canRecover` with zero retries but does not invoke restart in the loop. `RuntimeRegistry.restart()` itself stops and starts the selected in-process runtime.

**Audit and recovery limitations**

- `RuntimeHealingCommandAuditTrail` and `RuntimeHealingCommandGovernanceGuard` are separate classes; neither is called by the inspected command handler → command service → autonomous loop → manager → engine chain.
- The loop publishes ALLOW/BLOCKED event records for its governance results, but does not bind those records or decision IDs to the subsequent manager call.
- The manager's protocol evidence records protocol state transitions after the engine returns; it is not evidence that the protocol approved the prior side effect.
- The recovery engine records SUCCESS/FAILED/SKIPPED in in-memory history. No rollback or compensating recovery mechanism is implemented in the inspected engine. For a restart, the operation is a stop/start cycle; if start fails, the engine records FAILED but does not restore the prior running process/state.
- The manager passes no governance reference to the engine. With the ordinary Founder context, enforcement stops at the capability gate and returns no governance review ID. Only when a supplied context already carries `MACHINE_INTERVENTION` does the absent reference cause a deferred review ID to be returned; the manager does not attach a Founder approval provenance or durable operation receipt to the report.

**Disposition**

The source confirms a layered control arrangement, but not a fully integrated authorization transaction. The autonomous-loop governance `ALLOW` is an internal rule-engine result and is not itself Founder approval. The actual `RESTART` side effect is guarded by `MACHINE_INTERVENTION`: the ordinary Founder context is denied at the capability stage; if another caller supplies that capability, the missing decision reference is denied at the governance stage and creates a `DEFERRED` review record. The legacy decision store has no approval transition. The operation therefore remains blocked on the observed paths, despite the misleading post-execution protocol state sequence and the unbound aggregate governance boolean.

The Founder-originated generic bus command remains conditionally capable of invoking the healing loop, but the previously documented missing production Founder decision producer still prevents establishing a live production Founder-to-healing invocation. No evidence was found here that the inspected manager path successfully restarts a runtime without the machine-intervention gate.

RB-01 remains **FOUND — REVIEW_REQUIRED**. Do not promote to TRACEABLE/VERIFIED and do not populate the evidence registry. No runtime code, security policy, command handler, ACL, identity, or governance registry was changed.

### 8.9 RB-01 Security governance decision creation, approval-state gap, and enforcement binding

Read-only inspection was performed against `main` at baseline `72255edcdd8eb109e8402b898b1f471c0cc165f4` (2027-01-02). This pass rechecks the decision lifecycle against the current service implementation and tests. It supersedes the earlier §8.9 description recorded against baseline `6bc955cb8a69548bdc112451b67a47bbe9b5a42d`; the earlier approval-mutation description no longer matches current source.

**Decision creation and storage**

| Source | Observed behavior | RB-01 classification |
|---|---|---|
| `src/core/security/intelligence/SecurityThreatPipeline.ts` | Creates a review request through `ThreatGovernanceBridgeService`, then calls `securityGovernanceDecisionService.createDecision(reviewRequest)`. | Production path creates a deferred review record; it does not approve it. |
| `src/core/security/enforcement/SecurityEnforcementChain.ts` | For `MACHINE_INTERVENTION` without a governance reference, creates a review record with the requested capability/resource and returns `allowed: false` with the review-request ID. | Production enforcement path fails closed and records a pending review. |
| `SecurityGovernanceDecisionService.ts` | Exposes only `createDecision()`, `getDecision()`, and `listPendingDecisions()`. Its map is private; creation snapshots and freezes the decision, review request, signal, and scope. New records start as `DEFERRED`; an existing request ID returns the existing record. | In-memory, immutable deferred-decision store. No approval/rejection or public mutation operation exists. |
| `SecurityGovernanceDecisionTypes.ts` / `ThreatGovernanceReviewTypes.ts` | The status union declares `APPROVED`, `REJECTED`, and `DEFERRED`; the decision record carries IDs, review request, capability/resource scope, status, rationale, and timestamp. | The type permits status literals that the current service does not produce. No approver identity, Founder session, approval signature, evidence ID, expiry, nonce, or replay state is represented. |

The service keys records by `reviewRequest.id`, while each decision also has its own random `decision.id`. The enforcement chain returns and later looks up the review-request ID as `governanceDecisionId`; callers must not confuse it with the separate decision ID.

**Approval API and caller inventory**

The current `SecurityGovernanceDecisionService` has no `approveDecision()` or `rejectDecision()` method. The map is a JavaScript private field, and created records and nested request/scope objects are frozen. `getDecision()` returns that immutable record; `listPendingDecisions()` returns a detached array. The service therefore has no public service-level operation that can move a stored record from `DEFERRED` to `APPROVED`.

The current `SecurityGovernanceDecisionService.test.ts` explicitly asserts that `approveDecision`, `rejectDecision`, and a public `decisions` property are undefined. Its other cases verify immutable snapshots, deferred creation/retrieval, detached pending-list behavior, and unknown-ID handling. The previous test scenarios that directly invoked `approveDecision(requestId)` are not present in the current test file.

The bounded current-main repository search for `approveDecision` found only the negative reflection assertions in that test; it found no service definition and no active direct caller. Search for `securityGovernanceDecisionService` located the production creation/use paths in `SecurityThreatPipeline.ts` and `SecurityEnforcementChain.ts`, together with tests. No production approval UI, callback, or service that changes these records to `APPROVED` was identified. Search absence is bounded evidence, not a proof against external embedding or dynamic runtime injection.

**Enforcement-time checks and current effective result**

For `MACHINE_INTERVENTION`, `SecurityEnforcementChain.enforce()` first applies the integrity and capability gates. It then:
1. creates a deferred review record and denies when no governance reference is supplied;
2. denies an unknown reference;
3. denies any retrieved record whose status is not `APPROVED`; and
4. checks exact equality of both `scope.capability` and `scope.resource` before returning an allow result.

This is a meaningful enforcement-time capability/resource comparison, but it is conditional on an `APPROVED` record. The current service can only create immutable `DEFERRED` records and exposes no operation to produce the required state. The type union's `APPROVED` member is not itself an approval mechanism or proof that an approval path exists.

The current enforcement integration test verifies that a missing reference creates a `DEFERRED` record and that retrying with its ID remains denied while the record remains `DEFERRED`. The current Runtime Self-Healing security tests likewise verify that retrying with the returned review ID does not change the status or authorize the restart. No current test demonstrates a successful transition to `APPROVED` through this service.

Even if an `APPROVED` record were introduced by a different, currently unobserved mechanism, the inspected contract has no expiry check, one-time consumption, or replay marker. The in-memory record can be reused for repeated matching enforcement attempts; the timestamp is not checked for freshness in this chain.

**Disposition**

The current source establishes:
1. production paths can create immutable `DEFERRED` records and deny the guarded operation;
2. the enforcement chain checks context integrity, capability, approval status, and exact capability/resource scope before allowing `MACHINE_INTERVENTION`;
3. the decision service has no approval/rejection transition, no authenticated approval provenance, and no public mutation path; and
4. no current production caller or review UI that creates an `APPROVED` record was identified.

Accordingly, the current implementation is fail-closed for this governance decision store: its normal creation path cannot satisfy the enforcement chain's `APPROVED` prerequisite. This is a missing governance workflow/control-completeness gap, not evidence of a presently reachable unapproved approval transition through this service. Expiry and one-time-use controls would also remain absent if a separate approval mechanism were later introduced.

RB-01 remains **FOUND — REVIEW_REQUIRED**. Do not promote to TRACEABLE/VERIFIED and do not populate the governance evidence registry. No runtime code, approval service, UI, security policy, identity, ACL, or production configuration was changed.

### 8.10 RB-01 SecurityContext provenance, authentication runtime, and production exposure boundary

Read-only inspection was performed against `main` after section 8.9. This pass follows the context from local identity bootstrap through authentication activation, integrity/capability enforcement, server-side session resolution, and the production API edge disposition.

**Local SecurityContext construction and identity provenance**

| Source | Observed behavior | Classification / limitation |
|---|---|---|
| `src/core/security/IdentityService.ts` | Initializes a mutable in-memory identity with ID `FOUNDER-001`, role `System Founder`, level `Root`, and status `active`. `updateIdentity()` mutates the local object. | Local application identity data; not the authoritative Founder registry. |
| `src/core/security/identity/FounderIdentityBootstrap.ts` | Reads that local identity and constructs an `IdentityContext` with type `FOUNDER`, source `system-founder-bootstrap`, and `verified: true`. | The `verified` flag is assigned locally; this bootstrap does not query the authoritative registry or authenticate a person. |
| `src/core/security/context/SecurityContext.ts` | Creates a random context ID and initializes authentication as `UNAUTHENTICATED`, session as `INACTIVE`, capabilities empty, and context status `INVALID`. | Safe initial state; creating a context alone does not authenticate or authorize. |
| `src/core/security/context/SecurityContextBootstrap.ts` | Uses the local Founder identity bootstrap, creates a context, and stores it through `securityContextManager.setContext()`. Returns `success: true` for this construction step. | Bootstrap success means context construction, not successful Founder authentication. |
| `src/core/security/context/SecurityContextManager.ts` | Public `setContext(context)` stores the supplied object without validating its identity, authentication, session, or capabilities. | In-memory context holder, not an authentication authority or validation boundary. |

The local identity bootstrap's `verified: true` is therefore not independent proof of Founder identity. The actual authentication path must be considered separately.

**Authentication activation paths**

- `FounderAuthenticationRuntime` defaults to `DefaultDenyFounderAuthenticationSource`, which returns `null`. The application bootstrap explicitly constructs `LocalFounderAuthenticationSource` only inside the `import.meta.env.DEV` branch. That local source derives its identity from `FounderIdentityBootstrap` and returns `authenticated: true` whenever the local `verified` flag is true. This is a development-only shortcut in the observed application bootstrap, not production authentication evidence.
- The production browser integration is `ZaloLoginControl`. After an explicit Founder-login action, it uses `ZaloLinkedFounderSessionSource`, which makes same-origin, no-store requests to both the Founder session endpoint and the Zalo session endpoint. It accepts only a live linked Zalo session plus a well-formed server-returned Founder ID and timestamps. The browser does not read or supply the HttpOnly Founder bearer cookie or Founder ID.
- `FounderAuthenticationGateway` checks that the assertion is authenticated, has an identity and timestamp, and that its identity ID exactly matches the local context identity ID. `FounderAuthenticationActivation` additionally requires the local identity type to be `FOUNDER` and its local `verified` flag to be true. On success, it binds a local session and grants only `EVIDENCE_READ`.
- `ProductionFounderAuthenticationSource` is a separate injectable adapter; repository search found no production construction/wiring of it. The observed production browser route instead uses the server-backed `ZaloLinkedFounderSessionSource`. The synchronous `ZaloAuthenticationProvider` remains deny-by-default.

**Server-side Founder session authority**

The actual Founder server startup (`tools/founder-auth-server/start.ts`) wires:
- a provisioned credential file and `FounderCredentialAuthenticator`;
- `SqliteFounderIdentityRegistry` as the authoritative identity resolver;
- `FounderAuthenticationSessionService`;
- a persistent `SqliteFounderAuthenticationSessionStore`;
- the HTTP handler with exact allowed-origin and trusted-proxy address configuration.

The session service issues a session only after the Founder credential is verified, the credential snapshot is re-read and matched, and the identity resolver returns the exact same ID as an active, verified `FOUNDER`. On each session resolution it revalidates the credential binding and resolves the identity again; identity/credential failure clears sessions and fails closed. The HTTP session route requires a valid opaque token from the Secure, HttpOnly, SameSite=Strict host-only cookie, exact allowed Origin, and a trusted direct socket peer. It returns only the Founder ID and authentication timestamps, not the bearer token or internal session ID.

For the linked Zalo path, the Zalo server uses `SqliteFounderIdentityReadOnlyResolver`; it opens an existing registry read-only, checks the expected schema and full hash-chained audit history, and returns an identity only when it is an active, verified `FOUNDER`. The server-to-server linked-login request is HMAC-authenticated, time-bounded, nonce-protected, and revalidates the provisioned credential and authoritative identity before issuing a Founder session. These are source-level controls; they do not imply that the route is approved for production ingress.

**Integrity and capability gates: what they do and do not prove**

| Gate | Positive checks observed | Missing proof / limitation |
|---|---|---|
| `SecurityContextValidator.validate()` | Requires context ID, identity object, `AUTHENTICATED` state, `ACTIVE` session state, and `VALID` context status. | Does not resolve the identity against the authoritative registry, validate identity type/verified status, check a server session, or establish authentication provenance. |
| `SecurityContextIntegrityGate.check()` | Rejects missing, revoked, expired, structurally invalid, unauthenticated, or inactive-session contexts; requires provider, authentication timestamp, session ID/timestamps, and consistent context timestamps. | The timestamp checks are presence/order checks, not freshness checks. It does not call `FounderAuthenticationRuntime.revalidate()`, resolve the cookie/session server-side, or prove that the supplied object was issued by the authentication runtime. |
| `DefaultDenyEnforcementService.evaluate()` | Requires a valid context status, authenticated state, active session state, and explicit membership of the requested capability. | Treats those context fields and the capability array as supplied state; does not bind them to an authenticated session or authoritative identity. |
| `CapabilityGate.enforce()` | Delegates to default-deny evaluation and records an audit event with the context identity ID. | The requested resource is included in the result/audit description but is not independently bound to the capability grant by this gate. It does not establish Founder approval. |
| `SecurityEnforcementChain.enforce()` | Calls integrity then capability gates; for `MACHINE_INTERVENTION`, additionally requires an approved governance record with exact capability/resource scope equality. | Receives a caller-supplied context object and does not synchronously revalidate its server-side Founder session before accepting the fields. The separate approval method provenance gap remains as recorded in 8.9. |

`FounderAuthenticationRuntime.revalidate()` does perform a fresh source authentication check, compares the returned identity/provider/authentication timestamp with the active context, and verifies the local session remains active. The Zalo UI schedules this revalidation every 30 seconds while its Founder session is active and on window focus. However, the inspected `SecurityEnforcementChain` does not invoke `revalidate()` itself; it relies on the context object supplied by its caller. The periodic UI lifecycle check is therefore not equivalent to a synchronous session check at each protected operation.

The production Founder activation path observed here grants only `EVIDENCE_READ`. No production grant path for `MACHINE_INTERVENTION` was established in this pass. The test fixtures that assign `MACHINE_INTERVENTION` directly remain test evidence, not production capability-provisioning evidence.

**Production exposure disposition**

`docs/PRODUCTION_API_ROUTE_INVENTORY.md` explicitly states that no production API route is approved and that every `/__mysticos/*` route remains denied at the production edge pending individual review and approval. The Founder Auth login/session/logout routes and Zalo login/session/linked-account routes are listed as DENY candidates. The internal Founder↔Zalo service routes are separately marked DENY at browser/public ingress and loopback/service-channel only.

Consequently, the repository contains a server-backed Founder authentication/session implementation and a browser adapter for it, but the production edge policy does not authorize public exposure of those routes. Source implementation and integration tests do not establish that the services are deployed, configured with real provisioned stores/secrets, reachable through an approved edge, or operational in production. No live production Founder session was established by this read-only source inspection.

**Disposition**

- The development bootstrap has a local self-asserting Founder authentication source, but it is guarded by `import.meta.env.DEV` in the observed application bootstrap.
- The intended production browser path delegates identity proof to Founder/Zalo server-side session and registry checks, then binds the returned Founder ID to the local context. The session path grants only `EVIDENCE_READ`.
- Integrity and capability gates validate supplied context fields and explicit capability membership; they do not independently prove the context's server-issued provenance or synchronously revalidate a session on every protected operation.
- The production API inventory still denies every relevant browser-facing route. No production ingress or runtime availability can be inferred from source and tests.

This establishes a real distinction between development identity simulation, server-backed Founder authentication, and local enforcement of a mutable context object. It does not establish a production Founder-to-governance approval channel or authenticated approval provenance.

RB-01 remains **FOUND — REVIEW_REQUIRED**. Do not promote to TRACEABLE/VERIFIED and do not populate the governance evidence registry. No runtime, authentication, session, capability, enforcement, route, identity, ACL, or production configuration was changed. The next bounded read-only step is to trace every production assignment of `SecurityCapability` values and determine whether any non-test path can grant `MACHINE_INTERVENTION` or another Founder-reserved capability without an independently authenticated, action-bound approval.

### 8.11 RB-01 SecurityCapability grant inventory and MACHINE_INTERVENTION reachability

Read-only inspection was performed against `main` after section 8.10. The bounded search covered the central `SecurityCapability` union, every source occurrence of `MACHINE_INTERVENTION`, context construction and mutation, `SecurityContextManager.setContext()` call sites, Founder authentication activation, runtime execution policy, runtime healing, and the separate Council Reality recovery-review capability.

**Capability type and observed grant paths**

| Source / path | Capability behavior | Classification |
|---|---|---|
| `SecurityContext.ts` | New contexts initialize `authorization.capabilities` to an empty array. | Default context construction grants nothing. |
| `FounderAuthenticationActivation.activateFromAuthentication()` | After matching authenticated Founder assertion, verified local Founder identity, bridge, and active session, constructs a context with exactly `[\"EVIDENCE_READ\"]`. | Only observed Founder authentication activation grant; no `MACHINE_INTERVENTION`, `COMMAND_EXECUTE`, or recovery-review capability. |
| `CouncilSecurityContext.ts` | Constructs the Council system context with exactly `[\"EVIDENCE_READ\"]`. | System Council context does not grant machine intervention. |
| `SecurityContextBootstrap.ts` | Creates and stores a new Founder context; the created context retains its empty capability list. | Context bootstrap is not a capability grant. |
| `SecurityContextManager.setContext()` | Stores the supplied mutable context object without validation or capability filtering. | Generic in-memory setter; callers can supply a pre-populated object, but this is not itself a trusted grant authority. |
| `RevocationService.revoke()` | Clears the context capability array and revokes context/authentication/session state. | Revocation only; no grant path. |
| `CouncilRealityInspectionRecoveryServerSessionRegistry.issueFromTrustedAuthentication()` | Issues a process-local opaque session only when the supplied context already contains `REALITY_OPERATION_RECOVERY_REVIEW`. | Validates an existing capability; does not grant it. The caller must already possess trusted server-authenticated context and the capability. |

The repository search found no production assignment or append operation that grants `MACHINE_INTERVENTION`. Its observed positive assignments are test fixtures, notably `RuntimeSelfHealingEngine.security.test.ts`, where the test mutates a successfully authenticated context and explicitly appends `MACHINE_INTERVENTION` before calling the engine. Provider/bridge and enforcement tests likewise construct or mutate contexts with that capability. These tests prove enforcement behavior under an injected capability; they do not prove production provisioning.

The same distinction applies to `REALITY_OPERATION_RECOVERY_REVIEW`: it is present in the central type and is required by a server-side session registry/authorizer, but no production issuer or grant path was found. The server session registry's own contract says its caller must already have verified the authentication assertion and that process restart invalidates all sessions. The ADR explicitly records that this recovery session endpoint is not mounted, no trusted production issuer is wired, and no recovery capability has been issued. It is therefore a better-shaped authorization boundary in source, but not an active production capability grant.

**Production use sites for MACHINE_INTERVENTION**

| Use site | Required capability / resource | Resulting boundary |
|---|---|---|
| `ExecutionRuntimeCommandSecurityPolicy.resolve(\"EXECUTE_RUNTIME_ACTION\")` | `MACHINE_INTERVENTION` / literal resource `runtime`. | The provider resolves context only from the process-global `SecurityContextManager`, then invokes `SecurityEnforcementChain` before its handler. A context without the capability is denied. |
| `RuntimeSelfHealingEngine.recover()` | For RESTART, `MACHINE_INTERVENTION` / `failure.id`. | Calls the enforcement chain before `RuntimeRegistry.restart()`; if denied, returns `SKIPPED`. |
| `SecurityEnforcementChain.enforce()` | Requires capability membership and, for this capability, a decision in `APPROVED` with exact capability and resource equality. | No grant is performed by the chain. An approved decision alone cannot replace the context capability. |

No production source path was found that adds `MACHINE_INTERVENTION` to a context before either use site. The observed Founder activation path grants only `EVIDENCE_READ`; Council context also grants only `EVIDENCE_READ`. The test that adds machine intervention does so by direct mutation in test code. Consequently, based on the inspected repository paths, both the execution provider and runtime healing remain fail-closed for ordinary production contexts created through the observed authentication/bootstrap paths.

This is a bounded repository-source conclusion, not proof that no external host, embedding application, dynamic module, or untracked deployment code can mutate the global context or construct a custom context. In particular, `SecurityContextManager.setContext()` is a public, unvalidated setter and the context object itself is mutable. If an in-process caller can write to this singleton, the current architecture does not cryptographically or structurally distinguish a trusted capability grant from a caller-supplied array. No such production caller granting `MACHINE_INTERVENTION` was found in the inspected source.

**Decision scope mismatch across request creation and use**

A further source-level mismatch is present:

- `ThreatGovernanceBridgeService.createReviewRequest()` always sets scope to capability `MACHINE_INTERVENTION` and resource `signal.sourceEventId`.
- `ExecutionRuntimeCommandSecurityPolicy` requests the same capability with resource `runtime`.
- `RuntimeSelfHealingEngine` requests the same capability with resource `failure.id`.
- `SecurityEnforcementChain` requires exact equality of both capability and resource.

Therefore a decision created by the observed threat-review pipeline will not authorize either execution path unless its `signal.sourceEventId` happens to equal the exact resource requested by that path. No resource translation/binding or approval workflow bridging these distinct resource identifiers was found. This is a fail-closed interoperability gap, not a scope-check bypass.

**Production reachability and disposition**

- The normal Founder authentication activation grants only `EVIDENCE_READ`.
- No production grant path for `MACHINE_INTERVENTION` was found; its positive context mutations are test-only in the inspected tree.
- The runtime execution provider and self-healing restart path both require `MACHINE_INTERVENTION` and the additional approval check. The observed normal production context cannot satisfy the capability gate.
- The separate `REALITY_OPERATION_RECOVERY_REVIEW` flow has an injected server-side session authorizer and an opaque credential boundary, but the registry is process-local, the handler is not mounted by default, and no trusted production capability issuer/deployment was established.
- The public mutable context manager remains a trust-boundary weakness if an unreviewed in-process caller can set privileged capabilities. No such production grant caller was located.
- The generic threat-review scope uses `signal.sourceEventId`, while the two execution consumers use `runtime` and `failure.id`; exact scope matching makes those approval references non-interchangeable.

RB-01 remains **FOUND — REVIEW_REQUIRED**. The source evidence supports a current fail-closed disposition for the observed Founder-authenticated production path, but it does not establish a production approval channel, an authenticated privileged-capability issuer, or the absence of external mutation paths. Do not promote to TRACEABLE/VERIFIED and do not populate the governance evidence registry. No capability, context, enforcement, authentication, session, route, runtime, ACL, or production configuration was changed. The next bounded step is to trace whether the public mutable `SecurityContextManager` and its context object are reachable from any production-exposed module/API boundary, and to inspect the exact startup/build composition that could import or inject privileged context state.

### 8.12 SecurityContextManager reachability and SPA startup composition

A read-only repository search traced all `securityContextManager` references, `setContext()` writes, the production SPA entry, Founder login UI, command-provider exports, browser globals, and the production API/release boundary.

**Context manager module reachability**

| Path / surface | Observed exposure | Security interpretation |
|---|---|---|
| `src/core/security/context/SecurityContextManager.ts` | Exports the singleton with public `setContext`, `getContext`, `clearContext`, and `subscribe`. `setContext` stores the supplied object directly; `getContext` returns the same mutable object. | In-process module API with no internal writer authentication, object cloning, schema validation, or capability filtering. |
| `src/core/security/context/index.ts` | Re-exports `securityContextManager` and context bootstrap/types. | Internal source-module barrel; it is not an HTTP endpoint or browser global. |
| `src/core/security/index.ts` | Also re-exports `securityContextManager`. | Another source-module import path. Repository search found no assignment of this singleton to `window` or `globalThis`. |
| `window.__MYSTICOS_COUNCIL_CONSULT__` | `bootCommunication.ts` exposes a function that obtains the current context with `getContext()`, rejects when absent, then invokes Council evidence consultation. The runtime query path explicitly enforces `EVIDENCE_READ`. | Read/consult bridge, not a context setter or capability-grant interface. |
| Browser/API surface | No `window.securityContextManager`, `globalThis.securityContextManager`, or HTTP handler that accepts a SecurityContext/capability array was found in the traced source. | No direct browser-global or HTTP setter surface was evidenced. This does not prevent other same-origin application code from importing the module. |

**All observed context writes, classified**

- Production SPA source writes:
  - `SecurityContextBootstrap.ts` stores the newly constructed Founder context. `createSecurityContext()` initializes the capability list empty and authentication/session inactive.
  - `FounderAuthenticationRuntime.ts` stores the result of the authentication gateway, or the unauthenticated bootstrap context after an authentication error. A successful result receives the existing `EVIDENCE_READ`-only policy from `FounderAuthenticationActivation`.
  - The same runtime's `revalidate()` writes a copy of the existing context with an updated local session activity timestamp; it does not add capabilities. `deactivate()` clears the singleton.
- Non-SPA/tooling write:
  - `tools/council/recommendation.ts` installs a generated Council context for that standalone recommendation tool. This is not imported by the production SPA entry and grants only `EVIDENCE_READ`.
- Test-only writes:
  - `src/test/browser/bootstrapFounderSecurityContext.ts` and the Vitest/browser integration fixtures construct or inject contexts for tests.
  - The other `setContext()` search results are tests or test helpers; the privileged `MACHINE_INTERVENTION` mutation remains in `RuntimeSelfHealingEngine.security.test.ts`.
- No other production-source writer was found in the repository-wide code search. The manager's setter remains callable by any in-process module that imports the singleton, so the conclusion is about observed callers, not an enforced module-level access-control boundary.

**Observed production SPA composition**

`index.html` loads `/src/main.tsx`. The main entry imports `App`, imports and invokes `MysticOSApplicationBootstrap`, awaits the bootstrap promise, and only then calls React `createRoot(...).render(<App />)`. `App` renders `MysticOSSpatialCompositionRoot` and `ZaloLoginControl`.

Inside `MysticOSApplicationBootstrap`:

1. The `FounderAuthenticationRuntime(new LocalFounderAuthenticationSource())` activation is inside an `import.meta.env.DEV` conditional. The branch is not executed in a production build.
2. In the traced production branch, startup continues through `bootCommunication()`, `bootstrap()`, and then `GenesisActivation()` without an earlier production call to `FounderAuthenticationRuntime.activate()` or another observed `setContext()` writer.
3. `GenesisActivation()` reads `securityContextManager.getContext()` and throws unless the context is non-null, `VALID`, `AUTHENTICATED`, has an `ACTIVE` session, and includes `EVIDENCE_READ`.
4. The explicit Zalo-linked Founder login is implemented inside the `ZaloLoginControl` React component. Its `loginFounder()` handler calls `FounderAuthenticationRuntime.activate()`, but the component is not mounted until after the awaited application bootstrap succeeds.

This creates a source-evidenced startup-order dependency in the normal production SPA path: the Founder context required by `GenesisActivation()` is only established through a UI action whose component is rendered after that activation. With the in-memory manager initially empty and no earlier production writer in the traced startup, `GenesisActivation()` is expected to throw and prevent the login UI from mounting. The DEV-only local authentication branch runs before Genesis and therefore does not demonstrate the production path. An external host or untracked pre-bootstrap injection could alter this outcome, but none was found in the tracked SPA composition.

This finding is a **production availability / composition blocker**, distinct from privileged capability escalation. The normal Founder login path, when reached, still grants only `EVIDENCE_READ`; no `MACHINE_INTERVENTION` grant was discovered.

**Command and runtime reachability boundary**

- `ExecutionRuntimeCommandProvider` is exported through its command-directory barrel and is constructible through `ExecutionRuntimeCommandFactory`, `ExecutionRuntimeCommandIntegration`, and `ExecutionRuntimeCommandRuntimeBridgeAdapter`. Repository search found the definitions/exports and security tests, but no production application bootstrap or SPA surface that instantiates or calls this provider integration.
- `core/kernel/Bootstrap.ts` imports `RuntimeService` from `src/core/services` and registers that spatial service (which composes `SpatialRuntime` and `runtimeScheduler`); it does not register the separate `src/core/runtime/RuntimeService.ts` healing class. The latter constructs a `RuntimeSelfHealingEngine` and exposes `heal()` / `autoHeal()`, but the bounded current-main source search found no production caller of those methods. Do not attribute the healing methods to the Kernel-registered spatial service. The separately registered `RUNTIME_HEALING_EXECUTE` handler is also not a working route to its service under the current Kernel composition, as corrected in §8.8.
- The SPA's only observed window bridge related to SecurityContextManager is the Council consultation/evidence bridge described above. No window bridge was found for direct runtime command execution or context mutation.

**HTTP and static release boundary**

`docs/PRODUCTION_API_ROUTE_INVENTORY.md` remains inventory-only and explicitly denies every `/__mysticos/*` path at the production edge pending individual review and approval. `docs/STATIC_SPA_RELEASE_CONTRACT.md` requires a static-only release and prohibits exposing Vite dev/preview servers, API proxies, Node ports, secrets, or backend credentials through that release. These tracked documents express the intended deployment boundary; they do not prove the deployed edge configuration or current live listener state.

**Disposition**

- The manager is reachable to in-process source modules through imports and barrel exports, and it exposes an unvalidated mutable context setter. This is an internal trust-boundary weakness, not a tracked browser-global or HTTP API exposure.
- The traced production SPA writer is the Founder authentication flow. Its successful activation grants `EVIDENCE_READ` only; its revalidation preserves existing capabilities.
- The normal production SPA startup order appears unable to reach the UI-driven Founder login because Genesis requires the context before React renders that UI. This is a source-level availability/composition blocker requiring separate Founder review before any startup change.
- No tracked production setter path or external API was found that grants `MACHINE_INTERVENTION`. No evidence supports an actual unauthenticated privileged-capability injection or a successful production runtime intervention.
- Static release and route inventory documents specify a closed production API boundary, but deployed configuration/runtime reachability remains unverified.

RB-01 remains **FOUND — REVIEW_REQUIRED**. This investigation does not promote the boundary to TRACEABLE/VERIFIED and does not authorize a fix to startup order, context mutability, authentication, capability issuance, route policy, or production deployment. Do not populate the governance evidence registry. No runtime, authentication, capability, session, route, ACL, or production configuration was changed.

The next bounded step is to record a Founder decision on the production bootstrap dependency and separately define the evidence required to verify the deployed static-only edge; do not implement a startup workaround or expose an API as part of this investigation.

### 8.13 Founder decision brief: production authentication ordering and static-edge verification evidence

This section converts the section 8.12 findings into decision options and an evidence checklist. It is a design/evidence record only. It does not select a production architecture on behalf of the Founder, approve any API route, enable authentication, alter startup order, or claim a live deployment state.

**A. Authentication / Genesis sequencing options**

The relevant source facts are:

- The observed SPA entry awaits `MysticOSApplicationBootstrap()` before mounting `App`.
- The production branch of that bootstrap does not invoke `FounderAuthenticationRuntime.activate()` before `GenesisActivation()`; the existing local authentication branch is DEV-only.
- `GenesisActivation()` rejects a missing, unauthenticated, inactive, invalid, or non-`EVIDENCE_READ` context.
- The React-mounted `ZaloLoginControl` is the current explicit UI path into `FounderAuthenticationRuntime.activate()`; the component is mounted only after application bootstrap has completed.
- The existing post-boot E2E test uses a test-supplied `FounderAuthenticationSource` returning a synthetic successful assertion. It demonstrates the order `activate() → bootstrap() → GenesisActivation()`, not production authentication availability.
- The Zalo account-linking design still states **PRODUCTION AUTHENTICATION NOT ENABLED**. Its production prerequisites include a configured server-side Founder authentication authority, verified Founder identity-registry resolution, deployed link/audit/session operations, and staging verification. The production route inventory currently denies Founder Auth and Zalo browser routes at the edge.

| Option | Proposed sequence | Advantages | Blocking issues / risks | Disposition |
|---|---|---|---|---|
| A — Authenticate before the existing bootstrap | Attempt to resolve an existing Founder session before calling the existing application bootstrap; only proceed to Genesis if the resulting context is valid. | Small conceptual change to the order; preserves the existing Genesis gate. | A first-time or logged-out user has no mounted UI to complete the explicit Zalo/Founder flow. Session restoration cannot replace the missing-login path. The existing production Founder/Zalo authority and browser routes are not enabled. | Incomplete on its own; cannot be adopted as the complete flow. |
| B — Authentication-only shell, then protected application bootstrap | Mount a minimal authentication-only shell first. Allow explicit login or a separately reviewed existing-session restore. On successful server-backed Founder authentication, publish the existing least-privilege context, then run the protected application/Genesis stage. Keep operational surfaces unavailable until Genesis succeeds. | Resolves the ordering dependency without weakening the existing Genesis gate; retains explicit Founder interaction and the current `EVIDENCE_READ` least-privilege activation. | Requires an approved staged-bootstrap contract, safe separation of shell from operational surfaces, duplicate/single-flight and shutdown handling, and production Founder/Zalo authority, routes, and staging verification. | Approved by Founder on 2027-01-01 for bounded application-composition implementation; production enablement remains excluded. |
| C — Add an independent standalone authentication endpoint/page before SPA bootstrap | Authenticate outside the main SPA, then redirect to the SPA with a server-issued session. | Separates authentication presentation from operational app startup. | Introduces or changes browser routes, origin/cookie/CSRF behavior, edge routing, redirect validation, and deployment dependencies. Production API routes are currently denied. | Separate route/security design and explicit approval required; not selected. |
| D — Start Genesis without a valid Founder context or synthesize a default `EVIDENCE_READ` context | Permit Council/Genesis startup while Founder authentication is absent, or create a context to satisfy the gate. | Avoids the visible startup failure. | Bypasses the existing authentication prerequisite, turns a missing identity/session into apparent authority, and conflicts with the fail-closed boundary and RB-01. | Rejected as an unsafe workaround; must not be implemented. |

**Approved sequence — Option B (Founder decision 2027-01-01)**

The Founder approved this ordering on 2027-01-01. Implementation is limited to the decision record above:

1. Load a minimal authentication-only shell with no operational command, Council, runtime-healing, evidence-recovery, or privileged execution surface.
2. Attempt session restoration only through a configured trusted server-side Founder session source. Do not read or expose the HttpOnly cookie in browser code and do not infer Founder identity/capability from Zalo profile data.
3. If restoration is unavailable, show explicit login/link actions in the shell. Do not call Genesis and do not silently create an authenticated context.
4. On successful Founder authentication, require the existing exact verified-identity match and existing `EVIDENCE_READ`-only activation. Reject stale, missing, mismatched, expired, or revoked assertions.
5. Only after a valid active context is installed, execute the protected application bootstrap and `GenesisActivation()`. Preserve single-flight behavior and shutdown/rollback handling if either stage fails.
6. Mount operational application surfaces only after the protected stage reports success. Failed authentication or failed Genesis leaves the shell in a non-operational state.
7. Keep production enablement blocked until Founder Auth/Zalo authority wiring, server data stores, routes, edge policy, staging evidence, and a separate explicit production approval are complete.

This candidate statement alone did not authorize a source change. The explicit Founder decision recorded below supersedes that limitation and authorizes the bounded Option B application-composition implementation.

**B. Minimum evidence package for actual static-only edge verification**

The tracked source documents establish policy, not deployed state. In particular:

- `config/windows-services.manifest.json` is `staging-inventory-not-installable`; production activation and installation are explicitly unauthorized. Caddy's activation is blocked pending artifact/config review; executable entry point, package lifecycle, listener, dependencies, and health probe are not established in the manifest.
- The Caddy edge audit reads tracked manifest/design/route documents only. It explicitly does not inspect the ignored local Caddyfile, installed binary, certificate/private key, process, service, or listener.
- `docs/PRODUCTION_API_ROUTE_INVENTORY.md` denies all mapped API routes at the production edge and keeps internal service routes off browser/public ingress. This is not proof of the loaded Caddy configuration.
- `docs/STATIC_SPA_RELEASE_CONTRACT.md` requires a source revision, build record, complete `dist/` file inventory and hashes, static-only contents, reviewed release path, read-only serving ACL, and rollback preservation. It states that the tracked contract does not inspect a local build artifact.
- `docs/WINDOWS_11_OPERATIONS_MANAGER_DESIGN.md` is target architecture only; the canonical hostname and direct-edge versus managed-tunnel topology remain unresolved.

The following read-only evidence is required before describing a deployed edge as static-only:

| Evidence group | Required observation | What it establishes | What it does not establish alone |
|---|---|---|---|
| Host / deployment identity | Host identifier, OS/build, UTC timestamp, active deployment root, canonical hostname and selected ingress topology. Redact account names/identifiers not required for the review. | Which machine and deployment snapshot the evidence describes. | That this deployment matches the reviewed source. |
| Release provenance | Source commit; build command and toolchain versions; release metadata; complete relative-path inventory of the served static directory; SHA-256 and byte length for every file. Confirm no server bundle, environment file, secret, evidence/data directory, or unreviewed file is published. | Artifact provenance and exact static payload. | That the edge serves this directory or that its ACL is safe. |
| Release filesystem boundary | Canonical release path, volume, owner and effective DACL/read-write access for the Caddy serving identity; prior release/rollback path retained. | Whether the served content is confined and read-only to the serving identity. | That Caddy is actually configured to use this path. |
| Caddy executable and service | Actual executable path, file version, SHA-256/signature result, service name/state/start mode, configured service account, and process image/command line/PID. Do not collect credentials or private-key contents. | Which executable and process/service are active and under which identity. | That the loaded routing configuration is static-only. |
| Loaded and on-disk configuration | Exact configuration path and SHA-256; syntax validation result; read-only export of the active Caddy Admin API configuration when enabled; compare active configuration to reviewed file. Redact certificate/key material, environment secrets, and tokens before retaining evidence. | What configuration is present on disk and what Caddy actually loaded. | Public reachability, correct DNS, or end-to-end behavior. |
| Route / upstream policy | Active host/site matchers, document root and SPA fallback; all file-server, rewrite, handle, route, reverse-proxy, forward-auth, and upstream directives. Verify no Vite dev/preview upstream, Node listener, catch-all proxy, API upstream, or management endpoint is exposed by the intended static-only site. | Whether the active edge configuration serves only the reviewed static SPA and has no unintended backend route. | Firewall, DNS, tunnel, or external network state. |
| Listener / ingress topology | Actual listening addresses and ports, owning PIDs, Windows Firewall effective rules for ingress, DNS resolution for the chosen hostname, and the selected direct-edge or managed-tunnel path. Confirm application Node services are loopback-only and no backend port is exposed externally. | Actual host-level network binding and intended ingress path. | Application correctness or route-level authorization. |
| Safe HTTP behavior | Through the selected hostname, retrieve only the SPA document and allowlisted static assets and compare content hashes. Exercise a unique inert unknown path and non-mutating checks for reserved prefixes; never send state-changing POSTs to an unapproved production API merely to test denial. Record status, headers, and response hashes without cookies or credentials. | The observed external response for the tested static and negative paths. | Complete route coverage unless reconciled with the active configuration and route inventory. |
| Health and logs | Caddy service health evidence, startup/runtime logs around the same timestamp, and error evidence with secrets/cookies redacted. The current manifest marks Caddy health unsupported, so a supported health contract must be separately defined before treating this group as PASS. | Operational state during the evidence window. | A persistent guarantee outside that observation window. |

Evidence must be collected from the actual target host and tied to the same deployment timestamp/release identity. A successful source audit, a local Vite/Caddy development profile, a pinned Caddy download, a design diagram, or a policy document cannot substitute for the active process/configuration/listener/artifact evidence above. No production API route should be probed with a mutating method while its edge disposition remains DENY.


**Founder decision record — 2027-01-01**

**Decision: APPROVED — OPTION B.** The Founder explicitly selected the authentication-only shell followed by successful Founder authentication, protected application bootstrap, and only then Genesis activation.

The approval covers the staged bootstrap architecture and the pre-authentication shell presentation described above. It authorizes implementation of that sequencing contract within the existing authentication and least-privilege boundaries, subject to all of the following constraints:

- Preserve the current fail-closed Genesis checks. Do not invoke Genesis before a non-null, valid, authenticated Founder context with an ACTIVE session and `EVIDENCE_READ` is established.
- The pre-authentication shell must not expose operational commands, Council work, runtime healing, evidence recovery, privileged execution, or other protected application surfaces.
- Reuse the existing server-backed Founder authentication/session validation path. Do not infer identity or authority from Zalo profile fields, create a synthetic Founder context, accept caller-supplied capability arrays, or add capabilities.
- Preserve exact verified-Founder identity matching, single-flight behavior, stale-request protection, and logout/revocation behavior.
- If authentication or protected bootstrap/Genesis fails, remain in a non-operational shell and fail closed. Do not mark the application ready or mount protected surfaces.
- Any local development authentication behavior must remain explicitly DEV-only; do not use the local source as production proof.

**Explicit exclusions — not approved by this decision:** production Founder Authentication authority wiring or enablement; Zalo provider production configuration or enablement; Founder/Zalo credential, identity, key, or database provisioning; exposing or approving any `/__mysticos/*` route; Caddy/static-edge deployment; DNS, firewall, tunnel, service, ACL, or account changes; changes to Founder identity semantics; and any grant of `MACHINE_INTERVENTION`, `REALITY_OPERATION_RECOVERY_REVIEW`, or other additional capability. Each remains subject to its own source-backed review and explicit approval.

The implementation must be a bounded application-composition change only. Any discovered need to cross an excluded boundary is a stop condition requiring a separate Founder decision. This approval does not establish production authentication readiness or production deployment evidence.

**C. Decision and approval boundaries**

- Founder decision recorded: Option B and its staged authentication/bootstrap contract, including the pre-authentication shell before Genesis, are approved for bounded application-composition implementation.
- Separate Founder decision required: enable/configure production Founder Auth and optional Zalo authority/routes, including the exact ingress and session architecture. The local source implementation and synthetic E2E fixture are insufficient.
- Separate deployment approval required: select canonical hostname and ingress topology, approve the exact static release path/ACL, approve Caddy executable/service identity and active config, and verify the live evidence package.
- The Founder decision above explicitly authorizes the bounded Option B application-composition implementation. No route exposure, service installation, credential provisioning, identity/capability mutation, Caddy configuration, firewall/DNS/tunnel change, or production activation is authorized.

RB-01 remains **FOUND — REVIEW_REQUIRED**. The Founder has approved Option B for bounded application-composition implementation; that decision does not approve production Founder Auth/Zalo enablement, API route exposure, privileged capability issuance, or production-edge deployment. Live deployment evidence has not been supplied. Do not promote to TRACEABLE/VERIFIED and do not populate the governance evidence registry. The implementation checkpoint and its unverified local gate status are recorded in section 8.14.

### 8.14 Option B application-composition implementation checkpoint

The Founder-approved Option B application-composition change is committed directly to `main`. The implementation is bounded to the sequencing and presentation contract approved in section 8.13.

**Source commits**

| Commit | Purpose |
|---|---|
| `151afad85c1d882d27222ce7eebbad847b4a8f43` | Introduce the authentication-first application host, protected-bootstrap preflight, and focused tests. |
| `a1ac029561933578f928d8bec64b038db8d097fb` | Hide the protected UI immediately when the Founder session begins ending; stop the protected application before reloading. |
| `f25fa1f905c7d5bcb2173e8d6bf0c5352ef2208d` | Add regression coverage for immediate protected-UI locking on session end. |
| `0a6d1d6252368aa770dc343725f179650354f349` | Preserve logout outcome on the locked shell instead of immediately reloading the page. |
| `f687b3da5dcbe48a83d79dcebe3d42f8a3b6c346` | Complete session-end state typing and connect the pre-authentication session callbacks. |
| `d54ddea93dd6eee432b77027b62e41f8d23ee17c` | Keep a Zalo-only pre-authentication session end from loading protected shutdown modules; add regression coverage. |
| `10d307e148a16818171a5f7ed545b36f60da9870` | Prevent a second Founder login action while the current Founder session is active; extend the login regression tests. |
| `bce7583dd` | Complete the bounded Option B Founder bootstrap/logout regression updates and resolve the `qrcode.react` TypeScript dependency; all four local gates passed. |

**Implemented composition**

- `src/main.tsx` now mounts `MysticOSApplicationHost` immediately rather than awaiting the full operational bootstrap before the first React render.
- `MysticOSApplicationHost` initially renders only the authentication shell and the existing `ZaloLoginControl`. It does not statically import the operational `App` or protected bootstrap module; both are loaded only after the Founder authentication callback succeeds.
- Development-only local authentication is now performed by the host behind the explicit `import.meta.env.DEV` check. The `LocalFounderAuthenticationSource` is not used by the production branch.
- Successful existing-session restoration or successful linked Founder login signals the host to begin the protected bootstrap. Repeated callbacks share one bootstrap promise.
- `FounderApplicationBootstrapGate` rejects missing, invalid, unauthenticated, unverified/non-Founder, inactive-session, empty-session-ID, invalid-authentication-timestamp, or non-`EVIDENCE_READ` contexts before application registration begins.
- The existing `MysticOSApplicationBootstrap` registration sequence and `GenesisActivation()` gate remain in place and run only after the new preflight succeeds. Genesis conditions were not weakened.
- `ZaloLoginControl` retains its existing server-backed authentication source and route calls. It now notifies the host after successful Founder authentication, at the beginning of session termination, and after termination completes. Session loss/logout immediately removes the protected application surface. The host shuts down an already-started protected application, preserves the server logout result on the locked shell, and offers a reload to begin a new page lifecycle. Ending a Zalo-only session before protected bootstrap does not import protected shutdown code. While a Founder session is active, the UI no longer offers a second login action that would unnecessarily deactivate and reactivate the current context.
- `App.tsx` now contains only the protected spatial composition root; the authentication control is owned by the application host and remains mounted across the locked/ready transition.

**Changed source and regression files**

- `src/main.tsx`
- `src/App.tsx`
- `src/composition/MysticOSApplicationHost.tsx`
- `src/composition/MysticOSApplicationBootstrap.ts`
- `src/composition/FounderApplicationBootstrapGate.ts`
- `src/features/zalo-auth/ZaloLoginControl.tsx`
- `src/composition/MysticOSApplicationHost.test.tsx`
- `src/composition/FounderApplicationBootstrapGate.test.ts`
- `src/features/zalo-auth/ZaloLoginControl.test.tsx`

**Scope verification by source inspection**

- No production Founder Auth or Zalo service was started or enabled.
- No `/__mysticos/*` route was approved or exposed by this change.
- No credential, identity registry, key, session-store schema, capability grant, ACL, service identity, Caddy configuration, DNS, firewall, tunnel, or deployment setting was changed.
- The application still cannot proceed when the existing production Founder authentication endpoint/session source is unavailable. It remains in the authentication-only shell; this implementation does not simulate production authentication.
- The protected application is not mounted when authentication or protected bootstrap fails. The failure shell offers a full reload rather than attempting a second bootstrap after the application shutdown lifecycle has completed.

**Verification status — completed 2027-01-01**

- Final implementation commit: `bce7583dd` (`Fix Option B Founder bootstrap and logout tests`), pushed successfully to `origin/main`; parent shown by the push result: `010842bc2`.
- Local Windows workspace gates: **Prettier PASS; ESLint PASS; TypeScript PASS; Vitest PASS**.
- Focused Vitest result: **3 test files passed; 23 tests passed**.
- The local gate run emitted a Vite config-loader compatibility warning and Git LF/CRLF conversion warnings; neither caused a gate failure.
- No GitHub Actions workflow was run or used as a substitute for local verification.
- Option B is **DONE for the approved bounded application-composition scope**. This is local source/gate evidence, not production authentication or deployment evidence.

**Workstream status — TEMPORARILY PAUSED (2027-01-01)**

- Option B bounded application-composition implementation is complete; no outstanding local gate or push action remains in this checkpoint.
- Resume only from a new, explicitly approved task. Any production Founder Auth/Zalo enablement, API route exposure, credentials/identity/key/database provisioning, capability change, ACL/service/account change, Caddy/static-edge deployment, DNS/firewall/tunnel change, or production activation remains separately gated and is not authorized by this checkpoint.
- Preserve the authentication-only pre-auth shell, fail-closed protected bootstrap/Genesis sequence, and existing `EVIDENCE_READ`-only boundary while paused.

RB-01 remains **FOUND — REVIEW_REQUIRED**. This implementation checkpoint does not approve production Founder Auth/Zalo enablement, API exposure, privileged capability issuance, or production-edge deployment. Do not promote RB-01 to TRACEABLE/VERIFIED and do not populate the governance evidence registry.


### 8.15 RB-01 B-04B Founder Governance approval/consent primitives and production integration boundary

Read-only inspection was performed against the current `main` source after the B-04B approval-signing and durable pending-consent tranches. This section distinguishes the presence of cryptographic approval primitives from a composed production approval channel and from an operation that consumes the approval before execution.

**Approval issuance and verification primitives**

| Source | Observed behavior | RB-01 classification |
|---|---|---|
| `FounderGovernanceApprovalService.ts` | Resolves the supplied opaque session token through the server-side Founder session service; snapshots the exact action, resource, change set, and server-owned policy revision; binds Founder ID/session ID, digest and canonicalization versions, approval time, expiry (maximum lifetime 60 seconds), nonce, signing key ID, and Ed25519 signature. It resolves the same session again before persisting through an injected authoritative store. | Strong server-side approval-issuance primitive with exact request binding and session revalidation. It is not a route or production caller. |
| `FounderGovernanceApprovalFileSigner.ts` | Loads the separately provisioned PEM private key and validates its type and match against the trusted public key for the configured signing key ID. | Signing-key custody primitive; does not provision the key or configure its filesystem ACL. |
| `FounderGovernanceApprovalVerifier.ts` | Resolves only explicitly trusted public keys by key ID, validates the immutable record shape, and verifies the Ed25519 signature. | Signature-verification primitive; it does not itself authorize or execute an operation. |
| `SqliteFounderGovernanceApprovalStore.ts` | Persists immutable approval records in a persistent SQLite ledger. The permitted state change is one-time consumption; deletion is prohibited by the schema triggers. | Durable approval-ledger primitive; no service composition or operation dispatch is supplied by the store. |
| `FounderGovernanceApprovalConsumptionService.ts` | Re-resolves the live Founder session, matches Founder/session IDs, action, resource, request digest, and policy revision, verifies the signature, revalidates the session and expiry, then atomically calls ledger `consumeOnce()`. It returns the consumed approval record. | Session-bound, exact-scope, signed, expiring, one-time consumption primitive. It does not dispatch the approved operation. |

The approval intent includes an explicit `changeSet`; its canonical digest is bound with the action, resource, and server-owned policy revision. The approval service's source comment requires callers to invoke `approve()` only after explicit Founder confirmation. The method itself receives a session token and intent; it does not independently prove a user-interface confirmation event or consume a pending-consent challenge.

**Pending-consent primitive**

`FounderGovernancePendingConsent.ts` and `SqliteFounderGovernancePendingConsentStore.ts` define a separate durable, one-time challenge store. Its immutable record binds the consent ID, Founder ID, Founder session ID, intent/digest, policy revision, creation time, and expiry (maximum lifetime 60 seconds). The raw challenge is accepted at creation and is not returned by reads; consumption checks the challenge and identity/session binding. The contract explicitly requires callers to obtain Founder identity and session IDs from the live server-side session, not request fields.

This store is not wired into `FounderGovernanceApprovalService.approve()`: the approval service has no pending-consent store dependency or consumed-consent receipt input. No orchestration service was found that creates a consent challenge, presents the exact challenge-bound intent for Founder confirmation, consumes that challenge, and then issues the corresponding approval as one governed workflow. The pending-consent and approval ledgers are separate SQLite stores; no cross-store transaction or durable handoff record joining their state transitions was found.

**Production composition and route inventory**

| Production boundary | Current source observation | Result |
|---|---|---|
| `tools/founder-auth-server/start.ts` | Composes the credential file store, SQLite Founder identity registry, credential authenticator, durable Founder session store/service, and optional Zalo Step-Up issuer/nonce store. It does not import or instantiate the Governance approval signer, approval service, verifier, approval ledger, pending-consent store, or consumption service. | The new Governance primitives are not part of the Founder Auth server composition. |
| `FounderAuthenticationHttpHandler.ts` | Exact route allowlist contains Founder login/session/logout and, when configured, the Zalo Step-Up and linked-login service routes. All other request targets receive 404. | No HTTP route creates pending consent, issues an approval, or consumes an approval. |
| Current-main code search | Constructor searches for `FounderGovernanceApprovalService` and `FounderGovernanceApprovalConsumptionService` locate their implementations and test instantiations; no production construction/caller was located. The pending-consent store search likewise locates its implementation and tests, not a production orchestrator. | Test-backed primitives exist, but a production approval/consent producer and consumer are not established. Search absence remains bounded to tracked/indexed source. |

**Separation from existing enforcement and runtime paths**

The B-04B signed approval ledger is separate from `SecurityGovernanceDecisionService`. The existing `SecurityEnforcementChain` still asks that in-memory service for a review-request ID, then requires its decision status to be `APPROVED` and its capability/resource scope to match. No adapter was found that resolves a B-04B approval ID, verifies/consumes the signed approval, and supplies the resulting authorization to that enforcement chain. The legacy service still creates immutable `DEFERRED` records and has no approval transition, as recorded in §8.9.

Likewise, `FounderGovernanceApprovalConsumptionService.consume()` returns a consumed record but has no operation handler, command dispatch, Supervisor handoff, or capture-worker invocation. A successful primitive-level consume therefore cannot be interpreted as successful authorization and execution of a real operation.

**Disposition**

B-04B materially advances the cryptographic and durable data primitives for Founder approval: the code now has session-bound Ed25519 issuance, trusted-key verification, a persistent approval ledger, one-time consumption, and a separate durable pending-consent challenge store. These are meaningful source-level building blocks and must not be described as nonexistent.

They do **not** yet establish a production Trusted Producer or end-to-end Founder-authorized execution path. The missing elements are the explicit-consent orchestration, production service/store/signer composition, an approved authenticated route or equivalent trusted caller, a consumer adapter into the relevant enforcement/operation boundary, and operation/result binding. The current route inventory and production enablement restrictions remain unchanged.

RB-01 remains **FOUND — REVIEW_REQUIRED**. Do not promote to TRACEABLE/VERIFIED and do not populate the governance evidence registry. No runtime code, HTTP route, approval service composition, credential, key, database provisioning, capability, ACL, service identity, or production configuration was changed.


### 8.16 RB-01 RuntimeRegistry restart side effect, current reachability, and approval-consumption seam

Read-only source tracing was performed against the current `main` after the B-04B approval/consent primitives were added. The trace follows the concrete in-process restart effect and distinguishes it from the separate Windows Supervisor / operating-system process boundary.

**Concrete side effect and immediate call site**

`RuntimeRegistry.restart(id)` resolves a registered `RuntimeInstance`, awaits `runtime.stop()`, sets its descriptor state to `STOPPED`, awaits `runtime.start()`, then sets the state to `RUNNING`. This is a restart of an application-managed `RuntimeInstance` held in an in-process `Map`; it is not a Windows Service Control Manager operation or a Supervisor/Node child-process restart.

The bounded current-main search found one direct source caller of `RuntimeRegistry.restart()`: `RuntimeSelfHealingEngine.recover()`. For a plan whose action is `RESTART`, that method first calls `SecurityEnforcementChain.enforce()` with capability `MACHINE_INTERVENTION`, resource `failure.id`, the current `SecurityContextManager.getContext()`, and an optional legacy `governanceDecisionId`. It returns a `SKIPPED` report without calling `restart()` when enforcement denies. The `await this.registry.restart(failure.id)` call is the immediate side-effect line after that gate and recovery-plan validation.

**Current production composition and reachability**

| Candidate path | Current source evidence | Classification |
|---|---|---|
| `RuntimeHealingCommandHandlers.ts` | Registered by the side-effect import in `registerCommands()`; `RuntimeCommandBus.dispatch()` invokes the registry. The handler then requests `Kernel.get("runtime-healing")`. | Handler registration exists, but current `core/kernel/Bootstrap.ts` does not register that service. The actual Kernel registry throws for the missing ID; the handler cannot currently reach the healing command service through the observed composition. |
| `createRuntimeHealingKernelService()` | Composes the complete autonomous healing loop and its engine/manager. | Bounded constructor search found only the architecture integration test as a caller; no production construction/registration was found. |
| `src/core/runtime/RuntimeService.ts` | Constructs its own `RuntimeRegistry` and `RuntimeSelfHealingEngine`; exposes `heal()` and `autoHeal()`. | This is not the `RuntimeService` imported by `core/kernel/Bootstrap.ts`. The Kernel registers `src/core/services/RuntimeService.ts`, a separate spatial-runtime/scheduler service. No production caller of the healing class's `heal()` / `autoHeal()` methods was found. |
| Founder / generic command-bus routes | The generic bus can dispatch registered handler IDs, but the current application bootstrap discards the `FounderExperienceCommandBinding` instance and no production decision producer for this command was established in the prior caller audit. | Conditional dispatch capability only; no active production Founder-to-runtime-healing producer path is established. |

The command registry's handler type is `(payload?: unknown) => void`. Its `execute()` method itself returns a boolean to indicate whether a handler was found, but invokes the handler without awaiting a returned promise. The healing handler is declared `async`. This is an additional integration/observability weakness if the handler is ever wired: its asynchronous failure is not represented as a result awaited by `RuntimeCommandBus.dispatch()`.

**Existing enforcement is currently fail-closed for the observed Founder path**

Even if the self-healing engine is invoked through a separately constructed instance, the ordinary Founder activation path grants only `EVIDENCE_READ`, not `MACHINE_INTERVENTION`. The legacy `SecurityGovernanceDecisionService` creates immutable `DEFERRED` records and has no approval transition (see §8.9). The B-04B approval ledger is not adapted into `SecurityEnforcementChain`. Thus no observed production path can currently satisfy both the capability check and the legacy governance `APPROVED` check for this restart.

`RuntimeRegistry.restart()` itself contains no authorization check. The only direct caller found is currently the gated `RuntimeSelfHealingEngine.recover()`; this is a bounded source finding, not a guarantee against a future or external in-process caller invoking the public registry method directly. If restart is to be treated as a Founder-reserved operation, authorization must remain inseparable from the mutation boundary, not merely from a UI button or command-name filter.

**Exact B-04B consumption seam and unresolved architecture boundary**

For the current engine call path, the latest point before the side effect is immediately before `RuntimeRegistry.restart(failure.id)`, after the recovery plan is fixed and validated. A B-04B integration would need to prove a live Founder session and consume a signed approval bound to the exact restart action, runtime resource, immutable change set, and policy revision before that call can proceed. The existing engine does not construct or preserve such an immutable approval intent/change set. Its `heal(reports, governanceDecisionId?)` also passes one optional legacy ID to every detected failure, while each restart is scoped to a distinct `failure.id`; one approval cannot safely authorize an arbitrary batch of different runtime resources. Each side effect needs its own exact resource-bound approval, or a separately defined batch intent and batch execution contract.

A more fundamental process boundary remains unresolved: B-04B's approval issuance/consumption services and SQLite ledgers are Node-side Founder Auth server primitives; `RuntimeSelfHealingEngine` and `RuntimeRegistry` are application TypeScript runtime code. The Founder Auth `start.ts` does not compose the approval services, its HTTP handler exposes no approval/consent/consumption route, and the browser must not be given the HttpOnly Founder session token. There is no current trusted server-to-runtime broker that consumes the approval and then owns/dispatches this in-memory RuntimeInstance restart. Merely returning an approval record or a consumed result to browser code would not make the browser's mutable runtime module a trusted enforcement boundary.

The side effect and approval consumption are also not transactionally coupled: B-04B's ledger can mark the approval consumed, while the subsequent in-memory `stop()` / `start()` can fail or the process can terminate before a durable operation receipt is written. Current healing reports/history are in-memory; no durable operation handoff/receipt joins approval ID, exact plan, dispatch state, and final result. A future design must explicitly choose at-most-once behavior, retry/reconciliation semantics, and the trusted process that owns the operation. No such semantics are inferred here.

**Disposition**

The source gives a precise candidate seam at the restart call, but does not yet define a safe production integration. Current reachability is weaker than the previous §8.8 wording implied: the registered handler lacks its Kernel service, the complete factory is test-only in the bounded search, and the distinct healing `RuntimeService` is not the service registered by Kernel bootstrap. The actual in-process restart remains guarded in its only located caller, but the B-04B primitives are not connected to it; no production Founder approval-to-restart path is established.

RB-01 remains **FOUND — REVIEW_REQUIRED**. Do not promote to TRACEABLE/VERIFIED and do not populate the governance evidence registry. This is a documentation-only source audit. No runtime source, Kernel registration, command handler, approval route, service composition, credential, key, database provisioning, capability, ACL, Supervisor, Windows service, or production configuration was changed.


### 8.17 RB-01 RuntimeRegistry production target inventory and broker suitability

A bounded current-main inventory was performed to establish whether the `RuntimeRegistry.restart()` seam identified in §8.16 currently owns any production runtime instance, and whether the existing Windows Supervisor control client is an appropriate replacement execution boundary.

**RuntimeInstance implementation and registration inventory**

The `RuntimeInstance` contract requires only a descriptor and four lifecycle methods: `initialize()`, `start()`, `stop()`, and `dispose()`. The current repository-wide code search for `RuntimeInstance` returned only:
- the contract in `src/core/runtime/RuntimeTypes.ts`;
- its use as the registry/health/dependency-graph element type in `RuntimeRegistry.ts`, `RuntimeHealthMonitor.ts`, and `RuntimeDependencyGraph.ts`; and
- the synthetic object returned by `createRuntime()` in `RuntimeSelfHealingEngine.security.test.ts`.

No production class implementing `RuntimeInstance`, production object factory returning it, or production `registry.register(runtime)` caller was found. The only direct registration call sites found for that contract were in the self-healing security tests. The `RuntimeRegistry` created by the module-level `runtimeService = new RuntimeService()` therefore starts with an empty registry in the inspected source; the separate Runtime Healing factory also defaults to a new empty registry and has only its architecture integration-test caller in the bounded constructor search.

This materially narrows §8.16: `RuntimeRegistry.restart(id)` is a callable in-process lifecycle primitive and its only direct caller is the self-healing engine, but the tracked production SPA composition does not establish a registered production `RuntimeInstance` target for that operation. The tests demonstrate the denial behavior using a synthetic runtime; they do not establish production restart reachability or an actual service/process restart.

**Same-name registry distinction**

The repository also contains a separate root-level `core/runtime/RuntimeRegistry.ts`. It stores `RuntimeModule[]` and exposes `register()`, `getModules()`, and `initializeAll()`; it has no `restart()` operation and is not the `ui/command-center/src/core/runtime/RuntimeRegistry.ts` used by `RuntimeSelfHealingEngine`. The existence of this other registry does not supply a production implementation or target for the UI command-center restart path.

**Existing Windows Supervisor boundary is not a generic runtime broker**

The current `WindowsSupervisorControlClient.cs` explicitly remains an internal client owned by the Supervisor process. Its typed operations are `health`, `lottery.capture`, and `xosomb.capture`; it is not exposed through a listener or passed to the Worker. The paired control-pipe server is service-owned and uses the Supervisor service SID security boundary. No generic `RuntimeInstance` restart or arbitrary process-restart operation exists in this client protocol.

The P1-A2 Node composition contract is for a separate, narrowly scoped Lottery Evidence Capture Worker. The current native `WindowsSupervisorServiceHost.cs` still enforces the old Supervisor service SID and restricted Worker-token/WorkerCommand launch path, while the recorded Jan-01 amendment selects the shared `BUSADMIN\\pc` Supervisor/Worker process identity and redirected JSON-lines standard handles. The contract itself records that the native implementation and M1 acceptance remain open. Therefore this client cannot be treated as an already qualified general Founder Governance broker, and extending it to unrelated runtime lifecycle operations would exceed its current command contract and approved scope.

**Execution-boundary decision from available evidence**

The source does not currently provide either:
1. a production `RuntimeInstance` owner whose restart operation can be bound to B-04B approval; or
2. a generic, qualified Windows broker that accepts a signed Founder approval and owns a corresponding restart operation.

Accordingly, do not integrate B-04B into `RuntimeRegistry.restart()` merely because it is the nearest source-level side-effect line. First identify the real production operation and its authoritative owner. If the intended operation is an OS service/child-process intervention, its operation must be represented by a fixed, typed broker contract at the process/service owner, with the approval verified and consumed inside that trusted boundary before dispatch. If the intended operation is only a UI-local runtime lifecycle transition, it must not be represented as a privileged machine intervention without a separate explicit scope decision.

RB-01 remains **FOUND — REVIEW_REQUIRED**. The current evidence does not establish a production RuntimeRegistry restart target or a suitable existing generic broker. No runtime registration, service-control operation, Supervisor protocol, approval route, key, capability, ACL, service identity, or production configuration was changed.


### 8.18 RB-01 ExecutionRuntimeCommand and Agent Execution candidates: gate versus actual operation

A bounded current-main trace examined the second candidate family that declares `MACHINE_INTERVENTION`: the Execution Runtime Command provider/bridge and the separate Agent Execution command handler. The review distinguishes an authorization gate, an accepted/pending command envelope, and an actual external side effect.

**ExecutionRuntimeCommandProvider path**

| Source | Observed behavior | RB-01 classification |
|---|---|---|
| `ExecutionRuntimeCommandSecurityPolicy.ts` | Maps `EXECUTE_RUNTIME_ACTION` to `MACHINE_INTERVENTION` with the fixed resource string `runtime`; maps inspection/evidence queries to their respective read capabilities and resources. | Declares a capability gate, but the execute resource is not derived from or bound to `request.runtimeId`. |
| `ExecutionRuntimeCommandProvider.ts` | Resolves context only from the process-global `SecurityContextManager`, calls `SecurityEnforcementChain.enforce()`, and calls the handler only when enforcement allows. | The provider is a security-bound admission wrapper, not the operation executor. |
| `ExecutionRuntimeCommandHandler.ts` | Validates that command ID, type, source, and correlation ID are present, then returns `accepted: true`, status `PENDING`, and a synthetic evidence envelope saying the command awaits runtime-bridge processing. It does not call a runtime, worker, process, service, or operation adapter. | Acknowledgement stub; no side effect is performed. |
| `ExecutionRuntimeCommandFactory.ts`, `ExecutionRuntimeCommandIntegration.ts`, `ExecutionRuntimeCommandRuntimeBridgeAdapter.ts` | Construct or delegate to the provider. | Composition wrappers; no operation implementation is added by these wrappers. |

Current-main search for construction/invocation found the provider definition, factory and integration definitions, bridge adapter, exports, and the two security test files. No production application bootstrap, UI producer, or production call of the integration/bridge was identified. The tests instantiate the provider directly and inject `MACHINE_INTERVENTION` into synthetic contexts. They verify that a missing legacy approval or a resubmitted deferred review reference remains blocked before the handler is called; they do not demonstrate a successful real operation.

The fixed `runtime` resource is also insufficient for a future exact-target operation if `runtimeId` or payload identifies a particular runtime. Before any real executor is added, the authorization intent must derive a canonical resource/action/change set from the validated request and pass that exact scope to enforcement; caller-controlled source or correlation metadata cannot substitute for that binding.

**Separate ExecutionCommandHandler path**

`ExecutionCommandHandler.execute()` is a distinct adapter. For `EXECUTE_TASK`, it calls `SecurityEnforcementChain.enforce()` with capability `COMMAND_EXECUTE` and resource `execution-task:<task.id>`, then invokes `ExecutionIntelligenceEngine.executeTask()` when allowed. The engine currently validates only that the objective is non-empty and steps are present, changes an in-memory state field, and returns a synthetic `ExecutionEvidenceContract` with status `COMPLETED`. It does not execute the listed steps, invoke an external tool, mutate a registered runtime, or launch a process.

`ExecutionCommandSurfaceAdapter` constructs this handler, but bounded current-main search found no production constructor/caller for the adapter. The separate `AgentExecutionRuntimeOrchestrator` likewise constructs a simple task and calls the same synthetic engine; no production constructor/caller was found in the bounded search. These classes are executable code paths in isolation, but the inspected implementation does not establish a real-world operation side effect or an active production route.

**Disposition**

The Execution Runtime Command family has a capability/enforcement wrapper but no operation behind its `PENDING` acknowledgement. The separate Agent Execution command handler returns synthetic completion evidence rather than performing the described task, and its surface adapter has no observed production caller. Neither family is a suitable B-04B approval-consumption target or a production Trusted Producer/Consumer at this baseline.

For the first family, the non-target-bound `runtime` resource would also need correction before an actual executor could safely use it. That is a future contract/design issue, not authorization to implement an executor or widen capability scope.

RB-01 remains **FOUND — REVIEW_REQUIRED**. No production execution handler, approval route, broker, command registration, capability grant, identity, ACL, service, or runtime behavior was changed.


### 8.19 RB-01 Security response, autonomy dispatch, and execution-boundary stubs

A bounded current-main trace examined the adjacent security-response pipeline and the generic autonomy dispatcher to determine whether either supplies a live, privileged operation or a hidden Founder approval route.

**Security response pipeline is fail-closed before dispatch**

| Source | Observed behavior | RB-01 classification |
|---|---|---|
| `SecurityRuntimeCoordinator.process()` | Records the event/signal/review request, then constructs a decision with literal status `DEFERRED`. | No approval input or approval service is consulted on this path. |
| `SecurityResponsePlanner.createPlan()` | Sets `approved` only when decision status is `APPROVED`; every other status maps to action `LOG_ONLY` and `approved: false`. | The current coordinator decision cannot produce an approved response plan. |
| `SecurityRuntimeCoordinator.process()` enforcement request | Sets status to `AUTHORIZED` only if the plan is approved; otherwise sets `BLOCKED`. It calls `RuntimeEnforcementBridge.dispatchAction()` only for `AUTHORIZED`. | With the hard-coded `DEFERRED` decision, dispatch is not called. |
| `RuntimeEnforcementBridge.dispatchAction()` | Rechecks request status `AUTHORIZED` and `responsePlan.approved === true`, then maps actions to `SECURITY_LOG`, `SECURITY_REQUEST_REVIEW`, `SECURITY_LIMIT_ACCESS`, or `SECURITY_FREEZE_RESOURCE` and calls `RuntimeCommandBus.dispatch()`. | A local fail-closed condition exists, but these request fields are not authenticated Founder approval provenance. |
| `RuntimeCommandRegistry` / current command handler registration | The tracked registrations are `REFRESH_RUNTIME`, `CLEAR_EVENTS`, `INITIALIZE_SPATIAL`, `ACTIVATE_COMPANION`, plus the Runtime Healing command IDs. No `SECURITY_*` handler registration was found. | Even a manually constructed approved request reaching the bridge would not find a security operation handler in the current registry. The generic bus's command-executor callback would see a generated `security-command-...` ID that is not registered in the separate command catalog and record access denied/not found; it does not perform the mapped security action. |

The current `SecurityRuntimeCoordinator.test.ts` verifies the concrete deferred case: decision status `DEFERRED`, `approved === false`, request status `BLOCKED`, and no call to `dispatchAction()`. This is source evidence of the test assertion; this audit did not execute the test.

**Security event ingress and other response adapters**

The following ingress classes can call `SecurityRuntimeCoordinator.process()` from their `start()`-subscribed event callbacks:
- `SecurityRuntimeCoordinatorListener` subscribes to `runtimeEventStream`;
- `RuntimeSecurityEventListener` subscribes to the same stream and records mapped events before calling the coordinator; and
- `SecurityRuntimeEventBridge` subscribes to `runtimeEventBus`.

Current-main caller search found their definitions and the Coordinator test's mock of `RuntimeSecurityEventListener`, but no application startup invocation of any of these listeners' `start()` methods. No caller of `SecurityThreatPipeline.process()` was found either. Dynamic or external registration cannot be excluded by bounded text search, but an active production security-event ingress path is not established by the inspected source.

There are two additional, distinct response abstractions:
- `RuntimeExecutionAdapter.execute()` returns a literal `ACCEPTED` result with a timestamp; it does not execute the requested response. No caller of its exported singleton/method was found.
- `SecurityResponseExecutionBoundary.execute()` returns synthetic result objects: `LOG_ONLY` and `REQUEST_REVIEW` return `EXECUTED` without dispatching or mutating an external target; `LIMIT_ACCESS` and `FREEZE_RESOURCE` return `BLOCKED` and state that an explicit protected runtime capability boundary is required. No caller of this boundary was found.

`SecurityResponseEnforcementAdapter.createRequest()` only wraps a plan in a new request with status `PENDING`; it does not authorize or execute it. No orchestration connecting this adapter, the execution boundary, Founder approval consumption, and a protected target was found.

**Generic autonomy dispatch path**

`core/autonomy/ActionExecutor.execute()` converts a `PlannedAction` to a `RuntimeCommand`, calls `runtimeCommandBus.dispatch()`, and then returns `success: true`. The method has no local Founder approval check and the success value is not evidence that a registered handler performed a side effect. Bounded current-main search found no call site for this core autonomy executor's `execute()` method.

The separate `core/autonomy/AutonomousLoop.start()` subscribes to runtime events, computes an analysis/decision/plan, and logs the planned action. It does not call `ActionExecutor.execute()`; no caller of this loop's `start()` method was found. The UI Temple's similarly named `ActionExecutor` is a separate stub used by `defaultExecution.ts` to return `EXECUTING/PENDING`, not the core autonomy bus executor. The separate `core/governance-execution/GovernanceExecutionEngine` delegates to another same-named stub that returns `success: true` without an external operation; no production caller of `run()` was found.

**Disposition**

This source family supplies neither a production security-response consumer nor a bypass of the previously identified Founder approval boundary:
1. the only concrete Coordinator path creates `DEFERRED` and is blocked before dispatch;
2. the security action IDs are not registered with operation handlers;
3. the additional response adapters/boundaries only return synthetic status values and have no caller;
4. event ingress listener startup is not established; and
5. the generic autonomy executor is uncalled, while its loop only plans/logs actions.

Do not treat `approved` booleans, `AUTHORIZED` status literals, `ACCEPTED`/ `EXECUTED` result labels, command-executor `success: true`, or a generic `RuntimeCommandBus` dispatch as a signed Founder approval or as proof of an actual protected operation.

RB-01 remains **FOUND — REVIEW_REQUIRED**. No runtime action handler, security command, listener startup, approval route, broker, capability grant, identity, ACL, service, or production configuration was changed.


### 8.20 RB-01 Emergency authority and administrative recovery candidates

A bounded current-main source and caller audit examined the emergency protection, emergency key, master-control, governance-transition, and privilege-recovery candidates that remained unresolved in earlier sections. The review separates in-memory state/evidence updates from protected runtime, process, service, privilege, or ACL operations.

**Emergency authority and protection paths**

| Source | Observed behavior | Caller / operation classification |
|---|---|---|
| `EmergencyAuthorityGuard.verify()` | Accepts any `FounderEmergencyCommand` with a non-empty `issuedBy`; it does not validate an authenticated session or approval artifact. | No direct source caller of `verify()` was found. No operation is performed by the guard. |
| `EmergencyStateManager.setState()` | Assigns a caller-supplied enum to a private in-memory state field. | No direct production caller was found. This is an in-process state mutation only; it does not apply OS safe mode, stop a service, or change a capability/ACL. |
| `FounderEmergencyAuthorityKernel.validate()` | Sets `approved` from the request label `authority === "FOUNDER"`. | The observed constructor/validate call is in `FounderEmergencyProtectionIntegrationTest.run()`, which supplies the literal label. No production composition caller was found. |
| `FounderEmergencyProtectionKernel.activate()` | Has `founderAuthority = true` as a hard-coded field and returns an approved protection-mode decision for requests reaching it. | No production caller was found. The method returns a decision object; it does not activate an OS or runtime protection mechanism. |
| `FounderEmergencyProtectionTrigger.activate()` / `MysticOSEmergencyProtectionStateManager.activate()` | Trigger accepts only a reason and emits a `PROTECTION_ACTIVE` context with literal `FOUNDER`; state manager copies the supplied context into an in-memory field and writes `activatedBy: "FOUNDER"`. | No production trigger-to-state-manager caller was found. The state mutation is local object state, not a protected system operation. |
| `FounderEmergencyProtectionGateway.authorize()` / `FounderEmergencyProtectionEnforcement.evaluate()` | Gateway trusts request fields `authority === "FOUNDER"` and `emergencyApproved === true`; enforcement trusts `gatewayApproved`, `constitutionValidated`, and the same authority label. | The positive values are supplied directly by `FounderEmergencyProtectionFullLifecycleTest.run()`. The enforcement class returns a decision; it does not dispatch a protection operation. |
| `FounderEmergencyKeyAuthorityGateway.verify()` | Returns `verified` from request fields `authority === "FOUNDER"` and `mode === "ACTIVATED"`. | The observed construction/use is in `FounderEmergencyCommandCenterIntegrationTest.run()`; no production key-control operation or caller was found. `FounderEmergencyCommandCenterAdapter.map()` only turns that boolean into display state. |

The emergency integration/lifecycle classes under `src/core/founder/tests` are manually invokable `run()` harnesses. Their source supplies the authority labels and positive booleans directly. They are not evidence of a live authenticated Founder action, and this audit did not execute those harnesses or interpret them as Vitest results. The emergency evidence ledgers append records to in-memory arrays; the command-center adapters project those records into display state. They do not create a durable privileged-operation receipt.

**Founder master-control and governance transition paths**

| Source | Observed behavior | Caller / operation classification |
|---|---|---|
| `FounderMasterControlPlaneCoordinator.coordinate()` | Sets governance status to `STABLE` when caller input `founderConfirmed === true`; otherwise `WARNING`. It returns a state object. | The observed positive call is in `FounderMasterControlPlaneFullLifecycleTest.run()`. No production composition caller was found. |
| `FounderMasterControlPlaneGovernanceEvidenceLedger` | Appends records to an in-memory array and returns snapshots. | Used by the manual lifecycle harness; no persistent governance or privilege state is modified. |
| `FounderGovernanceStateMachine.transition()` | Returns `allowed` directly from caller-supplied `founderApproved`; it does not maintain or mutate an internal state machine state. | No direct production caller was found. No authenticated approval, scope, policy revision, expiry, or replay evidence is evaluated. |
| `FounderGovernanceTransitionValidationEngine.validate()` | Requires caller-supplied `founderApproved` and a simple transition predicate; emergency context permits target `EMERGENCY`, otherwise any distinct state is accepted. | No direct production caller was found. It returns a validation result and performs no state/privilege mutation. |

**Administrative and privilege recovery**

`FounderPrivilegeRecoveryContract.ts` explicitly declares a data contract with “No privilege mutation” and “No authorization execution.” It defines states, conditions, request data, evidence IDs, and an allowed/missing-condition decision shape, but no evaluator, executor, store, or authority-bearing recovery operation.

The separate `FounderRecovery.ts` and legacy `RecoveryChain.ts` files are interfaces containing identifiers, backup references/step labels, timestamps, and an active flag. The current-main search found no concrete implementation applying a recovery decision, restoring a SecurityCapability, changing a Windows account/group/user right, rewriting an ACL, rotating a key, or restoring service-control authority. No caller that applies a recovery decision was located. This is a bounded repository-source finding; external administrative tooling or dynamic/runtime code outside the tracked search remains unverified.

**Disposition**

The emergency/master-control/recovery family adds several unsafe-looking request-field trust patterns (non-empty issuer, literal `FOUNDER`, hard-coded `founderAuthority = true`, and caller booleans). They must not be accepted as approval evidence. On the observed source paths, however, they primarily return status/decision objects, update in-memory UI/state fields, or append in-memory demo evidence. Their positive end-to-end examples are test harnesses; no production caller connected them to a real protected operation.

No production emergency execution boundary or administrative privilege-recovery executor was established in this pass. Do not integrate B-04B with these labels/booleans or promote their lifecycle demos into a Trusted Producer. Keep external/dynamic composition and any host-specific administrative path **UNKNOWN** until independently evidenced; the current source search does not prove global absence outside the repository.

RB-01 remains **FOUND — REVIEW_REQUIRED**. No emergency activation, state transition, recovery, privilege restoration, service operation, capability grant, credential, key, ACL, or production configuration was changed.


### 8.21 RB-01 Founder runtime authority gateway and executor-runtime orchestration

This pass traces the separate runtime-authority gate and the Founder executor-runtime family from bootstrap through executor invocation, orchestration, completion, and evidence projection. It distinguishes a method that returns an execution-shaped result from an operation that actually changes a protected runtime target.

**Founder runtime authority gate**

| Source | Observed behavior | Caller / operation classification |
|---|---|---|
| `FounderRuntimeAuthorityGateway.authorize()` | Sets `allowed` directly from `context.founderAuthorityActive`; the returned `protected` value is copied from `context.protectedMode` only when the request says a protection check is required. The context also carries the literal `intentSource: "FOUNDER"`. | The two observed callers are the manual `FounderRuntimeGovernanceIntegrationTest.run()` and `FounderRuntimeGovernanceFullLifecycleTest.run()`, both of which pass `founderAuthorityActive: true`, `protectedMode: true`, and `intentSource: "FOUNDER"`. No production caller was found. |
| `FounderRuntimeProtectionEnforcement.evaluate()` | Blocks only when mode is `SAFE_MODE` and the request is marked `critical`; otherwise it returns `allowed: true`. The context contains a literal Founder authority label but no authenticated principal or approval artifact. | The observed construction/use is in the same manual test harnesses, with `mode: "PROTECTED"`, `emergencyActive: true`, and `authority: "FOUNDER"`. No production caller or protected operation target was found. |
| `FounderRuntimeGovernanceEvidenceLedger` | Appends records to a private in-memory array and returns copies. | The full-lifecycle harness writes a `RUNTIME_ALLOWED` record. This is process-local demonstration evidence, not a durable operation receipt or proof of an external effect. |

The `FounderRuntimeAuthorityGateway` is not wired into `FounderRuntimeCommandGateway`, the SPA command binding, or the Windows Supervisor. It is a separate boolean-pass-through helper. Its result does not itself dispatch any operation.

**Executor bootstrap and application reachability**

`FounderExecutorBootstrap.initialize()` registers exactly two implementations: `ThanhLongDuongExecutor` and `ThanhPhungDuongExecutor`. Its only current-main source caller is `FounderRuntimeBootstrap.initialize()`.

`FounderRuntimeBootstrap.initialize()` sets a module-local initialized flag, invokes the executor bootstrap, starts Council, and starts MysticEye awareness. The active SPA composition file `MysticOSApplicationBootstrap.ts` does not import or call this method; it calls `startFounderCommandBinding()` separately. The earlier audit established that this SPA bootstrap discards the binding factory's returned instance. Current-main search found no repository source caller of `FounderRuntimeBootstrap.initialize()`. Consequently the executor registrations are not established as part of the active SPA startup path. An external/dynamic caller remains outside this repository-source finding.

**Executor invocation is a result-only demonstration path**

| Source | Observed behavior | RB-01 classification |
|---|---|---|
| `FounderExecutorGovernanceGuard.validate()` | Accepts when `commandId` and `executorId` are non-empty. It does not validate `authorityLevel`, Founder session, authenticated identity, an approval artifact, action/resource scope, or policy revision. | This is identifier-shape validation, not Founder authorization. |
| `FounderExecutorInvocationBridge.invoke()` | Runs the guard, resolves an executor from the registry, then calls `executor.execute(request)`. | This is a callable bridge with no local Founder approval check beyond the identifier-only guard. No direct repository source caller of `invoke()` was found. |
| `FounderExecutorRuntimeExecutionBridge.execute()` | Accepts an executor instance and calls `executor.execute()` with the supplied command ID and a fixed intent string. | No direct source caller was found. The method does not route to an OS/runtime service or protected target itself. |
| `ThanhLongDuongExecutor.execute()` / `ThanhPhungDuongExecutor.execute()` | Each returns `executed: true`, the command/executor IDs, and a fixed completion message. Neither imports a runtime API, dispatches a command, changes state, launches a process, accesses a service, or writes an external resource. | These are success-shaped result stubs, not operational executors. |
| `FounderExecutorRuntimeResolver.resolve()` | Looks up an executor in `FounderExecutorRegistry` and returns a resolution result. | Registry lookup only; no invocation or side effect. No direct caller of this runtime-specific resolver was found. |

**Runtime orchestration and completion labels**

The class named `FounderExecutorRuntimeOrchestrator` does not call the registry, resolver, invocation bridge, execution bridge, or any executor. It checks only whether `request.commandId` is non-empty, then returns `completed: true` with reason `Runtime orchestration accepted`. No direct caller was found.

The related runtime lifecycle helpers also produce success-shaped values without proving execution:
- `FounderExecutorRuntimeGateway.activate()` checks only for a non-empty command ID, then returns `activated: true`; it does not resolve or invoke an executor.
- `FounderExecutorRuntimeGovernanceIntegration.validate()` returns `approved: true` for any non-empty command ID whose lifecycle state is not `REJECTED`; it validates neither Founder approval nor action scope.
- `FounderExecutorRuntimeLifecycleController.advance()` returns `success: true` for any non-empty command ID and any state other than `REJECTED`, including caller-selected `COMPLETED`.
- `FounderExecutorRuntimeLifecycleCoordinator.coordinate()` returns `completed: true` for any non-empty command ID.
- `FounderExecutorRuntimeIntegrityVerifier.verify()` sets `valid: true` whenever the command ID is present and the supplied checks array is non-empty; it does not execute or independently verify those checks.
- `FounderExecutorRuntimeCompletionGateway.complete()` returns `completed: true` when that synthetic report says valid.

The evidence path is similarly process-local/result-derived: `FounderExecutorEvidencePipeline` adapts the executor's returned boolean into an evidence object, derives an audit record, and checks only that command/executor IDs are present. `FounderExecutorRuntimeMemoryBridge`, `FounderExecutorRuntimeEvidenceLedger`, `FounderExecutorRuntimeIntelligenceAdapter`, and `FounderExecutorRuntimeCommandCenterAdapter` append observations/evidence/display states to in-memory arrays. These records do not establish that an external target was mutated. No direct source caller was found for the runtime-specific evidence/memory/display adapters or lifecycle bridges.

**Disposition**

The authority gateway and runtime protection gate are test-only boolean/literal demonstrations in the inspected source. The executor bootstrap is not connected to the active SPA composition root; the runtime orchestrator and runtime gateway return success labels without invoking an executor; the callable invocation bridges have no located caller; and the only registered executor implementations return fixed success objects without performing operations.

Therefore this family does not establish a production Trusted Producer or a live Founder-authorized protected operation. Do not treat `allowed`, `approved`, `activated`, `completed`, `valid`, `executed: true`, or `RUNTIME_ALLOWED` as evidence of authenticated Founder approval or actual execution. Keep dynamic/external callers and host-side operations **UNKNOWN** until separately evidenced.

RB-01 remains **FOUND — REVIEW_REQUIRED**. No runtime operation, authority grant, listener/bootstrap activation, executor registration, privilege, ACL, service, identity, credential, key, or production configuration was changed.


### 8.22 RB-01 Founder command gateways and generic RuntimeCommandBus terminal path

This pass follows the standalone Founder command gateway, the Founder runtime gateway/integration, and the generic command bus to their terminal handlers. It distinguishes (a) a dispatch call, (b) a registered handler that only records a request, and (c) a protected operation. The source establishes the first two, not the third.

**Standalone Founder command gateway**

| Source | Observed behavior | Caller / operation classification |
|---|---|---|
| `FounderCommandExecutionGateway.execute()` | Calls `FounderCommandAuthorizationEngine.authorize(command)`; on acceptance it returns `executed: true` and the message `Founder command execution accepted`. It does not dispatch, invoke an executor, or mutate a target. | The only located construction/call is `FounderCommandFullIntegrationTest.run()`. The lifecycle adapter imports `FounderExecutionResult` as a type only. No production caller was found. |
| `FounderRuntimeCommandGateway.execute()` | Runs `FounderCommandExecutionGate.check(command, founder, permission)`, adapts the command, creates a contract, then calls `FounderRuntimeCommandDispatcher.dispatch()`. | No direct source caller was found. Its supplied Founder identity/permission are method arguments; the gateway itself does not establish a live authenticated Founder session or B-04B approval. |
| `FounderRuntimeCommandDispatcher.dispatch()` | Rejects only when `contract.verified` is false; otherwise returns `dispatched: true` and a success reason. It has no bus, runtime, process, service, or external-operation call. | A dispatch-shaped result only; no operation target is reached. |

**Founder runtime integration and bus bridge**

| Source | Observed behavior | Caller / operation classification |
|---|---|---|
| `FounderRuntimeCommandIntegration.process()` | Calls `FounderSovereignRuntimeBridge.dispatch()`, adapts the returned execution result into a packet, then calls `FounderRuntimeCommandBusBridge.dispatch(packet)`. | The located direct construction/call is in the two `FounderRuntimeCommandIntegration` / `FounderRuntimeCommandBusIntegration` Vitest files. The integration is therefore proven as a test path, not as a production caller. |
| `FounderRuntimeCommandBusBridge.dispatch()` | Copies packet command/source/timestamp into a generic `RuntimeCommand` and calls `runtimeCommandBus.dispatch()`. Packet `authority` and `domain` remain payload metadata; the generic bus does not validate them. | A real in-process dispatch if invoked, but not a Founder approval boundary. |
| `FounderExperienceCommandBinding` | Owns a `FounderRuntimeCommandIntegration` instance and exposes `bind()`. | Its factory is constructed from `startFounderCommandBinding()`, but the active SPA bootstrap discards the returned binding instance; no production `bind()` caller was located. |
| `FounderCommandExecutionRouter` / `FounderRuntimeCommandAdapter` | The previously traced router returns an execution-shaped result without invoking a domain executor; the adapter maps its command string into the packet. | This is the bridge's upstream data path, not evidence of a protected runtime operation. |

**Generic RuntimeCommandBus terminal behavior**

| Source | Observed behavior | RB-01 classification |
|---|---|---|
| `RuntimeCommandBus.dispatch()` | First calls `runtimeCommandRegistry.execute(command.type, command.payload)`, then invokes every registered bus handler. The constructor-installed handler separately calls `commandExecutor.execute({ commandId: command.id, actorId: "FOUNDER-001" })`. | The registry dispatch and bus callbacks are real in-process control flow. The hard-coded actor label is not authenticated identity, and the generic bus performs no Founder approval verification. |
| `RuntimeCommandRegistry.execute()` | Looks up the command type, invokes its registered handler, and returns a boolean indicating whether a handler existed. | Handler dispatch only; it does not impose authorization or transactional coupling with the separate command catalog. |
| `RuntimeCommandHandlers.ts` | Registers `REFRESH_RUNTIME`, `CLEAR_EVENTS`, `INITIALIZE_SPATIAL`, and `ACTIVATE_COMPANION`; each handler calls `logRuntimeActivity()` with a “requested” message. | These handlers record activity requests; they do not perform the named runtime mutations. |
| `registerCommands.ts` and application bootstrap | Imports the runtime handler modules for registration side effects; the previously traced SPA bootstrap calls `registerCommands()`. | The four logging handlers are registered on the observed SPA startup path. Registration does not turn their logging bodies into operational handlers. |
| `CommandExecutor.execute()` | Looks up the command instance ID in the separate `commandRegistry`; unknown IDs generate an access-denied audit record, while known IDs generate an access-granted audit record and a success-shaped result. | This is audit/catalog lookup, not execution of the mapped runtime operation. Its result is not awaited or used to suppress the earlier registry handler dispatch. |

**Reachability and security interpretation**

The generic command bus is reachable from application code and its four named logging handlers are registered during SPA startup. This is a concrete command-routing path, unlike the unconsumed Founder binding. However, the Founder-specific integration that supplies packets has no located production `bind()` caller. The legacy `src/founder/FounderCommandPanel.tsx` directly dispatches the four command types, but no evidence in this pass establishes that its parent `FounderChamber` is mounted in the active SPA composition. Do not conflate a generic bus path or a UI component file with a production Founder approval producer.

The bus has no authenticated principal, signed approval artifact, action/resource/change-set binding, policy revision, expiry, or one-time consumption check. Its hard-coded `FOUNDER-001` actor value and packet authority metadata are labels only. The registered handlers currently log request messages; the separate command executor records catalog/audit status and does not perform the requested operation.

**Disposition**

This pass identifies a live SPA-registered generic command bus with logging-only handlers, plus Founder-specific dispatch code whose production invocation remains unproven. The standalone Founder execution gateway and dispatcher return success-shaped values without executing an operation. No new production Trusted Producer or action-bound approval-consumption point is established. External/dynamic callers remain **UNKNOWN**.

RB-01 remains **FOUND — REVIEW_REQUIRED**. No runtime code, command handler, authorization path, service, capability, credential, ACL, or production configuration was changed.


### 8.23 RB-01 Runtime Healing command registration, service reachability, and recovery side effect

This pass follows the three registered Runtime Healing command handlers through Kernel lookup, command-service execution, autonomous governance, manager lifecycle, and the terminal recovery engine. It separates a registered command name from a composed service and an actual restart target.

**SPA registration and command invocation**

| Source | Observed behavior | Classification |
|---|---|---|
| `registerCommands.ts` | Imports `RuntimeHealingCommandHandlers.ts` for registration side effects. The application bootstrap calls `registerCommands()`. | `RUNTIME_HEALING_STATUS`, `RUNTIME_HEALING_ANALYZE`, and `RUNTIME_HEALING_EXECUTE` are registered in the observed SPA startup path. |
| `RuntimeHealingCommandHandlers.ts` | Each handler calls `Kernel.getInstance().get("runtime-healing")`; status calls `command.status()`, analyze calls `command.analyze()`, execute calls `command.execute()`. | Registration is real; successful service resolution is not established. |
| `core/kernel/Bootstrap.ts` | Registers `WorldService`, `NavigationService`, and `src/core/services/RuntimeService`; it does not register `RuntimeHealingKernelService`. | In the observed production Kernel composition, `Kernel.get("runtime-healing")` throws because no service with that ID is registered. The SPA-registered Runtime Healing command therefore cannot reach its command service through this Kernel. |
| `createRuntimeHealingKernelService.ts` | Constructs the intelligence, memory, pattern, decision, governance, self-healing engine, manager, autonomous loop, command service, and Kernel service. With no argument it creates a new empty `RuntimeRegistry`. | Bounded current-main constructor search found the factory called only by `RuntimeHealingKernelIntegrationTest.ts`; no production registration/composition caller was found. |
| `RuntimeHealingKernelService.executeCycle()` | Checks its private `running` flag before calling `loop.run()`. | This guard is not used by `RuntimeHealingCommandService.execute()`, which calls `loop.run()` directly. It does not protect the command surface if a service is separately registered. |

**Asynchronous dispatch semantics**

`RuntimeCommandRegistry.RuntimeHandler` is typed as returning `void`, while the Runtime Healing analyze/execute callbacks are `async`. `RuntimeCommandRegistry.execute()` invokes the callback and returns `true` without awaiting its Promise. `RuntimeCommandBus.dispatch()` also returns synchronously and does not observe handler completion or rejection. Consequently, even if the missing service were registered, command dispatch would not provide an awaited completion result, reliable failure propagation, or a transactional authorization boundary. The generic bus constructor separately submits the command instance ID to `CommandExecutor` under the hard-coded actor label `FOUNDER-001`; that catalog/audit path is not the Runtime Healing operation and does not gate the registry callback.

**Autonomous governance and terminal side effect**

| Source | Observed behavior | Security / execution consequence |
|---|---|---|
| `RuntimeHealingAutonomousLoop.run()` | Observes and analyzes, captures memory, detects patterns, creates decisions, and evaluates each request through `RuntimeHealingGovernanceGate`. It proceeds when `governance.some(result => result.decision === "ALLOW")`. | The approval condition is aggregate: one ALLOW result authorizes a single unqualified `healingManager.heal()` call. It is not bound to a specific runtime ID, action, change-set digest, policy revision, Founder session, or signed B-04B approval. |
| `RuntimeHealingManager.heal()` | Builds a generic `RUNTIME_HEALING/HEAL` protocol request, then awaits `selfHealingEngine.heal(registry.healthReports())`. Only after the engine returns does it transition the protocol through `AUTHORIZED`, `APPROVED`, `EXECUTING`, `VERIFYING`, `COMPLETED`, and `OBSERVED`. | These protocol states are post-call bookkeeping; they are not pre-execution authorization for the engine's recovery actions. |
| `RuntimeSelfHealingEngine.recover()` | For a `RESTART` plan, calls `SecurityEnforcementChain.enforce()` with the current global SecurityContext, capability `MACHINE_INTERVENTION`, resource `failure.id`, and optional legacy governance decision ID. It returns `SKIPPED` when enforcement denies; otherwise it calls `RuntimeRegistry.restart(failure.id)`. | This is the concrete in-process restart side-effect seam. It is guarded by the legacy capability/governance chain, not by the B-04B Founder approval artifact. The ordinary Founder context remains blocked by the missing MACHINE_INTERVENTION capability; the legacy decision service cannot produce APPROVED records. |
| `RuntimeRegistry.restart()` | Stops and starts the matching in-memory `RuntimeInstance` in the registry map. | It is an in-process object lifecycle operation, not Windows SCM/service/process restart. The previously bounded production inventory found no registered production `RuntimeInstance` target. |
| `RuntimeHealingCommandService.execute()` | Calls `loop.run()` and returns an `executed` boolean copied from the loop result, decisions, and timestamp. | This result is a report derived from whether the aggregate governance condition passed and the manager call returned; it is not a durable operation receipt or proof that a runtime target restarted. |

**Reachability and disposition**

The SPA registers Runtime Healing command handlers, but its observed Kernel bootstrap does not register the service they require. The only located factory caller is an architecture integration test. Separately, test-built instances can exercise the autonomous loop and its engine; these tests demonstrate code-path behavior, not production composition. If a Runtime Healing service were wired into the Kernel, the command handler could reach an autonomous loop whose aggregate ALLOW condition calls the manager; the engine then has a legacy MACHINE_INTERVENTION enforcement check before an in-memory RuntimeRegistry restart. That conditional path still lacks action-bound Founder approval and a production runtime target.

Do not state that the registered SPA command currently performs a restart: the service lookup fails in the observed production composition. Do not state that Runtime Healing has no side-effect code: `RuntimeSelfHealingEngine.recover()` contains a real in-process restart call when an eligible RuntimeInstance is present and legacy enforcement allows it. The production reachability of such a target remains unproven.

**Disposition**

The Runtime Healing family is a registered-but-uncomposed SPA command surface, with a conditional in-process restart implementation in test/composable code. It is not a verified production Trusted Producer, and its generic governance ALLOW is not a substitute for Founder action-bound approval. External/dynamic service registration and host-side runtime targets remain **UNKNOWN**.

RB-01 remains **FOUND — REVIEW_REQUIRED**. No runtime code, service registration, authorization path, capability, credential, ACL, or production configuration was changed.


### 8.24 RB-01 legacy Founder shell, workspace and scene reachability

This pass follows the alternate Founder UI containers and navigation/workspace registries against the current SPA entry point. The objective is to distinguish a component that exists or is registered from a component that is actually mounted and able to dispatch a Founder command.

**Active SPA composition**

| Source | Observed behavior | Reachability classification |
|---|---|---|
| `src/main.tsx` | Creates the React root with `MysticOSApplicationHost`. | Current browser entry point. |
| `src/composition/MysticOSApplicationHost.tsx` and `src/App.tsx` | After authenticated bootstrap, the protected application renders `App`; `App` renders only `MysticOSSpatialCompositionRoot`. | This is the current SPA composition chain. |
| `MysticOSSpatialCompositionRoot` / `SpatialTempleShellSurface` | Conditionally mounts the Temple surface and its `MysticCommandSurface`; the visible Activate control invokes `CommandRuntimeBridge` with `RUNTIME_HEALTH_CHECK`. | Active command UI, but not a Founder command or Founder approval producer. |
| `src/ui/shell/FounderShell.tsx` | Composes TopBar, Sidebar, WorkspaceHost and StatusBar. | No importer or JSX caller was found in current repository source search. |
| `src/layout/MainLayout.tsx` | Composes Header, Sidebar, Workspace and StatusBar. | No importer or JSX caller was found in current repository source search. |

**Workspace registration and Founder workspace**

| Source | Observed behavior | Reachability classification |
|---|---|---|
| `src/platform/workspace/WorkspaceProvider.tsx` | Provides workspace state and resolves registered entries from `workspaceRegistry`. | No current SPA wrapper/importer was found. |
| `src/platform/workspace/bootstrap.tsx` | `bootstrapWorkspaces()` registers `sanctum`, `council`, `mission`, `memory`, and `knowledge`; it does not register `founder`. | The inspected bootstrap function has no repository source caller. |
| `src/workspaces/founder/FounderWorkspace.tsx` | Renders Founder identity, security, emergency protocol, Founder commands, dashboard and intelligence panels. | No registration or production caller was found. Its presence in the source tree does not establish a mounted Founder workspace. |
| `src/ui/shell/WorkspaceHost.tsx` / `Sidebar.tsx` | Render the active workspace and allow selecting entries from the provider. | These components depend on `WorkspaceProvider`; neither is part of the active spatial root. |

**Legacy scene navigation and Founder Chamber**

| Source | Observed behavior | Reachability classification |
|---|---|---|
| `src/scenes/registerScenes.ts` | Registers `FounderSanctumScene` under `founder-sanctum`. | Registration occurs during protected bootstrap, but registration alone does not mount the scene. |
| `src/scenes/FounderSanctumScene.tsx` | Renders only a heading and descriptive paragraph. | It does not import or mount `FounderChamber` or a Founder command panel. |
| `src/core/navigation/SceneLoader.tsx`, `src/layout/Workspace.tsx`, and `src/core/runtime/SceneRuntime.tsx` | Resolve and render a scene selected through the legacy navigation context. | No active SPA caller/wrapper for this navigation path was found. The current `App` tree does not render `MainLayout`, `Workspace`, `NavigationProvider`, or `SceneRuntime`. |
| `src/founder/FounderChamber.tsx` | Renders the legacy `src/founder/FounderCommandPanel.tsx`, whose buttons directly dispatch four command types to `runtimeCommandBus`. | No current repository source importer/caller of `FounderChamber` was found. The direct-dispatch component is therefore an unmounted alternate-path candidate in the inspected SPA source, not a demonstrated production bypass. |

**Disposition**

The active SPA uses the spatial composition root and its runtime-health-check control. The alternate Founder shell, MainLayout/Workspace navigation, platform workspace provider, FounderWorkspace, and FounderChamber are not connected to that active composition in the inspected source. The registered FounderSanctumScene is only a static placeholder and does not mount the legacy Founder command panel. The workspace bootstrap does not register FounderWorkspace and has no located caller.

This closes the bounded in-repository UI mounting question for these specific paths; it does not prove absence of external embedding, route/plugin injection, runtime dynamic imports, or host-side consumers. Keep those external/dynamic paths **UNKNOWN**. Do not treat the legacy direct-bus buttons, workspace component files, scene registration, or component inventory as evidence of a live Founder approval producer.

RB-01 remains **FOUND — REVIEW_REQUIRED**. No UI composition, route, workspace registration, command handler, runtime, authority, credential, capability, ACL, service, or production configuration was changed.


### 8.25 RB-01 Runtime Healing controlled-autonomy, observation, and constitution bridges

This pass follows the secondary Runtime Healing autonomy family that is separate from the Kernel command-service loop in §8.23. It verifies whether the bridges reach the recovery manager or only produce governance/simulation observations.

**Controlled autonomy path**

| Source | Observed behavior | Classification |
|---|---|---|
| `RuntimeHealingAutonomousIntegration.handle()` | Copies caller-provided actor/component/action/confidence/success into `RuntimeHealingAutonomousLoopBridge.process()`. | Adapter path only; it does not invoke `RuntimeHealingManager`, `RuntimeSelfHealingEngine`, or `RuntimeRegistry`. |
| `RuntimeHealingControlledAutonomyKernel.process()` | Records the supplied observation in in-memory pattern memory, creates a recommendation, runs the Council Review Bridge and Governance Decision Adapter, then invokes the authorization gate and execution simulator. | The actor string is forwarded but not authenticated. The request's `success` and `confidence` are caller-supplied observations, not independently verified runtime evidence. |
| `RuntimeHealingCouncilReviewBridge.review()` | Produces APPROVE when confidence is at least 0.5 and recommendation is `CONSIDER_REUSE_PATTERN`; otherwise REJECT or REQUEST_MORE_DATA. | This is deterministic local policy logic, not a live Council reviewer or Founder approval. |
| `RuntimeHealingGovernanceDecisionAdapter.adapt()` | Maps Council APPROVE to status APPROVED but sets `executable: false`. | The resulting decision deliberately does not grant execution authority. |
| `RuntimeHealingExecutionAuthorizationGate.authorize()` | Requires APPROVED and `executable === true`. | The current adapter output cannot pass the gate because it always sets executable false. |
| `RuntimeHealingExecutionSimulator.simulate()` | Returns `SIMULATED_BLOCK` or `SIMULATED_SUCCESS`; even the success result sets `executed: false` and states that real execution is disabled. | Simulation only; no recovery manager, registry restart, process, service, or external side effect. |

**State machine behavior**

`RuntimeHealingAutonomyStateMachine` is a module-level singleton with a one-way transition map. The controlled kernel ignores the boolean return values from `transition()`. The machine is not reset between `process()` calls: after reaching `SIMULATED` or `BLOCKED`, the next invocation's attempt to transition to `ANALYZING` is rejected, but the caller continues because the return value is ignored. This makes its lifecycle history a shared in-memory state tracker, not a per-request authorization state machine. No execution authority is created by its state labels.

**Observation and Founder perception path**

| Source | Observed behavior | Classification |
|---|---|---|
| `RuntimeHealingGovernanceObservation.observe()` | Reads a matching in-memory pattern and calls the governance runtime adapter with actor `observation-agent`; `success` is derived from whether successCount exceeds failureCount. | Observation causes another controlled-kernel simulation, not a healing operation. Its actor and evidence are synthesized from local memory. |
| `MysticEyeRuntimeHealingObserverBridge.observeHealing()` | Converts the observation into a perception DTO. | No execution or governance authority. |
| `FounderAwarenessRuntimeHealingInsightBridge` | Converts Mystic Eye observation into a Founder awareness insight. | Perception/awareness only; no healing manager or executor call. |
| `MysticEyeRuntimeService` / awareness integration | The service is exported and has a separate start helper, but the bounded search did not identify a production caller for the Runtime Healing observation bridge or Founder awareness insight bridge. | Exported service/helper and architecture tests do not prove this observation path is mounted in production. |

**Constitution bridge path**

`RuntimeHealingConstitutionControlledAutonomyBridge.process()` maps a constitution request into a fixed `CONSTITUTION_RUNTIME / OBSERVATION_REVIEW` request and invokes a new controlled-autonomy kernel instance supplied by its caller. The only located constructions are architecture tests. The upstream `RuntimeHealingConstitutionDecisionBoundary` returns PENDING with `executable: false` both when council review is required and when no authority is available. Its integration layer only copies those fields into a request; no B-04B approval verifier or operation dispatcher is present. The Constitution Command Intelligence Gateway exposes status/history/audit reads, not a healing execution command.

**Reachability and disposition**

The controlled-autonomy family is executable as in-process decision/simulation code, but its terminal simulator hard-disables real execution. The observation path can feed local pattern memory back through the same simulation kernel; it does not bridge into the recovery manager from §8.23. Founder/Mystic Eye and Constitution adapters are not evidence of a production Trusted Producer: their located call sites are adapter-to-adapter composition and architecture tests, with no demonstrated production operation invocation.

This family is distinct from the conditional legacy `RuntimeSelfHealingEngine.recover() -> RuntimeRegistry.restart()` path described in §8.23. The controlled-autonomy simulator does not call that restart path. External/dynamic callers remain **UNKNOWN**.

**Disposition**

No additional production recovery side effect or B-04B approval-consumption seam is established by these controlled-autonomy, observation, or constitution bridges. Their positive states (`APPROVED`, `SIMULATED_SUCCESS`, or `execution: true` in surrounding DTO contracts) must not be interpreted as actual execution: the concrete simulator returns `executed: false`.

RB-01 remains **FOUND — REVIEW_REQUIRED**. No runtime code, state machine, service registration, authorization path, capability, credential, ACL, or production configuration was changed.


### 8.25 RB-01 Constitution awareness, living-loop, and observation pipeline

This pass traces the Constitution awareness subsystem from its health/prediction inputs through evidence creation, perception adapters, command-center publication, and runtime observation bridge. The concrete implementation is read/analysis/recording code; no operation dispatcher or recovery call appears in the inspected path.

**Awareness and report path**

| Source | Observed behavior | Classification |
|---|---|---|
| `RuntimeHealingConstitutionAwarenessLoop.observe()` | Reads the latest in-memory health snapshot, heartbeat timeline and early-warning result; passes derived values to the predictive engine and returns a timestamped awareness DTO. | Read/analysis only. Health history is populated by explicit `record()`; bounded caller search found its calls in architecture tests, not a production health sampler. |
| `RuntimeHealingConstitutionAwarenessIntegration.run()` | Calls the awareness loop, creates a forecast/report, converts it into governance evidence, adapts a Council visibility DTO and a read-only intelligence surface, then updates the command-center provider. | It writes process-local presentation state and returns an evidence ID; it does not request Council approval or execute recovery. |
| `RuntimeHealingConstitutionGovernanceEvidenceLayer.createFromAwarenessReport()` | Copies report status, confidence, summary, prediction, risk, signals and reasoning into an evidence-shaped object with a generated UUID. | Derived in-memory evidence, not a signed/verified approval artifact or durable authoritative ledger record. |
| `RuntimeHealingConstitutionCouncilReviewVisibilityAdapter.adapt()` | Copies evidence fields and unconditionally sets `reviewRequired: true`. | Visibility marker only; no reviewer identity, approval decision, signature, or consume-once behavior. |
| `RuntimeHealingConstitutionIntelligenceSurfaceAdapter.create()` and `RuntimeHealingConstitutionCommandCenterProvider.update()` | Publish a DTO with `readonly: true` into a module-level in-memory provider. | Read-only UI state, not a command or execution boundary. |

**Runtime observation and living-loop path**

| Source | Observed behavior | Classification |
|---|---|---|
| `RuntimeHealingConstitutionAwarenessMonitor.observe()` | Accepts caller-supplied health score/warning level and forwards them to `RuntimeHealingConstitutionRuntimeBridge.processRuntimeState()`. | Caller-supplied observation; no runtime identity or provenance validation. |
| `RuntimeHealingConstitutionRuntimeBridge.processRuntimeState()` | Calls `RuntimeHealingConstitutionLivingLoop.process()` and maps observed/memory/query booleans into a result DTO. | Orchestration of the Constitution intelligence loop, not runtime healing. |
| `RuntimeHealingConstitutionLivingLoop.process()` | Submits a fixed `MYSTIC_EYE` observation to the observer bridge, imprints memory, reasons over recalled memory, and executes the read-only `constitution.status` query. | It creates local memory/insight and query activity. It does not call `RuntimeHealingManager`, `RuntimeSelfHealingEngine`, `RuntimeRegistry`, Windows SCM, or a process launcher. |
| `RuntimeHealingConstitutionObserverBridge.observe()` | Rejects only `CRITICAL` warning values; otherwise calls the local insight registry to generate an insight. | A threshold-based local recording decision, not governance approval or execution authorization. |
| `RuntimeHealingConstitutionInsightRegistry.generate()` | Calls the reasoning bridge and appends a UUID/timestamp/confidence/summary record to a private in-memory array. | Volatile process-local history; no durable evidence store or external side effect. |
| `RuntimeHealingConstitutionPerceptionAdapter.observe()` and `RuntimeHealingConstitutionObservationBridge` | Read the intelligence gateway snapshot and convert it into a perception signal for the observation layer. | Data adaptation only. The inspected perception adapter has no healing or command invocation. |

**Command/query and audit surfaces**

- `RuntimeHealingConstitutionMIFCommandAdapter` accepts only `constitution.status` and `constitution.history`; it delegates to the in-memory query surface and returns read results.
- `RuntimeHealingConstitutionCommandIntelligenceGateway` adds `constitution.audit`, which reads the insight registry through the audit surface. It has no mutation or execution command.
- `RuntimeHealingConstitutionAuditStream.record()` appends a local event to an in-memory array; `history()` returns a copy. The inspected awareness integration path does not persist this stream to the authoritative governance ledger.
- The dashboard adapter is a pure report-to-view mapper. It does not dispatch commands.

**Reachability and evidence limits**

The bounded caller search found:
- `RuntimeHealingConstitutionAwarenessIntegration.run()` invoked by its architecture integration test.
- `RuntimeHealingConstitutionAwarenessMonitor.observe()` invoked by its architecture monitor test.
- `RuntimeHealingConstitutionAwarenessLoop.observe()` used by the integration path, intelligence gateway, and architecture tests; no production scheduler/Kernel registration for the awareness integration or monitor was identified.
- `RuntimeHealingConstitutionPerceptionAdapter` used by its observation bridge and architecture test; no production composition/caller for this Constitution observation chain was identified.
- Health history recording call sites in the bounded search were architecture tests; no production health sampler/heartbeat producer was identified.

These results support **no demonstrated production reachability** for this awareness/observation chain; they do not prove that no external/dynamic caller exists. The test integration demonstrates DTO/evidence/surface construction, not production Founder authority, a trusted producer, durable evidence, or a real runtime operation.

**Disposition**

The Constitution awareness subsystem can mutate only its local in-memory insight/provider/audit collections along the inspected paths. It does not provide a recovery side effect, action-bound approval, B-04B verifier/consumer, or trusted production evidence source. Its `success: true`, generated evidence UUID, `reviewRequired: true`, and command-center `available` state are descriptive pipeline outputs, not approval or execution receipts.

RB-01 remains **FOUND — REVIEW_REQUIRED**. No runtime code, health producer, service registration, authorization path, capability, credential, ACL, or production configuration was changed.


### 8.26 RB-01 Constitution decision boundary and governance-to-autonomy bridge

This pass inspects whether Constitution governance can transition from observation evidence into an executable decision or a real recovery call.

**Decision boundary and request construction**

- `RuntimeHealingConstitutionDecisionBoundary.evaluate()` returns `PENDING` with `executable: false` when `reviewRequired` is true (`authority: COUNCIL_REQUIRED`). When review is not required, it still returns `PENDING`, `executable: false`, and `authority: NONE`. There is no APPROVED-producing branch, reviewer input, Founder session validation, signature verification, or consume-once operation.
- `RuntimeHealingConstitutionGovernanceIntegrationLayer.createRequest()` only copies `evidenceId`, `authority`, `decision`, and `executable` into a request DTO and adds a timestamp. It does not persist the request or change the boundary result.
- The evidence and Council adapters provide a review-required view; the decision boundary does not query a Council service or receive a Council decision. The string `COUNCIL_REQUIRED` is a routing/description value, not an authenticated reviewer identity.

**Governance-to-autonomy bridge**

`RuntimeHealingConstitutionControlledAutonomyBridge.process()` forwards a newly constructed fixed observation to `RuntimeHealingControlledAutonomyKernel.process()`:

- component is fixed to `CONSTITUTION_RUNTIME`;
- action is fixed to `OBSERVATION_REVIEW`;
- confidence is fixed to `0.9`;
- success is fixed to `true`;
- actor is copied from caller-controlled `request.requestedBy`.

Critically, this bridge does not pass `request.evidenceId`, `request.decision`, or `request.executable` into the controlled kernel. Consequently, the kernel's simulated governance outcome is not bound to the upstream decision record or its executable flag. The bridge returns the kernel's state/governance/execution/reason DTO. The concrete controlled kernel/simulator path remains simulation-only and returns `execution: false` / `executed: false`; this bridge does not call the recovery manager, self-healing engine, registry restart, Windows service control, or process launcher.

This is a provenance/binding weakness in the adapter contract even though the terminal implementation currently blocks real execution: a caller-supplied `requestedBy` is treated as actor metadata, and the upstream pending decision is not carried into the downstream simulation context. It must not be interpreted as approval or authority.

**Call-site and test evidence**

- `RuntimeHealingConstitutionGovernanceIntegrationLayerTest` directly creates a request from a literal pending/non-executable boundary-shaped object.
- `RuntimeHealingConstitutionDecisionBoundaryTest` verifies the pending/non-executable result.
- `RuntimeHealingConstitutionControlledAutonomyBridgeTest` constructs the bridge with a new controlled kernel and submits a literal pending/non-executable request; it asserts only that execution is false.
- `RuntimeHealingConstitutionIntelligenceEndToEndTest` manually orchestrates forecast → report → audit → evidence → Council visibility → decision boundary → request → controlled bridge. It asserts `PENDING`, `executable: false`, and `execution: false`.
- Bounded production caller searches for `createRequest()`, `evaluate()`, `ControlledAutonomyBridge.process()`, and the bridge constructor found no production caller; the located end-to-end composition is an architecture test. This is evidence of no demonstrated production composition, not proof against external/dynamic callers.

**Disposition**

The Constitution decision boundary is permanently fail-closed in its current implementation: no branch can grant executable authority. The governance integration is DTO copying, and the controlled bridge discards the upstream decision/evidence binding while submitting a fixed simulated observation. No real recovery side effect or B-04B approval-consumption seam is established.

RB-01 remains **FOUND — REVIEW_REQUIRED**. No runtime code, governance state machine, service registration, authorization path, capability, credential, ACL, or production configuration was changed.


### 8.27 Constitution-to-Founder awareness presentation and bootstrap reachability

This pass distinguishes the Constitution-specific Founder awareness connector from the separate Mystic Eye runtime-event awareness path and the Founder command UI. Similar naming does not establish a shared data path.

**Constitution-specific connector and memory path**

- `RuntimeHealingConstitutionFounderAwarenessConnector.receive()` captures an observation through `RuntimeHealingConstitutionObservationBridge` and returns a descriptive signal containing domain, health score, awareness, warning level, message, and timestamp. It does not read Founder identity/session, authority state, governance approval, or a command request.
- `RuntimeHealingConstitutionMemoryImprint.imprint()` copies that signal into a module-local in-memory record categorized `CONSTITUTION_EXPERIENCE`; the record is not a Founder authorization artifact or durable evidence ledger.
- The located call to `imprint()` is from `RuntimeHealingConstitutionLivingLoop.process()`. That loop then reasons over local memory and executes only the read-only `constitution.status` query.
- The bounded source search found the Constitution memory/living-loop orchestration in architecture tests and its bridge chain; no production caller of `RuntimeHealingConstitutionLivingLoop.process()` or `RuntimeHealingConstitutionMemoryImprint.imprint()` was identified.

**Separate Founder awareness event path**

- `MysticEyeRuntimeObservationBridge` subscribes to `runtimeEventStream`, maps event types to perception categories, and sends event source/type/message to `MysticEyeAwarenessConnector` and `FounderAwarenessService`.
- `FounderAwarenessService.observe()` stores the event in its local buffer and uses `FounderAwarenessBridge` / `FounderInsightGenerator`; the generator currently assigns every generated insight level `INFO` and copies the event source/message. The resulting state is a latest-insight DTO, not a Founder authority or Governance decision.
- A separate `MysticEyeAwarenessRuntimeConnector` subscribes to `mysticEyeUnifiedPerceptionHub` and also forwards generic perception signals to Founder awareness.
- `FounderRuntimeBootstrap.initialize()` would start the Council bootstrap and this unified-perception awareness connector, but bounded repository search found no source caller of `FounderRuntimeBootstrap.initialize()`. The SPA bootstrap inventory already records that `MysticOSApplicationBootstrap` does not invoke it. Therefore the class's start call is not evidence that this awareness path is active in the SPA.
- `MysticEyeRuntimeService` separately starts `MysticEyeRuntimeObservationBridge`, but the inspected Kernel `Bootstrap.ts` registers only World, Navigation, and Runtime services; it does not register `MysticEyeRuntimeService`. No production construction/registration caller for that service was found in the bounded search.

**Runtime-healing insight bridge and UI semantics**

- `FounderAwarenessRuntimeHealingInsightBridge.createInsight(component, action)` reads a matching pattern through `MysticEyeRuntimeHealingObserverBridge` and returns a perception DTO with governance/confidence/execution fields. It does not create a Governance approval, consume a B-04B approval, or dispatch recovery.
- Its located direct caller is `FounderAwarenessRuntimeHealingInsightBridgeTest`; no production caller was found in the bounded search. This bridge uses `RuntimeHealingGovernanceObservation` and runtime pattern memory, not the Constitution-specific awareness connector or its memory imprint.
- The inspected `src/components/founder-command/FounderCommandSurface.tsx` receives its `insight` as a prop; it does not fetch the Constitution connector or the above runtime-healing insight bridge. Its readiness panel labels a non-empty insight ID/content as `READY FOR FOUNDER REVIEW`, which is preparation for review only. It is not an execution authorization or approval receipt.
- The separate `FounderRuntimeCommandGateway` path checks `FounderCommandAuthorization`, then creates a contract with `verified: true`; its dispatcher returns `dispatched: true` without invoking an operation executor. No direct production caller of that gateway was found. This path is not connected to Constitution observation or B-04B approval consumption.

**Disposition**

The inspected code contains multiple Founder/Mystic Eye awareness surfaces, but the Constitution-specific connector does not feed a production Founder UI or authority decision path in the SPA composition found. Generic awareness insights are descriptive and INFO-level; command readiness is a review-preparation label. The separate command dispatcher has a success-shaped return without an operation side effect and is not an authorization bridge for Constitution evidence.

Bounded caller searches establish no demonstrated production caller for the Constitution living loop, Founder runtime bootstrap, Mystic Eye runtime service, runtime-healing insight bridge, or Founder runtime command gateway. They do not prove the absence of external/dynamic callers.

RB-01 remains **FOUND — REVIEW_REQUIRED**. No runtime code, UI wiring, command dispatcher, governance state, capability, credential, ACL, or production configuration was changed.


### 8.28 Founder Executor Bootstrap, invocation contracts, and runtime command dispatch

This pass traces the registered Founder executor implementations separately from the Founder-to-runtime command-bus integration. The code contains several execution-shaped interfaces, but their registration, invocation, side effects, and production reachability differ.

**Executor registration and invocation**

- `FounderExecutorBootstrap.initialize()` registers `ThanhLongDuongExecutor` and `ThanhPhungDuongExecutor` in the static in-memory `FounderExecutorRegistry`.
- The only inspected call to `FounderExecutorBootstrap.initialize()` is inside `FounderRuntimeBootstrap.initialize()`. The bounded source search still finds no caller of `FounderRuntimeBootstrap.initialize()`; the SPA root calls `startFounderCommandBinding()`, not this bootstrap. Therefore the two executors are not demonstrated as registered in the observed SPA startup.
- Both executor implementations return `executed: true` and a completion-shaped message using only the supplied command ID. Neither performs a domain operation, runtime mutation, process/service action, or durable write.
- `FounderExecutorInvocationBridge.invoke()` applies `FounderExecutorGovernanceGuard.validate()`, resolves the executor, and calls `executor.execute()`. The guard checks only that command ID and executor ID are non-empty; it does not validate Founder identity/session, authority level, approval, resource scope, policy revision, signature, expiry, or replay.
- Bounded caller searches found no production caller of `FounderExecutorInvocationBridge.invoke()`, `FounderExecutorRuntimeExecutionBridge.execute()`, `FounderExecutorRuntimeOrchestrator.run()`, or `FounderExecutorRuntimeResolver.resolve()`. These are callable primitives, not demonstrated production execution paths.

**Runtime lifecycle and evidence-shaped results**

- `FounderExecutorRuntimeGateway.activate()` returns `activated: true` after checking only command ID; it does not invoke an executor.
- `FounderExecutorRuntimeGovernanceIntegration.validate()` returns `approved: true` for every non-empty command ID whose lifecycle state is not `REJECTED`; it has no reviewer, authenticated authority, action/resource binding, or B-04B verifier.
- `FounderExecutorRuntimeCompletionGateway.complete()` returns `completed: true` when the supplied integrity report has a non-empty command ID and `valid: true`. This is a DTO-level check and does not establish that an operation occurred.
- `FounderExecutorEvidencePipeline.process()` converts the executor's `executed` boolean into an evidence-shaped `accepted` field, records a transient audit DTO, then checks only command ID and executor ID. The inspected adapter/bridge does not persist to the B-04B authoritative ledger.
- `FounderExecutorRuntimeLifecycleBridge` and `FounderExecutorLifecycleCoordinator` only wrap this pipeline result. They do not cause or independently verify the operation.

**Founder command binding and command bus**

- The SPA composition calls `startFounderCommandBinding()`, which constructs and returns `FounderExperienceCommandBinding`; the composition caller discards the return value. No application caller of `FounderExperienceCommandBinding.bind()` or producer of `FounderCommandDecision` was found in the bounded source search.
- The separate integration test constructs `FounderSovereigntyCommandKernel` with caller-supplied `founderAuthorized: true`, then passes its accepted decision to `FounderRuntimeCommandIntegration.process()`. The kernel simply copies that boolean to `decision.accepted`; the translator trusts it and the router returns `executed: true` without performing a domain operation.
- The integration adapter converts that result to a Founder runtime packet and dispatches it through the real `runtimeCommandBus`. This is a test-established bus path, not an established production Founder command caller.
- The SPA does register the generic command infrastructure: `registerCommands()` imports `RuntimeCommandHandlers` and `RuntimeHealingCommandHandlers`, registers `RuntimeCommandService`, and is called by `MysticOSApplicationBootstrap`. The four generic handlers (`REFRESH_RUNTIME`, `CLEAR_EVENTS`, `INITIALIZE_SPATIAL`, `ACTIVATE_COMPANION`) only append “requested” activity messages; they do not perform the named mutations.
- `RuntimeCommandBus.dispatch()` first invokes the handler registered for the command type, then invokes its default `CommandExecutor` handler. That executor looks up `command.id` in the separate command registry. The Founder bus bridge creates a UUID as `command.id`, while the inspected default command registry is keyed by named command IDs; this path therefore reaches the `Unknown command` / `access_denied` branch rather than a successful named command operation. The generic RuntimeCommandService adds an activity log only.
- The existing `AUTONOMOUS_OPERATION` command registered in `registerCommands()` calls `runtimeAutonomousOperationController.execute()`, but the Founder runtime packet path uses the packet's command string as runtime command type and the inspected Founder command handlers do not register that command. No evidence connects the Founder packet to this autonomous-operation command handler.

**Disposition**

The Founder executor family currently contains success-shaped stubs, boolean-only guards, transient evidence DTOs, and no demonstrated production invocation. The separate Founder command-bus integration can dispatch a test-supplied accepted decision into generic handlers, but those handlers log requests rather than perform the represented operations; the default executor then looks up a UUID as a command-registry key and denies it. The generic bus infrastructure is part of SPA startup, but no production producer of the Founder decision/binding path was identified.

No inspected path establishes an authenticated Founder approval, B-04B approval consumption, durable execution receipt, or actual privileged recovery side effect. Bounded searches do not prove the absence of external/dynamic callers.

RB-01 remains **FOUND — REVIEW_REQUIRED**. No runtime code, executor registration, command bus, governance state, capability, credential, ACL, or production configuration was changed.


### 8.29 Founder command surfaces, SPA mount reality, and the active command-health path

This pass resolves the alternate Founder UI candidates against the actual SPA composition root and traces the command button that is mounted by that root. It also corrects the dispatch-order description in §8.28.

**Legacy direct-dispatch Founder Chamber**

- `src/founder/FounderChamber.tsx` renders `src/founder/FounderCommandPanel.tsx`. The panel's four buttons directly call `runtimeCommandBus.dispatch()` for `REFRESH_RUNTIME`, `CLEAR_EVENTS`, `INITIALIZE_SPATIAL`, and `ACTIVATE_COMPANION`; there is no Founder kernel, authorization gate, or approval call in that component.
- The bounded repository search found no importer or caller of `FounderChamber`. The registered `FounderSanctumScene` is a separate scene component and does not render `FounderChamber`. Thus this is a source-level bypass candidate if mounted, but not a demonstrated active SPA path.
- If invoked, the bus dispatch order matters: `RuntimeCommandBus.dispatch()` calls `runtimeCommandRegistry.execute(command.type, payload)` **before** invoking its registered handlers. The four handlers are registered by the SPA's `registerCommands()` module and only append “requested” activity messages. The constructor-registered `CommandExecutor` handler then looks up the panel's random UUID `command.id` in the separate named-command registry and records `access_denied` / `Unknown command`. The denial does not undo the earlier activity-log append. Neither stage performs the named runtime mutation.
- Therefore the direct panel bypasses Founder authorization structurally, but its currently registered command types only produce an activity log followed by a failed command-ID lookup; no privileged runtime operation was identified in these handlers.

**Other Founder surfaces and lazy mount**

- `src/components/founder-command/FounderCommandPanel.tsx` only constructs a `FounderCommandIntent` and calls optional `onCommandPrepared`. Its parent `FounderCommandSurface` renders it without the callback, so the intent is not forwarded to an execution path.
- `src/ui/command-center/reality/mount/CommandCenterLiveSurfaceMount.tsx` mounts `MysticCommandCenterReality` and a Founder continuity surface. It is exposed through `CommandCenterLazySurface`, but bounded source search found no application caller of that lazy surface or the mount. Its render test is not proof of SPA production mounting.
- The current `src/App.tsx` renders `MysticOSSpatialCompositionRoot`. That root conditionally injects `SpatialTempleShellSurface`; the latter mounts `MysticCommandSurface`. It does not mount `FounderChamber`, `CommandCenterLazySurface`, or the Founder continuity command surface.

**Actually mounted command button**

- The active `MysticCommandSurface` renders `CommandActionPanel`, whose “Activate” button sends a `RUNTIME_HEALTH_CHECK` intent to `CommandRuntimeBridge.execute()`.
- `CommandRuntimeBridge` only constructs a `RuntimeProtocolRequest`, calls `RuntimeProtocolConstitutionGuard.evaluate()`, maps `ALLOWED` to feedback status `SUCCESS`, and appends that feedback to a local in-memory buffer. It contains no runtime executor or operation dispatch.
- The inspected `RuntimeProtocolConstitutionGuard.evaluate()` unconditionally returns `status: "ALLOWED"` for every request; it does not inspect Founder identity, session, capability, action/resource scope, approval, policy revision, expiry, or replay. It emits a `CONSTITUTION_DECISION_EVIDENCE` event through `ConstitutionEvidenceEmitter`; this is an event projection, not an approval record or execution receipt.
- Consequently, the mounted “Activate” control can display `SUCCESS` for a request that was merely unconditionally accepted by the protocol guard. It does not establish that a health check ran, a runtime changed, or Founder authority was exercised. The guard's own stated boundary excludes governance authorization and runtime execution.

**Correction to §8.28 dispatch ordering**

The bus's default `CommandExecutor` callback is registered in the `RuntimeCommandBus` constructor, but `dispatch()` first calls `runtimeCommandRegistry.execute()` and only then iterates registered callbacks. Accordingly, a matching runtime handler can append its activity log before the default executor rejects the UUID command ID. This sequencing is now stated explicitly above; the denial is not a rollback and must not be described as suppressing the preceding handler.

**Disposition**

No production Founder command UI path was demonstrated in the current SPA composition. The legacy direct-dispatch Founder panel is unmounted in the bounded source search and, even if invoked, its handlers only log requests before a separate UUID lookup denial. The actually mounted “Activate” action is a protocol-health request with an unconditional ALLOWED decision and SUCCESS-shaped feedback, not a health-check execution or Founder approval.

No inspected path establishes authenticated Founder approval, B-04B approval consumption, durable execution receipt, or actual privileged recovery side effect. Bounded source searches do not prove the absence of external/dynamic callers.

RB-01 remains **FOUND — REVIEW_REQUIRED**. No runtime code, UI wiring, command handlers, governance state, capability, credential, ACL, or production configuration was changed.


### 8.30 Runtime Protocol ALLOWED evidence consumers and the healing execution order

This pass traces the unconditional Constitution decision into the Runtime Protocol service, its evidence/read-model adapters, and the Runtime Healing consumer. The key distinction is between a protocol status/evidence event and the separate enforcement that guards the in-memory restart operation.

**Constitution decision and event consumers**

- `RuntimeProtocolConstitutionGuard.evaluate()` constructs `ALLOWED` for every request, emits `CONSTITUTION_DECISION_EVIDENCE`, and does not inspect request context, identity, session, capability, action/resource scope, approval, policy revision, expiry, or replay.
- The emitter publishes the event to `runtimeEventStore`. Bounded exact-string search found the emitter as the only source producer of `CONSTITUTION_DECISION_EVIDENCE` and no consumer filtering/subscribing to that event type. `RuntimeEventStore` is an in-memory array (capped at 200) with synchronous listeners; no persistence or authorization semantics are present.
- `RuntimeProtocolService.transition()` independently invokes the same guard, rejects only a `DENIED` status, advances the protocol FSM, and stores an in-memory `RuntimeProtocolEvidence` record whose payload copies the guard status/reason. Its validator checks only non-empty request ID/operation/source and context trace/operation IDs. The FSM checks allowed state pairs, not authorization evidence.
- The evidence read chain (`RuntimeProtocolEvidenceSurface`, Awareness Adapter, Constitution Bridge, Governance Observation, Governance Surface, Integration Contract) transforms protocol evidence counts/latest timestamps into strings such as `OBSERVED`, `EVIDENCE_AVAILABLE`, or `NO_EVIDENCE`. The inspected contracts explicitly exclude execution, approval, mutation, and governance decision logic. No consumer in this chain converts the protocol status into an execution permission.
- `DefaultConstitutionRuntimeBridge.getState()` separately maps the same unconditional guard result to `CONSTITUTION_ALLOWED`; bounded search found its use in `TempleRuntimeStateSource`, a UI state projection, not an executor.
- `RuntimeDashboard` and `ConstitutionEvidencePanel` display static, hard-coded sample evidence. They are not subscribers to the emitted event and do not prove a live decision or approval.
- The separate `ConstitutionEvidenceStore` is an in-memory append-only array with a different `ALLOW | DENY` contract. No inspected path connects it to `ConstitutionEvidenceEmitter` or B-04B approval/consumption.

**Runtime Healing consumer: protocol state is post-execution bookkeeping**

- `RuntimeHealingManager.heal()` creates a request/context and performs only the initial `REQUESTED -> VALIDATING` transition before calling `RuntimeSelfHealingEngine.heal(reports)`.
- The actual self-healing operation is awaited **before** the manager records `VALIDATING -> AUTHORIZED -> APPROVED -> EXECUTING -> VERIFYING -> COMPLETED -> OBSERVED`. Those later protocol transitions are therefore post-operation bookkeeping, not a precondition or approval gate. Each transition invokes the same unconditional Constitution guard.
- The autonomous loop's separate `RuntimeHealingGovernanceGate` delegates to `GovernanceRuleEngine`. The rule engine returns `ALLOW` when no registered rule blocks the request (`DEFAULT_ALLOW`). The loop aggregates any one ALLOW across decisions and calls `RuntimeHealingManager.heal()` without binding that aggregate decision to a specific failure ID, resource, change set, policy revision, Founder session, or B-04B approval.
- There is nevertheless a distinct enforcement check inside `RuntimeSelfHealingEngine.recover()` for `RESTART`: it calls `SecurityEnforcementChain.enforce()` with the current `SecurityContext`, capability `MACHINE_INTERVENTION`, and the failure ID as resource. If denied, the restart is skipped. This check is not the Runtime Protocol guard and is not a B-04B approval consumer; the prior audit established that ordinary Founder context lacks MACHINE_INTERVENTION and the legacy Governance Decision Service cannot produce APPROVED.
- If the separate enforcement chain permits the operation and a matching `RuntimeInstance` exists, `RuntimeRegistry.restart()` calls that object's `stop()` and `start()` methods in-process. This is a real in-memory runtime lifecycle side effect, but not Windows SCM control, OS process launch/restart, or a production Supervisor operation. LOW severity maps to IGNORE; MEDIUM/HIGH/CRITICAL map to RESTART.
- `RuntimeHealingManager` then emits `RUNTIME_HEALING_EXECUTION` after the engine returns. The event message claims execution through protocol even though protocol authorization/approval states were recorded after the engine call; the event payload is the engine report, not a signed durable execution receipt.

**Production reachability and disposition**

- The prior bounded composition audit found `RuntimeHealingKernelService` absent from `src/core/kernel/Bootstrap.ts` registrations. Its `executeCycle()` checks a running flag, but `RuntimeHealingCommandService.analyze()/execute()` call `loop.run()` directly and bypass that running-state check.
- The prior bounded caller audit found the service factory used only by an architecture integration test, with no production Kernel registration/composition caller identified. Thus the in-process restart path exists in source but is not demonstrated as reachable from the observed production SPA composition. This does not establish global absence of external/dynamic callers.
- No inspected consumer of `CONSTITUTION_DECISION_EVIDENCE` upgrades the unconditional `ALLOWED` status into an approval or direct execution grant. The substantive risk is instead the misleading protocol lifecycle: Runtime Healing records AUTHORIZED/APPROVED only after attempting the operation, while actual RESTART is separately subject to the legacy SecurityEnforcementChain.
- No path in this audit connects the Constitution event, Runtime Protocol history, or Governance Observation read models to the B-04B signed approval verifier, consume-once ledger, or durable execution receipt.

RB-01 remains **FOUND — REVIEW_REQUIRED**. No runtime code, protocol guard, event consumer, healing executor, governance state, capability, credential, ACL, or production configuration was changed.


### 8.31 SecurityEnforcementChain, SecurityContext provenance, and MACHINE_INTERVENTION grants

This pass traces the complete enforcement chain from context integrity through capability membership and the additional governance check. It distinguishes the protections that are effective in the current source from the missing provenance guarantees and the absence of a production MACHINE_INTERVENTION grant.

**Enforcement sequence and effective deny behavior**

- `SecurityEnforcementChain.enforce()` executes three ordered boundaries: `SecurityContextIntegrityGate.check()`, `CapabilityGate.enforce()` (delegating to `DefaultDenyEnforcementService`), and, only for `MACHINE_INTERVENTION`, the legacy `SecurityGovernanceDecisionService`.
- Integrity rejects null context, REVOKED/EXPIRED status, structurally invalid context, missing identity, non-AUTHENTICATED state, missing provider/authentication timestamp, inactive/missing session, missing session timestamps, and inconsistent context timestamps.
- Default-deny requires `status === VALID`, authentication AUTHENTICATED, session ACTIVE, and explicit membership of the requested capability. It does not grant a capability by default.
- For `MACHINE_INTERVENTION`, the chain additionally requires a governance record whose status is APPROVED and whose scope exactly matches both capability and resource. Missing decision ID creates a DEFERRED record and denies; unknown ID, non-APPROVED state, or scope mismatch also denies.
- `SecurityGovernanceDecisionService.createDecision()` freezes the request/scope and creates only DEFERRED records. Its public API contains no approve/reject/update operation. Therefore, through the inspected service API, a caller cannot turn its pending record into APPROVED; supplying an arbitrary or pending ID does not bypass this boundary.

**SecurityContext provenance and mutation surface**

- `createSecurityContext()` safely initializes unauthenticated/inactive/empty-capability/INVALID state. `SecurityContextBootstrap.bootstrapFounderSecurityContext()` creates the canonical Founder identity and stores this invalid context; its `success: true` means construction only.
- `SecurityContextManager.setContext()` is public and stores the supplied object without validation, cloning, freezing, or binding it to an authentication session. The context and nested authorization capability array remain mutable objects.
- `SecurityContextValidator` checks only context ID, identity presence, AUTHENTICATED state, ACTIVE session, and VALID status. `SecurityContextIntegrityGate` adds field-presence and timestamp-order checks, but does not verify identity type/verified status, freshness, session existence in `SessionManager`, server-side session validity, or that the object was issued by `FounderAuthenticationRuntime`.
- Consequently, any code executing in the same application runtime that can access the exported manager can install or mutate a structurally valid context with an arbitrary capability array. This is a context-provenance weakness, not evidence that an external unauthenticated browser user can directly call module APIs. For MACHINE_INTERVENTION, the separate legacy governance record check still denies because the service exposes no APPROVED-producing operation.
- The integrity timestamp checks do not impose a maximum age. A context can remain structurally valid until its status/session fields are changed or the separate authentication lifecycle clears it.

**Authentication lifecycle and production grant inventory**

- `FounderAuthenticationActivation.activateFromAuthentication()` requires a trusted authentication result, matching identity ID, verified FOUNDER identity, active local session binding, then grants exactly `EVIDENCE_READ`. It does not grant `MACHINE_INTERVENTION`.
- `FounderAuthenticationRuntime.revalidate()` does perform a stronger server-source revalidation: it checks Founder identity/type/verified state, re-queries its authentication source, compares identity/provider/authentication timestamp, touches the local session, and clears/revokes context on failure. However, `SecurityEnforcementChain.enforce()` does not call `revalidate()`; it trusts the current object in `SecurityContextManager`. The Zalo UI separately schedules revalidation, which is not equivalent to synchronous enforcement-time revalidation.
- The production Zalo source sends same-origin requests for the Founder session and Zalo session, validates both responses, and returns the server-resolved Founder ID. The production authentication host mounts this login flow; the local authentication source is wired only in the DEV branch. The default source fails closed, and `ProductionFounderAuthenticationSource` also fails closed unless an authority is injected.
- Bounded source search for `MACHINE_INTERVENTION` found the capability union, enforcement/policy references, the Runtime Healing request, and tests that manually assign the capability to a fabricated context. No production authentication activation or capability grant assigning `MACHINE_INTERVENTION` was identified. The execution policy maps `EXECUTE_RUNTIME_ACTION` to this capability, but a policy mapping is a requirement, not a grant.
- The observed ordinary Founder authentication path therefore grants only `EVIDENCE_READ`; a normal Founder context is denied at the capability gate for Runtime Healing RESTART. Test fixtures that manually mutate `context.authorization.capabilities` demonstrate gate behavior under an injected context, not a production grant path.

**Disposition**

The enforcement chain has effective fail-closed checks for missing/invalid contexts, absent capabilities, and unapproved/mismatched MACHINE_INTERVENTION governance records. No currently inspected production path grants MACHINE_INTERVENTION, and the legacy governance store cannot produce APPROVED through its public API. Thus no successful production MACHINE_INTERVENTION path is demonstrated.

The material security weakness is provenance: the enforcement chain accepts a mutable caller-installable in-memory context and does not synchronously revalidate its server-backed Founder session. This is a same-runtime trust-boundary weakness; it does not, by itself, establish a presently exploitable remote bypass of MACHINE_INTERVENTION because the additional approval boundary remains closed.

RB-01 remains **FOUND — REVIEW_REQUIRED**. No runtime code, context manager, authentication source, capability grant, governance service, credential, ACL, or production configuration was changed.

### 8.32 ExecutionRuntimeCommand handler bypass surface, synthetic evidence, and local governance labels

This pass extends §8.18 from the provider boundary into the exported handler, evidence validator, and local governance-label helper. It distinguishes provider enforcement from direct in-process class invocation and from the separate B-04B approval authority.

**Provider admission versus direct handler invocation**

- `ExecutionRuntimeCommandRequest` contains command metadata, optional `runtimeId` and `payload`, origin/correlation metadata, and an optional `governanceDecisionId`; it contains no authoritative `SecurityContext`. `ExecutionRuntimeCommandProvider.execute()` resolves the active context from the process-global `SecurityContextManager`, resolves the policy requirement, and calls `SecurityEnforcementChain.enforce()` before invoking its handler. A denied result returns `BLOCKED` without calling the handler.
- `ExecutionRuntimeCommandHandler` is separately exported and its public `execute()` method does not invoke the provider, `SecurityEnforcementChain`, context manager, or governance service. It validates only non-empty command ID, command type, source, and correlation ID. A direct same-runtime caller could therefore bypass the provider's admission wrapper and obtain a handler result. The handler currently performs no operation: it returns a synthetic `accepted: true`, `PENDING` envelope with a locally constructed evidence ID and metadata; it does not dispatch to a runtime, worker, process, service, queue, or operation adapter.
- The provider's `EXECUTE_RUNTIME_ACTION` policy still binds `MACHINE_INTERVENTION` to the literal resource `runtime`, not to `request.runtimeId`; `runtimeId` is optional and is merely copied into the synthetic evidence metadata. This is not an exact-target authorization contract for any future executor.
- Bounded current-main source search found the handler constructed by the factory and used behind the provider, plus exports and security tests. No non-test production direct caller of the handler, provider integration, or runtime bridge adapter was identified. The direct-handler bypass is therefore a source-level same-runtime surface, not evidence of an active production operation route.

**Evidence validation and local governance label**

- `ExecutionRuntimeCommandEvidenceValidator.validate()` accepts a result when `accepted` is true and an evidence object with a non-empty `evidenceId` exists. It does not require evidence status `SUCCESS`, verify a producer/signature, establish persistence, or prove that an operation ran. The handler's synthetic `PENDING` evidence satisfies this shape.
- `ExecutionRuntimeCommandGovernanceGate.evaluate()` returns `APPROVED` whenever the result is accepted and contains any evidence object. It does not consult `SecurityGovernanceDecisionService`, a Founder session, a reviewer, an action/resource/change-set binding, a signature, an expiry, or a consume-once ledger. Applied to the handler's normal synthetic `PENDING` result, it can therefore produce the local string decision `APPROVED` without an approval event or execution.
- Both helper classes are exported from the command barrel. Bounded repository search found their definitions/exports but no production constructor or call site. Their return values are local DTO labels and must not be interpreted as the authoritative legacy governance decision, B-04B approval, permission to dispatch, or execution receipt.

**Test evidence and disposition**

- The provider and bridge security tests construct a synthetic Founder context, manually set authentication/session/status fields, and directly assign capability arrays before installing the object in `SecurityContextManager`. They prove that the provider blocks `EXECUTE_RUNTIME_ACTION` when legacy approval is missing or only a DEFERRED reference is supplied, and that a forged identity/capability payload does not replace the manager's context. Separate read-command tests show that manually injected `MEMORY_READ` or `EVIDENCE_READ` lets those read requests reach the acknowledgement handler. These tests do not establish a production capability grant or successful privileged execution.
- No inspected path converts the local `APPROVED` label into B-04B approval consumption or a real runtime operation. The actual command handler remains acknowledgement-only; provider enforcement still denies `MACHINE_INTERVENTION` when the legacy governance decision is missing, deferred, unknown, or scope-mismatched. The generic resource binding and unguarded direct-handler surface would require correction before any real executor could be attached.
- The separate `ExecutionCommandHandler` path remains as described in §8.18: it uses `COMMAND_EXECUTE` and returns synthetic in-memory task evidence; its adapter has no demonstrated production caller in the bounded search.

RB-01 remains **FOUND — REVIEW_REQUIRED**. No runtime source, handler, provider, evidence validator, governance gate, command registration, capability, approval service, credential, ACL, or production configuration was changed.

### 8.33 ExecutionCommandHandler, COMMAND_EXECUTE provenance, and synthetic task completion

This pass traces the separate `ExecutionCommandHandler` path through the command contract, enforcement chain, task engine, and alternate Agent orchestrator. The findings distinguish a capability check on a caller-supplied context from a production-issued capability, and an in-memory COMPLETED label from executing the task steps.

**ExecutionCommandHandler admission and context provenance**

- `ExecutionCommandHandler.execute(command, context = null)` accepts the `SecurityContext` as a direct caller-supplied argument. For `EXECUTE_TASK`, it casts `command.payload` to `ExecutionTaskContract`, derives resource `execution-task:<task.id>`, and calls `SecurityEnforcementChain.enforce()` with capability `COMMAND_EXECUTE`. A null or structurally invalid context is denied; a context whose capability array contains `COMMAND_EXECUTE` can pass the capability gate.
- The integrity/validator path checks presence of context ID and identity, AUTHENTICATED authentication, ACTIVE session, VALID status, required provider/session timestamps, and timestamp ordering. It does not prove that the supplied object was issued by `FounderAuthenticationRuntime`, resolve its session against the server-side authentication source, or synchronously revalidate the Founder assertion. The handler does not resolve its context from `SecurityContextManager`; the caller can pass a different object directly. This is a same-runtime provenance weakness, not proof that an untrusted browser caller can construct or inject a module-level `SecurityContext`.
- `SecurityEnforcementChain` applies the legacy governance decision branch only to `MACHINE_INTERVENTION`. `COMMAND_EXECUTE` requires explicit capability membership but no separate governance decision, reviewer, action-bound approval, or B-04B consume-once check.
- Exact current-main search for `COMMAND_EXECUTE` found the capability type declaration, this handler's enforcement request, tests, and the documentation inventory. No production context creator or authentication activation assigning `COMMAND_EXECUTE` was identified. The observed Founder activation grants exactly `EVIDENCE_READ`; the Council context also grants exactly `EVIDENCE_READ`; generic context construction starts with an empty capability list. Tests that manually write `COMMAND_EXECUTE` into context arrays prove gate behavior with a fabricated fixture, not a production grant.
- The command contract's `GET_EXECUTION_STATE` branch does not call the enforcement chain; it returns this handler instance's in-memory engine state to any caller that already has the object reference. This is a local state-read method, not an execution path.

**ExecutionIntelligenceEngine behavior and evidence semantics**

- `ExecutionIntelligenceEngine.executeTask()` sets its local state to EXECUTING, checks only that `task.objective.trim()` is non-empty and `task.steps.length` is non-zero, then sets state to COMPLETED and returns an `ExecutionEvidenceContract` with status COMPLETED, task ID, confidence derived solely from priority, timestamp, and three fixed trace strings.
- It never iterates or evaluates the supplied `steps`, calls a step executor, tool adapter, runtime registry, Worker, process/service launcher, or external operation. `COMPLETED` therefore describes the engine's in-memory method path, not completion of the task described by the request. The evidence is generated in memory by the same engine and is not a durable, signed, independently verified execution receipt.
- `ExecutionCommandHandler` performs no runtime schema validation beyond a TypeScript cast before enforcement; the engine checks only objective and non-empty steps. The supplied task ID is used as the resource suffix, but the handler does not resolve it against an authoritative task registry or bind task content/change-set digest to an approval.
- The alternate `AgentExecutionRuntimeOrchestrator.startExecution()` directly constructs a fixed three-string task from caller-supplied runtime/agent/goal/plan metadata and invokes the same engine without any SecurityContext or enforcement call. It then maps the synthetic engine evidence to a COMPLETED orchestration result. The orchestrator is exported, but bounded current-main search found no production constructor or caller.

**Composition, tests, and disposition**

- `ExecutionCommandSurfaceAdapter` constructs the handler and forwards `dispatch()` directly to it. The adapter and handler are exported through the Agent Execution barrel; bounded current-main search found definitions/exports but no production constructor, SPA mount, or command-dispatch caller. No dedicated production execution route or caller of `AgentExecutionRuntimeOrchestrator.startExecution()` was found.
- The separately maintained execution engine has no other located task-step executor. Search for `executeTask()` found only the engine definition, this handler, and the Agent orchestrator. Thus the inspected implementation has no real task side effect to reach through either caller.
- A fabricated same-runtime context containing `COMMAND_EXECUTE` can satisfy the current structural/capability checks, because `COMMAND_EXECUTE` has no additional governance branch. Nevertheless, there is no observed production issuer for that capability and no observed production caller for the handler/adapter/orchestrator. This is a source-level trust-boundary weakness, not evidence of a working external or production bypass.
- Before any real task executor is attached, the command must be bound to a trusted context/session, a server-issued capability or action-bound approval, a canonical task/resource and content digest, and an operation-specific dispatcher; completion evidence must be created from independently verified operation results rather than fixed trace strings.

RB-01 remains **FOUND — REVIEW_REQUIRED**. No runtime source, handler, engine, orchestrator, command registration, capability grant, approval service, credential, ACL, or production configuration was changed.

### 8.34 SafeExecutionController, self-approved synthetic evidence, and surface capture

This pass traces the separate Agent Execution controller/surface path, including its local governance gate and evidence bridge. It distinguishes a self-generated completion-shaped DTO from a real operation result or Founder approval.

**SafeExecutionController request handling and local approval**

- `ExecutionRequestContract` carries `executionId`, `taskId`, `action`, `target`, `constraints`, and `requestedAt`. `SafeExecutionController.execute()` uses only `executionId` and `action`; it ignores caller-supplied `taskId`, `target`, `constraints`, and `requestedAt`.
- The controller constructs a new task with `id/planId = request.executionId`, a hard-coded objective, a one-element `steps` array containing the action string, fixed `MEDIUM` priority, and a local timestamp. It does not resolve the target, validate constraints, inspect a trusted task/plan registry, or dispatch the action to an executor.
- Before any operation is performed, the controller itself constructs `ExecutionEvidenceContract` with status `COMPLETED`, confidence `0.8`, a fixed single-line trace, and a timestamp. It then passes that self-created evidence and task to `ExecutionGovernanceGate.validateExecution()`.
- The gate computes `min(evidence.confidence, priorityConfidence(task.priority))`; for the controller's fixed MEDIUM priority this is `min(0.8, 0.75) = 0.75`. It returns `approved: true` whenever evidence status is COMPLETED, confidence is at least 0.7, and the task has at least one step. It does not consult Founder identity/session, `SecurityContextManager`, `SecurityEnforcementChain`, `SecurityGovernanceDecisionService`, an authenticated reviewer, signed intent, action/resource/change-set binding, expiry, replay protection, or B-04B approval consumption.
- Because the controller manufactures the COMPLETED evidence immediately before evaluating it, the controller's normal constructed input satisfies its own local approval predicate. The gate's `APPROVED` state/result is an in-process heuristic label, not a Security Governance decision, Founder approval, B-04B authorization, or proof of execution.
- If the local predicate passes, the controller returns status COMPLETED and output `Action executed: <action>`. That string is generated by the controller; no action implementation is called. The implementation therefore reports a success-shaped result without executing the requested action or applying the target/constraints.

**ExecutionIntegrationSurfaceAdapter and evidence storage**

- `ExecutionIntegrationSurfaceAdapter.execute()` delegates to the controller, then copies fields from its returned result into an `ExecutionEvidenceContract` and calls `ExecutionEvidenceRuntimeBridge.capture()`. It does not add an authorization or operation boundary.
- `ExecutionEvidenceRuntimeBridge` delegates to `ExecutionEvidenceAdapter`. The adapter appends `Evidence captured` and `Execution history updated` to the trace, updates a timestamp, and pushes the DTO into a private array. This is instance-local in-memory history; it is not a durable ledger, signed record, independent observer, or verification of an external operation. A default surface adapter constructs its own controller and evidence bridge/adapter.
- The captured evidence status is mapped from the controller's result status. Thus a synthetic controller COMPLETED result becomes another in-memory COMPLETED evidence DTO; capture does not make the original claim independently true.

**Security and production reachability**

- Neither `SafeExecutionController.execute()` nor `ExecutionIntegrationSurfaceAdapter.execute()` accepts or resolves a `SecurityContext`, checks a capability, or invokes the security enforcement chain. The local `ExecutionGovernanceGate` is not wired to the legacy Security Governance service or B-04B approval primitives.
- Both classes are exported through the Agent Execution barrel. Bounded current-main search found the controller's construction only inside `ExecutionIntegrationSurfaceAdapter`, the adapter's definition/export, and no production application bootstrap, SPA surface, constructor, or invocation caller. No production producer of this Agent Execution `ExecutionRequestContract` was identified in the bounded search.
- This contract is distinct from `src/core/bridge/contracts/ExecutionRequestContract.ts`, which belongs to the separate generic bridge family. Its shared type name does not prove that the Agent Execution controller is connected to that bridge.
- Consequently, the controller/surface path is a severe source-level semantic defect if invoked: it can return local `APPROVED` and `COMPLETED` labels without authorization or execution. The inspected source does not establish a production caller or an external remote invocation path, so this finding must not be promoted to a demonstrated production execution bypass.

**Disposition**

The Agent Execution controller/surface is not a real executor or trusted approval consumer. Its current behavior is self-generated completion evidence, a self-evaluated local approval predicate, and an in-memory evidence copy. Before any real operation is attached, target and constraints must be validated and bound to a canonical action/resource/change-set; authorization must be enforced using a trusted session and action-bound approval at the execution boundary; and completion evidence must come from independently verified operation results.

RB-01 remains **FOUND — REVIEW_REQUIRED**. No runtime source, controller, governance gate, evidence adapter, bridge, command registration, capability grant, approval service, credential, ACL, or production configuration was changed.

### 8.35 Generic bridge execution adapters, caller-supplied governance state, and success-shaped orchestration

This pass traces the generic `core/bridge` execution DTO adapters, the adjacent governance-state/approval helpers, orchestration wrapper, and evidence/feedback collectors. It distinguishes field translation and caller-provided status flags from a trusted authorization decision or an executed operation.

**Execution request and runtime command adapters**

- `ExecutionRequestAdapter.adapt(decision, command)` creates a timestamp-derived execution ID and copies the command, `decision.decisionId` into the string field `authority`, and `decision.evidenceRequired`. It does not inspect `decision.status`, validate the decision source, or check the requested action/target against an approval scope. A REVIEW or REJECTED-shaped decision can still be translated into an execution request because status is ignored.
- `ExecutionBridge.dispatch(request)` only maps that request into a `RuntimeCommandContract` (new timestamp-derived command ID, command, authority string, evidence-required flag, timestamp). It does not dispatch to a runtime, command bus, Worker, process, service, or operation handler.
- `RuntimeCommandAdapter.adapt(request)` independently produces the same DTO mapping. It also does not execute or forward the command to an executor. The `authority` field is an opaque string copied from the request; it is not a validated Founder identity, capability, signed approval, or consumed authorization.
- The three classes and their contracts are exported from the generic bridge barrel. Bounded current-main source search found their definitions/exports and the development generator, but no production application constructor, invocation caller, runtime command consumer, or operation handler wired to these adapters.

**Generic governance state and approval helpers**

- `GovernanceBridge.evaluate()` always returns status `REVIEW`, sets `evidenceRequired: true`, and creates an ID/timestamp from local values. It does not approve or deny an action.
- The adjacent `ConstitutionalStateContract` exposes a plain caller-provided `approved: boolean`. `ConstitutionalStateValidator.validate()` returns APPROVED whenever that boolean is true; `GovernanceStateDecisionAdapter.decide()` likewise returns APPROVED when `context.state.approved` is true. Neither adapter verifies a Founder identity/session, the origin or integrity of the state, an authenticated Council/reviewer, an action/resource/change-set binding, a signature, expiry, replay, or a consume-once ledger. Their APPROVED values are local projections of a supplied boolean, not authoritative approval artifacts.
- `GovernanceExecutionApprovalGateway.approve()` trusts the caller-supplied `GovernanceStateDecisionResult`: it returns DENIED unless `context.decision.status === APPROVED`, then returns APPROVED. It does not obtain a fresh decision from a trusted service, verify the decision's provenance or scope, validate `requestedBy`, bind `requestedExecution` to a canonical operation, or consume a one-time approval. The returned `approvalId` is copied from the caller's context.
- `ExecutionRequestAdapter` then copies only the decision ID into `authority`; it does not invoke the approval gateway or independently validate approval status. No inspected connection exists from these local approval helpers to the B-04B Ed25519 approval issuer/verifier/consume-once ledger or to `SecurityEnforcementChain`.
- Bounded current-main search found definitions/exports for these generic governance helpers but no production caller constructing them into an approval-to-execution route. The status/boolean flow is a source-level trust weakness if composed by an in-process caller; it is not evidence of a production privileged execution path.

**Orchestration and evidence/feedback semantics**

- `BridgeExecutionPipeline.run(context)` delegates only to `BridgeOrchestrator.execute(context)`. The orchestrator returns `success: true`, stage `COMPLETE`, a fixed completion message, and timestamp for every supplied context. It does not invoke GovernanceBridge, ExecutionRequestAdapter, ExecutionBridge, RuntimeCommandAdapter, a runtime operation, or an evidence collector. The `intent`, `governance`, `execution`, and `evidence` fields in `BridgeFlowContext` are opaque `unknown` values and are not evaluated.
- `EvidenceBridge.receive(result)` delegates to `EvidenceCollector.collect(result)`. The collector trusts the caller-supplied `RuntimeResultContract.success` and `summary`, generates a timestamp-based evidence ID, and maps the boolean to SUCCESS/FAILED. It does not verify an execution receipt, operation identity, target, artifact digest, signer, or durable runtime record.
- `MachineExecutionFeedbackAdapter.process()` maps any feedback status other than FAILED (including PARTIAL) to ACCEPTED; it does not verify the feedback producer or establish execution. `ExecutionFeedbackEvidenceAdapter.collect()` similarly copies caller-supplied `success` into `accepted` and generates an evidence ID. `EvidenceAwarenessAdapter.synchronize()` returns `synchronized: true` from a supplied evidence ID without checking a backing evidence store.
- These feedback/evidence classes return local DTOs. No inspected path persists the generic bridge evidence to the B-04B authoritative ledger or turns ACCEPTED/SUCCESS/COMPLETE into a machine operation receipt.

**Production reachability and disposition**

- Bounded current-main searches for the generic adapter names, dispatch methods, constructors, governance approval gateway, and bridge pipeline found definitions/exports and generator references, but no production application composition, command-bus consumer, runtime executor, or source caller that connects the generic bridge components end-to-end. This bounded result does not prove external/dynamic callers do not exist.
- The generic bridge family is therefore not a broker or an execution boundary. Its current implementation translates DTOs, trusts local/caller-provided status fields, and manufactures success/completion/evidence-shaped return values without performing the represented operation.
- Any future use as an execution broker requires a trusted producer, authenticated session and action/resource/change-set-bound B-04B approval consumed at the trusted execution boundary, a real operation dispatcher with explicit target validation, and independently verifiable durable evidence. Opaque `authority` strings, caller booleans, `APPROVED` DTOs, `success: true`, or generated evidence IDs are not substitutes.

RB-01 remains **FOUND — REVIEW_REQUIRED**. No runtime source, generic bridge adapter, governance helper, orchestrator, evidence collector, command bus, capability, approval service, credential, ACL, or production configuration was changed.

### 8.36 Founder runtime command gateway, bus dispatch order, and operation-handler reachability

This pass follows both Founder runtime command branches: the standalone static `FounderRuntimeCommandGateway` and the separate decision → integration → generic command-bus bridge. It traces the bus's two distinct registries, actual handler bodies, SPA composition, and the Runtime Healing service dependency.

**Standalone FounderRuntimeCommandGateway branch**

- `FounderRuntimeCommandGateway.execute(command, founder, permission)` accepts Founder identity and permission as method arguments. `FounderCommandExecutionGate.check()` delegates to `FounderCommandAuthorization.authorize()`, which checks `founder.verified`, a non-empty `permission.level`, and `command.issuedBy === founder.id`. `AuthorityGuard` does not inspect `permission.permissions[]`, query a live Founder authentication session, resolve an authenticated identity from the server source, or verify a B-04B action-bound approval.
- On allow, `FounderRuntimeCommandAdapter` copies command ID/type/intent/timestamp into a runtime DTO. `FounderRuntimeCommandContractFactory.create()` unconditionally sets `verified: true`; `FounderRuntimeCommandDispatcher.dispatch()` checks only that boolean and returns `dispatched: true`. It does not invoke `RuntimeCommandBus`, a runtime service, process, Worker, SCM, or operation handler.
- `FounderRuntimeCommandAuditLink.createAudit()` maps `dispatch.dispatched === true` to the local audit label `APPROVED`. That label is derived from a dispatcher DTO, not a governance approval. Bounded current-main search found no production caller of the standalone gateway or audit link. This branch is a caller-constructible authorization/dispatch-shaped stub, not a demonstrated production path or operation.

**Founder decision → runtime bus branch**

- `FounderSovereigntyCommandKernel.execute()` sets `accepted` directly from caller-supplied `request.founderAuthorized`; it does not resolve identity or session. `FounderRuntimeIntentTranslator.translate()` only rejects when `decision.accepted` is false; otherwise it copies the command/domain and hard-codes source FOUNDER and authority ABSOLUTE. `FounderCommandExecutionRouter.execute()` returns `executed: true` for every translated intent without invoking a domain executor. The integration adapter trusts that flag and creates a packet with authority FOUNDER.
- `FounderRuntimeCommandBusBridge.dispatch()` creates a generic `RuntimeCommand` with a fresh random UUID as `id`, copies packet command/source/timestamp, places the whole packet in payload, and calls `runtimeCommandBus.dispatch()`. It does not validate packet authority/domain, Founder session, capability, approval, or action/resource scope.
- The integration method does not inspect or return the result of bus dispatch; after calling it, `FounderRuntimeCommandIntegration.process()` returns the packet. The packet therefore proves only that translation produced a DTO, not that the bus accepted an operation or that an operation completed.

**Actual RuntimeCommandBus dispatch sequence**

- `RuntimeCommandBus.dispatch()` first calls `runtimeCommandRegistry.execute(command.type, command.payload)`, then invokes every registered bus callback. `RuntimeCommandRegistry.execute()` looks up by command type, invokes the handler, and returns a boolean. Its handler contract returns `void`; it does not await or collect an async handler's Promise.
- The SPA bootstrap imports `RuntimeCommandHandlers` and `RuntimeHealingCommandHandlers` through `registerCommands()`. The four general handlers (`REFRESH_RUNTIME`, `CLEAR_EVENTS`, `INITIALIZE_SPATIAL`, `ACTIVATE_COMPANION`) only call `logRuntimeActivity()` with “requested” messages; they do not perform the named mutations.
- The Founder bus integration test uses the caller-supplied value `founderAuthorized: true` and command `REFRESH_RUNTIME`. It proves that this test path reaches the registered runtime handler; the assertion checks packet metadata and handler registration, not an actual runtime refresh. When that command is dispatched, the source handler only logs the request.
- The bus's constructor-installed callback separately calls `commandExecutor.execute({ commandId: command.id, actorId: "FOUNDER-001" })`. The bus bridge's `command.id` is a random UUID. The separate `src/core/commands/CommandRegistry` is keyed by registered `MysticCommand.id` values, so this lookup normally follows the `Unknown command` / `access_denied` path. The callback's actor label is hard-coded, and its result is ignored by the bus.
- The SPA-registered `RuntimeCommandService` callback then logs `Executed <command.type>` for every dispatched command, regardless of whether the specific handler performed the advertised operation or the separate command catalog lookup failed. This is activity telemetry, not an execution receipt.

**Runtime Healing handler: registered name, missing service, and async boundary**

- `RUNTIME_HEALING_EXECUTE` is registered by the imported `RuntimeHealingCommandHandlers` module. Its async handler calls `Kernel.getInstance().get("runtime-healing")`, then `service.command.execute()`.
- The observed `core/kernel/Bootstrap.ts` registers only `WorldService`, `NavigationService`, and the spatial `RuntimeService`; it does not register `RuntimeHealingKernelService`. `ServiceRegistry.get()` throws `Service not found: runtime-healing` when that service is absent. The factory `createRuntimeHealingKernelService()` exists, but bounded current-main search located its construction only in an architecture integration test, not in application composition. The boot-sequence architecture test attempts to resolve this same missing service after ordinary bootstrap.
- Because the handler is async but `RuntimeCommandRegistry.execute()` and `RuntimeCommandBus.dispatch()` do not await its returned Promise, dispatch returns without a completed healing result. In the observed bootstrap composition the service lookup throws inside the async handler, producing a rejected Promise rather than a successful operation result. If a different external composition manually registers the service, the subsequent healing behavior must be evaluated separately; that possibility is not evidence of the current SPA registration.
- The underlying Runtime Healing code contains a conditional in-process restart path, already traced in §§8.16 and 8.30. The current standard Kernel composition does not register the service or a production `RuntimeInstance` target, and this Founder decision producer remains unconnected to production startup.

**Production reachability and disposition**

- `MysticOSApplicationBootstrap` calls `startFounderCommandBinding()`, but discards the returned `FounderExperienceCommandBinding`. That factory only constructs and returns an instance; no application caller of `FounderExperienceCommandBinding.bind(decision)` or production Founder decision producer was found. `FounderRuntimeBootstrap.initialize()` also has no observed SPA caller. The integration/bus route is therefore test-established and conditionally callable in-process, not demonstrated as the active Founder production command path.
- The standalone gateway is likewise uncalled by an observed production source caller and does not reach the generic bus. It must not be conflated with the separate test-established bus bridge.
- There is a real generic registry dispatch when `FounderRuntimeCommandIntegration.process()` is called with an accepted decision and a registered command string. For the four general command names it produces activity logs only. For `RUNTIME_HEALING_EXECUTE`, the handler is present but its required Kernel service is missing in the observed composition and its async result is discarded. No inspected path establishes an authenticated Founder approval, B-04B approval consumption, durable operation receipt, or a successful production machine/runtime operation.

RB-01 remains **FOUND — REVIEW_REQUIRED**. No runtime source, Founder gateway, translator, router, command bus, registry, handler, Kernel registration, capability, approval service, credential, ACL, or production configuration was changed.

### 8.37 FounderCommandExecutionGateway authority-label check, no-op execution, and synthetic lifecycle receipt

This pass traces the independent `FounderCommandExecutionGateway` / `FounderCommandAuthorizationEngine` branch and its adjacent lifecycle, receipt, executor-bridge, and audit helpers. It distinguishes the literal authority-label check from authenticated Founder authorization, and result/evidence DTOs from an executed operation.

**Authorization engine and execution gateway**

- `FounderCommandContract` declares a command with ID, type, intent, timestamp, optional evidence, and `authority: "FOUNDER"`. `FounderCommandAuthorizationEngine.authorize()` compares only `command.authority` with its private constant string `FOUNDER`; if equal it returns `accepted: true`. It does not verify a live Founder identity/session, issuer, source provenance, capability, permission, action/resource scope, approval artifact, signature, expiry, replay state, or B-04B approval consumption.
- `FounderCommandExecutionGateway.execute()` calls that label-only engine. On acceptance it returns `executed: true`, copies command ID/type, and emits the message `Founder command execution accepted`. It does not invoke `FounderCommandExecutorBridge`, resolve an executor, dispatch to a command bus, call a domain handler, mutate a runtime, launch a process/service, or write an operation target. The `executed` field is therefore a success-shaped acknowledgement, not evidence that the command ran.
- The only located direct construction/calls are in `FounderCommandFullIntegrationTest.run()`. That harness constructs a command with the literal `authority: "FOUNDER"`, calls authorization and execution, then independently appends an audit record whose event is hard-coded to `EXECUTED`. Its success condition counts those three checks; it does not invoke or verify an operation executor. The bounded source search found no production caller of the gateway or authorization engine.

**Lifecycle adapter, receipt, and audit semantics**

- `FounderCommandLifecycleAdapter.complete(result)` accepts a `FounderExecutionResult` but never checks `result.executed`. It creates an `ExecutorRequest` from the result's command ID/action and a fixed executor label `FOUNDER`, calls `FounderCommandExecutionReceipt.create()`, then calls lifecycle completion.
- `FounderCommandExecutionReceipt.create()` always returns status `DISPATCHED`; it does not dispatch anything or query an executor. `FounderCommandExecutionLifecycle.complete()` then unconditionally appends an `EXECUTED` audit event with a fixed completion message and returns `audited: true`. Consequently, a caller can feed even a failed/negative-shaped result into this adapter and obtain a DISPATCHED receipt plus an EXECUTED audit label. Those labels are bookkeeping derived from input DTOs, not proof of operation.
- `FounderCommandAuditEvidenceLayer` stores records in a private instance-local array. It has no durable persistence, independent producer attestation, operation verification, or B-04B ledger connection.
- `FounderCommandRuntimeEvidenceBridge.bind(dispatch)` is a separate adapter for `RuntimeDispatchResult`. It does not check `dispatch.dispatched` before creating the same constant-DISPATCHED receipt and passing it to lifecycle completion. Its caller search found only its definition; no production binding or verified operation consumer was located.
- `FounderCommandExecutorBridge.dispatch(command, route)` merely maps command and route fields into an `ExecutorRequest`; it does not call an executor. In the lifecycle adapter it is imported only as a TypeScript request type. Bounded search found no direct call to `FounderCommandExecutorBridge.dispatch()` and no production executor implementation connected to this gateway branch.

**Reachability and disposition**

- The available positive integration harness is manually invoked test code, not a production Founder command entrypoint. The lifecycle and runtime-evidence helpers are likewise only definitions/adjacent construction paths in the bounded search. Absence in this search does not prove external or dynamic callers do not exist.
- This branch has no real operation executor behind its `executed: true` result. Its authorization input is a caller-provided literal authority label; its receipt/evidence path can label the lifecycle DISPATCHED/EXECUTED without dispatch or operation; and its audit storage is in-memory only.
- Before this branch can be used for real execution, the authority label must be replaced by a trusted authenticated session and action/resource/change-set-bound approval consumed at the execution boundary; the gateway must call a real executor and propagate its verified result; lifecycle receipts must be emitted only from independently confirmed dispatch/completion outcomes; and audit evidence must be durably bound to the exact operation.

RB-01 remains **FOUND — REVIEW_REQUIRED**. No runtime source, Founder authorization engine, execution gateway, lifecycle adapter, receipt, executor bridge, audit layer, capability, approval service, credential, ACL, or production configuration was changed.

### 8.38 Founder intent genesis, routing, and execution authorization gate

This pass traces the command-genesis branch from intent input through validation, routing, authorization, request construction, and the separate executor-invocation subsystem. The key finding is that the named authorization gate validates identifier/enum shape only; it neither authenticates a Founder nor binds the selected executor target to the command's authority level.

**Genesis, provenance, and validation**

- `FounderIntentCommandGenesis.create(input)` creates a random command ID and copies `founderId`, `intent`, and `authorityLevel` directly from the caller. It sets `createdAt` from local `Date.now()`; it does not validate the identity, resolve an authenticated session, verify issuer provenance, or consult an approval service.
- The `FounderCommandGenesis` data shape contains `commandId`, `issuedBy`, `intent`, `authorityLevel`, and `createdAt`; none is cryptographically or server-side bound by the genesis factory. Its `authorityLevel` field is a free string at the command interface boundary.
- `FounderCommandValidation.validate()` checks only that `commandId`, `issuedBy`, and `intent` are truthy. It does not validate authority level, timestamp, Founder session, signature, approval, action/resource scope, policy revision, expiry, or replay. Bounded source search found no caller of this validator or of `FounderIntentCommandGenesis.create()`.
- A separate `FounderIntentBridge.createCommand()` produces a different `FounderCommand` shape from the authority submodule. It copies a caller-provided `founderId`, copies intent, and hard-codes `authorityLevel: "STRATEGIC"`. It does not authenticate the ID or approve the intent. No direct caller was located. This shell bridge is not wired to the `FounderCommandGenesis` type or the gates below.

**Routing and authorization**

- `FounderCommandRoutingGate.route(command)` selects `THANH_LONG_DUONG` only when `authorityLevel === "STRATEGIC"`; every other string selects `THANH_PHUNG_DUONG`. The route copies the command ID and creates a local timestamp. Routing is a deterministic label-to-target mapping, not an approval decision.
- `FounderCommandExecutionAuthorizationGate.authorize(command, route)` checks only that command ID equals route command ID and that authority level is either `STRATEGIC` or `OPERATIONAL`. It does not check a Founder identity/session, `issuedBy`, intent, timestamp, approval record, signed action/resource binding, policy revision, expiry, replay, or capability.
- The gate also does not validate that `route.target` corresponds to the authority level. A same-ID route can target `THANH_PHUNG_DUONG` for a STRATEGIC command, or `THANH_LONG_DUONG` for an OPERATIONAL command, and still satisfy the checks. It returns `authorized: true` with the reason `Execution authorization approved`; the reason is a locally constructed string, not evidence of an approval decision.
- Bounded source searches found no caller of `FounderCommandRoutingGate.route()` or `FounderCommandExecutionAuthorizationGate.authorize()`. There is no observed production composition connecting genesis → validation → routing → authorization.

**Request bridge and executor invocation are separate, unconnected paths**

- `FounderCommandExecutorBridge.dispatch(command, route)` only copies command ID, route target, intent, and a local timestamp into an `ExecutorRequest`. It does not resolve or invoke an executor. No direct caller of this method was located.
- The returned request shape (`commandId`, `executor`, `intent`, `timestamp`) is not itself a `FounderExecutorExecutionContext`; no inspected adapter maps the authorized command/route into that context and invokes `FounderExecutorInvocationBridge`.
- Separately, `FounderExecutorInvocationBridge.invoke(context, request)` calls `FounderExecutorGovernanceGuard.validate()`, resolves the executor by `context.executorId`, and calls `executor.execute(request)`. The guard checks only non-empty `context.commandId` and `context.executorId`; it does not bind those values to the request, verify the command's authority level, authenticate the Founder, or check approval/scope/session/policy/expiry/replay. Bounded source search found no production caller of `invoke()`.
- `FounderExecutorBootstrap.initialize()` registers the strategic and operational executor stubs in an in-memory registry. Its only located caller is `FounderRuntimeBootstrap.initialize()`; bounded search found no caller of that runtime bootstrap from the SPA. The registrations are therefore not established as part of observed application startup.
- Both executor implementations return `executed: true`, the supplied command ID, and a fixed completion message. They do not mutate a domain object, invoke a runtime operation, launch a process/service, or persist a result. Even a direct invocation of these stubs would not establish completion of the named intent.

**Reachability and disposition**

- The genesis factory, validator, router, execution authorization gate, request bridge, and executor invocation bridge are callable source primitives, but no production call chain from Founder input to an operation was located. Search absence is bounded evidence; external/dynamic callers remain UNKNOWN.
- The authorization gate's `authorized: true` result is not a Founder approval; the route target is not action-bound authority; and the executor request is not an invocation receipt. The separate executor bridge and in-memory registry do not close these gaps.
- A usable path requires a trusted live Founder session, validated issuer provenance, a B-04B approval bound to the exact action/resource/change set and policy revision, consume-once enforcement at the actual invocation boundary, verified route/target binding, a real operation executor, and a durable operation receipt independently tied to the executed operation.

RB-01 remains **FOUND — REVIEW_REQUIRED**. No runtime source, intent factory, shell bridge, validator, routing gate, authorization gate, executor bridge, invocation bridge, executor, registry, identity, capability, approval service, credential, ACL, or production configuration was changed.

### 8.39 AuthorityGuard and FounderCommandAuthorization: caller-supplied verification, no approval binding

This pass audits the separate authority-layer chain `AuthorityGuard.verify()` → `FounderCommandAuthorization.authorize()` → `FounderCommandExecutionGate.check()` → `FounderRuntimeCommandGateway.execute()`, and compares its input types with the repository's distinct Founder identity/session subsystem.

**AuthorityGuard and command authorization semantics**

- `FounderIdentity` in `src/core/founder/authority/FounderIdentity.ts` is a plain object contract containing `id`, literal title `Founder`, literal authority level `SUPREME`, and a boolean `verified`. `FounderPermission` contains a permission-level enum and a `permissions: string[]` list.
- `AuthorityGuard.verify(founder, permission)` accepts when `founder.verified` is truthy and `permission.level` is non-empty. It does not resolve the identity, verify who created the object, inspect a session/token, re-check credential or registry state, validate the permission list, or bind permission to the requested command. The returned reason `Founder authority verified` is based solely on those two object fields.
- `FounderCommandAuthorization.authorize(command, founder, permission)` calls that guard, then checks only `command.issuedBy === founder.id`. It does not compare `command.authorityLevel` or command type/intent to `permission.level`, and does not inspect `permission.permissions[]`. Its `approved: true` is therefore a local authorization boolean, not a record of Founder approval for a particular action.
- `FounderCommandExecutionGate.check()` is a thin wrapper that copies `approved` to `allowed`. It adds no new verification. Bounded repository search found no caller beyond `FounderRuntimeCommandGateway.execute()`.
- `FounderRuntimeCommandGateway.execute()` accepts command, Founder identity, and permission as ordinary caller-supplied arguments. Bounded current-main search found no source caller of this gateway. It does not receive a session token, `FounderAuthenticatedSession`, identity resolver, approval record, action/resource digest, policy revision, or consume-once service.

**The real Founder Auth identity/session subsystem is separate from this authority object model**

- The server-side `FounderAuthenticationSessionService` has a materially stronger identity path: login authenticates the provisioned credential, rechecks the credential binding, requires the configured identity resolver to return the same active, verified FOUNDER identity, and `resolve(token)` revalidates credential binding and registry status before returning the Founder/session IDs and timestamps. The service can use an injected session store; absent that option it defaults to an in-process `Map`.
- The read-only SQLite identity resolver checks the supported registry schema, validates the identity ID, verifies the identity audit hash chain, and returns only an active, verified FOUNDER identity. The HTTP handler exposes login/session/logout and the configured Zalo service step-up path; it does not expose an action approval/command execution endpoint in the inspected handler.
- This server-side session result (`FounderAuthenticatedSession`: `founderId`, `sessionId`, authentication/activity timestamps) is not the same type as `src/core/founder/authority/FounderIdentity`. The browser-side `IdentityContext` from `FounderIdentityBootstrap` is also a distinct type; that bootstrap reads the mutable in-memory `IdentityService` default and assigns `verified: true` locally. Neither shape is passed to `AuthorityGuard` by an observed adapter.
- No inspected code adapts a live `FounderAuthenticatedSession` plus registry-backed identity into a trusted authority-layer object, or injects the auth session resolver into `AuthorityGuard`/the command gateway. Therefore the existence of the stronger Auth subsystem does not establish that this legacy authority chain consumes its guarantees.

**Dispatch and evidence remain synthetic**

- On an allowed result, the runtime gateway adapts the command, then `FounderRuntimeCommandContractFactory.create()` unconditionally sets `verified: true`. `FounderRuntimeCommandDispatcher.dispatch()` checks only that boolean and returns `dispatched: true`; it does not invoke a runtime bus, operation handler, executor, process, service, or machine action.
- `FounderRuntimeCommandAuditLink.createAudit()` maps that dispatch boolean to the local result label `APPROVED`. The label is derived from a synthetic dispatch DTO, not from an approval artifact or confirmed operation. `FounderRuntimeGovernanceEvidenceLedger` is an instance-local in-memory array; no authoritative approval-consumption or durable operation receipt is established by this path.
- The full bounded call chain is therefore constructible in-process but not demonstrated as a production call path: caller-provided identity/permission → boolean authority checks → issuer-ID equality → hard-coded `verified: true` contract → dispatch-shaped result → derived APPROVED audit label. It does not establish authenticated Founder authorization of an exact action or execution of that action.

**Disposition**

- `AuthorityGuard` is a shape/flag gate, not an authentication boundary. `FounderCommandAuthorization` adds issuer-ID equality but still does not authorize the exact command through explicit approval. The stronger SQLite-backed Auth/session subsystem is not wired into this command authority layer.
- To close this gap, the command boundary must consume the live server-authenticated session and active registry identity, validate the exact action/resource/change-set/policy binding, require and consume a B-04B approval at the actual operation boundary, and issue success/audit evidence only from independently verified operation outcomes.

RB-01 remains **FOUND — REVIEW_REQUIRED**. No runtime source, identity/session service, authority guard, command authorization, gateway, dispatcher, permission, capability, approval service, credential, ACL, or production configuration was changed.

### 8.40 Founder Step-Up proof versus Governance approval: real Zalo identity-link path, disconnected approval primitives

This pass compares the deployed-shape Founder Step-Up path with the independent B-04B Governance approval primitives. It traces issuance, cryptographic verification, one-time nonce consumption, server composition, route allowlists, approval service construction, approval consumption, and the actual operation boundary.

**Founder Step-Up: a real, narrowly purpose-bound Zalo identity-link flow**

- `FounderStepUpProofIssuer.issueForZaloAccountLink()` requires a fresh Founder secret verified by `FounderCredentialAuthenticator`, validates the exact provisioned credential snapshot before and after the asynchronous identity lookup, and requires the identity resolver to return the same active, verified `FOUNDER` record.
- Its signed assertion fixes issuer `mysticos-founder-auth`, audience `mysticos-zalo-auth`, and purpose `ZALO_ACCOUNT_LINK`. The assertion binds the exact Zalo session-token digest, Founder identity, issue/expiry times (maximum five minutes), and a fresh 256-bit nonce. It is HMAC-SHA256, not the Governance Ed25519 signature format.
- `FounderStepUpProofAdapter.verify()` checks the canonical payload/signature, exact schema, issuer/audience/purpose, expected Zalo session digest, time/skew/lifetime, and nonce format. It atomically consumes the nonce before re-resolving the active verified Founder identity. A proof cannot be replayed after successful nonce consumption.
- The Founder Auth server's `start.ts` composes the credential authenticator, SQLite identity registry, durable SQLite Founder session store/service, and—when all Step-Up environment configuration is supplied—the Step-Up issuer plus persistent service-nonce store. It refuses a missing/invalid required key/database path and requires the service-authentication key to differ from the proof-signing key.
- The Zalo server's `start.ts` conditionally composes the matching proof adapter, identity resolver, nonce store, and authenticated server-to-server request to the Founder Auth service. The Founder Auth HTTP handler accepts the exact Step-Up service route only when the optional issuer/service-key components are configured; the request is authenticated over method, path, timestamp, nonce, and canonical body, with one-time service nonce consumption.
- On the Zalo side, the handler verifies the returned proof against the current Zalo session digest, rechecks that the Zalo session is still active, then calls `linkFounderIdentity()`. The result is an identity-link record in the Zalo store. The separate linked-login route can later request a Founder session for that linked identity, with the Founder Auth session service revalidating the credential and active identity.
- This is a concrete, source-composed and integration-tested identity-link path, conditional on production environment/key/store configuration. The repository source alone does not prove that the required production services, secrets, identity records, SQLite files, proxy routes, or Zalo provider configuration are provisioned and running.

**Boundary: Step-Up is not Governance approval**

- Step-Up proves a fresh Founder secret and active Founder identity for the fixed Zalo-account-link purpose and one Zalo session. It does not carry a Governance action, resource, change-set digest, Governance policy revision, approval ID, or operation target.
- Its HMAC proof-signing key and service-request HMAC key are separate from the Ed25519 Governance signing/verifying key path. The Step-Up proof cannot be repurposed as a Governance approval token, and the service request signature only authenticates the Zalo-to-Founder-Auth request.
- The Zalo link operation is the only effect authorized by this proof path. It does not grant a SecurityCapability, recovery authority, `MACHINE_INTERVENTION`, or permission to execute a Founder runtime command.

**Governance approval primitives: strong local contracts, not a composed workflow**

- `FounderGovernanceApprovalService.approve()` resolves a live opaque Founder session token, snapshots the exact action/resource/change set against a server-owned policy revision, binds Founder/session IDs, digest/canonicalization versions, approval time, expiry (maximum 60 seconds), nonce and signing key ID, signs with Ed25519, re-resolves the same live session, then persists through an injected authoritative approval store.
- `FounderGovernanceApprovalFileSigner` loads a pre-provisioned Ed25519 private PEM and verifies that its derived public key matches the independently trusted public key. It rejects unavailable/non-regular/symlinked key files and mismatched/non-Ed25519 keys. It does not create the key or set Windows ACLs.
- `FounderGovernanceApprovalVerifier` resolves only explicitly trusted public keys by key ID and verifies the exact immutable record signature. `SqliteFounderGovernanceApprovalStore` provides a persistent, immutable approval ledger with atomic one-time consumption; it intentionally does not modify Windows ACLs and requires a pre-existing protected directory.
- `FounderGovernanceApprovalConsumptionService.consume()` re-resolves the current Founder session, matches Founder ID/session ID and exact action/resource/request digest/policy revision, verifies the Ed25519 record, re-resolves the same session and expiry, then atomically calls ledger `consumeOnce()`. It returns the consumed approval record; it does not invoke the approved operation.
- The approval-service source comment requires its caller to invoke `approve()` only after explicit Founder confirmation. The method itself receives only session token and intent; it does not prove a UI confirmation event or require a consumed pending-consent receipt. The separate pending-consent SQLite store is not wired into this approval issuance method, and no orchestration/atomic handoff between consent and approval records was found.
- The consumption service documents a residual race: session revocation can occur after its final session revalidation but before the independent approval-ledger consume transaction. There is no cross-store transaction spanning session state and approval consumption.

**Production construction, route, and operation reachability**

- Current-main constructor search found `FounderStepUpProofIssuer` constructed from the Founder Auth server composition, and `FounderStepUpProofAdapter` constructed from the Zalo server composition. Their integration tests exercise the server-to-server issuance, verification, one-time nonce and identity-link path.
- Current-main search for Governance approval service, consumption service, file signer, SQLite approval store, and pending-consent store constructors found implementations and test construction, but no production constructor/caller. In particular, `tools/founder-auth-server/start.ts` does not import or instantiate any Governance approval signer/service/verifier/ledger/consumption or pending-consent store.
- `FounderAuthenticationHttpHandler` has an exact allowlist for login/session/logout and the optional Zalo Step-Up/linked-login service routes. It has no Governance approval issuance, consent creation, approval lookup, or approval-consumption route; all other exact request targets receive 404.
- No production caller was located that composes `FounderGovernanceApprovalService` with an explicit Founder confirmation surface, calls `FounderGovernanceApprovalConsumptionService.consume()` at a real operation boundary, and then dispatches the authorized operation. The consumed approval is not connected to the legacy Founder authority gateways, RuntimeCommandBus, RuntimeHealing engine, Windows Supervisor, or a durable operation receipt.
- Consequently, Step-Up has a narrow composed identity-link path; Governance has stronger test-backed cryptographic/session/scope/ledger primitives, but not a composed production approval-and-execution workflow. Search absence is bounded to tracked/indexed source and does not prove external/dynamic callers do not exist.

**Disposition**

- Preserve the purpose split: do not reuse the Zalo Step-Up proof, HMAC key, or identity-link outcome as Governance approval or machine-execution authority.
- The remaining RB-01 gap is not the absence of cryptographic primitives. It is the missing trusted composition from explicit Founder confirmation → issued approval → consume-once at the exact execution boundary → verified operation → durable receipt, plus the unconnected pending-consent lifecycle and session/ledger race handling.
- Production enablement of approval issuance/consumption remains separate from this audit: key/database/ACL provisioning, server composition, route exposure, confirmation UX, enforcement caller and target operation all require independently approved scope and verification.

RB-01 remains **FOUND — REVIEW_REQUIRED**. No Step-Up, Founder Auth session, Governance approval, signer, verifier, SQLite ledger, HTTP route, runtime command, capability, credential, key, ACL, service, or production configuration was changed.

### 8.41 Founder Governance pending-consent store: durable one-time state without live-session or approval handoff

This pass isolates the pending-consent contract and SQLite store from the approval issuer. It verifies what the persisted challenge proves, what the storage boundary actually validates, and whether any production caller turns consumption into the explicit Founder confirmation required by the approval service.

**Pending-consent record and challenge handling**

- `FounderGovernancePendingConsentRecord` binds a consent UUID, Founder ID, Founder session ID, canonical intent, request digest, canonicalization version, policy revision, creation time, and expiry. The declared maximum lifetime is 60 seconds.
- `SqliteFounderGovernancePendingConsentStore.create()` rejects malformed/non-plain inputs, canonicalizes and snapshots the exact intent, recomputes the request digest against the supplied policy revision, and stores only SHA-256(challenge), never the raw 256-bit challenge. The SQLite row and JSON snapshot are cross-checked on reads.
- The store uses a persistent absolute SQLite path, rejects symlink/non-regular database files and symlink/non-directory parent paths, enables WAL and FULL synchronous durability, and uses an immediate transaction for creation and consumption. It enforces a bounded active-record count, unique consent/challenge digests, immutable record fields, no deletion, and one permitted atomic NULL → consumed timestamp transition. Expired evidence is retained.
- `getPending()` returns the immutable intent only for the exact consent ID, Founder ID, and Founder session ID while pending and unexpired. `consumeOnce()` requires the exact challenge plus those same identity/session fields, checks the challenge digest using a timing-safe comparison, validates the time window, and atomically consumes the matching row. The raw challenge is not recoverable from a read.
- The store tests cover exact-session binding, unique IDs/digests, raw-challenge non-persistence, rejection of wrong challenges, one-time and concurrent consumption, persistence across reopen, expiry boundaries, malformed inputs, immutable/no-delete triggers, and storage failure. These tests establish the store's local persistence and atomic-consumption behavior; they do not establish an authenticated caller or a user-confirmation workflow.

**Trust boundary and missing live-session binding**

- The contract explicitly says callers must obtain Founder identity/session IDs from a live server-side session, but the store itself has no `FounderAuthenticationSessionService` dependency and cannot enforce that instruction. `create()`, `getPending()`, and `consumeOnce()` accept Founder/session IDs as ordinary arguments. A caller that supplies fabricated or stale IDs can satisfy the store's structural checks; the store only proves that the supplied identifiers match its persisted record.
- The store does not re-resolve a live Founder session, check credential/identity-registry revocation, or coordinate a transaction with the durable session store. Session validity must be checked by an external trusted orchestration layer immediately before both challenge retrieval/consumption; that layer is not present in the inspected production composition.
- Challenge delivery is also outside the store. The raw challenge is accepted only at creation and deliberately omitted from reads, so a trusted creator must generate it, bind it to the current session and exact intent, and deliver it to the intended confirmation surface at creation time. No production challenge-creation or delivery service was found.

**Approval handoff and production reachability**

- The only located construction of `SqliteFounderGovernancePendingConsentStore` is in its tests; `founder-auth-server/start.ts` does not construct it, and the Founder HTTP handler exposes no pending-consent creation, retrieval, or consumption route.
- `FounderGovernanceApprovalService.approve(sessionToken, intent)` has no pending-consent store dependency and accepts no consent ID, raw challenge, or consumed-consent receipt. Its own contract comment says the caller must invoke it only after explicit Founder confirmation, but the method cannot verify that confirmation occurred. It can issue a signed approval from a valid live session and supplied intent without consulting the pending-consent state.
- Repository search found no production caller that resolves the live session, creates/displays a challenge-bound intent, consumes the challenge, and then invokes approval issuance with the same immutable intent. The approval service's two session resolutions protect session freshness around signing; they do not substitute for explicit consent evidence.
- The store deliberately does not change Windows ACLs. Its production database path, containing directory ACL, key custody, and service identity access remain external provisioning requirements; source-level SQLite safeguards do not prove the deployed file is protected on Windows.
- Therefore the pending-consent SQLite implementation is a well-constrained durable one-time storage primitive, not an end-to-end consent mechanism. It does not itself authenticate the Founder, prove that a human reviewed/confirmed the displayed intent, issue a Governance approval, or authorize an operation. The bounded caller search does not rule out external/dynamic consumers.

**Disposition**

- Preserve the existing one-time challenge store; do not bypass it by treating a valid session token or direct `approve()` call as explicit confirmation.
- Before production use, an independently reviewed server-side orchestration must resolve the live session, generate and deliver a challenge for one immutable intent/policy revision, display that exact intent, revalidate the same Founder/session, consume the challenge once, and only then issue an approval over the identical intent. The operation boundary must still consume that approval and dispatch the real operation separately.
- Windows ACL provisioning, service identity, challenge transport, confirmation UX, cross-store revocation race handling, production route composition, and operation-boundary enforcement remain unimplemented/unverified in this source audit.

RB-01 remains **FOUND — REVIEW_REQUIRED**. No runtime source, pending-consent store, approval issuer/consumer, HTTP route, key, identity, capability, credential, ACL, service, or production configuration was changed.

### 8.42 Founder Governance Ed25519 key custody, trusted-key resolution, and Windows ACL boundary

This pass traces the concrete Ed25519 private-key signer and public-key verifier, their filesystem checks, the trust resolver contract, tests, and production startup reachability. It distinguishes cryptographic key matching from secure private-key custody and a provisioned trusted-key registry.

**Private-key file signer**

- `FounderGovernanceApprovalFileSigner` requires a non-empty bounded key ID, an absolute private-key path, and a non-empty trusted public-key PEM supplied by its server-side constructor configuration. It uses `lstatSync()` to require a regular non-symlink key file, reads the PEM, then performs a second `lstatSync()` and compares file device/inode identity to detect a file replacement during the read.
- The signer parses the PEM with Node crypto, rejects non-Ed25519 private keys, derives the corresponding public key, parses the independently supplied trusted public-key PEM, requires that key to be Ed25519, and compares the DER SubjectPublicKeyInfo bytes with `timingSafeEqual`. The resulting `KeyObject` signs the canonical approval payload using Ed25519.
- These checks establish key-format/type and private-to-configured-public-key correspondence. They do not establish that the private key file is protected from unauthorized readers: the implementation does not inspect file mode, owner, Windows DACL/ACL, security descriptor, inherited permissions, or the permissions of the parent directory. It checks the final path with `lstatSync()` but does not establish that ancestor directories are non-reparse-point, protected directories.
- The path-based lstat/read/lstat sequence is a useful replacement-detection check, but it is not an OS-enforced protected file handle or a substitute for restrictive filesystem ACLs. The class does not provision ACLs, set ownership, generate or rotate keys, or erase the provisioned PEM source.
- The signer tests verify Ed25519 signing, private/public mismatch rejection, rejection of RSA keys, malformed/missing/relative paths, invalid key IDs, symlink-file rejection, and non-Ed25519 trusted public keys. The fixture writes the private key with mode `0600`, but the implementation does not assert that mode and the tests do not prove Windows ACL behavior.

**Trusted public-key resolution and signature verification**

- `FounderGovernanceApprovalVerifier` accepts an injected `FounderGovernancePublicKeyResolver`. It resolves the record's `signingKeyId`, accepts either a public `KeyObject` or a PEM/Buffer containing a public-key PEM, rejects private-key objects and non-Ed25519 keys, then verifies the exact canonical Ed25519 signature.
- Record validation checks the exact field set, schema/digest/canonicalization/signature algorithms, bounded identity/action/resource/policy fields, UUID/session/nonce/digest/signature formats, and a maximum 60-second approval lifetime. The consumption service separately checks approval timestamps/expiry and live-session binding before one-time ledger consumption.
- The verifier does not contain or load a trusted key registry. Its security depends on the injected resolver returning only the authoritative public key for the requested key ID. A permissive, caller-controlled, or incorrectly configured resolver would undermine the trust decision even though the Ed25519 operation itself is correct.
- Bounded current-main search found the resolver interface and test-local resolver objects, but no production class implementing `FounderGovernancePublicKeyResolver`, no provisioned keyring/configuration source, and no evidenced key enrollment, key-ID immutability, rotation, revocation, or overlap policy. The test that resolves a known key ID demonstrates the verifier contract, not a production trust registry.

**Production composition and platform custody**

- `FounderGovernanceApprovalFileSigner` is constructed only in its unit test in the bounded current-main constructor search. `FounderGovernanceApprovalVerifier` is constructed only in its verifier/consumption tests. No production constructor connects either component to the approval issuance or consumption service.
- `tools/founder-auth-server/start.ts` currently composes the credential authenticator, SQLite identity registry, durable Founder session service/store, and optional Zalo Step-Up signer/nonce components. It does not read a Governance private-key path, public-key registry, Governance signing key ID, policy revision, SQLite approval-ledger path, pending-consent path, Governance approval issuer, verifier, or consumption service.
- The Founder Auth startup therefore has no configured Governance key-custody boundary. The source provides neither proof that a Governance private key has been provisioned nor proof that its file/parent ACLs restrict access to the intended service identity. On Windows, the absence of ACL inspection/provisioning is a material deployment prerequisite, not a cosmetic hardening detail.
- The separate Zalo Step-Up HMAC keys are not Governance Ed25519 keys and cannot serve as a substitute. No key material, environment variables, ACLs, or production configuration were added by this audit.

**Disposition**

- The signer provides meaningful cryptographic correspondence checks, and the verifier provides a strict Ed25519 verification primitive. Neither should be described as a complete trusted-key custody/registry subsystem.
- Before production use, provision the Ed25519 private key and its parent directory under an explicitly reviewed Windows service identity/DACL; verify effective access and inheritance; independently provision an immutable key-ID-to-public-key trust source with documented enrollment, rotation, and revocation; and inject those components only through a server-owned composition.
- Only after that composition exists should the approval issuer, verifier, durable approval ledger, pending-consent flow, and operation-boundary consumer be connected. Key possession/signature validity alone does not establish explicit Founder consent, authorization of a live action, or execution of that action.

RB-01 remains **FOUND — REVIEW_REQUIRED**. No runtime signer, verifier, key registry, key file, environment variable, SQLite store, HTTP route, Windows ACL, credential, service, or production configuration was changed.

### 8.43 SQLite Founder Governance approval ledger: atomic consumption, schema checks, and Windows storage protection

This pass audits `SqliteFounderGovernanceApprovalStore` as the durable approval ledger and compares its database invariants with the pending-consent store. It distinguishes application-mediated one-time consumption from filesystem/database administrator control and verifies what the tests actually exercise.

**Approval record persistence and consumption**

- The store requires an absolute persistent SQLite path (not `:memory:`), requires the immediate parent path to resolve by `lstatSync()` as a non-symlink directory, and, when the database already exists, requires the final database path to be a regular non-symlink file. On non-Windows platforms it rejects group/other permission bits on the parent directory and existing database file.
- On open it enables WAL, `synchronous = FULL`, and a 5-second SQLite busy timeout. Schema creation/open validation and each create/consume operation use `BEGIN IMMEDIATE`, with explicit COMMIT and rollback on failure.
- The table stores the complete approval JSON plus indexed ledger columns for approval ID, nonce, expiry, and consumed timestamp. The approval ID is the primary key and nonce is unique. Insert uses `INSERT OR IGNORE`, so duplicate IDs/nonces do not replace existing evidence.
- `create()` snapshots a strict plain-object record with an exact field set and validates schema/algorithm identifiers, bounded Founder/session/action/resource/policy values, digest, UUID, nonce, 60-second maximum lifetime, signing key ID, and canonical base64url signature shape. It does not independently perform Ed25519 verification at insertion; the intended trusted issuance service signs records and the consumption service verifies the signature before consume.
- `consumeOnce()` rejects malformed IDs/nonces/clocks, starts an immediate transaction, selects only the exact approval ID + nonce while unconsumed and unexpired, checks the decoded record and ensures `now >= approvedAt`, then conditionally updates `consumed_at_ms` only while still unconsumed and unexpired. It returns the immutable approval only when exactly one row was changed. A replay receives null.
- `get()` intentionally remains read-only and returns the immutable record even after consumption; tests explicitly assert this so later audit/verification can still inspect the approval. This is not a replay path: `consumeOnce()` filters consumed rows and rejects them.
- Expired rows are retained. The only allowed schema state transition is NULL → consumed timestamp; the trigger prohibits a second update, changes to the immutable columns, and deletion. This preserves the evidence rather than silently pruning replay history.

**Comparison with pending-consent storage**

- Both approval and pending-consent stores use absolute persistent SQLite paths, WAL, FULL synchronous mode, busy timeout, immediate write transactions, unique identifiers/digests, immutability/no-delete triggers, and retained one-time-consumption evidence.
- Pending-consent adds a challenge digest, exact Founder/session arguments, canonical intent re-computation, bounded active-consent count, and timing-safe challenge comparison. Approval storage adds signature-shape/record validation, a unique approval nonce, and approval issue/expiry constraints; cryptographic signature verification remains in the separate verifier/consumption service.
- Both stores depend on their caller for live-session validation. The SQL store only enforces that the supplied identifiers/nonce match the persisted record; approval consumption separately resolves the live Founder session and verifies the exact signed scope before calling the ledger.
- Neither store configures or verifies Windows DACLs. The database directories and files must already be protected by deployment policy and the intended service identity; source-level database constraints do not prevent an OS-level writer with access to the SQLite file from replacing database content/schema outside the trusted application path.

**Schema integrity and test coverage limitations**

- For an existing schema version 1 database, the constructor verifies that the approval table can be queried and that exactly two triggers with the expected names exist. It does not compare the trigger SQL definitions, table SQL, index definitions, or other schema objects against a trusted canonical schema. Replacing either trigger body while preserving its name can therefore satisfy this startup check even if the replacement no longer enforces the intended invariant.
- The pending-consent store uses the same trigger-name-count pattern on reopen. It checks its table can be queried and that two named triggers exist, but it likewise does not verify their SQL definitions. This is a shared schema-attestation weakness, not a failure of the fresh-database trigger definitions.
- The approval store tests cover fresh-schema immutability and no-delete behavior, duplicate IDs/nonces, one-time consume/replay, separate-connection persistence, reopen persistence, issue/expiry boundaries, malformed records, future schema rejection, and closed-store behavior. The two-connection test executes the first consumption and then the second attempt sequentially; it demonstrates shared persisted consumed state, not a simultaneous multi-process contention stress test.
- Pending-consent tests similarly cover separate-connection one-time state, restart, wrong challenge/session, expiry, malformed inputs, trigger enforcement, and storage failure. Their sequential two-connection assertions are not a concurrent multi-process stress test.
- The tests create temporary database directories and exercise POSIX mode handling where applicable; Windows tests do not inspect effective ACLs, inherited permissions, file owner, reparse-point ancestors, or unauthorized access under a different service identity.

**Windows filesystem and deployment boundary**

- The stores call `process.umask(0o077)` during database creation, but only apply `chmodSync(databasePath, 0o600)` and chmod WAL/SHM sidecars when `process.platform !== "win32"`. Neither implementation calls Windows security APIs or inspects effective access control entries.
- On Windows, the final directory is checked as a non-symlink directory and an existing database file as a regular non-symlink file, but this does not establish restrictive DACLs, correct owner, protected inheritance, or absence of a reparse point in an ancestor directory. The path checks also do not provide an OS-enforced protected handle between path validation and SQLite open.
- No production startup constructs either Governance SQLite store, supplies their database paths, or establishes the service identity/file ACL. The stores are test-backed primitives only; source cannot establish that approval records currently exist in a protected production database.

**Disposition**

- Keep the SQL-level immutable-ledger and atomic one-time-consumption design. Do not treat direct database access, a successful insert, or `get()` as proof that an approval is currently authorized.
- Before production enablement, verify and provision the database directory/file DACL for the dedicated service identity, inspect effective access and inheritance, protect every ancestor path, and validate access under an unprivileged identity. The application should also verify canonical schema/trigger definitions (or fail closed on an untrusted schema), not merely trigger names.
- Add actual concurrent writer/consumer tests with independent processes/connections and verify crash/restart behavior under the intended Windows filesystem and service account. Keep signature verification, live-session/scope validation, and consume-once enforcement at the trusted operation boundary; the database store is persistence, not an execution broker.

RB-01 remains **FOUND — REVIEW_REQUIRED**. No runtime SQLite store, schema, trigger, signer, verifier, key, environment variable, HTTP route, database, Windows ACL, credential, service, or production configuration was changed.

### 8.44 Founder Governance approval consumption: session-revocation race and missing operation boundary

This pass traces the approval consumption service from request snapshot through live-session resolution, immutable ledger lookup, Ed25519 verification, final session revalidation, one-time ledger consumption, and the downstream operation boundary. It also compares the service tests with the SQLite ledger tests and the existing legacy `SecurityEnforcementChain`.

**Consumption sequence and guarantees**

- `FounderGovernanceApprovalConsumptionService.consume()` first snapshots an exact plain-object request with only `sessionToken`, `approvalId`, `intent`, and `policyRevision`. It validates the token/approval identifier shapes and canonicalizes the supplied intent against the policy revision to derive the expected action, resource, and request digest.
- It resolves the live Founder session through the injected `FounderAuthenticationSessionService.resolve()`. The returned Founder ID, session ID, and timestamps are structurally checked before use.
- It reads the requested approval from the injected ledger, snapshots the stored record, and requires exact equality for approval ID, Founder ID, Founder session ID, policy revision, action, resource, and request digest. A mismatch fails before signature verification/consumption.
- It verifies the complete immutable record signature through the injected verifier. After that asynchronous verification, it resolves the same session token again and requires the same Founder ID, session ID, and authentication timestamp. It then samples the clock and checks approvedAt/expiry immediately before calling `ledger.consumeOnce(approvalId, nonce, now)`.
- The service snapshots the returned consumed record and compares its canonical JSON to the previously verified ledger record. It returns only the consumed approval record or null. This provides exact-scope/session checks, signature verification, freshness checks on both sides of asynchronous verification, and delegation of replay exclusion to the atomic ledger.
- The service itself has no caller-provided capability grant, no operation callback, no RuntimeCommandBus dependency, no process/Worker/SCM client, and no durable operation-receipt writer. Its output is a consumed approval artifact, not an operation result.

**Session revocation race**

- The implementation explicitly documents that revocation can race after the final live-session resolution and before the independent ledger-consumption transaction. `FounderAuthenticationSessionService.resolve()` reads/revalidates the session and returns; `revoke()` independently deletes the session row through the session store; the approval ledger then performs its own SQLite transaction. There is no transaction, lock, or shared monotonic session-revocation version covering both stores.
- A concrete interleaving remains possible: the final `resolve(token)` succeeds; another request revokes/deletes that session; the original consumption call then reaches `ledger.consumeOnce()` and consumes the still-valid, correctly scoped approval. The consumed record remains bound to the session ID, but the service does not re-resolve the session after consuming.
- The consumption code does not claim cross-store atomicity and its inline comment calls out this exact residual race. Current tests cover a session that is already revoked/unresolvable before consumption begins, and successful revalidation. They do not inject revocation specifically between the second `resolve()` and `consumeOnce()`.
- Any security conclusion must therefore distinguish “session was valid at the final check” from “session was guaranteed live at the ledger linearization point”. The current implementation establishes the former, not the latter.

**One-time consumption versus operation dispatch**

- A successful `consume()` permanently spends the one-time approval before returning the record. No operation is dispatched within the same transaction or method. There is consequently no atomic commit spanning approval consumption and the intended privileged side effect.
- If a future caller consumes approval and the process exits or operation dispatch fails before the side effect, the approval remains consumed and cannot be retried. This is fail-closed against replay but can leave an approved operation unperformed; recovery would require a separately governed re-approval/reconciliation path.
- Conversely, a caller must not treat the returned record as a generic permission token. It is bound to one exact action/resource/change-set digest/policy revision and should be consumed at the trusted operation boundary, immediately before the corresponding operation, with independently verified completion evidence.
- Bounded current-main search for `FounderGovernanceApprovalConsumptionService`, its `consume()` method, and constructor found the implementation and its unit test only. No production factory, Founder Auth startup composition, HTTP route, command handler, operation adapter, RuntimeCommandBus consumer, RuntimeHealing caller, Windows Supervisor caller, or durable operation receipt was found.
- The existing `SecurityEnforcementChain` remains a separate legacy path. For `MACHINE_INTERVENTION` it consults the in-memory `SecurityGovernanceDecisionService`, which creates immutable `DEFERRED` decisions and exposes no approve/reject transition. The chain has no adapter that accepts a B-04B approval ID, invokes the Ed25519 verifier/consumption service, or uses the consumed record to authorize an operation.
- Therefore B-04B consumption is a test-backed authorization primitive, not an active production enforcement point. The lack of a tracked caller is bounded source evidence and does not prove external/dynamic callers are impossible.

**Test coverage and remaining verification**

- The consumption-service tests cover exact-session/scope matching, signature verification through a trusted test resolver, successful one-time consumption, service-level concurrent calls, and rejection of a session that is already revoked. The service-level concurrency test uses an in-memory mock ledger whose boolean state allows only one return; it does not test SQLite lock contention.
- The SQLite ledger tests cover separate-connection persistence/replay behavior and restart, but the two-connection sequence consumes on one connection before attempting the second. It is not simultaneous independent-process stress evidence.
- No integration test composes the real Founder session store, approval SQLite ledger, production signer/trusted public-key resolver, consumption service, and a real privileged operation under revocation/concurrency/crash injection.
- No durable operation intent/receipt or idempotency key links a consumed approval to a real side effect. The approval ledger's consumed timestamp proves ledger state transition only; it is not an execution receipt.

**Disposition**

- Retain the current exact-scope signature and consume-once checks; do not bypass them with legacy `DEFERRED` governance labels, in-memory permission objects, or a caller-provided approval ID.
- Before production enablement, close or explicitly accept the session-revocation race with an enforceable ordering model (for example, a shared transactional authority/revocation version or execution-boundary revalidation tied to the consume operation). A second non-atomic session lookup alone would only move the race window.
- Compose one trusted execution boundary that validates the immutable target and change-set, consumes the matching approval, dispatches the intended operation, and records an independently verifiable durable receipt. Define crash/retry/idempotency behavior so a consumed approval cannot be replayed and a failed dispatch is recoverable without fabricating completion.
- Exercise real SQLite concurrency across independent processes, revoke precisely between final session resolution and consume, inject failure immediately after consume and before dispatch, and verify no operation occurs with mismatched action/resource/digest or an expired/revoked session.

RB-01 remains **FOUND — REVIEW_REQUIRED**. No runtime approval service, ledger, session store, security enforcement chain, command bus, operation handler, capability, credential, signer, verifier, HTTP route, Windows ACL, service, or production configuration was changed.

### 8.45 MACHINE_INTERVENTION, Windows Supervisor control, and LotteryEvidenceCapture: no B-04B execution boundary

This pass traces the actual native Supervisor service startup, internal control client/pipe, Node WorkerCommand JSON-lines protocol, production capture-host dispatch, and the separate B-04B approval-consumption service. It distinguishes source-composed capture capability from a reachable, governed Founder operation.

**Native Supervisor startup and process identity in current source**

- `WindowsSupervisorServiceHost.ServiceMainAsync()` requires the current process identity to equal `NT SERVICE\\MysticOSSupervisor`. It performs deployment-manifest verification, acquires a restricted Worker primary token through `WindowsWorkerTokenProvider.AcquireRestrictedPrimaryToken()`, validates the Supervisor token, validates the incarnation journal and Job Object policy, and creates the object-publication and WorkerCommand pipe endpoints.
- The service builds the fixed Node command line from the signed deployment manifest, then calls the token-taking `WindowsJobSession.LaunchSuspendedThenResume(..., workerToken, environmentBlock)` overload. The production call therefore uses the explicit Worker primary token path (`CreateProcessWithTokenW`), not the no-token `CreateProcessW` overload.
- After process admission, the service waits for the WorkerCommand connection, validates the admitted process/connection and the Node READY frame against the signed deployment manifest, starts the internal control relay, then reports the service as Running. The host's runtime wait loop monitors stop, relay/publication completion, and Worker exit; it does not call `HealthAsync()`, `LotteryCaptureAsync()`, or `XosombCaptureAsync()`.
- The service's static `ControlClient` property is assigned when the internal client is constructed and cleared during cleanup. Bounded current-main search found no other production read/use of that property or calls to the typed request methods. The property therefore does not establish an application/API producer for capture commands.

**Supervisor control pipe is an internal same-process channel**

- `WindowsSupervisorControlPipeServer` documents that both endpoints are owned by the Supervisor process and that no Worker or external process is admitted. Its pipe DACL is protected and grants ReadWrite only to the canonical `NT SERVICE\\MysticOSSupervisor` SID.
- `ConnectLoopbackAsync()` creates the paired `NamedPipeClientStream` inside the service process and accepts the paired server connection. Authentication checks the connected client PID against `Environment.ProcessId`, impersonates the connecting client to check its SID, then rechecks the host process SID. This is an internal same-process channel, not a named-pipe endpoint through which Founder UI, another process, or a remote client can submit capture requests.
- `WindowsSupervisorControlClient` is `internal` and exposes only three typed operations: `health`, `lottery.capture`, and `xosomb.capture`. It serializes one request at a time, validates response correlation, and supports admission close/drain. It does not validate a Founder session, capability, B-04B approval, request digest, policy revision, or operation-specific authorization.
- The paired `WindowsSupervisorControlPipeProtocol` validates exact JSON field sets, request IDs, operation names, frame limits, and the Worker READY/response protocol. Those are transport/process/protocol checks; the request validator has no approval ID, signature, Founder identity/session, action/resource digest, or policy-revision field.

**Node Worker can perform real capture work, but only after a request reaches it**

- `LotteryEvidenceCaptureSupervisorEntryPoint.ts` accepts exact-schema JSON-lines v1 envelopes for `health`, `lottery.capture`, and `xosomb.capture`. Its request schema includes a request ID and the operation-specific attempt ID/input, but no Founder identity, session token, approval ID, action/resource binding, request digest, or policy revision.
- On `lottery.capture`, the entrypoint calls `host.captureLotteryEvidence()`; on `xosomb.capture`, it calls `host.executeXosombCapture()`. `LotteryEvidenceCaptureProductionHost.ts` composes the actual Lottery and XOSOMB Workers with the canonical coordinator, SQLite attempt/audit stores, HTTPS transports and Supervisor-side object-publication client. These are real operation-capable implementations if a valid command reaches the process; they are not merely UI success labels.
- In current production mode the entrypoint requires `MYSTICOS_WORKER_COMMAND_PIPE`, connects to the authenticated WorkerCommand socket, and uses that socket as both input and output. Injected standard streams without the command-pipe path are test-only. Therefore the current production Node process does not receive command requests from redirected standard input/stdout.
- The Supervisor creates the WorkerCommand endpoint and passes its path to Node, but the bounded source search found no production caller of the Supervisor's internal control client methods that would originate a `lottery.capture` or `xosomb.capture` request. The service-host loop itself only establishes/relays the channel and waits for stop/exit. Thus the Worker command/dispatch capability exists in source, but a production command producer/reachable capture trigger was not established.

**B-04B approval and MACHINE_INTERVENTION are not connected**

- Bounded current-main source search found no `FounderGovernanceApprovalConsumptionService`, `FounderGovernanceApprovalService`, `FounderGovernanceApprovalVerifier`, `FounderGovernanceApprovalLedger`, `approvalId`, or `MACHINE_INTERVENTION` integration in the native Supervisor or LotteryEvidenceCapture source path. The control request types do not carry a B-04B approval record/reference or exact action/resource/change-set/policy binding.
- The production capture path has no call to `FounderGovernanceApprovalConsumptionService.consume()`, no adapter that translates its consumed record into a Supervisor request authorization, and no durable operation receipt linking a consumed B-04B approval to the capture attempt/result.
- The legacy `SecurityEnforcementChain` and its `MACHINE_INTERVENTION` governance branch are separate from this Supervisor/capture path. The chain consults `SecurityGovernanceDecisionService`, whose records remain immutable `DEFERRED`; no B-04B approval-consumption adapter is present. No source evidence shows the capture Worker obtains `MACHINE_INTERVENTION` or that its operations are explicitly classified under that capability. Do not infer either a grant or a policy exemption from the operation names.
- The internal Supervisor service SID check, Worker process/pipe authentication, signed deployment manifest, READY validation, Job Object containment, and capture coordinator leases solve distinct deployment, process, transport, and operation-lifecycle problems. None is a Founder Governance approval or a substitute for consume-once authorization.

**2027-01-01 approved architecture direction versus current source**

- The current P1-A2 contract amendment and README record the approved target: run the `MysticOSSupervisor` service as `BUSADMIN\\pc`, launch Node under that service process's account context using the no-token `CreateProcessW` path, and replace WorkerCommand named-pipe command transport with bounded JSON-lines over redirected child stdin/stdout and a separate stderr channel. The Object Publication Pipe remains.
- Those documents explicitly state that implementation and M1 service reconfiguration are not done and identify the source mismatch. Current `WindowsSupervisorServiceHost.cs` still requires `NT SERVICE\\MysticOSSupervisor`, acquires the restricted Worker token, creates the WorkerCommand endpoint, injects `MYSTICOS_WORKER_COMMAND_PIPE`, and launches with the token overload.
- `WindowsJobSession.cs` has a no-token `CreateProcessW` code path, but the currently wired production service call does not select it. That no-token path uses `bInheritHandles = false` and zero standard handles unless the separate diagnostic-output capture option is provided; it is not the approved inherited-stdio JSON-lines implementation.
- `LotteryEvidenceCaptureSupervisorEntryPoint.ts` still makes WorkerCommand mandatory in production and only accepts injected stdin/stdout streams in test mode. `WindowsWorkerCommandPipeServer.cs` and `WindowsWorkerEnvironmentBlock.cs` still implement the superseded WorkerCommand/Worker SID transport. The Jan-01 architecture decision is therefore a documented target, not the current running source behavior.
- The new `BUSADMIN\\pc` service identity also removes Supervisor/Worker token privilege separation by design. Its effective access to the journal, deployment Trust, signing custody, Data Root, object store, service/control resources and publication endpoint remains a separate security review; no ACL expansion or service reconfiguration is implied by this audit.

**Disposition**

- Current source does not establish a production Founder-to-Supervisor capture route, and no B-04B approval is consumed before a Lottery/XOSOMB operation. The Node host contains real capture implementations, but the internal Supervisor control client has no located production request caller and the native launch/stdio path still differs from the approved Jan-01 target.
- Do not label the capture operation as B-04B-authorized, MACHINE_INTERVENTION-authorized, or production-reachable based only on the presence of a Worker, a Supervisor service, a control client, a valid READY frame, or a signed deployment manifest.
- Before enablement, complete and separately qualify the Jan-01 native launch/stdio design, establish an authenticated Founder command producer, bind the exact capture action/resource/change-set/policy to a B-04B approval, consume it at the trusted operation boundary, dispatch the matching capture command, and persist independently verifiable operation evidence. Re-review the internal control and publication pipe DACL/process-incarnation assumptions under the approved shared service-account identity.
- Bounded source search does not rule out external/dynamic callers. It does establish that no such caller is implemented in the inspected tracked composition.

RB-01 remains **FOUND — REVIEW_REQUIRED**. No runtime Supervisor, Worker, capture host, command protocol, approval service, capability, service identity, credential, signing key, ACL, SQLite store, deployment manifest, or production configuration was changed.

### 8.46 Object Publication Pipe: process-incarnation binding, dedicated Worker SID, and shared-account incompatibility

This pass audits the native publication-pipe server, Node client, native content-addressed publisher, current Supervisor wiring, and the approved 2027-01-01 shared-account target. It separates strong request/process integrity controls from the identity and ACL assumptions that no longer match the approved target architecture.

**Pipe endpoint and client authentication in current source**

- `WindowsObjectPublicationPipeServer` creates a random, versioned local named-pipe endpoint. Its DACL is protected from inheritance and contains exactly SYSTEM Full Control plus the SID resolved for the dedicated local `MysticLotteryWorker` account with ReadWrite. It does not grant broad `Everyone`, `Authenticated Users`, or `BUILTIN\\Users` access.
- Before accepting a request, the server checks the pipe-reported client PID against the one retained `AdmittedProcess.ProcessId`, verifies that the retained process handle is still running, and compares its creation FILETIME with the admitted incarnation. It performs the PID/incarnation check again after reading the first bounded request frame.
- The server reads one bounded JSON-lines request before `RunAsClient`, then impersonates the connected pipe client and requires the impersonated token's **user SID** to equal the resolved `MysticLotteryWorker` SID. The process check therefore binds the pipe to the exact admitted process incarnation, while impersonation separately binds the request to the expected process user identity. A PID match alone is not the complete authentication decision.
- Each connection carries one request. Malformed/disconnected requests, invalid process identity, and impersonation failures are rejected; authentication failures are intentionally silent. The server only exposes the `object.publish` operation and does not provide read/list/delete/replace/path/shell/command functionality.
- Current `WindowsSupervisorServiceHost.ServiceMainAsync()` constructs the publication server before Worker launch and starts `publicationServer.RunAsync(worker, publicationStop.Token)` after the Worker is admitted. Thus the source does wire the publication listener into the current service lifecycle; older contract text that says this server is not yet wired is stale relative to the inspected current ServiceMain source. This does not prove a successful live M1 pipe handshake or actual publication.

**Node-side request and native publisher guarantees**

- `WindowsObjectPublicationPipeClient` fails closed if the configured pipe path is missing/invalid; it has no filesystem-write fallback. It computes SHA-256 over the payload, checks the canonical `sha256/<prefix>/<digest>` key and `sha256:<digest>` content hash, applies bounded payload/frame limits, and sends the exact v1 `object.publish` envelope with canonical Base64. Its response parser requires the matching request ID and exact storage key, validates the one-line framing/UTF-8, and accepts only bounded stable error codes.
- The native server independently requires the exact request field set, rejects duplicate JSON fields, enforces protocol version/type, validates request ID and payload size, requires canonical Base64, and passes bytes to the native publisher. The publisher independently recomputes the payload SHA-256 and requires both the content hash and full digest path to match.
- The publisher requires the pre-provisioned object root, `sha256` directory and all 256 shard directories to exist and rejects reparse-point/non-directory targets at those levels. It validates an exact protected directory DACL before publication and revalidates the selected shard. It never creates/removes directory trees during normal publication.
- Staging objects are created with a protected DACL under a retained handle. The publisher writes and flushes the bytes, applies the final protected DACL through that same handle, and performs an atomic no-overwrite rename. Existing-object collisions are read back and accepted only when exact bytes and digest match; a different payload at the same content key is rejected. Final objects are read-only to the Worker and readable by the Supervisor under the configured ACL.
- The production durability contract remains limited: file content is flushed, but directory-entry sync is not provided and host-power-loss durability is not proven. Neither the pipe response nor the content hash is a Founder Governance approval or a capture-operation receipt.

**Current identity/DACL assumptions**

- `WindowsWorkerTokenProvider.ResolveWorkerSidForPublication()` does not resolve the connected process dynamically. It translates the fixed local account name `<machine>\\MysticLotteryWorker`; if that account is absent, pipe/publisher construction fails with `WORKER_ACCOUNT_NOT_PROVISIONED`.
- The pipe DACL and `AuthenticateClient()` both expect that dedicated Worker's user SID. The current production service launch calls `AcquireRestrictedPrimaryToken()` and uses `CreateProcessWithTokenW`, so this identity binding is consistent with the old dedicated-Worker design.
- The approved 2027-01-01 target retires the separate Worker principal as the target runtime design and runs the Node child under the `BUSADMIN\\pc` service process account context. Under that target, the Node process user SID is the `BUSADMIN\\pc` SID, not the legacy `MysticLotteryWorker` SID. With current source unchanged, the publication pipe's protected DACL will not grant that new user SID ReadWrite, and `AuthenticateClient()` will reject its impersonated user SID even if it manages to connect. If the old Worker account has been preserved, that does not make a child running as `BUSADMIN\\pc` authenticate as that other account.
- The publisher's filesystem policy also carries fixed principal roles: the Worker SID is granted Read & Execute on the object tree/final files; the Supervisor service SID is granted narrowly scoped directory traversal/create-file and temporary staging rights; SYSTEM and Administrators retain administration. The Supervisor SID is hard-coded as the canonical `NT SERVICE\\MysticOSSupervisor` SID. The production service-account change therefore requires an evidence-backed review of which user and service SIDs are present/enabled in the new service token and of the exact effective access each token receives. Do not infer that the service SID disappears or remains effective under the new service logon account without reading the actual token and performing AccessCheck.
- The same-account target also changes the threat model: any process running with the shared `BUSADMIN\\pc` user SID may be able to open a pipe whose DACL grants that SID. The existing exact PID + retained process handle + creation FILETIME + impersonated-user checks must remain mandatory so that sharing an account SID does not become sufficient evidence of being the admitted Node child. A DACL rework alone cannot replace process-incarnation authentication.
- The target contract explicitly requires re-reviewing publication DACL and process authentication under the shared account, retaining exact admitted-process incarnation checks, and not automatically broadening ACLs. The Jan-01 decision also preserves existing Worker account/credential/ACL artifacts pending separate inventory-backed cleanup approval; this audit neither deletes nor changes them.

**Test and production-evidence boundary**

- `WindowsObjectPublicationPipeClient.test.ts` tests request serialization, key/hash validation, response correlation, error-code handling, and framing. It is not an actual Windows named-pipe/impersonation test.
- `WindowsObjectPublicationPublisher.RunSmoke()`, exposed through `--windows-object-publication-smoke`, exercises a synthetic directory tree, synthetic Worker SID, the current process SID as a test Supervisor SID, content hash/key checks, duplicate idempotency, no-overwrite collision behavior, staging/final DACL validation, and handle-based rename.
- The bounded current-main search found no dedicated integration test for `WindowsObjectPublicationPipeServer` that creates a live pipe, connects a process under the actual Worker token, checks client PID/creation-time rejection, verifies impersonated user SID, or publishes through the complete Node → named pipe → native publisher path. The publisher smoke does not exercise the pipe server's DACL or `RunAsClient` authentication.
- No M1 runtime output in the inspected source establishes a successful end-to-end publication under the newly approved `BUSADMIN\\pc` service/child identity. The source still uses the old Worker-token path and the old dedicated Worker SID binding.

**Disposition**

- Preserve the current strong controls: exact process PID plus retained process incarnation, client token impersonation, protected least-privilege DACLs, one-request framing, canonical content hash/key checks, immutable no-overwrite publication, and no Worker filesystem-write fallback.
- Before implementing the shared-account target, explicitly design the publication pipe principal policy and publisher filesystem role mapping. Verify actual M1 service-token user/groups/service SID, the inherited child token, and effective AccessCheck results. Keep access tied to the exact admitted child process incarnation; define how the authenticated client identity remains distinct when Supervisor and Node share the same account SID.
- Do not replace the dedicated Worker SID with `BUILTIN\\Users`, `Authenticated Users`, or a broad account group. Do not silently grant the shared account full object-store or DACL rights. Preserve the separation between Node publication requests and Supervisor-owned filesystem writes.
- Add live Windows integration tests for both allowed admitted-Worker publication and denied wrong-PID, wrong-incarnation, wrong-user-SID, duplicate/trailing/malformed frames, hash/key mismatch, object collision, and concurrent/stop-drain cases, executed under the actual intended service and child tokens. The test must also prove that no process other than the retained admitted child can publish even if it shares the same account SID.

RB-01 remains **FOUND — REVIEW_REQUIRED**. No runtime pipe server/client, publisher, Worker-token provider, service identity, account, key, directory, object, filesystem/pipe DACL, credential, deployment manifest, or production configuration was changed.

### 8.47 Process-incarnation journal, named Job Object recovery, and shared-account ownership

This pass traces `WindowsProcessIncarnationRegistry.cs`, `WindowsJobSession.cs`, `WindowsSupervisorServiceHost.cs`, the explicit `--windows-job-smoke` path, and the approved 2027-01-01 `BUSADMIN\\pc` target. The native lifecycle slice is materially implemented and has a recorded M1 smoke result, but its persistence/ownership boundary and full P1 fencing acceptance remain open.

**Incarnation identity and durable journal**

- The registry derives `HostId` as SHA-256 of a domain-separated string containing read-only Windows `MachineGuid`; it does not persist the raw MachineGuid. Boot identity is a SHA-256 digest of HostId plus a boot-time estimate derived from `GetTickCount64` and UTC rounded to the nearest second. A detected change appends a `boot-session` event. Each registry open creates and persists a fresh `SupervisorInstanceId`.
- Job sessions receive a GUID and a deterministic kernel name `Local\\MysticOSSupervisor.Job.<HostId>.<SessionId>`. Launch generation is monotonically reserved and flushed before process creation. The admitted-process record stores JobSessionId, SupervisorInstanceId, PID, handle-derived process creation FILETIME, launch generation and UTC admission time. PID is therefore a locator paired with a creation-time incarnation check, not the sole identity.
- Journal writes use an absolute path, `FileMode.OpenOrCreate`, read/write access, `FileShare.Read`, `FileOptions.WriteThrough`, and `Flush(true)` after every appended JSONL record. Each entry has a monotonic sequence number and an unkeyed SHA-256 hash linked to the preceding entry. Reopen checks UTF-8/JSON parsing, final newline, non-empty records, sequence continuity, previous-hash continuity, fixed-time hash comparison, known event kinds, header schema/HostId, and launch-generation monotonicity. A truncated or malformed journal fails closed.
- Launch order is correctly suspended-first: reserve generation; create child suspended; assign it to the Job Object; when using the legacy token overload, revalidate the supplied token; read creation FILETIME from the retained process handle; append and flush `process-admitted`; then resume the primary thread. The serialized `gate` lock also covers launch-gate closure, so an in-process launch cannot pass the same lock after `CloseLaunchGate()` has closed admission.
- Normal `TerminateAndObserve()` closes the gate, terminates the Job Object if it is not already signaled, waits for the Job Object completion signal, checks every retained admitted-process handle is signaled, then appends a `job-fenced` snapshot. An unresolved pre-admission cleanup retains process/thread/Job handles and the registry instead of disposing them when exit cannot be observed.

**Crash recovery behavior**

- Service startup calls `RecoverUnfencedSessions()` before constructing its new Job Object session. For each unresolved journaled session, recovery rejects an already-blocked record, requires the exact expected host/session Job Object name, and—when the journal says the Job Object was started—requires the recorded limit flags to equal `KILL_ON_JOB_CLOSE` only.
- If the named Job Object still exists, recovery queries its live limit flags, rejects changed flags or either breakaway flag, requests `TerminateJobObject`, and waits for the Job Object handle to signal. It then verifies every journaled direct process incarnation. If the named Job Object is absent with `ERROR_FILE_NOT_FOUND`, recovery does not treat absence as success: it reopens each PID, reads creation FILETIME through that newly opened process handle, and accepts only PID absence, a different creation FILETIME, or a signaled matching process. Access-denied and other reopen/wait errors fail closed.
- Recovery appends `job-session-crash-recovered` with the exact process snapshots whose identities were checked and removes the session from the unresolved set. Explicit name/policy inconsistencies are durably recorded as recovery-blocked. Other API failures/timeouts abort startup while leaving the session unresolved for a later retry; they do not become a signed or successful fencing result.
- The service host's call order currently checks the exact service identity, verifies deployment trust, runs token preflight, and calls `AcquireRestrictedPrimaryToken()` **before** opening the incarnation journal and invoking crash recovery. The service identity check still requires `NT SERVICE\\MysticOSSupervisor`. The approved target instead uses `BUSADMIN\\pc` and removes the dedicated restricted Worker-token launch. Consequently, the current ServiceMain cannot start under the target identity unchanged; moreover, a missing/unavailable legacy Worker account/credential can prevent crash recovery from running at all. Reorder and decouple recovery from legacy Worker-token acquisition as part of the separately approved migration, without deleting preserved Worker artifacts.

**Ownership and tamper-resistance gaps material to the shared-account target**

- `EnsureExistingPrivateDirectory()` checks only that the journal directory exists and is not itself a reparse point. It does not inspect directory owner/DACL, validate the full ancestor chain, or establish that the journal file is a regular non-reparse file with an approved owner/DACL. `WindowsProcessIncarnationRegistry` likewise does not validate the journal file security descriptor before opening or reopening it. The method name “PrivateDirectory” is not evidence of a private ACL.
- The SHA-256 chain detects accidental corruption and unsophisticated edits, but it is not keyed or signed. A principal that can rewrite the file can rewrite the sequence and recompute the entire chain. `FileShare.Read` prevents an incompatible second writer while the registry handle is open; it does not establish who can modify the file after the Supervisor exits or before the next recovery open.
- `CreateJobObjectW(IntPtr.Zero, jobObjectName)` supplies no explicit security attributes/DACL. The generated name is host/session-bound and the handle is kept inside the session (the current process launch uses `bInheritHandles=false`), but the source neither sets nor verifies the named Job Object security descriptor. It does not prove that a same-account sibling process cannot open the named Job Object with termination/assignment rights, nor that the Worker cannot read or alter the journal. No same-account peer access-denial test was found.
- These omissions become material under `BUSADMIN\\pc`: Supervisor and Node share a user SID, so account-level ACLs alone cannot distinguish the admitted Node child from another process running as that user. Job Object naming and PID/creation-time tracking do not compensate for an unreviewed Job Object DACL or writable journal. Retain exact process-incarnation checks, and separately approve/verify the journal DACL, file/ancestor reparse protections, Job Object DACL, handle non-inheritance, and effective AccessCheck results using the actual target service and child tokens. Do not infer either access or denial from the account name.
- The recorded admission identity is narrower than the full P1-A contract: there is no per-process instance UUID, explicit service-identity/config-revision binding, protected-store/write-scope ID, parent/child launch ledger, or containment-policy fingerprint in each process-admission record. SupervisorInstanceId is stored, but process reconstruction does not validate it against a full cross-record ownership/state transition model. The hash-chain verifier validates record integrity/known event kinds; it is not a signed authority or a complete semantic journal validator.
- Job Object containment only covers processes admitted into that Job Object and supported descendants that inherit membership. The journal records direct admitted process identities, not every descendant or external delegated writer. The source/design correctly identifies SCM, Task Scheduler, WMI, COM/RPC, external brokers, remote workers and duplicated file/database handles as separate fencing paths. No full writer/handle inventory or signed P1 fence attestation is composed by this native lifecycle code.

**M1 evidence and limits**

- The explicit `--windows-job-smoke` path exercises a known child exit code, suspended launch, Job Object assignment, kill-on-close/no-breakaway flags, child Job membership, a direct breakaway attempt, launch-gate closure, termination observation through handles, journal close/reopen, and an abrupt separate owner-process exit followed by named-Job crash recovery. It checks that the recovered session is resolved exactly once and that the exact worker PID/creation FILETIME is no longer live.
- The implementation contract records operator-supplied M1 Windows 10 Pro x64 Release build success with zero warnings/errors and `WINDOWS_JOB_CRASH_RECOVERY=PASS` on 2026-12-24. This is valid evidence for that native smoke boundary; it is not a fresh run in this audit.
- That smoke does not run through SCM, verify the target `BUSADMIN\\pc` service/child tokens, test journal or Job Object DACLs against a same-account sibling, tamper with a hash-chained journal, induce PID reuse, inject Job assignment or launch/close races, crash at every recovery phase, reconcile external/delegated writers, or generate a signed request-bound fence attestation. The separate unresolved-launch-retention smoke uses injected event handles/timeouts and is not a full native CreateProcess failure-injection matrix.
- The generic `TerminateAndObserve()` waits for the Job Object signal and retained admitted handles, but does not itself emit the complete P1 evidence bundle, enumerate external writers, prove every protected-store access path, or gate a coordinator freeze capability. The coordinator still requires the separately designed P1-C integration.

**Disposition**

- Preserve the proven core: suspended creation, Job assignment before resume, per-launch generation, handle-derived creation FILETIME, serialized launch-gate closure, no-breakaway/kill-on-close policy, retained-handle cleanup, fail-closed recovery, and post-crash PID-plus-creation-time verification.
- Before the shared-account implementation is activated, resolve and test the journal/Job Object security descriptors and actual target-token effective access; decouple startup recovery from the removed Worker-token provider; validate process identity/state semantics; and extend Windows integration coverage to races, tamper attempts, PID reuse, same-account peers, all recovery phases, and delegated writers. Do not widen ACLs as an assumed fix.
- The historical P1 contract §17 description that the service host only creates an empty Job Object is stale relative to current `WindowsSupervisorServiceHost.ServiceMainAsync()`, which now launches the Node executable with the restricted Worker token and starts the publication/command channels. The current launch is real source wiring, but remains the superseded identity/transport model and is not the approved Jan-01 target.

RB-01 remains **FOUND — REVIEW_REQUIRED**. No runtime Supervisor, Worker, journal, Job Object, service identity, account, credential, ACL, registry, deployment artifact, coordinator state or production configuration was changed.

### 8.48 Journal and named Job Object security descriptors: default-DACL semantics and M1 provisioning evidence

This pass distinguishes the directory ACL previously provisioned on M1 from the file ACL actually used by the incarnation journal, and distinguishes a named Job Object's default DACL from both an absent DACL and an explicitly restricted DACL. It also corrects the shared-account risk analysis for the Windows Local object namespace.

**Incarnation journal path and file security**

- WindowsSupervisorServiceHost derives the journal directory as %ProgramData%\MysticOS\Supervisor, then appends incarnations.jsonl. EnsureExistingPrivateDirectory() only checks that the directory exists and that the directory object itself is not a reparse point. It does not inspect the directory owner, DACL protection state, ACE identities/rights/inheritance, ancestor reparse points, or effective access under the actual service token.
- WindowsProcessIncarnationRegistry opens the journal using FileMode.OpenOrCreate, FileAccess.ReadWrite, FileShare.Read, FileOptions.WriteThrough, and a 4096-byte buffer. It supplies no explicit FileSecurity / SECURITY_ATTRIBUTES, and it does not query the opened file's owner, DACL or attributes before parsing or appending. It therefore does not prove that an existing incarnations.jsonl file is a regular non-reparse file with the intended protected ACL.
- For a newly created file with no explicit security descriptor, Windows assigns the default file security descriptor using inheritable ACEs from the parent directory. That default is assigned at creation; changing the parent directory later does not retroactively rewrite an existing child's DACL. Consequently, the parent directory's ACL and the actual journal file's ACL are separate evidence items. See Microsoft's [File Security and Access Rights](https://learn.microsoft.com/en-us/windows/win32/fileio/file-security-and-access-rights).
- FileShare.Read is a sharing-mode constraint while the registry handle is open; it is not a substitute for an NTFS DACL, owner validation, reparse-point rejection, or protection against edits while the journal is closed. WriteThrough and Flush(true) address write flushing, not authorization or directory-entry/host-power-loss durability.
- The M1 handoff records that the MysticOSSupervisor service was installed as demand-start under NT SERVICE\MysticOSSupervisor, and that its journal directory ACL had been provisioned under separate authorization with SYSTEM, local Administrators and the Supervisor service SID. A later one-shot service-context diagnostic recorded SERVICE_STATE=Stopped; that was not a normal production start. The handoff does not provide a full journal-directory SDDL/ACE-mask readback, exact owner/inheritance flags, a current effective-access matrix, or proof that the production incarnations.jsonl file exists and has the expected DACL. The service's old Worker-token acquisition occurs before journal open, and the Worker account/token prerequisite remained unresolved in the recorded M1 checkpoints; do not infer that the production service had passed this gate and created the journal.
- This historical M1 directory provisioning evidence must not be erased by the earlier statement that source has no DACL policy. The precise conclusion is: the directory ACL was separately provisioned and recorded as containing the three approved principals; the current source does not validate it at startup, and the current journal file's own ACL/owner/reparse status is not established by the available M1 evidence.

**Named Job Object security descriptor**

- WindowsJobSession creates the named object with CreateJobObjectW(IntPtr.Zero, jobObjectName). The null security-attributes pointer does not mean a NULL DACL or unrestricted Everyone access. Microsoft documents that the Job Object receives a default security descriptor whose ACLs come from the creator's primary or impersonation token. The returned creator handle has JOB_OBJECT_ALL_ACCESS and, because lpJobAttributes is NULL, is non-inheritable. See Microsoft's [CreateJobObjectW](https://learn.microsoft.com/en-us/windows/win32/api/jobapi2/nf-jobapi2-createjobobjectw).
- The default descriptor is not the same as an explicit application-reviewed allowlist. Its effective principals/rights depend on the actual token used at object creation, including its default DACL and relevant identity/group state. The current source does not capture TOKEN_DEFAULT_DACL, does not pass an explicit Job Object security descriptor, and does not call GetSecurityInfo / GetNamedSecurityInfo to verify owner/DACL after creation. It verifies only the Job Object limit flags through QueryInformationJobObject.
- The current recovery path calls OpenJobObjectW(JOB_OBJECT_QUERY | JOB_OBJECT_TERMINATE | SYNCHRONIZE, ...). Windows checks those requested rights against the existing Job Object's security descriptor; JOB_OBJECT_ASSIGN_PROCESS is also a distinct right that can admit another process, and WRITE_DAC can modify the object's DACL. Microsoft's [Job Object Security and Access Rights](https://learn.microsoft.com/en-us/windows/win32/ProcThread/job-object-security-and-access-rights) enumerates these rights and confirms that GetSecurityInfo can inspect Job Objects. No source-level DACL allow/deny assertion or same-account peer access test exists for this object.
- The name is Local\MysticOSSupervisor.Job.<hostId>.<sessionId>. The Local\ prefix selects the Terminal Services session namespace, not a machine-global object namespace; Microsoft documents the Local\ / Global\ distinction in [CreateJobObjectW](https://learn.microsoft.com/en-us/windows/win32/api/jobapi2/nf-jobapi2-createjobobjectw). Therefore, sharing the same user SID alone does not prove that a process in a different session can open this particular named object. The relevant threat test is a process in the same object namespace/session whose token passes the default DACL. The source does not persist or verify the creator/child session ID or inventory other session-0 processes capable of opening the object.
- The current null-lpJobAttributes creation does prevent ordinary handle inheritance. That is useful and should be preserved when the approved stdio launch later enables narrowly scoped standard-handle inheritance. It does not prevent another process from opening the named Job Object if that process's token is authorized by the object's DACL and it can resolve the name.
- The Jan-01 target identity BUSADMIN\pc has not been installed/configured in the inspected M1 evidence. Current ServiceMain still requires the effective user identity NT SERVICE\MysticOSSupervisor before it can proceed. Thus the default DACL presently comes from the old service process token, not from a verified BUSADMIN\pc service token. Changing the SCM logon identity changes the token input to the default-DACL decision; the target token's user SID, groups, service SID state, default DACL and session must be measured rather than inferred from its account name.
- A process under the same account SID but in a different Terminal Services session is not, by that fact alone, proved able to resolve this Local\ name. Conversely, a process in the same session that is admitted by the default DACL may be able to request rights such as query, assign-process, terminate or DACL-write. The source does not establish which of those cases applies on M1 or under the proposed target token.

**Security review disposition and exact proof required**

- Keep the M1 journal-directory provisioning record as historical evidence, but independently read back its current owner, protected-DACL flag, every ACE including inheritance/propagation masks, and reparse status for the directory and all ancestors. Read the journal file itself if present: owner, file attributes/reparse status, protected/inherited DACL, every ACE and effective access under the actual target Supervisor and Node child tokens. Confirm whether the file exists; do not assume its creation from the source path.
- For the Job Object, capture the creator token's TokenUser, TokenGroups, TokenOwner, TokenDefaultDacl, integrity and session ID at creation. Retrieve the new Job Object owner/DACL through the returned handle with GetSecurityInfo; verify the exact ACE set and mask before any child admission. Also verify that the returned handle is non-inheritable and is not duplicated or exposed to the Node child. Query access for the exact recovery rights and separately test denied JOB_OBJECT_ASSIGN_PROCESS, JOB_OBJECT_TERMINATE and WRITE_DAC requests from every non-Supervisor peer in the same namespace.
- Repeat those checks with the actual proposed BUSADMIN\pc service token and the child token produced by the intended CreateProcessW launch. The service and Node child intentionally share a user account context; do not grant a broad Users ACE to make the pipe/journal/Job Object work. Preserve the exact child PID + creation FILETIME + retained-handle checks and keep the Job Object handle non-inheritable.
- Before service migration, explicitly define how the provisioned journal-directory DACL will authorize the target service token, whether the service SID remains present/enabled, and which principal is permitted to read/write the journal. A denied AccessCheck is a deployment blocker; an allowed access path must be justified by the reviewed trust boundary, not by convenience. No automatic ACL rewrite is approved.
- These are read-only verification/design requirements. They do not authorize starting the service, launching Node, creating a production Job Object, changing a DACL, altering service logon configuration, or migrating/removing Worker credentials.

**Disposition**

The current M1 record establishes prior installation of the old demand-start service and separately provisioned journal-directory ACE principals; it does not establish a current production journal-file ACL or the effective Job Object DACL under the new account. The Job Object is created with a creator-token-derived default descriptor, not with no DACL. The source has no Job Object descriptor readback and no journal-file security validation. The BUSADMIN\pc target service token is not yet the token used by the current source path. RB-01 remains **FOUND — REVIEW_REQUIRED**.

No runtime Supervisor, Worker, journal file, Job Object, service identity/configuration, account, credential, directory, filesystem/object DACL, registry, or production configuration was changed.

### 8.49 Effective-access evidence matrix: legacy M1 Worker token, Supervisor resources, and BUSADMIN target

This pass reconciles the source-level access checks with operator-supplied M1 evidence through 2026-12-31. It distinguishes (1) a successful effective-access test under the legacy restricted Worker token, (2) ACL/descriptor validation without an effective-access test, and (3) the untested shared-account target. None of the legacy Worker results transfers to a Node child launched with the Supervisor service token.

**M1 identity and runtime evidence available**

- M1's legacy Worker identity is provisioned as a local standard account MysticLotteryWorker, SID S-1-5-21-3186558592-541748550-4220945294-1008, with BUILTIN\Users membership only. Batch logon is assigned; interactive and remote-interactive logon are denied; service logon is not assigned. The real Worker Batch-token acquisition/policy probe was reported PASS on 2026-12-28, including User SID, primary group, group/context SID classification, one logon SID, exact restricting SIDs, privilege policy and Medium integrity. That probe did not create a Worker process.
- A separate M1 real batch-token impersonation test on 2026-12-27 reported P1_A2_ID04_WORKER_EFFECTIVE_ACCESS=PASS: create/write/rename/delete in Data\audit, Data\control and Data\state allowed; listing Data\objects allowed; writing Data\objects denied; listing and writing the Data Root denied. The four Worker ACEs are confined to those three SQLite zones and the read/execute object zone. No existing object file existed, so byte-read access to an existing object was not tested; objects\sha256 and the 256 shards were not provisioned at that checkpoint.
- The 278-object read-only DACL scan across Data, Supervisor, Trust, Config and ReleaseSigning reported zero ACEs for the four separately classified context SIDs and zero read errors. It is a trustee-inventory result for that finite object set, not an AccessCheck, not a global search of all machine descriptors, and not a substitute for the separate Worker token effective-access test.
- The M1 runtime inventory recorded MysticOSSupervisor installed, Manual start mode, and Stopped, configured under NT SERVICE\MysticOSSupervisor; no matching Supervisor or LotteryEvidenceCapture Node process was present in that inventory. A one-shot Supervisor-context credential read diagnostic separately passed DPAPI LocalMachine unprotect and credential-payload validation, and returned the service to Stopped. That proves the diagnostic's service context could read the credential file; it does not prove a steady-state production service, a journal-file AccessCheck, or an end-to-end Worker launch.
- The approved 2027-01-01 target identity BUSADMIN\pc has not been qualified by these M1 results. The M1 token/access evidence above belongs to the old MysticLotteryWorker restricted token and the old Supervisor service identity. Do not treat it as effective-access evidence for a BUSADMIN\pc service token or child.

**Resource-by-resource matrix**

| Resource / access boundary | Current source control | M1 evidence and result | What remains unproven |
|---|---|---|---|
| Data\audit, Data\control, Data\state | Per-directory protected DACL; Worker Modify is limited to these zones | Exact DACL readback and real Worker Batch-token create/write/rename/delete: PASS | Access from the proposed BUSADMIN\pc child token; protection against other already-authorized writers |
| Data\objects | Worker Read & Execute; no Worker write/create/delete policy | Real Worker Batch-token list allowed and write denied: PASS | Reading bytes from an existing object; no existing objects/shards were present |
| Data Root | No Worker ACE; no list/write grant in the legacy policy | Real Worker Batch-token list/write denied: PASS | Effective access for the proposed shared-account token and its enabled groups/privileges |
| %ProgramData%\MysticOS\Supervisor directory | WindowsWorkerCredentialStore.ValidateCredentialDirectory() checks owner (SYSTEM or Administrators), protected DACL, exactly three explicit Allow ACEs and exact rights/inheritance: SYSTEM Full Control, Administrators Full Control, Supervisor service SID Full Control with directory/object inheritance | M1 credential parent directory was read back protected, Administrators-owned, SYSTEM/Admin/Supervisor Full Control, with no Worker/Users ACE. The Supervisor-context credential read path validates this directory and passed | Actual target BUSADMIN\pc token access; whether the service SID remains an enabled group in that token; whether the new Node child inherits the same service SID |
| worker-credential.dpapi | Credential file validator checks protected DACL, owner, exact three ACEs and file rights: SYSTEM/Admin Full Control, Supervisor service SID Read + Synchronize; no Worker/Users ACE | M1 credential-file ACL and service-context DPAPI unprotect/read: PASS | Not a journal-file proof; no effective-read denial test under a newly created shared-account Node child |
| incarnations.jsonl | Registry opens with FileMode.OpenOrCreate, ReadWrite, FileShare.Read and WriteThrough. It does not independently inspect the file owner/DACL/reparse status. | Journal is opened by historical smoke/diagnostic flows; no exact M1 SDDL/owner/AccessCheck readback for this production file was located in the reviewed evidence | Actual file existence/path and file DACL; read/write/append/delete/WRITE_DAC/WRITE_OWNER by old Worker and target child tokens |
| Named Job Object | Created with null SECURITY_ATTRIBUTES, therefore a creator-token-derived default security descriptor; returned handle is non-inheritable. Source queries limit flags but does not retrieve/validate Job Object owner/DACL | --windows-job-smoke M1 PASS covers suspended launch, assignment, kill-on-close/no-breakaway, child membership, breakaway denial, process identity, termination and crash recovery | Default DACL contents; same-session peer access to QUERY, ASSIGN_PROCESS, TERMINATE, SET_ATTRIBUTES or WRITE_DAC; target service/child token access |
| Publication named pipe | Protected DACL for SYSTEM + dedicated Worker SID; server checks exact pipe client PID, retained process incarnation/creation FILETIME and impersonated Worker user SID | Source contains these controls; no live M1 Node-to-native publication handshake under the actual tokens is evidenced | Target shared-account DACL policy; same-account peer connection behavior; end-to-end publish and stop/drain |
| WorkerCommand named pipe | Protected DACL for SYSTEM + dedicated Worker SID; PID/incarnation and impersonated user SID checks; source remains wired in current ServiceMain | No M1 live WorkerCommand handshake is evidenced | The approved Jan-01 target removes this channel in favor of redirected stdio; current source is still the legacy channel implementation |
| Supervisor control pipe | Protected descriptor has only the exact Supervisor service SID; connection validates client PID and impersonated user SID for same-process loopback | M1 descriptor/synthetic smoke is recorded PASS; it is not a live service-token handshake | The approved BUSADMIN\pc service process has a different TokenUser from the service SID expected by VerifyCurrentProcessIdentity(); target token group/session and revised service-side identity semantics are not qualified |
| Deployment Trust directory/files | WindowsTrustAclPolicy checks protected DACL, owner and exactly three principals (SYSTEM/Admin/Supervisor service SID) with directory/file-specific rights; loader checks reparse chains and bounded files | Source-level validator and smoke exist; inspected M1 evidence does not establish the complete active Trust deployment plus current effective target-token access | Actual M1 artifact presence/current ACL readback under the intended deployed version; target service/child read access and separation |
| Window Station / Desktop | Read-only USEROBJECT security snapshot and AccessCheck helpers use the real restricted Worker token | M1 AccessCheck denied the tested Window Station/Desktop rights; separate Stage 1 process/Job diagnostic attempts had unresolved child Desktop/fence observations | This is not evidence about journal, Job Object, named pipes or NTFS resources; it does not prove the USER32 root cause |

**Important source interaction: legacy startup validates the journal parent indirectly**

- It would be incomplete to say the current legacy startup path performs no journal-directory ACL validation anywhere. WindowsSupervisorServiceHost.ServiceMainAsync() acquires the restricted Worker token before opening the incarnation registry. That acquisition calls WindowsWorkerCredentialStore.ReadPasswordBytes(), which first invokes ValidateCredentialDirectory() and ValidateCredentialFile(). The credential directory is the same %ProgramData%\MysticOS\Supervisor directory later used for incarnations.jsonl. Thus, when the legacy credential/token path is actually reached, the parent directory DACL is validated before the journal open.
- EnsureExistingPrivateDirectory() itself still checks only existence and the directory's reparse-point bit; it is not the DACL validator. The credential-store call is the separate indirect check. M1's service-context credential read diagnostic and credential ACL evidence support that parent-directory/credential-file boundary under the old Supervisor service identity.
- This does not validate the journal file's own DACL/owner/reparse status. It also does not survive as an automatic check in the approved Jan-01 target: that target removes AcquireRestrictedPrimaryToken() and the Worker credential provider from the production launch path. A dedicated journal-directory validator must therefore be deliberately retained or introduced before opening the journal under the new architecture; do not rely on a credential side effect that the target removes.

**Shared-account consequence: service SID inheritance must be measured, not assumed**

- The existing M1 journal-parent DACL grants NT SERVICE\MysticOSSupervisor Full Control with directory and object inheritance. Under the approved target, Node is launched by CreateProcessW under the Supervisor service process security context. If the actual BUSADMIN\pc service token contains the Supervisor service SID as an enabled group and the child inherits that token, the child may receive the same service-SID access that the parent receives. This is a material potential path to journal directory/file access; it is not yet a proven effective-access result because the target token's groups/default DACL/session and the child token have not been captured.
- If the target account is a member of BUILTIN\Administrators, the existing Administrators Full Control ACE is an additional path. Do not infer membership from the account name. Conversely, do not infer that the service SID is absent merely because BUSADMIN\pc is TokenUser; inspect TokenGroups and attributes.
- The current service host requires WindowsIdentity.GetCurrent().Name == NT SERVICE\MysticOSSupervisor; the current control pipe likewise requires TokenUser to equal the service SID. The approved target changes the service logon user to BUSADMIN\pc, so these exact identity checks and any principal roles based on service SID must be explicitly reconciled in the implementation. A new ACL ACE is not an acceptable substitute for that design.
- The Node child and Supervisor intentionally share the target service account context. A DACL which grants the service SID or account full access cannot distinguish those two processes. Process-incarnation checks on named pipes remain valuable for admission, but they do not revoke the child's filesystem rights to a journal file it can open directly. Job Object membership also does not restore the removed token privilege separation.

**Decision and exact read-only qualification required before migration**

1. Capture the actual target service process token and a suspended target Node child token (without resuming/activating a production worker): TokenUser, TokenGroups including enabled/deny-only attributes, TokenOwner, TokenDefaultDacl, TokenPrivileges, integrity SID, TokenSessionId and authentication LUID. Record exact executable/source baseline and process creation identity.
2. Read back the full ACL for every ancestor of %ProgramData%\MysticOS\Supervisor, that directory itself, and incarnations.jsonl if present: owner, protected flag, every ACE SID/type/mask/inheritance/propagation field and reparse attributes. Preserve the existing service credential file and all directory contents.
3. Using the exact target tokens and the actual descriptors, evaluate directory traverse/list, add-file, add-subdirectory, delete-child, WRITE_DAC and WRITE_OWNER; file read/write/append/delete/WRITE_DAC/WRITE_OWNER; and the relevant Job Object query/assign/terminate/set-attributes/security rights. Where feasible, repeat with a separate same-session peer under the same BUSADMIN\pc identity to verify that PID/process-incarnation checks are not being mistaken for an NTFS/Job Object access boundary.
4. Retrieve the Job Object security descriptor through its handle, and verify the exact default-DACL result under the intended creator token before admitting a writer. Keep the handle non-inheritable and keep it unavailable to Node; do not treat a synthetic Job policy smoke as a DACL/effective-access test.
5. Keep old-Worker results and new-shared-account results in distinct rows and evidence bundles. A failure or unknown result blocks migration; do not broaden Users, Administrators, or any other ACL as a convenience fix.

All of the above is an evidence plan only. It does not authorize a new service start, child launch, pipe connection, live AccessCheck probe, DACL change, account change or credential operation.

**Disposition**

The legacy M1 Worker data-zone boundary has a real-token effective-access PASS. The Supervisor credential directory/file boundary also has protected-DACL validation and a service-context read/unprotect PASS. The M1 service is recorded installed but Stopped/Manual under the old service SID. No effective-access result was found for the actual journal file, named Job Object DACL or a peer process in the Job Object namespace. Most importantly, none of these legacy passes qualifies the proposed BUSADMIN\pc service/Node child token. The shared-account target must be assessed as one shared authority token with potential inherited service-SID/Administrators access—not as a restricted Worker plus a separate Supervisor.

RB-01 remains **FOUND — REVIEW_REQUIRED**. No runtime, service state, process, journal file, Job Object, account, credential, directory, ACL, registry, coordinator data or production configuration was changed.

### 8.50 Service-token inheritance, service SID type, and shared-authority propagation to Node

This pass traces the approved 2027-01-01 BUSADMIN\pc target through the current native ServiceMain, WindowsJobSession launch branches, control/publication pipe authentication, journal/Trust/credential ACL roles, and the Windows SCM service-SID contract. The key distinction is between the process security context that CreateProcessW would use under the approved design and the service SID that SCM may separately add to that token. Neither the target service token nor its child token has been captured on M1.

**Current ServiceMain and launch branch are still the old model**

- Current ServiceMain first evaluates WindowsIdentity.GetCurrent().Name and requires exact equality with NT SERVICE\MysticOSSupervisor. It then verifies deployment Trust and the current-process preflight, acquires the restricted MysticLotteryWorker primary token, and only afterward opens/recoveries the journal and creates the Job Object session.
- Current production launch calls session.LaunchSuspendedThenResume(..., workerToken, environmentBlock). WindowsJobSession therefore selects CreateProcessWithTokenW for the live source path. The child is the supplied restricted Worker token, not the Supervisor process token.
- WindowsJobSession contains a separate no-token branch that calls CreateProcessW when primaryToken is null. The public no-token overload currently supplies no explicit environment block; the shared launch core sets bInheritHandles=false, CREATE_SUSPENDED, and zero standard handles unless the distinct diagnostic capture is supplied. ServiceMain does not call this no-token overload.
- Consequently the approved Jan-01 CreateProcessW/shared-account design is not implemented by the current production composition. There is no current ServiceMain path that launches with the Supervisor's primary process token plus the approved explicit environment and narrowly inherited stdin/stdout/stderr handles. The current code does not prove or accept the intended shared-account child token.
- Microsoft documents that CreateProcessW creates the child in the security context of the calling process; if the caller is impersonating, it uses the calling process token rather than the thread impersonation token. This supports the Jan-01 design statement that the future Node child will run under the Supervisor service process's security context, not automatically under the interactive console's exact token/session/profile. Exact child TokenUser, TokenGroups, TokenRestrictedSids, TokenDefaultDacl, TokenSessionId and privileges still require readback. Source reference: Microsoft CreateProcessW function — https://learn.microsoft.com/en-us/windows/win32/api/processthreadsapi/nf-processthreadsapi-createprocessw.
- The current launch core also captures only the child PID, ThreadId, handle-derived creation FILETIME and launch generation for its journal record. In the no-token CreateProcessW branch it does not open/read back the newly created child's primary token or prove the token group set equals the calling service process token. Add that proof to the approved migration acceptance; do not infer complete token equivalence from the API contract alone.

**Service SID is a separate SCM token setting under BUSADMIN\pc**

- The service SID is derived from the service name and is distinct from the service account's TokenUser when the service runs as an ordinary local account. SCM can be configured with SERVICE_SID_TYPE_NONE, SERVICE_SID_TYPE_UNRESTRICTED or SERVICE_SID_TYPE_RESTRICTED through SERVICE_SID_INFO.
- Microsoft documents that SERVICE_SID_TYPE_UNRESTRICTED adds the service SID to the service process token with SE_GROUP_ENABLED_BY_DEFAULT and SE_GROUP_OWNER attributes. SERVICE_SID_TYPE_RESTRICTED also adds it to the token's restricted SID list and adds further restricting SIDs. SERVICE_SID_TYPE_NONE means the service SID is not added. The type is a service configuration input, not something established merely by translating NT SERVICE\MysticOSSupervisor to its SID. Source reference: Microsoft SERVICE_SID_INFO — https://learn.microsoft.com/en-us/windows/win32/api/winsvc/ns-winsvc-service_sid_info.
- The inspected repository source contains no ChangeServiceConfig2 / QueryServiceConfig2 implementation that sets or reads SERVICE_CONFIG_SERVICE_SID_INFO for MysticOSSupervisor. The M1 service inventory records its configured account as NT SERVICE\MysticOSSupervisor, but the inspected evidence does not include the SCM service-SID type value. The Jan-01 target changes the configured logon account to BUSADMIN\pc; it does not specify or prove a service-SID type.
- Do not assume that the service SID is absent from a BUSADMIN\pc service token, and do not assume that it remains enabled. Query the actual SCM value and the actual process TokenGroups/TokenRestrictedSids. A restricted service-SID type changes the token's restricted-SID access-check behavior and cannot be treated as equivalent to an ordinary enabled group.
- If the target service token contains the service SID as an enabled group, a child created by CreateProcessW under that service process security context is expected to have access based on that group as part of its inherited security context. If the service SID is not included, ACEs for that SID do not grant the service or child access. Which case applies on M1 is currently unknown.

**Consequences for existing resource ACLs and service identity checks**

- Journal/credential directory: the M1-provisioned parent directory is recorded as protected with SYSTEM, Administrators and NT SERVICE\MysticOSSupervisor Full Control. If the proposed BUSADMIN\pc service token includes the service SID as an enabled group, the future Node child may receive the same directory Full Control path. If BUSADMIN\pc is also a member of BUILTIN\Administrators, that is an independent Full Control path. If neither applies, the target service may instead be denied access to the journal directory. No one of these outcomes may be assumed.
- Credential file: the existing file policy grants SYSTEM and Administrators Full Control and the service SID Read + Synchronize. If the service SID is an enabled child-token group, Node may be able to read the preserved DPAPI credential file. DPAPI LocalMachine does not by itself provide per-user isolation from another local principal that can read the ciphertext. This does not authorize deleting the existing credential; it makes the new effective-read path an explicit review item.
- Trust: the Trust directory and files grant the service SID Read & Execute / Read. A child inheriting an enabled service SID may also gain those read rights. The target must decide whether Node needs any of these artifacts; do not rely on the current service-only wording to imply process separation once both processes share a token context.
- Journal file: the file's own DACL is still not independently evidenced. Even if the parent is protected, a pre-existing file can have its own DACL; evaluate the actual file separately under the parent and child tokens.
- Job Object: CreateJobObjectW is called with null SECURITY_ATTRIBUTES, so Windows uses a creator-token-derived default descriptor and returns a non-inheritable handle. Under the target, that creator token will be the Supervisor service process token. The Node child does not receive the handle through the current bInheritHandles=false path, but a process in the same Local object namespace may still attempt to open the named Job Object if its token is allowed by the default DACL. The current source does not retrieve the Job Object owner/DACL or test a peer process with the target token. Microsoft documents both the creator-token-derived default descriptor and the non-inheritable handle behavior: https://learn.microsoft.com/en-us/windows/win32/api/jobapi2/nf-jobapi2-createjobobjectw.
- Supervisor control pipe: its DACL allows the exact service SID, but VerifyCurrentProcessIdentity() compares TokenUser directly to that service SID. When the service runs as BUSADMIN\pc, TokenUser will identify the local account, not the distinct service SID, even if SCM adds the service SID as an enabled group. The source would reject the target service at control-pipe construction/handshake until the approved principal check is deliberately redesigned to validate the correct group/token semantics while retaining same-process PID binding.
- Publication pipe: the server DACL and AuthenticateClient() still require the dedicated MysticLotteryWorker user SID; the impersonation check compares TokenUser, not a service SID group. A BUSADMIN\pc child will not satisfy that old Worker-User-SID check. Replacing the pipe ACE with a BUSADMIN\pc ACE alone would admit any process running as that account; exact admitted child PID plus retained process handle/creation FILETIME must remain part of admission. This is the previously recorded §8.46 incompatibility.
- ServiceMain: its initial identity check is a TokenUser/name check for NT SERVICE\MysticOSSupervisor. A target BUSADMIN\pc process will fail that check before Trust, token, journal or Job startup. A service SID group being present does not make WindowsIdentity.GetCurrent().Name become NT SERVICE\MysticOSSupervisor.
- The current preflight only checks SeImpersonatePrivilege presence/enabled state. It does not classify target TokenGroups, service-SID type, TokenDefaultDacl, Administrators membership, restricted SIDs or target service/child equivalence.

**Handle-inheritance implications for the approved stdio target**

- The current no-token CreateProcessW branch explicitly uses bInheritHandles=false and zero standard handles; the current ServiceMain does not yet implement the Jan-01 stdio transport. The intended target will need a deliberate exception for exactly the redirected child stdin/stdout/stderr handles.
- Preserve handle isolation by using STARTUPINFOEX with PROC_THREAD_ATTRIBUTE_HANDLE_LIST or an equivalently exact, audited allowlist. The Job Object handle, journal handle, service-control handle, pipe-server handles, trust/signing handles and unrelated process handles must not be inherited or duplicated into Node. Microsoft specifically recommends disabling inheritance by default and using an explicit handle list when inheritance is required: https://learn.microsoft.com/en-us/windows/win32/procthread/creating-processes.
- Handle allowlisting controls inherited handles; it does not remove the child's account/group filesystem rights or prevent opening named kernel objects by name. Process-incarnation binding remains a separate admission property, not a substitute for a token/DACL boundary.

**Required target-token qualification before any migration**

1. Read the installed SCM configuration with QueryServiceConfig and QueryServiceConfig2(SERVICE_CONFIG_SERVICE_SID_INFO), and record the exact service account, start mode, service SID type and service state. Do not start or reconfigure the service for this read.
2. Read the actual target service process token: TokenUser, TokenGroups and attributes, TokenRestrictedSids, TokenOwner, TokenDefaultDacl, TokenPrivileges, integrity SID, TokenSessionId and AuthenticationId. Explicitly establish BUILTIN\Administrators membership and whether the MysticOSSupervisor service SID is absent, enabled, deny-only or present in the restricted SID set.
3. After separate authorization for a bounded launch probe, create a purpose-built, suspended non-production child through the exact target CreateProcessW path; open its primary token and compare the above fields with the parent. Do not infer interactive token/session/profile equality. Keep the child suspended until the planned token and object checks complete, then use the separately approved exact-process termination/fence procedure.
4. Read back the actual journal directory, journal file, credential file, Trust directory/files and Job Object security descriptors. Perform effective-access checks with both the service and child tokens for traverse/list/create/delete/modify/READ/WRITE_DAC/WRITE_OWNER as applicable, and inspect whether a same-session BUSADMIN\pc peer can open the named Job Object or protected files.
5. Reconcile the ServiceMain and pipe authentication code with the selected service SID type and the target TokenUser/TokenGroups semantics. Retain exact process PID + creation FILETIME + process-handle authentication. Do not add an account/group ACE as a shortcut, and do not widen any ACL until a separate evidence-backed approval.
6. Keep the old MysticLotteryWorker evidence and artifacts as historical/preserved state. Do not delete the account, credential file, LSA Secret, service SID ACEs or other ACLs as part of this qualification.

This qualification plan is read-only except for the separately gated suspended-process probe; it does not authorize that probe now. It does not authorize service start, SCM reconfiguration, process launch, pipe connection, credential use, ACL changes or production activation.

**Disposition**

The Windows API contract establishes that the intended CreateProcessW child uses the calling Supervisor process security context, not an independently supplied Worker token. SCM can separately add the service SID to that process token according to SERVICE_SID_INFO; the actual type and token contents are not established for the proposed BUSADMIN\pc configuration. The present source path still uses CreateProcessWithTokenW with the old Worker token and rejects BUSADMIN\pc at its service identity check. Therefore there is no implemented or qualified shared-token migration path yet. If the service SID is enabled in the target token, existing service-SID ACEs may grant the same rights to Node; if it is absent, some existing service-SID-only paths may deny the service. Both outcomes require measured token/DACL evidence.

RB-01 remains **FOUND — REVIEW_REQUIRED**. No runtime code, SCM service configuration, service SID type, service state, process, Job Object, journal, account, credential, directory, ACL, registry or production configuration was changed.

### 8.51 SCM service configuration evidence: account, start mode, and service SID type

This pass checks whether the repository configures the Windows service through SCM APIs and reconciles that source result with the recorded M1 service inventory. It does not infer a service SID type from the service name, account name, service SID ACEs, or the existence of a service SID.

**Repository configuration surface**

- `Program.cs` dispatches `--service` to `WindowsSupervisorServiceHost.Run()`. It does not install, create, reconfigure, or query the service through the Service Control Manager.
- `WindowsSupervisorServiceHost.Run()` calls `StartServiceCtrlDispatcherW`; `ServiceMainAsync()` registers the service control handler and reports runtime status. The inspected project source contains no `CreateServiceW`, `ChangeServiceConfigW`, `ChangeServiceConfig2W`, `QueryServiceConfigW`, or `QueryServiceConfig2W` implementation and no `SERVICE_CONFIG_SERVICE_SID_INFO` / `SERVICE_SID_INFO` read or write path.
- The native host's identity gate compares `WindowsIdentity.GetCurrent().Name` with `NT SERVICE\\MysticOSSupervisor`. It does not inspect TokenGroups for the service SID, and it does not query the SCM service SID type. A service running as `BUSADMIN\\pc` will not pass this TokenUser/name equality merely because SCM might add the distinct service SID to TokenGroups.
- The project file defines a .NET 8 Windows executable; it does not contain an installer, service-account declaration, service SID type, or deployment-time SCM configuration. `Program.cs` command dispatch is not evidence of how the installed service was created or configured.

**M1 configuration evidence and boundary**

- The latest recorded M1 read-only inventory identifies `MysticOSSupervisor` as installed, Manual/demand-start, Stopped, and configured with logon account `NT SERVICE\\MysticOSSupervisor`. The recorded inventory also found no matching running Supervisor or LotteryEvidenceCapture Node process at that checkpoint.
- The M1 evidence available to this audit does not include the complete output of `QueryServiceConfig2(SERVICE_CONFIG_SERVICE_SID_INFO)`, nor an equivalent authoritative SCM readback of `SERVICE_SID_INFO`. Therefore the actual configured service SID type remains UNKNOWN. The fact that the service account is the virtual service account, or that the journal directory DACL contains an ACE for its service SID, does not establish whether the service SID type is NONE, UNRESTRICTED, or RESTRICTED.
- The recorded service account/start mode/state are historical M1 inventory facts, not a current live read performed in this source-only pass. They describe the old installed configuration, not the approved target. The 2027-01-01 target `BUSADMIN\\pc` has not been shown as configured on M1; no account migration or SCM update is evidenced.
- M1's earlier service-context credential diagnostic ended with the service Stopped. It is not evidence that a normal production service startup completed, nor does it supply the missing service SID type or target process token.

**Service SID type interpretation**

- `SERVICE_SID_TYPE_NONE`, `SERVICE_SID_TYPE_UNRESTRICTED`, and `SERVICE_SID_TYPE_RESTRICTED` are distinct SCM configuration values. The actual value must be queried from the installed service configuration. Do not substitute a SID translation, DACL ACE listing, service account string, or source constant for this query.
- Under the Jan-01 target, the account SID would be the `BUSADMIN\\pc` TokenUser. If SCM is configured to add the MysticOSSupervisor service SID, that SID is a separate group/restriction dimension in the service process token. Its presence and attributes must be read from TokenGroups and TokenRestrictedSids; the service SID type must be read independently from SCM.
- If the service SID is enabled in the service token, the intended no-token `CreateProcessW` child is expected to carry the calling process security context, including the relevant group state. This remains an API/source expectation, not an M1 child-token observation. If the service SID is absent, deny-only, or restricted, the effective-access consequences differ and must be evaluated against each actual descriptor.
- The current ServiceMain still uses the old service-SID TokenUser identity gate and restricted Worker-token launch. It is not a partially configured `BUSADMIN\\pc` implementation. The no-token `CreateProcessW` branch in `WindowsJobSession` remains disconnected from production ServiceMain.

**Evidence matrix**

| Question | Evidence | State |
|---|---|---|
| Is the service dispatch entry point present? | `Program.cs` calls `WindowsSupervisorServiceHost.Run()`; host calls `StartServiceCtrlDispatcherW`. | SOURCE-CONFIRMED |
| Does repository source install/configure the service? | No SCM create/configure/query API or service installer was found in the inspected native project. | NOT PRESENT IN INSPECTED SOURCE |
| Does current source require the old service identity? | Exact `WindowsIdentity.GetCurrent().Name == NT SERVICE\\MysticOSSupervisor` gate. | SOURCE-CONFIRMED |
| What old account was recorded on M1? | Read-only inventory: `NT SERVICE\\MysticOSSupervisor`. | HISTORICAL M1 INVENTORY |
| What start mode/state were recorded? | Manual/demand-start; Stopped at the recorded inventory checkpoint. | HISTORICAL M1 INVENTORY |
| What is the installed M1 service SID type? | No authoritative `SERVICE_CONFIG_SERVICE_SID_INFO` readback in supplied evidence. | UNKNOWN |
| Is `BUSADMIN\\pc` configured on M1? | No such SCM migration/readback is recorded; current source still rejects it. | NOT ESTABLISHED |
| Does a target service token contain an enabled service SID? | No target service process/token has been captured. | UNKNOWN |
| Does a target Node child inherit the service SID group state? | Target child has not been launched; current production path still uses the restricted Worker token. | NOT TESTED |

**Read-only verification sequence required before migration**

1. On M1, query the installed service with `QueryServiceConfig` and `QueryServiceConfig2(SERVICE_CONFIG_SERVICE_SID_INFO)`; capture service name, binary path, service account, start type, current state and exact service SID type in one timestamped read-only evidence record. Do not call `ChangeServiceConfig`, `ChangeServiceConfig2`, `sc config`, or start the service.
2. Resolve the service SID from the exact service name, then inspect a running service token only if a separately authorized, already-running service process exists. Capture TokenUser, TokenGroups with attributes, TokenRestrictedSids, TokenOwner, TokenDefaultDacl, TokenPrivileges, integrity SID, TokenSessionId and AuthenticationId. Do not start the stopped service merely to obtain a token.
3. Keep the old installed configuration and target proposal in separate records. A future `BUSADMIN\\pc` configuration must be reviewed as a planned change, not described as an observed M1 state.
4. Before any target child probe, obtain separate explicit authorization for the bounded suspended non-production launch described in §8.50. The current audit does not authorize creating a service process, changing SCM configuration, launching Node, or connecting either pipe.
5. Preserve the existing Worker account, DPAPI/LSA credential artifacts, service-SID ACEs, journal, Trust and all other provisioned resources. No cleanup or ACL rewrite follows from this inventory gap.

**Disposition**

The repository provides a service dispatcher/runtime host but no SCM installer or service configuration/readback implementation. Historical M1 inventory establishes the old service as installed, Manual and Stopped under `NT SERVICE\\MysticOSSupervisor`; the available evidence does not establish its configured service SID type. The target `BUSADMIN\\pc` account, its service SID setting, and its process token remain unconfigured or unqualified in the evidence. The source identity gate and Worker-token launch still implement the superseded model. Therefore §8.51 establishes no migration readiness and authorizes no SCM or runtime operation.

RB-01 remains **FOUND — REVIEW_REQUIRED**. No runtime code, SCM configuration, service SID type, service state, process, Job Object, journal, account, credential, directory, ACL, registry or production configuration was changed.

### 8.52 M2 SCM and service-identity inventory: production service absent, qualification registrations temporary

This pass corrects the machine scope of the preceding SCM analysis. It uses M2-only path registry and handoff evidence plus current repository source. M1's installed service, image path, service account state, journal provisioning and ACL evidence are not applied to M2.

**M2 production SCM state**

- The M2-only read-only prerequisite inventory dated 2027-01-01 recorded `MysticOSSupervisor service=NOT_INSTALLED`, `WORKER_ACCOUNT=ABSENT`, `C:\ProgramData\MysticOS\Supervisor=ABSENT`, the Worker credential file ABSENT, and the deployment Trust directory/artifacts ABSENT. The inventory also recorded `WORKER_TOKEN_ACCESSCHECK=NOT_RUN`, `USER32_RUNTIME=NOT_RUN`, and `CHILD_CREATED=NO`.
- The M2 Path Registry explicitly records that no installed M2 `MysticOSSupervisor` image path is known because the read-only SCM inventory reported NOT_INSTALLED. The M1 executable path is explicitly classified as not an M2 path.
- Therefore, at the recorded M2 inventory checkpoint there was no installed production `MysticOSSupervisor` service whose current account, start mode, state, binary path or `SERVICE_SID_INFO` value could be queried. The correct state for each of those production SCM fields is NOT_APPLICABLE_AT_THAT_CHECKPOINT / NO_INSTALLED_SERVICE, not M1's historical values and not an assumed default.
- The later M2 non-production identity-boundary qualification used temporary SCM service registrations for the exact virtual service identities. Its evidence reports the temporary Supervisor service ran as `NT SERVICE\\MysticOSSupervisor`, passed its scoped synthetic-ciphertext checks, reached STOPPED, and that the temporary registrations were cleaned up. This is qualification evidence only; it does not establish a persistent production service or its current SCM configuration. The qualification record does not provide an authoritative `QueryServiceConfig2(SERVICE_CONFIG_SERVICE_SID_INFO)` readback for a retained production service.
- M2's temporary qualification service SID is the service SID derived from the temporary service name for that test. Its successful identity-boundary result does not establish a configured production service SID type, nor does it establish the token groups or default DACL of a future `BUSADMIN\\pc` production service.

**Repository source and approved target**

- The current native source exposes service runtime dispatch through `Program.cs` and `StartServiceCtrlDispatcherW`, but the inspected project has no SCM installer/configurator or `CreateServiceW`, `ChangeServiceConfig2W`, `QueryServiceConfig2W`, or `SERVICE_CONFIG_SERVICE_SID_INFO` implementation.
- The native ServiceMain still requires `WindowsIdentity.GetCurrent().Name == NT SERVICE\\MysticOSSupervisor`, acquires the legacy restricted Worker primary token, and uses the legacy Worker launch/channel composition. That source state is not the approved M2 target.
- The approved M2 architecture decision recorded in the handoff selects `BUSADMIN\\pc` as the Supervisor service logon identity and the Node Worker as its child under the same account context. This is a design decision, not an installed M2 SCM state. It has not been enacted by this audit.
- The approved target therefore still requires an explicit implementation decision for the service SID type, followed by a separately approved SCM deployment and a readback of the actual service configuration/token. Do not assume `NONE`, `UNRESTRICTED` or `RESTRICTED`; do not carry forward a value from the temporary qualification service or M1.

**M2 evidence matrix**

| Question | M2 evidence | State |
|---|---|---|
| Was a production `MysticOSSupervisor` installed at the 2027-01-01 inventory checkpoint? | M2-only read-only inventory reports NOT_INSTALLED. | CONFIRMED ABSENT AT CHECKPOINT |
| Is an M2 production service image path recorded? | M2 Path Registry explicitly says NO PATH RECORDED. | NOT INSTALLED / NO PATH |
| What was the production service account/start mode/state? | No production service existed at that checkpoint to query. | NOT APPLICABLE |
| What was the production service SID type? | No installed production service and no authoritative retained-service `SERVICE_SID_INFO` readback. | NOT APPLICABLE / UNKNOWN FOR FUTURE DEPLOYMENT |
| Did a temporary M2 qualification Supervisor service run? | Yes; the non-production identity qualification reports the virtual service identity and scoped PASS markers. | QUALIFICATION-ONLY PASS |
| Are those temporary SCM registrations still installed? | Qualification/handoff records report cleanup. | CLEANED UP PER RECORDED EVIDENCE |
| Is `BUSADMIN\\pc` the approved target identity? | Explicit architecture decision in the M2 handoff. | APPROVED DESIGN |
| Is production `BUSADMIN\\pc` service configured now? | No M2 production service installation/configuration evidence. | NOT CONFIGURED / NOT ESTABLISHED |
| Does repository source support the approved target unchanged? | ServiceMain still requires old service TokenUser and restricted Worker token. | SOURCE MISMATCH |
| Is the target service token / Node child token available for readback? | No production service or target child was created. | NOT AVAILABLE / NOT TESTED |

**Safe next M2 verification boundary**

1. Do not query M1, use M1 paths, or interpret M1 SCM output as M2 evidence. Keep the 2027-01-01 M2 inventory and the temporary qualification registration evidence as separate records.
2. If a fresh M2 state check is needed, use read-only SCM enumeration and exact-name lookup only; report `MysticOSSupervisor` presence, service state, start mode, service account and binary path if a persistent service exists. Because the latest recorded M2 production inventory says NOT_INSTALLED, do not invent an image path or invoke the service.
3. Query `QueryServiceConfig2(SERVICE_CONFIG_SERVICE_SID_INFO)` only for an actually installed, persistent M2 service. If the service is absent, report that the field is not applicable rather than fabricating a default SID type.
4. Do not create a temporary service merely to obtain a service SID/token. The earlier temporary identity-boundary qualification is already bounded and cleaned up; it does not authorize another registration or process launch.
5. Keep the approved `BUSADMIN\\pc` target as design-only until source migration, service SID policy, account prerequisites, deployment Trust/custody, journal/Job security and all separate approvals are resolved. No service install/start, account provisioning, credential creation, ACL modification, Trust provisioning or child launch is authorized by this audit.

**Disposition**

M2's latest recorded production SCM inventory reports `MysticOSSupervisor` NOT_INSTALLED and no installed image path. M2 did run a separate temporary non-production Supervisor identity qualification, whose registrations are recorded as cleaned up; that result does not constitute a persistent production service or a service-SID-type readback. The approved production identity is `BUSADMIN\\pc`, but it remains design-only. Current source still implements the superseded service-SID TokenUser / restricted Worker-token architecture. Thus M2 has no production service SID type or target process token to inspect at this checkpoint, and P1-A2 remains OPEN / NOT PASS / PRODUCTION BLOCKED.

RB-01 remains **FOUND — REVIEW_REQUIRED**. This pass changed documentation only; no M2 SCM registration/configuration, service state, process, account, credential, directory, ACL, Trust artifact, journal, Job Object or production runtime was changed.

### 8.53 M2 service SID policy and Broker client-authentication compatibility

**Scope and source baseline**

This is a source/design review for the approved M2 architecture. It does not report a live M2 SCM setting or process token. The production Supervisor was recorded NOT_INSTALLED in the 2027-01-01 M2 inventory; temporary qualification services were cleaned up. The approved production Supervisor identity remains `BUSADMIN\\pc`. The signing Broker remains a separate virtual service identity, `NT SERVICE\\MysticOSP1A2SigningBroker`.

**Relevant source facts**

1. `WindowsSupervisorServiceHost.ServiceMainAsync()` currently compares `WindowsIdentity.GetCurrent().Name` to `NT SERVICE\\MysticOSSupervisor`. This rejects the approved `BUSADMIN\\pc` target and must be migrated as part of the previously approved architecture change.
2. `WindowsP1A2SigningBrokerServiceHost` runs as `NT SERVICE\\MysticOSP1A2SigningBroker`; `VerifyBrokerIdentity()` compares both the identity name and TokenUser SID to the Broker service SID. The Broker uses its own SID for the private-ciphertext custody ACL.
3. The Broker creates its named pipe with a protected DACL granting ReadWrite only to the `MysticOSSupervisor` service SID.
4. The current `AuthenticateSupervisorClient()` calls `pipe.RunAsClient()`, reads `WindowsIdentity.GetCurrent().User?.Value`, and compares that **TokenUser** SID directly with the Supervisor service SID.
5. Under the approved `BUSADMIN\\pc` service logon, TokenUser is expected to identify the local account, not the service SID. Setting the Supervisor service SID type to UNRESTRICTED adds the service SID to the process token as an enabled group; it does not replace TokenUser. Therefore changing SCM service SID type alone cannot make the current Broker TokenUser comparison accept a `BUSADMIN\\pc` client. This is a concrete source-level authentication mismatch.
6. The Broker must instead authenticate the connecting client by inspecting its impersonation token and requiring the exact Supervisor service SID in TokenGroups with an enabled, non-deny-only state, while separately validating the expected TokenUser account SID `BUSADMIN\\pc` (or a fixed configured SID derived from the approved M2 account). It must fail closed if either check fails. The client SID obtained from the impersonation token must not be confused with the process TokenUser SID.

**Windows service SID semantics**

Microsoft's `SERVICE_SID_INFO` definition distinguishes:
- `SERVICE_SID_TYPE_NONE (0)`: no service SID is added to the service process token as a service group.
- `SERVICE_SID_TYPE_UNRESTRICTED (1)`: the service SID is added to the process token with enabled-by-default and owner attributes.
- `SERVICE_SID_TYPE_RESTRICTED (3)`: includes UNRESTRICTED and additionally places the service SID plus World, service logon and write-restricted SIDs in the restricted SID list. This changes access-check behavior and can deny access to resources unless the restricting-SID side of the access check is also satisfied.

The service SID setting takes effect when the service process is next started. It is an SCM configuration property and must be read back with `QueryServiceConfig2(SERVICE_CONFIG_SERVICE_SID_INFO)`; it cannot be inferred from the service account name or from a DACL ACE. [Microsoft SERVICE_SID_INFO](https://learn.microsoft.com/en-us/windows/win32/api/winsvc/ns-winsvc-service_sid_info)

**Proposed minimal M2 policy for implementation review — not yet an SCM authorization**

| Service | Approved logon identity | Proposed service SID type | Reason / condition |
|---|---|---|---|
| `MysticOSSupervisor` | `BUSADMIN\\pc` | `SERVICE_SID_TYPE_UNRESTRICTED (1)` | Required to make the Supervisor service SID available as an enabled token group for the Broker pipe DACL and client authorization. This does not change TokenUser; Broker authentication source must be corrected to inspect TokenGroups and independently bind TokenUser to `BUSADMIN\\pc`. |
| `MysticOSP1A2SigningBroker` | `NT SERVICE\\MysticOSP1A2SigningBroker` | `SERVICE_SID_TYPE_NONE (0)` is the minimal candidate; verify during isolated SCM qualification | Broker SID is the virtual service account TokenUser used by current `VerifyBrokerIdentity()` and ciphertext DACL. No source evidence shows a requirement for a second service-SID group. Do not finalize this value until the exact account-token and DPAPI qualification are repeated with SCM readback. |

`RESTRICTED (3)` is not selected for either service by this review. It introduces a restricted-SID access-check boundary that has not been qualified against the Broker pipe, DPAPI profile, key-custody file, Trust keyring, journal, Job Object, Node executable/bundle, or required IPC. It must not be used as a presumed stronger equivalent of UNRESTRICTED.

**Required source corrections and deterministic tests before any SCM deployment**

1. Replace the Broker's TokenUser-equals-SupervisorSid check with exact client-token validation: TokenUser equals the configured M2 `BUSADMIN\\pc` SID, and TokenGroups contains the exact `MysticOSSupervisor` service SID with enabled attributes. Reject deny-only, disabled, absent, unexpected or ambiguous identities.
2. Keep the Broker server pipe DACL restricted to the exact Supervisor service SID. Do not add `BUSADMIN\\pc`, Users, Authenticated Users, Everyone, or broad principals as a shortcut.
3. Migrate Supervisor startup identity validation to the approved account SID/name while retaining a separate check that the service SID is present and enabled in TokenGroups. Do not use TokenUser as a proxy for service SID membership.
4. Add tests for the account SID and service SID as distinct token fields; positive acceptance of the exact M2 account plus enabled Supervisor service SID; and negative cases for missing/disabled/deny-only service SID, wrong TokenUser, wrong service SID, and unrelated local account.
5. Qualify the Broker's own virtual-account TokenUser, profile/DPAPI CurrentUser behavior, and custody access independently from the Supervisor client token. Preserve the existing synthetic qualification evidence; do not overwrite or repurpose it.
6. Only after source implementation and isolated deterministic tests pass, obtain separate authorization for an M2 non-production SCM qualification that reads back StartName and `SERVICE_SID_INFO`, captures TokenUser and TokenGroups, and verifies pipe access/authentication. Do not install/start production services or mutate production ACLs under this source-review step.

**Evidence status**

| Item | State |
|---|---|
| M2 approved Supervisor identity `BUSADMIN\\pc` | APPROVED DESIGN |
| M2 Broker identity `NT SERVICE\\MysticOSP1A2SigningBroker` | APPROVED DESIGN / NON-PRODUCTION QUALIFIED IN SCOPED DPAPI + ED25519 TESTS |
| Production Supervisor SCM configuration | NOT INSTALLED AT LATEST RECORDED INVENTORY |
| Supervisor service SID type | NOT CONFIGURED / NOT MEASURED |
| Broker production SCM service SID type | NOT CONFIGURED / NOT MEASURED |
| Broker pipe DACL scoped to Supervisor service SID | SOURCE-VERIFIED |
| Broker client currently compares TokenUser to Supervisor service SID | SOURCE-VERIFIED DEFECT FOR APPROVED BUSADMIN LOGON |
| Corrected TokenGroups client authentication | NOT IMPLEMENTED |
| M2 production token and pipe access qualification | NOT RUN |

**Disposition**

The minimal candidate for the Supervisor is `SERVICE_SID_TYPE_UNRESTRICTED`, because the Broker pipe is deliberately ACLed to the Supervisor service SID and the approved Supervisor TokenUser is `BUSADMIN\\pc`. However, the current Broker authenticates the wrong token field: it compares TokenUser to the service SID. This cannot be repaired by SCM configuration alone. Correct the Broker to validate TokenUser against the approved account SID and validate the service SID separately in enabled TokenGroups. The Broker's own `NONE` setting is only a minimal candidate pending exact SCM/token qualification, not an established production setting. Do not choose RESTRICTED without a full resource-access qualification.

No source code, SCM configuration, service, process, account, credential, ACL, key, Trust artifact, journal, Job Object or production runtime was changed. P1-A2 remains OPEN / NOT PASS / PRODUCTION BLOCKED; RB-01 remains FOUND — REVIEW_REQUIRED.

### 8.54 M2 Broker client-token validation — implementation gate and test-infrastructure blocker

**Scope:** source-only review of the M2 Supervisor/Broker identity transition. No source or runtime mutation is made in this section.

**Verified repository state**

- `WindowsP1A2SigningBrokerServiceHost.AuthenticateSupervisorClient()` impersonates the named-pipe client with `RunAsClient()`, reads `WindowsIdentity.GetCurrent().User?.Value`, and compares that value directly to the `MysticOSSupervisor` service SID.
- That value is the impersonation token's TokenUser SID. For the approved `BUSADMIN\\pc` service logon, TokenUser must represent the account SID; the Supervisor service SID is a separate group SID. The current equality check is therefore incompatible with the approved target identity.
- `CreatePipeServer()` grants pipe ReadWrite only to the exact Supervisor service SID. This narrow DACL is retained; adding the account SID or broad groups is not an acceptable workaround.
- `WindowsSupervisorServiceHost.ServiceMainAsync()` still checks the old virtual service account name and the existing production composition still uses the legacy restricted Worker token. This remains a separate source migration requirement; fixing Broker client authentication alone does not complete P1-A2.
- `MysticOS.WindowsSupervisor.csproj` is a single `net8.0-windows` executable project with warnings-as-errors. The M2 Path Registry explicitly records that the repository has no dedicated C# test project for `windows-supervisor`. The successful Release build reported in the registry is not a substitute for deterministic identity-policy tests.

**Required authentication contract**

The future implementation must keep these claims distinct and validate them independently:

1. **TokenUser:** exact approved M2 local account SID for `BUSADMIN\\pc`. Resolve/configure the SID from the M2 account inventory; do not hardcode a SID from M1 or another host.
2. **Service group:** exact SID derived from `MysticOSSupervisor`, present in the impersonation token's `TokenGroups` with `SE_GROUP_ENABLED` set and `SE_GROUP_USE_FOR_DENY_ONLY` clear.
3. Reject if TokenUser is absent/wrong, service SID is absent, disabled, deny-only, or duplicated with conflicting attributes; reject any unexpected impersonation/query failure. Do not fall back to account-name string comparison alone.
4. Preserve the Broker pipe DACL granting only the exact Supervisor service SID. The DACL is an admission filter; token inspection is the independent authentication check.
5. Keep Broker self-authentication separate: its own TokenUser must continue to match the dedicated Broker virtual service SID, and its DPAPI CurrentUser/key-custody qualification remains independently scoped.

**Deterministic test cases required before source migration**

- Accept: expected `BUSADMIN\\pc` TokenUser + exact Supervisor service SID with enabled attributes.
- Reject: wrong TokenUser with otherwise valid service group.
- Reject: expected TokenUser but missing Supervisor service SID.
- Reject: expected TokenUser with service SID disabled.
- Reject: expected TokenUser with service SID deny-only.
- Reject: wrong service SID, malformed SID, duplicate/conflicting service-group entries, or unavailable token information.
- Confirm the Broker pipe ACL remains scoped to Supervisor service SID and does not grant `BUSADMIN\\pc`, Users, Authenticated Users or Everyone.
- Separately test Supervisor startup policy: expected account SID and enabled service SID are distinct token fields; old virtual-service TokenUser is not accepted as the new target.

**Implementation sequencing / stop conditions**

1. Add a minimal dedicated test project or an equivalent repository-supported deterministic test harness for the Windows Supervisor source. Keep it isolated from M2 production SCM and avoid creating temporary services or accounts just to unit-test token parsing.
2. Extract a pure policy evaluator that accepts TokenUser SID and token-group SID/attribute records; test it without Windows service installation. The native token reader must translate the actual `TOKEN_GROUPS` structure into those records and fail closed on malformed lengths, offsets, or API errors.
3. Implement the native impersonation-token reader and policy integration only after the test harness can execute. Use the impersonation token handle while inside `RunAsClient()`; do not inspect the Broker process token as a substitute.
4. Migrate Supervisor startup identity validation and Worker launch composition in a separately reviewed source change. Do not leave an intermediate build that accepts `BUSADMIN\\pc` at startup while still relying on an unavailable legacy Worker account/token.
5. Run the focused Windows test suite and Release build on M2, then inspect exact build/test output. A source commit or successful compile alone does not establish the actual SCM token attributes or pipe access behavior.

**Evidence matrix**

| Item | State |
|---|---|
| Broker TokenUser/service-SID comparison defect | SOURCE-VERIFIED |
| Exact Supervisor-only pipe DACL | SOURCE-VERIFIED |
| M2 target account SID value | Account SID observed in M2 historical evidence; re-resolve before implementation |
| Enabled Supervisor service SID in production token | NOT MEASURED; production service absent |
| TokenGroups-aware Broker client policy | NOT IMPLEMENTED |
| Dedicated Windows Supervisor C# test project | ABSENT per M2 Path Registry |
| Deterministic identity policy tests | NOT IMPLEMENTED |
| Supervisor startup migration to `BUSADMIN\\pc` | NOT IMPLEMENTED |
| Worker same-account launch architecture migration | NOT IMPLEMENTED |

**Disposition**

The defect is confirmed, but the safe source correction is not a one-line replacement of TokenUser with `WindowsIdentity.Groups`: that collection does not expose the group attributes needed to distinguish enabled from deny-only membership. The correction requires native `TokenGroups` inspection plus a pure, testable policy evaluator. Since the repository has no dedicated C# test project, this pass stops before source mutation rather than introducing an unverified token parser. The next source change must include the smallest deterministic test harness and the token-policy helper together; then the native reader can be integrated and built on M2.

No source, tests, SCM configuration, process, account, credential, ACL, pipe, key, Trust artifact, journal, Job Object or production runtime was changed. P1-A2 remains OPEN / NOT PASS / PRODUCTION BLOCKED; RB-01 remains FOUND — REVIEW_REQUIRED.

### 8.55 Broker identity-policy test harness — deterministic contract

**Scope:** finalize the testable contract for the pure identity-policy evaluator and its dependency-free test harness. This section does not modify production source, project files, tests, SCM, or M2 runtime.

#### 1. Evaluator input contract

The pure evaluator accepts only already-normalized values:

- `tokenUserSid`: actual impersonation token's TokenUser SID string.
- `expectedAccountSid`: exact M2 account SID for the approved `BUSADMIN\\pc` logon, supplied by explicit configuration/injection. It must not be derived from a username at runtime inside the evaluator or hardcoded from historical evidence.
- `supervisorServiceSid`: exact SID derived from the `MysticOSSupervisor` service name.
- `groups`: a bounded read-only collection of `(sid, attributes)` entries from the impersonation token's TokenGroups. The native adapter converts each SID to its canonical `SecurityIdentifier.Value` and preserves the native attributes as an unsigned integer.

The evaluator must not call Windows APIs, read environment variables, access SCM, resolve account names, or inspect the Broker process token. Its output is a single allow/reject decision; malformed or missing input rejects.

#### 2. Required group-attribute rules

- `SE_GROUP_ENABLED = 0x00000004`.
- `SE_GROUP_USE_FOR_DENY_ONLY = 0x00000010`.
- Exactly one group entry must match the expected Supervisor service SID.
- That entry must have `SE_GROUP_ENABLED` set and `SE_GROUP_USE_FOR_DENY_ONLY` clear.
- A missing, disabled, deny-only, duplicated, null, empty, or malformed matching entry rejects.
- TokenUser must equal the configured account SID using ordinal exact comparison. A matching service SID in TokenGroups never substitutes for TokenUser.
- Unrelated groups do not grant admission and do not weaken the exact matching rule.

The native adapter remains responsible for validating the `GetTokenInformation(TokenGroups)` return status, returned byte count, group count, pointer/offset bounds, SID pointer validity, and conversion failures. It must reject malformed native buffers rather than passing partial records to the evaluator.

#### 3. Minimal deterministic harness

Use a sibling test project outside the production executable directory so the production SDK default compile glob cannot accidentally include test entrypoint files. Keep the evaluator source linked into the test project; avoid third-party test packages unless the M2 restore environment has independently established availability. A small executable harness with explicit assertions is sufficient for this pure policy unit and can return nonzero on any failure.

Required cases:

| Case | TokenUser | Supervisor group | Expected |
|---|---|---|---|
| Positive | exact account SID | one exact SID, enabled | ACCEPT |
| Wrong account | different SID | exact SID, enabled | REJECT |
| Missing group | exact account SID | absent | REJECT |
| Disabled group | exact account SID | enabled bit clear | REJECT |
| Deny-only group | exact account SID | deny-only set | REJECT |
| Wrong service SID | exact account SID | different SID, enabled | REJECT |
| Duplicate matching group | exact account SID | two matching entries | REJECT |
| Conflicting duplicate | exact account SID | enabled + deny-only entries for same SID | REJECT |
| Invalid input | null/empty/malformed SID or null group collection | any | REJECT |

The harness must assert both decision and stable failure reason where the evaluator exposes one. Tests must not depend on a live Windows service, named pipe, account, SID registration, DPAPI profile, ACL, or elevated token.

#### 4. Native integration remains a separate change

After the pure evaluator and harness pass on M2:

1. Add a narrowly scoped native token reader that runs only inside `pipe.RunAsClient()`.
2. Open/query the thread impersonation token at the required impersonation level; never fall back to the Broker process token.
3. Query TokenUser and TokenGroups separately with bounded native buffer handling.
4. Feed normalized records to the evaluator; reject every API or conversion error.
5. Preserve the pipe DACL granting ReadWrite only to the Supervisor service SID.
6. Add focused native-adapter tests where feasible, then integrate `AuthenticateSupervisorClient()`.
7. Migrate Supervisor startup identity and Worker launch architecture only in a separately reviewed source change; Broker authentication alone is not a complete architecture migration.

#### 5. Execution and evidence boundary

- Test project and evaluator are not yet present; no tests are claimed.
- No M2 account SID is embedded in source or fixtures. Tests use synthetic SID strings only.
- No native token parser, service SID type, production service identity, pipe ACL, credential, key custody, Trust artifact, or runtime configuration is changed.
- Required M2 verification after implementation: focused harness execution and `dotnet build MysticOS.WindowsSupervisor.csproj -c Release`, with exact exit codes and output retained. A passing pure harness does not prove the production SCM token contains the enabled service SID.

**Disposition:** contract defined; implementation and tests NOT IMPLEMENTED. P1-A2 remains OPEN / NOT PASS / PRODUCTION BLOCKED; RB-01 remains FOUND — REVIEW_REQUIRED.

### 8.56 Pure Broker identity evaluator and deterministic harness — source added, execution pending

**Source additions committed to `main`:**

- `ui/command-center/tools/mystic-lottery-evidence-capture/windows-supervisor/WindowsP1A2BrokerIdentityPolicy.cs`
  - Pure evaluator; no Windows API calls, SCM lookup, account-name resolution, environment access, or process-token access.
  - Accepts separate TokenUser SID, configured expected account SID, expected Supervisor service SID, and normalized TokenGroups records.
  - Validates canonical SID syntax, bounds the group collection at 2,048 entries, requires exact TokenUser match, and requires exactly one matching Supervisor service SID entry with ENABLED set and USE_FOR_DENY_ONLY clear.
  - Returns stable failure codes for malformed inputs, TokenUser mismatch, missing/duplicate/disabled/deny-only service group, or acceptance.
- `ui/command-center/tools/mystic-lottery-evidence-capture/windows-supervisor.tests/MysticOS.WindowsSupervisor.IdentityPolicy.Tests.csproj`
  - Minimal .NET 8 executable test harness, outside the production project tree.
  - Links only the evaluator source; it does not add test entrypoints to the production executable.
- `ui/command-center/tools/mystic-lottery-evidence-capture/windows-supervisor.tests/Program.cs`
  - Eleven deterministic positive/negative assertions covering acceptance, wrong account, missing/wrong service group, disabled group, deny-only group, duplicate/conflicting entries, malformed SID input, and null group collection.
  - Uses synthetic SID values only; no M2 account SID is embedded.

**Commits:**

- Evaluator: `721a0148ef64e0019ae317787044c0d6fc4f523e`
- Test project: `e4fc4653ec051becc16eb2b26a2898604d190d06`
- Harness: `d7297e276c773e0a70c43acda4cbcd9797fd171a`

All three paths were fetched back from `main`; source contents match the committed additions.

**Verification not yet performed:** no local .NET execution or Release build result is available in this pass. The harness is source-present, not test-PASS. The evaluator is not yet called by `AuthenticateSupervisorClient()`; no native TokenUser/TokenGroups reader exists yet. No production authentication behavior has changed.

**Required M2 commands:**

```powershell
$ErrorActionPreference = 'Stop'
$root = 'ui/command-center/tools/mystic-lottery-evidence-capture'
dotnet run --project "$root/windows-supervisor.tests/MysticOS.WindowsSupervisor.IdentityPolicy.Tests.csproj" -c Release --no-restore
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
Write-Output 'P1A2_IDENTITY_POLICY_TESTS=PASS'
dotnet build "$root/windows-supervisor/MysticOS.WindowsSupervisor.csproj" -c Release --no-restore
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
Write-Output 'P1A2_SUPERVISOR_RELEASE_BUILD=PASS'
```

Run from the repository root on M2 after restore assets are available. If the test project has no assets file, rerun the same test command without `--no-restore`; this does not modify machine runtime configuration.

**Boundary:** no native token reader, Broker integration, Supervisor startup migration, Worker launch migration, SCM change, service start, account/credential/ACL/pipe/key/Trust/journal/Job Object change, or production runtime action was performed. P1-A2 remains OPEN / NOT PASS / PRODUCTION BLOCKED; RB-01 remains FOUND — REVIEW_REQUIRED.

