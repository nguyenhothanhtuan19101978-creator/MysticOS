# Council / Bí Cảnh Technical Map v0.1

> **Status:** Delivery map — temporary
> **Scope:** Council autonomous evidence → Reality assessment → Decision Context → Work continuation
> **Rule:** This is a navigation map, not the complete MysticOS architecture.

---

## 1. Current Mission

The current delivery objective is:

```text
Council determines needed evidence
        ↓
Council queries Bí Cảnh through Consultation Channel
        ↓
Bí Cảnh returns real evidence
        ↓
Council builds Evidence Decision Context
        ↓
Council assesses Reality
        ↓
Council decides whether work is complete
        ↓
If incomplete: Council creates continuation work
        ↓
Council continues autonomously
```

The user must not need to manually invoke `GET_*` operations or provide evidence.

---

# 2. Primary Production Flow

```text
COUNCIL_WORK
    │
    ▼
GET_BICANH_COUNCIL_WORK
    │
    ▼
Council Work / Daily Work
    │
    ▼
Autonomous Evidence Acquisition
    │
    ▼
GET_EVIDENCE_BUNDLE
    │
    ├───────────────┬────────────────┐
    ▼               ▼                ▼
GET_CONTENT    GET_RUNTIME      GET_MANIFEST
                    │
                    ▼
        BrowserEvidenceRuntimeSource
                    │
                    ▼
              Reality / DOM
    │
    └───────────────┬────────────────┘
                    ▼
              Evidence Bundle
                    │
                    ▼
             Reality Assessment
                    │
                    ▼
        Evidence Decision Context
                    │
                    ▼
            Authority Evaluation
                    │
                    ▼
        Council Daily Work Interpretation
                    │
          ┌─────────┴─────────┐
          ▼                   ▼
      COMPLETED           nextWork
                              │
                              ▼
                 Continuation Executor
                              │
                              ▼
                       Council Work Loop
```

---

# 3. Boundary Map

## B1 — Command Boundary

### Entry

```text
COUNCIL_WORK
```

### Production boundary

```text
GET_BICANH_COUNCIL_WORK
```

### Responsibility

Accept a Council work request and execute the real production Council/Bí Cảnh path.

### Do not do here

- manually inject evidence
- bypass Consultation Channel
- bypass SecurityEnforcementChain
- decide Reality from UI assumptions
- directly fabricate completion

---

# 4. B2 — Council Work / Daily Work

Primary conceptual layer:

```text
Council Work
    ↓
Daily Work interpretation
    ↓
Evidence requirements
```

Responsibilities:

- understand current work
- determine what evidence is needed
- invoke autonomous evidence acquisition
- consume evidence
- interpret the result
- determine completion or continuation

The Council should remain the decision-making layer.

---

# 5. B3 — Consultation Channel

```text
Council
   │
   ▼
Consultation Channel
   │
   ▼
Bí Cảnh
```

Responsibilities:

- transport Council evidence requests
- preserve request identity/context
- enforce the intended Council → Bí Cảnh boundary

The Council should not directly reach into Bí Cảnh implementation internals.

---

# 6. B4 — Autonomous Evidence Acquisition

Canonical conceptual flow:

```text
Council
   ↓
Autonomous Evidence Acquisition
   ↓
Evidence Bundle
```

The important invariant is:

> Evidence acquisition is initiated by Council work itself.

The user should not have to manually perform:

```text
GET_CONTENT
GET_RUNTIME
GET_MANIFEST
```

for Council to make progress.

---

# 7. B5 — Evidence Bundle

The evidence bundle combines the evidence required for Council reasoning.

Conceptually:

```text
Evidence Bundle
├── content
├── runtime
├── manifest
├── fileEvidence
└── provenance / authority
```

The bundle is the input to downstream Reality and Decision Context logic.

---

# 8. B6 — Runtime Evidence

Runtime evidence has a distinct producer:

```text
CouncilBicanhEvidenceRuntimeInvocation
              │
              ▼
          QueryBus
              │
              ▼
        GET_RUNTIME
              │
              ▼
BrowserEvidenceRuntimeSource
              │
              ▼
       Current DOM / Runtime
```

### Important source of truth

`BrowserEvidenceRuntimeSource` observes the current runtime.

It does not infer Reality from Council state.

The key rendering signal is:

```text
hasRenderableSurface
```

The current implementation considers a runtime renderable when the DOM contains an accepted surface such as:

