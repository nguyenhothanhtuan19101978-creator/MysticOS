# MCK-COUNCIL-AUTONOMOUS-EVIDENCE-ARCHITECTURE-001

Status: ACTIVE ARCHITECTURE CHECKPOINT
Canonical map:
docs/architecture/council-autonomous-evidence-acquisition.md

## NON-NEGOTIABLE TARGET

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
Council determines required evidence
        ↓
Bí Cảnh evidence providers
        ↓
Evidence Bundle
        ↓
Decision Context
        ↓
Assessment

## ARCHITECTURAL RULES

1. Founder role remains DECISION_ONLY.
2. Founder is not the routine evidence provider.
3. Founder approval is required only where governance requires it.
4. No generic EventBus is allowed to become a demand source without a verified semantic lifecycle.
5. No RuntimeHealth/Healing signal is promoted to Council demand without complete demand semantics.
6. No StrategicAwareness signal is promoted to Council demand without complete demand semantics.
7. No AgentPlanning execution object is treated as a production demand source without verified provenance.
8. No fabricated objective/question/checkpoint/resource is permitted.
9. Demand formation must fail closed:
   insufficient semantics → WAIT.
10. The canonical architecture map must be read before continuing this work in a future session.

## CURRENT VERIFIED STATE

Council autonomous work infrastructure exists:
- CouncilWorkIntent
- CouncilWorkIntentQueue
- CouncilAutonomousActivation
- CouncilWorkLoop

Demand formation primitives exist:
- DemandCandidate
- DemandCandidateQualification
- ProductionDemandFormationBoundary

Previous critical gap:

REAL PRODUCTION SIGNAL
        ↓
        ???
        ↓
DemandCandidate

STATUS: RESOLVED.

Verified lifecycle:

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

Production E2E proof:
src/core/council/work/__tests__/ProductionRealityDemandActivation.e2e.production.test.ts

## CURRENT SOURCE CLASSIFICATION

🟢 KEEP / VERIFIED
- CouncilWorkIntent
- CouncilWorkIntentQueue
- CouncilAutonomousActivation
- CouncilWorkLoop
- Evidence acquisition downstream
- Evidence Bundle
- Decision Context
- Council Reality Assessment downstream

🟡 TRACE / UNCERTAIN
- CouncilBicanhRealityInspection
- any alternate production lifecycle feeding Reality Inspection
- alternate signals not yet proven as complete DemandCandidate sources

⚫ DO NOT CONNECT
- generic WorldEventBus
- generic MysticEventBus
- RuntimeHealthMonitor
- RuntimeHealing loop
- Agent Planning execution adapter
- incomplete StrategicAwareness signal
- orphan ReflectionContinuation path

🟣 GOVERNANCE
- Founder approval boundaries
- credential/authentication boundaries
- governance-required decisions

## NEXT WORK

Do not broaden the search.

Next task:

TRACE ONE REAL PRODUCTION SIGNAL
        ↓
prove its lifecycle
        ↓
prove its provenance
        ↓
prove it contains enough semantics
        ↓
form DemandCandidate
        ↓
test RED → GREEN
        ↓
verify production path
        ↓
record result in canonical map/checkpoint

## WORK DISCIPLINE

BUILD ONE
TRACE ONE
VERIFY ONE
RECORD ONE

Do not create speculative adapters.
Do not connect systems merely because their names look compatible.
Do not remove existing code merely because it is not yet connected.
Mark uncertain/orphan paths first; deprecate only after evidence.

## SESSION RECOVERY

At the beginning of the next session:

1. Read:
   docs/architecture/council-autonomous-evidence-acquisition.md

2. Read:
   evidence/checkpoints/MCK-COUNCIL-AUTONOMOUS-EVIDENCE-ARCHITECTURE-001.md

3. Inspect:
   git status --short

4. Continue from:
   REAL PRODUCTION SIGNAL → DemandCandidate

5. Do not restart architectural discovery from zero.
