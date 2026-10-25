# MysticOS — Council Autonomous Evidence Acquisition

# ARCHITECTURE MAP / SOURCE OF TRUTH

Architecture ID:
MCK-COUNCIL-AUTONOMOUS-EVIDENCE-ARCHITECTURE-001

Status:
ACTIVE ARCHITECTURE MAP

Target:
Council Autonomous Evidence Acquisition

Founder Role:
DECISION_ONLY

Operating Mode:
AUTOMATION_FIRST

---

## 1. NON-NEGOTIABLE TARGET

REAL PRODUCTION SIGNAL
↓
DEMAND FORMATION
↓
DemandCandidate
↓
Qualification
├── WAIT
└── FORM
↓
CouncilWorkIntent
↓
CouncilWorkIntentQueue
↓
CouncilAutonomousActivation
↓
CouncilWorkLoop
↓
REALITY INSPECTION
↓
BÍ CẢNH
├── Browser Reality
├── Runtime
└── File / Code
↓
Evidence Bundle
↓
Evidence Authority
↓
Decision Context
↓
Assessment

---

## 2. STATUS LEGEND

🟢 KEEP / VERIFIED
Existing architecture is valid and proven. Preserve.

🔵 BUILD NEXT
Required missing capability. Develop.

🟡 TRACE / UNCERTAIN
Production semantics or caller not yet proven. Investigate only.

🔴 DEPRECATE / REMOVE
Does not belong to the target architecture. Do not extend.

⚫ DO NOT CONNECT
Component may remain useful, but must not be connected directly
to Council Demand Formation.

🟣 GOVERNANCE
Founder/governance boundary. Must not become routine automation dependency.

---

## 3. CURRENT ARCHITECTURE STATUS

| Component                         | Status      | Action                 |
| --------------------------------- | ----------- | ---------------------- |
| DemandCandidate                   | 🟢 VERIFIED | KEEP                   |
| DemandCandidateQualification      | 🟢 VERIFIED | KEEP                   |
| ProductionDemandFormationBoundary | 🟢 VERIFIED | KEEP                   |
| CouncilWorkIntent                 | 🟢 VERIFIED | KEEP                   |
| CouncilWorkIntentQueue            | 🟢 VERIFIED | KEEP                   |
| CouncilAutonomousActivation       | 🟢 VERIFIED | KEEP                   |
| CouncilWorkLoop                   | 🟢 VERIFIED | KEEP                   |
| Reality Inspection                | 🟡 TRACE    | Trace production chain |
| Bí Cảnh Providers                 | 🟢 VERIFIED | KEEP                   |
| Evidence Bundle                   | 🟢 VERIFIED | KEEP                   |
| Evidence Authority                | 🟢 VERIFIED | KEEP                   |
| Decision Context                  | 🟢 VERIFIED | KEEP                   |
| Real Production Demand Source     | 🟢 VERIFIED | KEEP                   |
| Post-boot activation trigger      | 🟢 VERIFIED | KEEP                   |
| Dedup / storm protection          | 🔵 REQUIRED | BUILD AFTER SOURCE     |
| End-to-end autonomous demand test | 🟢 VERIFIED | KEEP / MAINTAIN        |

---

## 4. VERIFIED PRODUCTION SIGNAL LIFECYCLE

The previously unresolved upstream edge is now proven:

ProductionStrategicSignalRuntime
↓
StrategicProductionObjectiveSource
↓
StrategicAwarenessSurfaceProvider
↓
StrategicAwarenessDemandProducer
↓
DemandCandidate
↓
ProductionDemandFormationBoundary
↓
CouncilWorkIntent
↓
CouncilWorkIntentQueue

ProductionDemandFormationBoundary qualifies the candidate and
fails closed when demand semantics are insufficient.

Production proof:

src/core/council/work/**tests**/ProductionRealityDemandActivation.e2e.production.test.ts

The production E2E proves that a published production strategic signal
becomes a Council work intent, activates autonomous Council Work,
acquires real evidence, verifies evidence authority, and produces
Decision Context.

Therefore the primary upstream gap is RESOLVED.