```text
canvas
svg
img
video
main
[role='main']
[data-mystic-reality]
[data-mystic-reality-surface]
[data-reality-surface]
[data-reality-3d-surface]
```

Therefore:

```text
runtime.online = true
```

does **not** automatically mean:

```text
Reality = OBSERVED
```

Rendering evidence is independently required.

---

# 9. B7 — Reality Assessment

Current state machine:

```text
                 Evidence unavailable
                         │
                         ▼
                    UNAVAILABLE
                         │
                 Evidence exists
                         ▼
                      PARTIAL
                         │
          rendering + online + no errors
                         │
                         ▼
                     OBSERVED
```

## UNAVAILABLE

No usable evidence.

Expected:

```text
assessment = UNAVAILABLE
severity = CRITICAL
decisionReady = false
```

## PARTIAL

Evidence exists, but Reality is incomplete.

Typical condition:

```text
content available
OR
runtime available

but not:

rendering + online + no errors
```

Expected:

```text
assessment = PARTIAL
severity = WARNING
decisionReady = false
```

## OBSERVED

Reality evidence satisfies the required observation gates.

Expected:

```text
assessment = OBSERVED
severity = INFO
decisionReady = true
```

### Critical rule

Do not change `PARTIAL` into `OBSERVED` merely to make a test pass.

If the runtime does not expose a renderable surface, `PARTIAL` is the correct result.

---

# 10. B8 — Evidence Finding Consumer

Canonical responsibility:

```text
Evidence Bundle
      ↓
CouncilBicanhEvidenceFindingConsumer
      ↓
Reality assessment
      ↓
Finding / recommendation
```

Current conceptual rule:

```text
contentAvailable
runtimeAvailable
manifestComplete
rendering
online
health.errors.length === 0
```

All required conditions must be satisfied for:

```text
OBSERVED
```

Otherwise:

```text
PARTIAL
```

when evidence exists.

This component consumes evidence.

It should not manufacture evidence.

---

# 11. B9 — Evidence Decision Context

Flow:

```text
Evidence
   ↓
Decision Context
   ↓
Council reasoning
```

Decision Context should preserve:

- evidence
- evidence provenance
- Reality assessment
- severity
- decision readiness
- runtime diagnostics
- relevant findings

Important invariant:

> `decisionReady` is a consequence of evidence/Reality state; it is not a substitute for evidence.

---

# 12. B10 — Authority

Evidence authority is evaluated separately from merely having evidence.

Conceptually:

```text
Evidence
   ↓
Provenance
   ↓
Authority
   ↓
Authoritative / non-authoritative
```

Current successful production evidence may produce:

```text
authority = AUTHORITATIVE
authoritative = true
complete = true
available = true
```

Do not collapse:

```text
authority
```

into:

```text
Reality assessment
```

They answer different questions.

---

# 13. B11 — Daily Work Interpretation

Flow:

```text
Reality Assessment
        ↓
CouncilDailyWorkInterpretation
        ↓
Work decision
```

For:

```text
OBSERVED
```

Council can reach completion when all required work conditions are satisfied.

For:

```text
PARTIAL
```

the canonical behavior is continuation/inspection work.

Conceptually:

```text
PARTIAL
   ↓
INSPECT-REALITY
   ↓
Continuation Work
```

The interpreter should not silently acquire arbitrary evidence outside the established evidence flow.

---

# 14. B12 — Continuation

When work is incomplete:

```text
Council Work
    ↓
nextWork
    ↓
Continuation Executor
    ↓
next Council work
```

Example:

```text
workId:
MCK-COUNCIL-COMMAND-001/inspect-reality
```

The continuation represents the Council's next autonomous work step.

It is not a user instruction.

---

# 15. B13 — Council Work Loop

High-level orchestration:

```text
CouncilWorkLoop
      ↓
Council Work
      ↓
Evidence
      ↓
Decision Context
      ↓
Interpretation
      ↓
Completion OR nextWork
      ↓
Continuation Executor
      ↓
CouncilWorkLoop
```

The loop must preserve the same security/request context across every production boundary.

---

# 16. SecurityContext — Cross-Cutting Boundary

Security is not a separate stage.

It travels through the complete request:

```text
Council Request
      │
      ▼
securityContext
      │
      ▼
Consultation
      │
      ▼
Evidence Invocation
      │
      ▼
QueryBus
      │
      ▼
Production Handler
      │
      ▼
SecurityEnforcementChain
      │
      ▼
Evidence Source
```

