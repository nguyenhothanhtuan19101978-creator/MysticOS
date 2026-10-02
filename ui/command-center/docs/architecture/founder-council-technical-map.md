FOUNDER COUNCIL TECHNICAL MAP

1. PRODUCTION SIGNAL

   RuntimeAutonomousCivilizationDirector
      ↓
   ProductionStrategicSignalRuntime
      ↓
   StrategicProductionObjectiveSource
      ↓
   StrategicAwarenessSurfaceProvider
      ↓
   StrategicAwarenessDemandProducer

2. DEMAND FORMATION

   DemandCandidate
      ↓
   DemandCandidateQualification
      ↓
   ProductionDemandFormationBoundary
      ↓
   CouncilWorkIntent
      ↓
   CouncilWorkIntentQueue

   Invariant:
   - Queue is passive.
   - Demand formation does not execute Council Work directly.

3. AUTONOMOUS ACTIVATION

   CouncilAutonomousWorkRuntime
      ↓
   CouncilAutonomousActivation
      ↓
   CouncilWorkLoop
      ↓
   CouncilDailyWorkInvocation
      ↓
   CouncilBicanhAutonomousEvidenceWorkInvocation

   Security gate:
   - authentication = AUTHENTICATED
   - session = ACTIVE
   - capability = EVIDENCE_READ
   - security context = VALID

4. REALITY / BÍ CẢNH

   CouncilBicanhRealityInspectionInvocation
      ↓
   RealityInspectionReport

   CouncilBicanhEvidence...
      ↓
   Evidence Acquisition
      ↓
   Evidence Bundle

   Invariant:
   - Reality Inspection and Evidence Authority are separate boundaries.
   - Inspection success does not imply decision readiness.

5. AUTONOMOUS EVIDENCE ACQUISITION

   CouncilAutonomousEvidenceAcquisition
      ↓
   CouncilEvidenceRequestInvocation
      ↓
   CouncilAutonomousEvidenceSupply
      ↓
   CouncilBicanhEvidenceBundleInvocation

   Evidence Bundle components:

      ┌───────────────────────┐
      │ GET_CONTENT           │
      ├───────────────────────┤
      │ GET_RUNTIME           │
      ├───────────────────────┤
      │ GET_FILE_EVIDENCE     │ ← REQUIRED
      └───────────────────────┘
                 ↓
        CouncilEvidenceBundle

   Invariant:
   - GET_FILE_EVIDENCE is mandatory for an authoritative complete bundle.
   - Missing file evidence causes evidence acquisition to fail closed.
   - Browser-relative evidence resources resolve against the active E2E
     browser origin (http://localhost:5173/).

6. EVIDENCE AUTHORITY

   Evidence Bundle
      ↓
   CouncilEvidenceAuthorityEvaluator
      ↓
   AUTHORITATIVE / NOT AUTHORITATIVE
      ↓
   Canonical Council Decision Context

   Authority requires:
   - bundle available
   - content evidence available
   - runtime evidence available
   - file evidence available
   - manifest complete

   Invariant:
   - Evidence Authority is fail-closed.
   - An incomplete bundle cannot become autonomous decision evidence.

7. COUNCIL DECISION PIPELINE

   Canonical Council Decision Context
      ↓
   Assessment
      ↓
   Decision Context
      ↓
   Founder Decision

   Founder role:
   - DECISION_ONLY
   - Founder evidence is not the autonomous evidence source.
   - Autonomous Council Work consumes authoritative evidence produced
     through the canonical evidence pipeline.

8. LEARNING CONTINUITY

   Council Learning Review
      ↓
   Learning Extraction
      ↓
   Learning Proposal
      ↓
   Founder Approval
      ↓
   ApprovedLearningConsumer
      ↓
   CouncilAutonomousActivation
      ↓
   Canonical Council Work Pipeline

   Invariant:
   - Approved learning re-enters the canonical Council Work pipeline.
   - Founder approval authorizes learning; it does not replace evidence
     acquisition.

9. RECOMMENDATION

   Canonical Council Decision Context
      ↓
   RecommendationEvidenceConnector
      ↓
   RecommendationRunner
      ↓
   Recommendation CLI

   Invariant:
   - Recommendation requires canonical Council Decision Context.
   - Recommendation does not bypass evidence authority.

10. BOOT

   GenesisActivation
      ├── StrategicAwarenessDemandProducer.start()
      ├── ProductionCouncilObjectiveActivation.start()
      └── CouncilAutonomousWorkRuntime.start()

   Founder authentication may establish the trusted security context
   required by autonomous activation.

11. VERIFIED / NOT PROVEN

   VERIFIED:
   - Authoritative evidence bundle can be assembled.
   - GET_FILE_EVIDENCE participates in the canonical bundle.
   - Autonomous Council Work consumes authoritative evidence.
   - Founder-approved learning reaches autonomous Council Work.
   - Recommendation consumes canonical Decision Context.
   - Post-boot autonomous production objective can complete.

   NOT PROVEN:
   - RealityInspection.issues[]
      → DemandCandidate

   Invariant:
   - Observed reality does not automatically become production demand.

12. CRITICAL INVARIANTS

   - Founder = DECISION_ONLY
   - AUTOMATION_FIRST
   - Evidence Authority = FAIL_CLOSED
   - Reality Inspection ≠ Evidence Authority
   - Inspection success ≠ decisionReady
   - Queue is passive
   - No direct RealityInspection → DemandFormation
   - GET_FILE_EVIDENCE is required for authoritative evidence
   - Autonomous Work requires a valid security context
   - Recommendation requires canonical Council Decision Context
   - Approved Learning re-enters the canonical Council Work pipeline