Do not create another demand source merely because an alternate
production-like signal exists.

---

## 5. REALITY INSPECTION TRACE

Relevant implementation:

src/core/bicanh/consultation/reality/
CouncilBicanhRealityInspectionInvocation.ts

Known behavior:

- accepts targetUrl/headless options;
- enforces EVIDENCE_READ;
- invokes LiveBrowserRealityProofArtifactProducer;
- converts browser proof into ScreenRealityObservation;
- produces issues[] when reality proof checks fail;
- returns RealityInspectionReport.

Known issue signals include:

- REAL_SCREENSHOT_NOT_PRESENT
- BROWSER_REALITY_NOT_REACHABLE
- REAL_VIEWPORT_INVALID
- PNG_SIGNATURE_INVALID
- EVIDENCE_NOT_ACCEPTED

Current classification:

🟡 TRACE

Reason:

The invocation is production-registered and callable, but this does
NOT yet prove that its issue output is a REAL PRODUCTION SIGNAL for
Council Demand Formation.

Required next evidence:

1. Identify production caller.
2. Identify production consumer.
3. Identify lifecycle of observation.issues.
4. Determine whether issue semantics can form DemandCandidate.
5. Verify provenance and evidence path.
6. Verify objective/question/checkpoint can be derived without fabrication.

Until then:

DO NOT CONNECT RealityInspection → CouncilWorkIntent.

---

## 6. REALITY ASSESSMENT

Component:

CouncilBicanhRealityAssessmentInvocation

Current classification:

🟢 KEEP / DOWNSTREAM

Reason:

It consumes evidence bundle and reality inspection information and
produces assessment.

It is downstream decision/evidence processing.

Do not turn assessment into a demand source merely because it contains
finding/recommendation/diagnostic information.

---

## 7. STRATEGIC AWARENESS

Current classification:

⚫ DO NOT CONNECT

Reason:

Strategic Awareness currently exposes awareness/projection semantics,
but there is no verified complete demand contract containing:

- issue
- target
- provenance
- evidencePath
- objective
- question
- checkpoint

It may later receive a dedicated source adapter only if a real
production signal satisfies the demand semantics.

---

## 8. RUNTIME HEALTH

Current classification:

⚫ DO NOT CONNECT

Reason:

RuntimeHealthMonitor is pull-based observation and is not currently
a verified Council demand lifecycle.

Forbidden shortcut:

RuntimeHealthMonitor
↓
CouncilWorkIntentQueue

No polling-to-demand bridge without a semantic production boundary.

---

## 9. RUNTIME HEALING

Current classification:

⚫ DO NOT CONNECT

Reason:

Runtime healing is a separate operational autonomy domain.

Do not reinterpret every healing event as Council evidence demand.

---

## 10. CONTINUATION / REFLECTION

Components:

- ContinuationSignal
- ContinuationPlan
- AutonomousContinuationPlanner
- ReflectionContinuationBridge

Current classification:

⚫ DO NOT CONNECT / ORPHAN REVIEW

Reason:

No verified production caller currently establishes this chain as a
live Council demand source.

Current continuation semantics also include governance approval.

Do not convert this into routine Council activation.

---

## 11. AGENT PLANNING

Current classification:

⚫ DO NOT CONNECT

Reason:

Planning creates goals/plans/strategies.

Planning is not automatically Council demand.

Forbidden shortcut:

PlanningGoal
↓
CouncilWorkIntent

A dedicated semantic demand boundary would be required.

---

## 12. GENERIC EVENT BUS

WorldEventBus:

⚫ DO NOT CONNECT DIRECTLY

Reason:

payload is generic/unknown transport data.

MysticEventBus:

⚫ DO NOT CONNECT DIRECTLY

Reason:

Generic event transport is not itself semantic demand formation.

Forbidden shortcut:

Generic Event
↓
CouncilWorkIntentQueue

Only an explicit semantic adapter may cross this boundary.

---

## 13. DEMAND FORMATION

DemandCandidate:

🟢 VERIFIED

Required:

- issue
- target
- provenance
- evidencePath
- objective
- question
- checkpoint