### Required invariant

Every request-scoped production operation that requires security must receive:

```text
SecurityContext
```

Do not solve missing context by weakening or bypassing enforcement.

---

# 17. Canonical Security Authority

The authoritative security gate is:

```text
SecurityEnforcementChain
```

Typical evidence capability:

```text
EVIDENCE_READ
```

Example production boundary:

```text
GET_RUNTIME
      ↓
SecurityEnforcementChain.enforce(...)
      ↓
allowed / denied
```

The production handler must not silently fall back to an invented/default security context.

---

# 18. Production vs Test Harness

This distinction is critical.

## Production code

Observes actual runtime state.

Example:

```text
BrowserEvidenceRuntimeSource
```

## Test harness

Must construct a runtime that represents the Reality state being tested.

For an `OBSERVED` production test, the DOM fixture may need:

```html
<main data-mystic-reality="true">
  <div>Reality Surface</div>
</main>
```

This is a **test fixture**, not a production workaround.

Therefore:

```text
Test fails because no renderable DOM exists
```

does not imply:

```text
Production runtime logic is wrong
```

First inspect the test's Reality fixture.

---

# 19. Canonical Test Layers

Tests should be classified before modification.

## Production integration

Proves:

```text
real command
→ real Council work
→ real evidence
→ real Reality assessment
→ real completion/continuation
```

## Runtime evidence tests

Prove:

```text
GET_RUNTIME
→ BrowserEvidenceRuntimeSource
→ runtime snapshot
```

## Decision Context tests

Prove:

```text
Evidence
→ Decision Context
→ provenance/readiness
```

## Work interpretation tests

Prove:

```text
assessment
→ work decision
→ nextWork/completion
```

## Loop tests

Prove orchestration and iteration behavior.

A unit test may require explicit fixtures that a production command obtains naturally.

---

# 20. Failure Navigation Rules

When a test fails, do **not** immediately grep the repository.

Use:

```text
Failure
  ↓
Identify boundary
  ↓
Identify canonical producer
  ↓
Identify canonical consumer
  ↓
Check boundary contract
  ↓
Check nearest test
  ↓
Minimal patch
```

---

# 21. Failure Classification

## Security context missing

Navigate:

```text
Caller
 ↓
Invocation
 ↓
QueryBus
 ↓
Production Handler
 ↓
SecurityEnforcementChain
```

Question:

> At which boundary was `SecurityContext` dropped?

Do not weaken security.

---

## Reality = PARTIAL

Navigate:

```text
FindingConsumer
 ↓
Evidence Bundle
 ↓
runtime.rendering
 ↓
BrowserEvidenceRuntimeSource
 ↓
hasRenderableSurface()
 ↓
DOM / Reality fixture
```

Question:

> Is the runtime actually rendering a recognized Reality surface?

Do not force `OBSERVED`.

---

## Authority incorrect

Navigate:

```text
Evidence
 ↓
Provenance
 ↓
Authority evaluation
```

Question:

> Is the evidence source actually authoritative?

Do not infer authority from availability alone.

---

## Completion incorrect

Navigate:

```text
Daily Work Interpretation
 ↓
Decision Context
 ↓
Reality Assessment
 ↓
nextWork / completion
```

Question:

> Is completion being decided from the canonical Decision Context?

---

## Missing import in archive/spatial tests

Classify separately:

```text
Archive / Spatial / unrelated integration debt
```

Do not mix unrelated repository health problems into the current Council/Bí Cảnh delivery unless they block the production path.

---

# 22. Current Delivery Target

The target state is:

```text
COUNCIL_WORK
    ↓
Autonomous Evidence Acquisition
    ↓
Real Evidence
    ↓
Decision Context
    ↓
OBSERVED
    ↓
decisionReady = true
    ↓
No nextWork
    ↓
COMPLETED
```

The production test should prove this entire path.

---

# 23. Current Debugging Target

If production currently produces:

```text
authority = AUTHORITATIVE
evidenceAvailable = true
reality = PARTIAL
decisionReady = false
nextWork = INSPECT-REALITY
status = BLOCKED
```

then the primary investigation path is:

```text
PARTIAL
 ↓
runtime.rendering
 ↓
hasRenderableSurface
 ↓
DOM
```

not:

```text
Council
 ↓
Decision Context
 ↓
Security
```

unless evidence shows those boundaries are actually failing.

---

# 24. Scope Guard

For the current delivery sprint, do not expand into:

```text
UI redesign
execution framework expansion
spatial architecture
archive cleanup
unrelated missing modules
complete MysticOS architecture
```

unless the production Council/Bí Cảnh path is demonstrably blocked by them.

---

# 25. Definition of Done

Current Council/Bí Cảnh milestone is complete when production evidence proves:

```text
[✓] Council initiates work autonomously
[✓] Evidence acquisition is autonomous
[✓] Consultation Channel is used
[✓] Real evidence is returned
[✓] Evidence enters Decision Context
[✓] Authority is preserved
[✓] Runtime Reality is actually observed
[✓] Reality assessment = OBSERVED
[✓] decisionReady = true
[✓] nextWork = []
[✓] status = COMPLETED
[✓] SecurityContext survives all production boundaries
[✓] Build passes
[✓] Council regression passes
[✓] Production integration passes
[✓] checkpoint committed
[✓] pushed
```

---

# 26. Map Maintenance Rule

This v0.1 map is intentionally incomplete.

During the current sprint:

> Update this map only when a discovered boundary materially changes how the current Council/Bí Cảnh production path is understood.

Do not turn map maintenance into a second development project.

After the current objective is complete:

```text
DELIVERY COMPLETE
       ↓
Architecture audit
       ↓
Complete Technical Map
       ↓
Canonical source inventory
       ↓
Dependency graph
       ↓
Boundary contracts
       ↓
Test matrix
       ↓
Security topology
       ↓
Execution / UI / Spatial maps
```

That is the future **complete MysticOS Technical Map**.

## Security / Authentication Boundary — Verified 2026-09-04

### Current production state

The Council Work production path requires a request-scoped `SecurityContext`, and the evidence path propagates that context through the Consultation Channel and evidence retrieval/runtime boundaries.

However, the production application currently has **no verified authentication-to-SecurityContext activation path**.

Verified findings:

- `AuthenticationService.authenticate()` only dispatches to a registered `AuthenticationProvider` and returns `AuthenticationResult`.
- `ZaloAuthenticationProvider` currently never authenticates successfully. With a credential it returns:

  - `authenticated: false`
  - `identityId: null`
  - reason: `"Zalo authentication provider boundary is ready"`

- `FounderMFA` can produce an `MFASession`, but there is currently no production caller.
- `FounderEmergencyAuth` can produce an `EmergencyAuthToken`, but this is not connected to `SecurityContext`.
- `FounderSovereignAccess.authenticate()` returns only a boolean and is not connected to `SecurityContext`.
- `AuthenticationSecurityContextBridge.apply()` exists but has no production caller.
- `AuthenticationSessionBinding.bind()` exists but has no production caller.
- `bootstrapFounderSecurityContext()` exists and calls `securityContextManager.setContext()`, but has no production caller.
- `SecurityContextManager.setContext()` therefore has no verified production activation path.
- `AuthorizationService` requires a `VALID` context, `AUTHENTICATED` authentication, `ACTIVE` session, and the required capability before authorization succeeds.
- `FounderEmergencyBridge` connects `FounderAuthority` to emergency command authorization only. It does **not** activate or mutate the request-scoped `SecurityContext`.

### Architectural consequence

The Council autonomous evidence loop must **not** manufacture or bypass security state.

Do not set `SecurityContext.status`, authentication state, session state, or capabilities directly inside Council Work merely to make evidence acquisition succeed.

The missing boundary is:

```text
Founder / Authentication Authority
        ↓
AuthenticationResult / verified authority
        ↓
AuthenticationSecurityContextBridge
        ↓
AuthenticationSessionBinding
        ↓
SecurityContextManager
        ↓
VALID + AUTHENTICATED + ACTIVE + authorized capabilities
        ↓
Council Work request-scoped SecurityContext
        ↓
Consultation Channel
        ↓
Evidence acquisition
        ↓
Decision Context
        ↓
Work continuation
```

### Verified non-goals

The following are **not** currently considered autonomous Council triggers:

- `AutonomousLoop`
- generic `Scheduler`
- `RuntimeScheduler` / `UpdateLoop`
- `RuntimeAutonomousOperationController`
- `RuntimeAutonomousOperationLoop`