Qualification:

🟢 VERIFIED

Rule:

complete semantics → FORM
missing semantics → WAIT

ProductionDemandFormationBoundary:

🟢 VERIFIED / 🔵 INCOMPLETE

Existing capability:

DemandCandidate
↓
Qualification
↓
CouncilWorkIntent
↓
Publisher

Missing:

REAL PRODUCTION SIGNAL
↓
Production Source Adapter
↓
DemandCandidate

---

## 14. COUNCIL WORK

CouncilWorkIntent:

🟢 VERIFIED

CouncilWorkIntentQueue:

🟢 VERIFIED

Invariant:

No explicitly published intent = no autonomous work.

CouncilAutonomousActivation:

🟢 VERIFIED

Security boundary includes:

- authenticated founder/session context;
- EVIDENCE_READ;
- fail-closed behavior.

Founder remains DECISION_ONLY.

CouncilWorkLoop:

🟢 VERIFIED

Demand formation must remain upstream.

Evidence acquisition must remain Council/Bí Cảnh-owned.

---

## 15. DEVELOPMENT ORDER

### Phase 1 — CURRENT

🔵 TRACE

Identify one real production signal.

Do not write more demand-forming production code.

### Phase 2

🔵 BUILD

Implement exactly one production source adapter.

REAL SIGNAL
↓
DemandCandidate

### Phase 3

🟢 EXISTING

Qualification:

DemandCandidate
↓
WAIT / FORM

### Phase 4

🟢 EXISTING

CouncilWorkIntent
↓
Queue
↓
Autonomous Activation
↓
CouncilWorkLoop

### Phase 5 — VERIFIED

🟢 POST-BOOT ACTIVATION TRIGGER

BootSequence already starts:

strategicAwarenessDemandProducer
↓
productionCouncilObjectiveActivation
↓
councilAutonomousWorkRuntime

CouncilAutonomousWorkRuntime subscribes to the CouncilWorkIntentQueue
and also drains intents that were published before runtime startup.

No additional BootSequence wiring is required.

Status:

🟢 VERIFIED

### Phase 6

🔵 REQUIRED

Deduplication / cooldown / bounded publication.

Prevent demand storms.

### Phase 7 — BUILD NEXT

🔵 REQUIRED

Post-boot end-to-end autonomous integration proof:

GenesisActivation()
→ REAL PRODUCTION SIGNAL
→ DemandCandidate
→ CouncilWorkIntent
→ CouncilWorkIntentQueue
→ CouncilAutonomousWorkRuntime
→ CouncilAutonomousActivation
→ CouncilWorkLoop
→ Reality
→ Bí Cảnh
→ Evidence Bundle
→ Evidence Authority
→ Decision Context
→ Assessment

The existing ProductionRealityDemandActivation E2E proves the
production demand/evidence lifecycle, but it manually starts
runtime components and manually invokes activation.

It therefore does not replace the required post-boot proof.
Completed:

TRACE REAL PRODUCTION SIGNAL → DemandCandidate

Verified:

ProductionStrategicSignalRuntime
→ StrategicProductionObjectiveSource
→ StrategicAwarenessSurfaceProvider
→ StrategicAwarenessDemandProducer
→ DemandCandidate
→ ProductionDemandFormationBoundary
→ CouncilWorkIntent
→ CouncilWorkIntentQueue
→ CouncilAutonomousActivation
→ CouncilWorkLoop
→ Reality Inspection
→ Bí Cảnh Evidence Providers
→ Evidence Bundle
→ Evidence Authority
→ Decision Context
→ Assessment

Boot wiring:

BootSequence
→ StrategicAwarenessDemandProducer
→ ProductionCouncilObjectiveActivation
→ CouncilAutonomousWorkRuntime

Current classification:

🟢 VERIFIED

Current gap:

POST-BOOT END-TO-END AUTONOMOUS CONSUMPTION PROOF

Next action:

Build one real GenesisActivation integration proof.

Do not connect Reality Inspection issue output to Council Demand Formation
without a separate verified production lifecycle, provenance, semantics,
and end-to-end proof.