The inspected implementations do not provide a verified production trigger for `COUNCIL_WORK`.

### Current implementation priority

Before extending the Council autonomous trigger, close the production authentication → SecurityContext activation boundary using the existing security abstractions.

The existing Council request-scoped security propagation should remain authoritative and must not be weakened.

### Evidence status

Verified from production source inspection on 2026-09-04:

- Council Work requires request-scoped `SecurityContext`.
- Continuation executor preserves the request-scoped context.
- Evidence/runtime paths enforce security boundaries.
- Production authentication activation is currently absent.
- ZALO authentication is a non-authenticating provider boundary.
- Founder authentication mechanisms are currently disconnected from the SecurityContext lifecycle.

---

## MCK � Founder Authentication Activation Boundary

### Current Build State

The Council/Bi Canh autonomous evidence work path is production-proven through:

```text
COUNCIL_WORK
  -> GET_BICANH_COUNCIL_WORK
  -> Council Daily Work
  -> Autonomous Evidence Acquisition
  -> GET_EVIDENCE_BUNDLE
      -> GET_CONTENT
      -> GET_RUNTIME
      -> GET_MANIFEST
  -> Reality Assessment
  -> Evidence Decision Context
  -> Authority Evaluation
  -> Daily Work Interpretation
  -> Continuation Executor
  -> Council Work Loop
```

Request-scoped SecurityContext is propagated through the Council/Bi Canh evidence path.

### Security Activation Finding

Founder authentication is NOT currently activated in production.

Existing components: FounderIdentityBootstrap, FounderMFA, FounderCredential, AuthenticationService, AuthenticationSecurityContextBridge, AuthenticationSessionBinding, SessionManager, SecurityContextManager, SecurityContextValidator, FounderSecurityVault, SecretIsolationService.

Production activation chain is incomplete:

```text
Founder Credential Provisioning
        X
        |
    FounderMFA
        X
        |
 AuthenticationResult
        X
        |
AuthenticationSecurityContextBridge
        X
        |
AuthenticationSessionBinding
        X
        |
SecurityContextManager
        |
VALID + AUTHENTICATED + ACTIVE
```

No production credential provisioning or production FounderMFA activation has been established.

### Vault Boundary Finding

FounderSecurityVault protects Founder authority / Genesis state and provides vault access auditing.

It does NOT implement FounderCredential provisioning.

SecretIsolationService requires an already valid SecurityContext for secret store/read operations.

Therefore it cannot serve as the initial authentication root-of-trust without creating a bootstrap cycle.

### Cryptographic Finding

SecretEncryptionService currently uses Base64 encoding. Base64 is encoding, not cryptographic encryption.

FounderMFA currently generates session tokens from founderId and timestamp. This is not sufficient as a production-grade authentication token.

### Required Security Boundary

```text
Founder Credential Provisioning
        |
        v
Credential Verification
        |
        v
FounderMFA
        |
        v
AuthenticationResult
        |
        +--> AuthenticationSecurityContextBridge
        |
        +--> AuthenticationSessionBinding
                    |
                    v
          SecurityContextManager
                    |
                    v
       VALID / AUTHENTICATED / ACTIVE
                    |
                    v
              Council Work
                    |
                    v
          Bi Canh Consultation
                    |
                    v
          Evidence Decision Context
                    |
                    v
          Autonomous Work Continuation
```

### Security Invariant

Council Work MUST NOT manufacture or promote authentication state.

The authoritative security state must originate from the authentication boundary and flow into Council as request-scoped SecurityContext.

### Current Capability Status

| Capability                                          | Status  |
| --------------------------------------------------- | ------- |
| Council autonomous evidence acquisition             | PROVEN  |
| Evidence -> Decision Context                        | PROVEN  |
| Council continuation loop                           | PROVEN  |
| Request-scoped SecurityContext propagation          | PROVEN  |
| Founder identity bootstrap                          | EXISTS  |
| Founder MFA implementation                          | EXISTS  |
| Founder MFA production activation                   | MISSING |
| Founder credential provisioning                     | MISSING |
| Authentication -> SecurityContext bridge activation | MISSING |
| Production-grade secret encryption                  | MISSING |
| Production-grade session/token boundary             | MISSING |

### Implementation Rule

The next security milestone is: MCK � Founder Authentication Activation.

This milestone MUST be implemented independently of Council Work.

Do not modify the Council evidence/work path merely to make authentication tests pass.

---
