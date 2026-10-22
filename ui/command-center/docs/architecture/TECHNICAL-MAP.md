# MysticOS Technical Map v5.3

> Intent-aware technical intelligence surface for the MysticOS build loop.

## MACHINE STATE

```text
STATE: A.2_READY
CHECKPOINT: A.1_CLOSED
FOUNDER_INTENT: DEFINED
INTENT_COVERAGE: NO_BOUNDARIES_DECLARED
VERIFICATION: HISTORICAL
ARCHITECTURE: PARTIAL
INTELLIGENCE: PARTIAL_INVESTIGATION_REQUIRED
BLOCKED: NONE_RECORDED
NEXT: Founder review: declare Required Boundaries for DEFINED Intent; activation remains a Founder decision
REGRESSION_REQUIRED: YES
```

## MAP INTELLIGENCE

- Repository: **CLEAN**
- Verification: **HISTORICAL**
- Verification scope: **code changes exist after verified checkpoint**
- Founder Intent: **DEFINED**
- Intent coverage: **NO_BOUNDARIES_DECLARED**
- Active milestone: **Council Daily Work Continuity**
- Architecture state: **PARTIAL**
- Intelligence state: **PARTIAL_INVESTIGATION_REQUIRED**
- Intent -> System gap: **Defined Founder Intent has no explicit Required Boundaries.**
- Next action: **Founder review: declare Required Boundaries for DEFINED Intent; activation remains a Founder decision**
- Full regression required: **YES**

## REGRESSION EVIDENCE

| Commit | Message | File | Classification |
|---|---|---|---|
| `d09149d4` | fix(council): repair checkpoint serializer typing | `ui/command-center/src/core/council/work/JsonCouncilWorkCheckpointSerializer.ts` | **RUNTIME_CODE** |
| `d09149d4` | fix(council): repair checkpoint serializer typing | `ui/command-center/src/core/council/work/__tests__/InMemoryCouncilWorkContinuityStore.test.ts` | **RUNTIME_CODE** |
| `581a3dda` | security(council): guard checkpoint authority metadata types | `ui/command-center/src/core/council/work/CouncilWorkCheckpointIntentInterpreter.ts` | **RUNTIME_CODE** |
| `77afb4cd` | fix(council): fail closed on malformed authority reasons | `ui/command-center/src/core/council/work/CouncilWorkLoop.ts` | **RUNTIME_CODE** |
| `b3d0bccd` | test(security): reject unrelated checkpoint root identity | `ui/command-center/src/core/council/work/__tests__/CouncilWorkCheckpointIntentInterpreter.test.ts` | **RUNTIME_CODE** |
| `f0c38617` | test(security): reject checkpoints with mismatched root lineage | `ui/command-center/src/core/council/work/__tests__/BrowserLocalStorageCouncilWorkCheckpointStore.test.ts` | **RUNTIME_CODE** |
| `ef9bd3c9` | security(council): validate checkpoint root lineage before replay | `ui/command-center/src/core/council/work/CouncilWorkCheckpointIntentInterpreter.ts` | **RUNTIME_CODE** |
| `6930474d` | security(council): bind root identity and snapshot provenance | `ui/command-center/src/core/council/work/JsonCouncilWorkCheckpointSerializer.ts` | **RUNTIME_CODE** |
| `7eb6fc01` | test(council): allow later continuation from same checkpoint root | `ui/command-center/src/core/council/work/CouncilAutonomousActivation.test.ts` | **RUNTIME_CODE** |
| `d650570a` | fix(council): dedupe checkpoint replay per continuation identity | `ui/command-center/src/core/council/work/CouncilAutonomousActivation.ts` | **RUNTIME_CODE** |
| `8bf9a23b` | ci(council): run secure checkpoint recovery regressions | `.github/workflows/council-reality-continuation.yml` | **TOOLING_CODE** |
| `f5b76cf9` | docs(council): clarify secure checkpoint semantics | `ui/command-center/src/core/council/work/CouncilWorkCheckpointContract.ts` | **RUNTIME_CODE** |
| `650f8dd6` | test(security): name continuity payload sanitization accurately | `ui/command-center/src/core/council/work/__tests__/CouncilWorkLoop.test.ts` | **RUNTIME_CODE** |
| `acd2a1bc` | security(council): validate provenance for every resumable checkpoint | `ui/command-center/src/core/council/work/CouncilWorkCheckpointIntentInterpreter.ts` | **RUNTIME_CODE** |
| `8c3638ad` | test(council): align second max-iteration evidence resource | `ui/command-center/src/core/council/work/__tests__/CouncilWorkLoop.test.ts` | **RUNTIME_CODE** |
| `0c88f4df` | test(security): prevent checkpoint publication after context revocation | `ui/command-center/src/core/council/work/CouncilAutonomousActivation.test.ts` | **RUNTIME_CODE** |
| `d2892e2f` | security(council): revalidate context before checkpoint publish | `ui/command-center/src/core/council/work/CouncilAutonomousActivation.ts` | **RUNTIME_CODE** |
| `dcfee9b7` | test(council): align continuation response checkpoint provenance | `ui/command-center/src/core/council/work/__tests__/CouncilWorkLoop.test.ts` | **RUNTIME_CODE** |
| `50248ff9` | security(council): bind checkpoint provenance to request identity | `ui/command-center/src/core/council/work/CouncilWorkLoop.ts` | **RUNTIME_CODE** |
| `5db458c5` | test(council): keep checkpoint and evidence provenance aligned | `ui/command-center/src/core/council/work/__tests__/CouncilWorkLoop.test.ts` | **RUNTIME_CODE** |
| `adafb1fd` | test(security): expect continuity records to omit observed UI payloads | `ui/command-center/src/core/council/work/__tests__/CouncilWorkLoop.test.ts` | **RUNTIME_CODE** |
| `2dc37873` | test(council): account for checkpoint lookup before resume dedupe | `ui/command-center/src/core/council/work/CouncilAutonomousActivation.test.ts` | **RUNTIME_CODE** |
| `9f266ace` | security(council): require canonical evidence marker before resume | `ui/command-center/src/core/council/work/CouncilWorkCheckpointIntentInterpreter.ts` | **RUNTIME_CODE** |
| `2821b6df` | test(council): model canonical authority evaluator reasons | `ui/command-center/src/core/council/work/__tests__/CouncilWorkLoop.test.ts` | **RUNTIME_CODE** |
| `018718f8` | security(council): require canonical authority marker in result snapshots | `ui/command-center/src/core/council/work/CouncilWorkLoop.ts` | **RUNTIME_CODE** |
| `3ad42291` | security(council): require canonical evidence authority in checkpoints | `ui/command-center/src/core/council/work/JsonCouncilWorkCheckpointSerializer.ts` | **RUNTIME_CODE** |
| `ab93e0ee` | test(security): refuse unsafe checkpoint request fields | `ui/command-center/src/core/council/work/__tests__/CouncilWorkCheckpointIntentInterpreter.test.ts` | **RUNTIME_CODE** |
| `0ef7580f` | test(security): reject inspection payload and strip unknown checkpoint data | `ui/command-center/src/core/council/work/__tests__/BrowserLocalStorageCouncilWorkCheckpointStore.test.ts` | **RUNTIME_CODE** |
| `471666a0` | security(council): reject unsafe fields before checkpoint replay | `ui/command-center/src/core/council/work/CouncilWorkCheckpointIntentInterpreter.ts` | **RUNTIME_CODE** |
| `4ed54009` | security(council): whitelist every persisted checkpoint field | `ui/command-center/src/core/council/work/JsonCouncilWorkCheckpointSerializer.ts` | **RUNTIME_CODE** |
| `98b94cde` | test(council): align max-iteration evidence resource provenance | `ui/command-center/src/core/council/work/__tests__/CouncilWorkLoop.test.ts` | **RUNTIME_CODE** |
| `7e8d75b9` | test(council): guard against duplicate checkpoint replay | `ui/command-center/src/core/council/work/CouncilAutonomousActivation.test.ts` | **RUNTIME_CODE** |
| `26f2aa97` | fix(council): prevent checkpoint replay duplicates within a runtime | `ui/command-center/src/core/council/work/CouncilAutonomousActivation.ts` | **RUNTIME_CODE** |
| `05e05b90` | test(council): keep mocked evidence targets aligned with requests | `ui/command-center/src/core/council/work/__tests__/CouncilWorkLoop.test.ts` | **RUNTIME_CODE** |
| `260488cc` | test(security): reject persisted inspection payloads in continuity records | `ui/command-center/src/core/council/work/__tests__/JsonCouncilWorkContinuitySerializer.test.ts` | **RUNTIME_CODE** |
| `af58af25` | security(council): reject persisted Reality Inspection payloads | `ui/command-center/src/core/council/work/JsonCouncilWorkContinuitySerializer.ts` | **RUNTIME_CODE** |
| `6c3b8bcd` | test(council): resume checkpoints after fresh context arrives | `ui/command-center/src/core/council/work/__tests__/CouncilAutonomousWorkRuntime.test.ts` | **RUNTIME_CODE** |
| `ba82ea0b` | test(security): avoid persisting Reality Inspection payload | `ui/command-center/src/core/council/work/__tests__/CouncilWorkLoop.test.ts` | **RUNTIME_CODE** |
| `a00885a2` | test(council): cover sanitized checkpoint result interpretation | `ui/command-center/src/core/council/work/__tests__/CouncilWorkCheckpointIntentInterpreter.test.ts` | **RUNTIME_CODE** |
| `ff57b040` | test(council): persist grounded Daily Work interpretation summary | `ui/command-center/src/core/council/work/__tests__/BrowserLocalStorageCouncilWorkCheckpointStore.test.ts` | **RUNTIME_CODE** |
| `fb6dfed2` | security(council): persist sanitized result summary and provenance | `ui/command-center/src/core/council/work/CouncilWorkLoop.ts` | **RUNTIME_CODE** |
| `a2e9e7b9` | security(council): validate checkpoint outcome and provenance | `ui/command-center/src/core/council/work/JsonCouncilWorkCheckpointSerializer.ts` | **RUNTIME_CODE** |
| `bd23e6cd` | security(council): exclude inspection payload from persisted continuation requests | `ui/command-center/src/core/council/work/CouncilWorkContinuityContract.ts` | **RUNTIME_CODE** |
| `fb187444` | security(council): persist Daily Work outcome without raw inspection payload | `ui/command-center/src/core/council/work/CouncilWorkCheckpointContract.ts` | **RUNTIME_CODE** |
| `21dbed98` | fix(council): retry checkpoint recovery after fresh authentication | `ui/command-center/src/core/council/work/CouncilAutonomousWorkRuntime.ts` | **RUNTIME_CODE** |
| `fdb773b8` | feat(security): expose in-memory context lifecycle notifications | `ui/command-center/src/core/security/context/SecurityContextManager.ts` | **RUNTIME_CODE** |
| `e1d22c99` | test(security): require fresh context before checkpoint activation | `ui/command-center/src/core/council/work/CouncilAutonomousActivation.test.ts` | **RUNTIME_CODE** |
| `58b91a51` | test(council): assert root identity on checkpoint resume | `ui/command-center/src/core/council/work/__tests__/CouncilWorkCheckpointIntentInterpreter.test.ts` | **RUNTIME_CODE** |
| `611bb4df` | fix(council): allow nullable inspection in sanitized checkpoints | `ui/command-center/src/core/council/work/CouncilWorkCheckpointContract.ts` | **RUNTIME_CODE** |
| `57ab5d7c` | fix(council): allow nullable inspection in continuity records | `ui/command-center/src/core/council/work/CouncilWorkContinuityContract.ts` | **RUNTIME_CODE** |
| `317b50f5` | fix(council): carry root identity from checkpoint into intent | `ui/command-center/src/core/council/work/CouncilWorkCheckpointIntentInterpreter.ts` | **RUNTIME_CODE** |
| `9724f057` | fix(council): preserve checkpoint lineage on replay | `ui/command-center/src/core/council/work/CouncilWorkLoop.ts` | **RUNTIME_CODE** |
| `c624f002` | feat(council): preserve checkpoint root identity in resume intents | `ui/command-center/src/core/council/work/CouncilWorkIntentSource.ts` | **RUNTIME_CODE** |
| `f5916452` | feat(council): retain root identity for resumed work | `ui/command-center/src/core/council/work/CouncilWorkContract.ts` | **RUNTIME_CODE** |
| `6b9d9e0b` | test(council): allow resumed work after intent dequeue | `ui/command-center/src/core/council/work/CouncilWorkIntentSource.test.ts` | **RUNTIME_CODE** |
| `4718b562` | test(council): qualify resumable checkpoint intents | `ui/command-center/src/core/council/work/__tests__/CouncilWorkCheckpointIntentInterpreter.test.ts` | **RUNTIME_CODE** |
| `61344446` | test(council): verify browser checkpoint persistence and safety | `ui/command-center/src/core/council/work/__tests__/BrowserLocalStorageCouncilWorkCheckpointStore.test.ts` | **RUNTIME_CODE** |
| `976235f4` | chore(council): remove unused checkpoint serializer import | `ui/command-center/src/core/council/work/JsonCouncilWorkCheckpointSerializer.ts` | **RUNTIME_CODE** |
| `c4cde8cd` | test(council): verify persisted Daily Work checkpoint result | `ui/command-center/src/core/council/work/__tests__/CouncilWorkLoop.test.ts` | **RUNTIME_CODE** |
| `9c5a4fc7` | test(security): reject persisted continuity credentials | `ui/command-center/src/core/council/work/__tests__/JsonCouncilWorkContinuitySerializer.test.ts` | **RUNTIME_CODE** |
| `0d5edc06` | test(security): ensure file continuity excludes SecurityContext | `ui/command-center/src/core/council/work/__tests__/FileCouncilWorkContinuityStore.test.ts` | **RUNTIME_CODE** |
| `55d913fe` | fix(council): preserve runtime tests without checkpoint activation | `ui/command-center/src/core/council/work/CouncilAutonomousWorkRuntime.ts` | **RUNTIME_CODE** |
| `4cb79921` | fix(council): allow dequeued intents to resume after restart | `ui/command-center/src/core/council/work/CouncilWorkIntentSource.ts` | **RUNTIME_CODE** |
| `dd079dab` | feat(council): resume durable checkpoints at runtime start | `ui/command-center/src/core/council/work/CouncilAutonomousWorkRuntime.ts` | **RUNTIME_CODE** |
| `73e66c0c` | feat(council): route pending checkpoints through validated activation | `ui/command-center/src/core/council/work/CouncilAutonomousActivation.ts` | **RUNTIME_CODE** |
| `74a59d27` | feat(council): checkpoint verified daily results and resumable requests | `ui/command-center/src/core/council/work/CouncilWorkLoop.ts` | **RUNTIME_CODE** |
| `59bebfac` | security(council): validate sanitized continuity records | `ui/command-center/src/core/council/work/JsonCouncilWorkContinuitySerializer.ts` | **RUNTIME_CODE** |
| `1ee0289e` | security(council): exclude SecurityContext from persisted continuity | `ui/command-center/src/core/council/work/CouncilWorkContinuityContract.ts` | **RUNTIME_CODE** |
| `0dc759e0` | feat(council): interpret pending checkpoints into resumable intent | `ui/command-center/src/core/council/work/CouncilWorkCheckpointIntentInterpreter.ts` | **RUNTIME_CODE** |
| `3887491b` | feat(council): persist checkpoints in browser storage | `ui/command-center/src/core/council/work/BrowserLocalStorageCouncilWorkCheckpointStore.ts` | **RUNTIME_CODE** |
| `69a47b46` | feat(council): add in-memory checkpoint store | `ui/command-center/src/core/council/work/InMemoryCouncilWorkCheckpointStore.ts` | **RUNTIME_CODE** |
| `863f0fad` | feat(council): validate durable checkpoint schema | `ui/command-center/src/core/council/work/JsonCouncilWorkCheckpointSerializer.ts` | **RUNTIME_CODE** |
| `5320c0c7` | feat(council): define security-sanitized durable work checkpoints | `ui/command-center/src/core/council/work/CouncilWorkCheckpointContract.ts` | **RUNTIME_CODE** |
| `a6c7a5ed` | test(council): allow two-intent continuity E2E to complete | `ui/command-center/src/core/council/work/CouncilAutonomousEvidenceContinuity.e2e.production.test.ts` | **RUNTIME_CODE** |
| `a4c0b44c` | fix(council): activate recommendation with configured work loop | `ui/command-center/tools/council/recommendation.ts` | **RUNTIME_CODE** |
| `d12ab57e` | test(council): allow realistic time for evidence activation E2E | `ui/command-center/src/core/council/work/CouncilAutonomousEvidenceActivation.e2e.production.test.ts` | **RUNTIME_CODE** |
| `6376f7ea` | test(council): explicitly enable test-only proof fixture | `ui/command-center/tools/council/recommendation/RecommendationCli.test.ts` | **RUNTIME_CODE** |
| `ae61ac2a` | test(council): gate recommendation proof fixture behind test mode | `ui/command-center/tools/council/recommendation.ts` | **RUNTIME_CODE** |
| `51829169` | test(reality-proof): model delayed SPA mount in screenshot test | `ui/command-center/src/core/bicanh/evidence/screenshot/PlaywrightBrowserScreenshotProvider.test.ts` | **RUNTIME_CODE** |
| `ac6c73de` | fix(reality-proof): allow canvas-only screenshots without app root | `ui/command-center/src/core/bicanh/evidence/screenshot/PlaywrightBrowserScreenshotProvider.ts` | **RUNTIME_CODE** |
| `198d3eab` | test(reality-proof): correct delayed screenshot assertion | `ui/command-center/src/core/bicanh/evidence/screenshot/PlaywrightBrowserScreenshotProvider.test.ts` | **RUNTIME_CODE** |
| `fa2d3225` | test(reality-proof): cover delayed visible surface screenshot | `ui/command-center/src/core/bicanh/evidence/screenshot/PlaywrightBrowserScreenshotProvider.test.ts` | **RUNTIME_CODE** |
| `de53efc6` | fix(reality-proof): wait for visible content before screenshot | `ui/command-center/src/core/bicanh/evidence/screenshot/PlaywrightBrowserScreenshotProvider.ts` | **RUNTIME_CODE** |
| `dbd7aeaa` | fix(reality-proof): allow headed local baseline capture | `ui/command-center/tools/reality-proof-verifier/capture-local-baseline.ts` | **RUNTIME_CODE** |
| `2e76c099` | fix: align visible-content filters and PNG sidecar validation | `ui/command-center/src/core/bicanh/evidence/screenshot/PlaywrightBrowserScreenshotProvider.ts` | **RUNTIME_CODE** |
| `2e76c099` | fix: align visible-content filters and PNG sidecar validation | `ui/command-center/tools/reality-proof-verifier/capture-local-baseline.ts` | **RUNTIME_CODE** |
| `d806605d` | fix: capture only viewport-visible text and save paired screenshot | `ui/command-center/src/core/bicanh/evidence/artifact/BrowserRealityProofArtifactProducer.ts` | **RUNTIME_CODE** |
| `d806605d` | fix: capture only viewport-visible text and save paired screenshot | `ui/command-center/src/core/bicanh/evidence/screenshot/PlaywrightBrowserScreenshotProvider.test.ts` | **RUNTIME_CODE** |
| `d806605d` | fix: capture only viewport-visible text and save paired screenshot | `ui/command-center/src/core/bicanh/evidence/screenshot/PlaywrightBrowserScreenshotProvider.ts` | **RUNTIME_CODE** |
| `d806605d` | fix: capture only viewport-visible text and save paired screenshot | `ui/command-center/tools/reality-proof-verifier/capture-local-baseline.ts` | **RUNTIME_CODE** |
| `29ed97f1` | feat: add safe Windows local Reality Proof baseline capture | `ui/command-center/package.json` | **TOOLING_CODE** |
| `29ed97f1` | feat: add safe Windows local Reality Proof baseline capture | `ui/command-center/tools/reality-proof-verifier/capture-local-baseline.ts` | **RUNTIME_CODE** |
| `297dbb12` | fix: preserve strict types for nested reality proof counts | `ui/command-center/src/core/bicanh/evidence/verification/BrowserRealityProofVerificationGate.ts` | **RUNTIME_CODE** |
| `87ef2d2c` | feat: add production-capable Reality Proof council bridge | `ui/command-center/package.json` | **TOOLING_CODE** |
| `87ef2d2c` | feat: add production-capable Reality Proof council bridge | `ui/command-center/src/composition/MysticOSApplicationBootstrap.ts` | **RUNTIME_CODE** |
| `87ef2d2c` | feat: add production-capable Reality Proof council bridge | `ui/command-center/tools/reality-proof-council-bridge/handler.test.ts` | **RUNTIME_CODE** |
| `87ef2d2c` | feat: add production-capable Reality Proof council bridge | `ui/command-center/tools/reality-proof-council-bridge/handler.ts` | **RUNTIME_CODE** |
| `87ef2d2c` | feat: add production-capable Reality Proof council bridge | `ui/command-center/tools/reality-proof-council-bridge/start.ts` | **RUNTIME_CODE** |
| `f542c66f` | test: verify live attestation before Council OBSERVED | `ui/command-center/src/core/bicanh/evidence/verification/RealityProofAttestation.integration.test.ts` | **RUNTIME_CODE** |
| `be04dd27` | test: add live Reality Proof attestation integration | `ui/command-center/package.json` | **TOOLING_CODE** |
| `be04dd27` | test: add live Reality Proof attestation integration | `ui/command-center/src/core/bicanh/evidence/verification/RealityProofAttestation.integration.test.ts` | **RUNTIME_CODE** |
| `90096231` | fix: avoid duplicate reality screenshot readiness wait | `ui/command-center/src/core/bicanh/evidence/screenshot/PlaywrightBrowserScreenshotProvider.ts` | **RUNTIME_CODE** |
| `69393910` | fix: replace explicit any with typed contracts | `ui/command-center/tools/architecture/RiskAnalyzer.ts` | **RUNTIME_CODE** |
| `69393910` | fix: replace explicit any with typed contracts | `ui/command-center/tools/architecture/runtime/RuntimeDiscoveryRunner.ts` | **RUNTIME_CODE** |
| `69393910` | fix: replace explicit any with typed contracts | `ui/command-center/tools/architecture/runtime/RuntimeFusionEngine.ts` | **RUNTIME_CODE** |
| `69393910` | fix: replace explicit any with typed contracts | `ui/command-center/tools/architecture/runtime/RuntimeHealingIntelligenceIntegrationTest.ts` | **RUNTIME_CODE** |
| `69393910` | fix: replace explicit any with typed contracts | `ui/command-center/tools/architecture/runtime/RuntimeReport.ts` | **RUNTIME_CODE** |
| `69393910` | fix: replace explicit any with typed contracts | `ui/command-center/tools/architecture/runtime/RuntimeUnknownAnalyzer.ts` | **RUNTIME_CODE** |
| `69393910` | fix: replace explicit any with typed contracts | `ui/command-center/tools/architecture/ui/UiSurfaceInventoryWriter.ts` | **RUNTIME_CODE** |
| `69393910` | fix: replace explicit any with typed contracts | `ui/command-center/tools/architecture/ui/UiSurfaceReport.ts` | **RUNTIME_CODE** |
| `69393910` | fix: replace explicit any with typed contracts | `ui/command-center/tools/council/evidence/BootstrapEvidenceCollector.ts` | **RUNTIME_CODE** |
| `69393910` | fix: replace explicit any with typed contracts | `ui/command-center/tools/council/learning/ConstitutionProposalWriter.ts` | **RUNTIME_CODE** |
| `69393910` | fix: replace explicit any with typed contracts | `ui/command-center/tools/council/learning/CouncilLearningExtractor.ts` | **RUNTIME_CODE** |
| `69393910` | fix: replace explicit any with typed contracts | `ui/command-center/tools/council/learning/LearningProposal.ts` | **RUNTIME_CODE** |
| `69393910` | fix: replace explicit any with typed contracts | `ui/command-center/tools/council/learning/__tests__/ApprovedLearningConsumer.test.ts` | **RUNTIME_CODE** |
| `69393910` | fix: replace explicit any with typed contracts | `ui/command-center/tools/council/memory/DecisionMemoryAdapter.ts` | **RUNTIME_CODE** |
| `69393910` | fix: replace explicit any with typed contracts | `ui/command-center/tools/council/memory/GovernanceMemoryConnector.ts` | **RUNTIME_CODE** |
| `69393910` | fix: replace explicit any with typed contracts | `ui/command-center/tools/council/memory/MemoryGovernancePipeline.ts` | **RUNTIME_CODE** |
| `accd0401` | chore: remove temporary reality proof diagnostic | `ui/command-center/src/core/bicanh/consultation/evidence/CouncilBicanhAutonomousEvidenceWorkInvocation.ts` | **RUNTIME_CODE** |
| `a6ea470a` | fix(reality-repair): replace any with explicit contracts | `ui/command-center/src/core/reality/repair/automation/RealityAutomationAdapter.ts` | **RUNTIME_CODE** |
| `a6ea470a` | fix(reality-repair): replace any with explicit contracts | `ui/command-center/src/core/reality/repair/contracts/RealityRepairResult.ts` | **RUNTIME_CODE** |
| `a6ea470a` | fix(reality-repair): replace any with explicit contracts | `ui/command-center/src/core/reality/repair/diagnosis/RealityDiagnosisEngine.ts` | **RUNTIME_CODE** |
| `a6ea470a` | fix(reality-repair): replace any with explicit contracts | `ui/command-center/src/core/reality/repair/runtime/MysticRealityRepairRuntime.ts` | **RUNTIME_CODE** |
| `a6ea470a` | fix(reality-repair): replace any with explicit contracts | `ui/command-center/src/core/reality/repair/runtime/RealityRepairRuntimeTest.ts` | **RUNTIME_CODE** |
| `a6ea470a` | fix(reality-repair): replace any with explicit contracts | `ui/command-center/src/core/reality/repair/verification/RealityRepairVerification.ts` | **RUNTIME_CODE** |
| `813fa5d3` | fix: reduce explicit any in core modules | `ui/command-center/src/agents/AgentRegistry.ts` | **RUNTIME_CODE** |
| `813fa5d3` | fix: reduce explicit any in core modules | `ui/command-center/src/core/agent/improvement/engine/AutonomousImprovementPlanner.ts` | **RUNTIME_CODE** |
| `813fa5d3` | fix: reduce explicit any in core modules | `ui/command-center/src/core/governance/recovery/SnapshotEngine.ts` | **RUNTIME_CODE** |
| `813fa5d3` | fix: reduce explicit any in core modules | `ui/command-center/src/core/reality/restore/state/RealityStateMemory.ts` | **RUNTIME_CODE** |
| `813fa5d3` | fix: reduce explicit any in core modules | `ui/command-center/src/core/reality/temple/civilization/TempleCivilizationController.ts` | **RUNTIME_CODE** |
| `813fa5d3` | fix: reduce explicit any in core modules | `ui/command-center/src/core/spatial/reality/engine/pipeline/MysticOSRenderPipelineContextBuilder.ts` | **RUNTIME_CODE** |
| `813fa5d3` | fix: reduce explicit any in core modules | `ui/command-center/src/core/spatial/reality/renderer/runtime/MysticOSRenderFrameCompositionAdapter.ts` | **RUNTIME_CODE** |
| `813fa5d3` | fix: reduce explicit any in core modules | `ui/command-center/src/core/ui/mystic-eyes/browser-console/capture/BrowserConsoleObserver.ts` | **RUNTIME_CODE** |
| `205a142d` | ci: run Council Reality contract on target branch pushes (#8) | `.github/workflows/council-reality-continuation.yml` | **TOOLING_CODE** |
| `82a3f53c` | test: inject Reality provider into continuation contract | `.github/workflows/council-reality-continuation.yml` | **TOOLING_CODE** |
| `82a3f53c` | test: inject Reality provider into continuation contract | `ui/command-center/src/core/council/work/__tests__/CouncilWorkContinuationExecutor.test.ts` | **RUNTIME_CODE** |
| `2dc79382` | test: inject Reality inspection provider into learning pipeline | `ui/command-center/tools/council/learning/__tests__/ApprovedLearningConsumer.e2e.test.ts` | **RUNTIME_CODE** |
| `14422517` | test: expose approved learning block reason on failure | `ui/command-center/tools/council/learning/__tests__/ApprovedLearningConsumer.e2e.test.ts` | **RUNTIME_CODE** |
| `40b7806a` | fix: configure explicit Playwright target host for recommendation CLI | `ui/command-center/tools/council/recommendation.ts` | **RUNTIME_CODE** |
| `bf2053d6` | debug: expose Reality inspection boundary failures | `ui/command-center/src/core/bicanh/consultation/reality/CouncilBicanhRealityInspectionInvocation.ts` | **RUNTIME_CODE** |
| `4a673dcc` | test: initialize Reality runtime for continuation integration tests | `ui/command-center/src/core/council/work/__tests__/CouncilWorkContinuationExecutor.test.ts` | **RUNTIME_CODE** |
| `bb503be0` | test: isolate Council Reality propagation contract | `ui/command-center/src/core/council/work/__tests__/CouncilWork.reality-propagation.test.ts` | **RUNTIME_CODE** |
| `42b2e51d` | test: isolate Council Reality propagation from live browser runtime | `ui/command-center/src/core/council/work/__tests__/CouncilWork.reality-propagation.test.ts` | **RUNTIME_CODE** |
| `4bb5f197` | test: correct evidence types and authorization fixture | `ui/command-center/src/core/council/work/__tests__/CouncilDecisionDemandRuntime.test.ts` | **RUNTIME_CODE** |
| `437752cf` | test: satisfy council evidence response and authorization contracts | `ui/command-center/src/core/council/work/__tests__/CouncilDecisionDemandRuntime.test.ts` | **RUNTIME_CODE** |
| `bc02b79d` | refactor: type council runtime dependencies by invocation contract | `ui/command-center/src/core/council/work/CouncilDecisionDemandRuntime.ts` | **RUNTIME_CODE** |
| `42727830` | feat: define explicit advisory invocation capability | `ui/command-center/src/core/security/context/SecurityContextTypes.ts` | **RUNTIME_CODE** |
| `42727830` | feat: define explicit advisory invocation capability | `ui/command-center/src/core/security/default-deny/tests/DefaultDenyEnforcementService.test.ts` | **RUNTIME_CODE** |
| `6965c6af` | fix: remove explicit any from council demand runtime tests | `ui/command-center/src/core/council/work/__tests__/CouncilDecisionDemandRuntime.test.ts` | **RUNTIME_CODE** |
| `20de006d` | fix(lint): ignore intentional unused identifiers | `ui/command-center/eslint.config.js` | **TOOLING_CODE** |
| `20de006d` | fix(lint): ignore intentional unused identifiers | `ui/command-center/src/core/observability/RuntimeMetrics.ts` | **RUNTIME_CODE** |
| `e2d62d18` | fix(lint): remove unused variables and imports | `ui/command-center/src/core/bicanh/evidence/verification/JsonRealityProofVerificationSerializer.test.ts` | **RUNTIME_CODE** |
| `e2d62d18` | fix(lint): remove unused variables and imports | `ui/command-center/tools/architecture/runtime/RuntimeHealingExecutionInterfaceIntegrationTest.ts` | **RUNTIME_CODE** |
| `e2d62d18` | fix(lint): remove unused variables and imports | `ui/command-center/tools/architecture/runtime/RuntimeHealingImpactExecutionPermissionIntegrationTest.ts` | **RUNTIME_CODE** |
| `e2d62d18` | fix(lint): remove unused variables and imports | `ui/command-center/tools/architecture/runtime/RuntimeHealingImpactStrategicEvolutionAwarenessLayerIntegrationTest.ts` | **RUNTIME_CODE** |
| `e2d62d18` | fix(lint): remove unused variables and imports | `ui/command-center/tools/council/decision.ts` | **RUNTIME_CODE** |
| `ec4e4767` | fix(lint): use const for unreassigned variables | `ui/command-center/src/core/ai/memory/intelligence/MemoryRecallEngine.ts` | **RUNTIME_CODE** |
| `ec4e4767` | fix(lint): use const for unreassigned variables | `ui/command-center/tools/architecture/automation/FixGovernancePipelineV4.ts` | **RUNTIME_CODE** |
| `ec4e4767` | fix(lint): use const for unreassigned variables | `ui/command-center/tools/architecture/automation/ForceAddGovernanceResolverImport.ts` | **RUNTIME_CODE** |
| `a102b66f` | fix(temple): simplify resonance state selection | `ui/command-center/src/ui/mystic-space/temple/emotional-resonance/runtime/MysticTempleEmotionalResonanceRuntime.ts` | **RUNTIME_CODE** |
| `89acfe89` | fix(evidence): correct CDP runtime script syntax | `ui/command-center/evidence/cdp-runtime-state.cjs` | **RUNTIME_CODE** |
| `e31bf3a6` | fix(git): stabilize founder ledger line endings | `.gitattributes` | **RUNTIME_CODE** |
| `4e694b62` | fix(evidence): correct test provider import path | `ui/command-center/src/core/bicanh/evidence/verification/__tests__/createTestRealityProofVerificationProvider.ts` | **RUNTIME_CODE** |
| `a2c51676` | fix(council): isolate founder approval test storage | `ui/command-center/tools/council/decision/FounderDecisionQueue.ts` | **RUNTIME_CODE** |
| `a2c51676` | fix(council): isolate founder approval test storage | `ui/command-center/tools/council/learning/FounderApprovalQueue.ts` | **RUNTIME_CODE** |
| `a2c51676` | fix(council): isolate founder approval test storage | `ui/command-center/tools/council/learning/FounderLearningApproval.ts` | **RUNTIME_CODE** |
| `a2c51676` | fix(council): isolate founder approval test storage | `ui/command-center/tools/council/learning/__tests__/CouncilLearningContinuity.e2e.test.ts` | **RUNTIME_CODE** |
| `a2c51676` | fix(council): isolate founder approval test storage | `ui/command-center/tools/council/learning/__tests__/FounderLearningApproval.test.ts` | **RUNTIME_CODE** |
| `a7edb6b1` | fix: wire autonomous Reality evidence work dependencies | `ui/command-center/src/core/bicanh/consultation/channel/__tests__/CouncilAutonomousEvidenceWorkProvenanceChannel.test.ts` | **RUNTIME_CODE** |
| `a7edb6b1` | fix: wire autonomous Reality evidence work dependencies | `ui/command-center/src/core/bicanh/consultation/channel/__tests__/CouncilAutonomousEvidenceWorkResultChannel.test.ts` | **RUNTIME_CODE** |
| `a7edb6b1` | fix: wire autonomous Reality evidence work dependencies | `ui/command-center/src/core/bicanh/consultation/channel/__tests__/CouncilConsultationRuntimeActivation.test.ts` | **RUNTIME_CODE** |
| `a7edb6b1` | fix: wire autonomous Reality evidence work dependencies | `ui/command-center/src/core/bicanh/consultation/daily/__tests__/CouncilDailyWorkInvocation.test.ts` | **RUNTIME_CODE** |
| `a7edb6b1` | fix: wire autonomous Reality evidence work dependencies | `ui/command-center/src/core/bicanh/consultation/surface/__tests__/CouncilConsultationSurface.test.ts` | **RUNTIME_CODE** |
| `a7edb6b1` | fix: wire autonomous Reality evidence work dependencies | `ui/command-center/src/core/bicanh/evidence/verification/__tests__/createTestRealityProofVerificationProvider.ts` | **RUNTIME_CODE** |
| `a7edb6b1` | fix: wire autonomous Reality evidence work dependencies | `ui/command-center/src/core/command/__tests__/COUNCIL_WORK.production.test.ts` | **RUNTIME_CODE** |
| `a7edb6b1` | fix: wire autonomous Reality evidence work dependencies | `ui/command-center/src/core/council/work/CouncilAutonomousEvidenceActivation.e2e.production.test.ts` | **RUNTIME_CODE** |
| `a7edb6b1` | fix: wire autonomous Reality evidence work dependencies | `ui/command-center/src/core/council/work/CouncilAutonomousEvidenceContinuity.e2e.production.test.ts` | **RUNTIME_CODE** |
| `a7edb6b1` | fix: wire autonomous Reality evidence work dependencies | `ui/command-center/src/core/council/work/CouncilWork.autonomous-evidence.continuation.production.test.ts` | **RUNTIME_CODE** |
| `a7edb6b1` | fix: wire autonomous Reality evidence work dependencies | `ui/command-center/src/core/council/work/CouncilWork.autonomous-evidence.iteration2.production.test.ts` | **RUNTIME_CODE** |
| `a7edb6b1` | fix: wire autonomous Reality evidence work dependencies | `ui/command-center/src/core/council/work/CouncilWork.autonomous-evidence.production.test.ts` | **RUNTIME_CODE** |
| `a7edb6b1` | fix: wire autonomous Reality evidence work dependencies | `ui/command-center/src/core/council/work/CouncilWorkContinuationExecutor.ts` | **RUNTIME_CODE** |
| `a7edb6b1` | fix: wire autonomous Reality evidence work dependencies | `ui/command-center/src/core/council/work/CouncilWorkLoop.ts` | **RUNTIME_CODE** |
| `a7edb6b1` | fix: wire autonomous Reality evidence work dependencies | `ui/command-center/src/core/council/work/__tests__/CouncilWork.decision-context.test.ts` | **RUNTIME_CODE** |
| `a7edb6b1` | fix: wire autonomous Reality evidence work dependencies | `ui/command-center/src/core/council/work/__tests__/CouncilWork.failure.recovery.e2e.production.test.ts` | **RUNTIME_CODE** |
| `a7edb6b1` | fix: wire autonomous Reality evidence work dependencies | `ui/command-center/src/core/council/work/__tests__/CouncilWork.intent-burst.drain.e2e.production.test.ts` | **RUNTIME_CODE** |
| `a7edb6b1` | fix: wire autonomous Reality evidence work dependencies | `ui/command-center/src/core/council/work/__tests__/CouncilWork.long-running.autonomy.e2e.production.test.ts` | **RUNTIME_CODE** |
| `a7edb6b1` | fix: wire autonomous Reality evidence work dependencies | `ui/command-center/src/core/council/work/__tests__/CouncilWork.production.test.ts` | **RUNTIME_CODE** |
| `a7edb6b1` | fix: wire autonomous Reality evidence work dependencies | `ui/command-center/src/core/council/work/__tests__/CouncilWork.reality-propagation.test.ts` | **RUNTIME_CODE** |
| `a7edb6b1` | fix: wire autonomous Reality evidence work dependencies | `ui/command-center/src/core/council/work/__tests__/CouncilWorkContinuationExecutor.test.ts` | **RUNTIME_CODE** |
| `a7edb6b1` | fix: wire autonomous Reality evidence work dependencies | `ui/command-center/src/core/council/work/__tests__/ProductionRealityDemandActivation.e2e.production.test.ts` | **RUNTIME_CODE** |
| `a7edb6b1` | fix: wire autonomous Reality evidence work dependencies | `ui/command-center/src/core/kernel/boot/__tests__/bootCommunication.council-work.test.ts` | **RUNTIME_CODE** |
| `a7edb6b1` | fix: wire autonomous Reality evidence work dependencies | `ui/command-center/src/core/kernel/boot/bootCommunication.ts` | **RUNTIME_CODE** |
| `a7edb6b1` | fix: wire autonomous Reality evidence work dependencies | `ui/command-center/tools/council/learning/__tests__/CouncilLearningContinuity.e2e.test.ts` | **RUNTIME_CODE** |
| `a7edb6b1` | fix: wire autonomous Reality evidence work dependencies | `ui/command-center/tools/council/recommendation/RecommendationAutonomousIntegration.test.ts` | **RUNTIME_CODE** |
| `c66739df` | test: provide authoritative proof fixtures for autonomous work | `ui/command-center/src/core/bicanh/consultation/evidence/__tests__/CouncilBicanhAutonomousEvidenceWorkIdentity.test.ts` | **RUNTIME_CODE** |
| `c66739df` | test: provide authoritative proof fixtures for autonomous work | `ui/command-center/src/core/bicanh/consultation/evidence/__tests__/CouncilBicanhAutonomousEvidenceWorkProvenance.test.ts` | **RUNTIME_CODE** |
| `4f040c39` | test: use real browser runtime for council decision context | `ui/command-center/src/core/bicanh/consultation/channel/__tests__/CouncilConsultationChannel.test.ts` | **RUNTIME_CODE** |
| `4f040c39` | test: use real browser runtime for council decision context | `ui/command-center/src/core/council/work/CouncilWork.autonomous-evidence.decision-context.production.test.ts` | **RUNTIME_CODE** |
| `4f040c39` | test: use real browser runtime for council decision context | `ui/command-center/src/test/e2e/ViteE2ERuntime.ts` | **RUNTIME_CODE** |
| `425b7c27` | chore: support multiple tests in MysticOS fix loop | `ui/command-center/scripts/audit-reality-proof-fixtures.ps1` | **RUNTIME_CODE** |
| `425b7c27` | chore: support multiple tests in MysticOS fix loop | `ui/command-center/scripts/mystic-fix-loop.ps1` | **RUNTIME_CODE** |
| `170be077` | test: align autonomous work lifecycle proof fixture with authority contract | `ui/command-center/src/core/bicanh/consultation/evidence/__tests__/CouncilBicanhAutonomousEvidenceWorkLifecycle.test.ts` | **RUNTIME_CODE** |
| `30d24744` | test: align autonomous evidence work proof fixture with authority contract | `ui/command-center/src/core/bicanh/consultation/evidence/__tests__/CouncilBicanhAutonomousEvidenceWork.test.ts` | **RUNTIME_CODE** |
| `48e6cd07` | chore: add safe MysticOS test checkpoint automation | `ui/command-center/scripts/mystic-fix-loop.ps1` | **RUNTIME_CODE** |
| `4eeb1389` | test: align bridge reality proof fixture with authority contract | `ui/command-center/src/core/bicanh/consultation/evidence/__tests__/CouncilAutonomousEvidenceDecisionBridge.test.ts` | **RUNTIME_CODE** |
| `81f2b52c` | ci: repair verification workflow and install Playwright | `.github/workflows/mysticos-ci.yml` | **TOOLING_CODE** |
| `c99f1dde` | ci: install Playwright browser before full verification | `.github/workflows/mysticos-learning-e2e.yml` | **TOOLING_CODE** |
| `c64e34c9` | ci: run full Vitest suite after focused E2E | `.github/workflows/mysticos-learning-e2e.yml` | **TOOLING_CODE** |
| `2d3b022e` | fix(test): narrow lifecycle verification options | `ui/command-center/src/core/bicanh/evidence/verification/LiveCouncilBicanhRealityProofVerificationProvider.test.ts` | **RUNTIME_CODE** |
| `ddad864f` | ci: batch Prettier checks on Windows | `.github/workflows/mysticos-ci.yml` | **TOOLING_CODE** |
| `c539888d` | fix(evidence): correct browser script template delimiters | `ui/command-center/src/core/bicanh/evidence/screenshot/PlaywrightBrowserScreenshotProvider.ts` | **RUNTIME_CODE** |
| `600263b3` | fix(evidence): keep browser DOM callbacks out of Node type graph | `ui/command-center/src/core/bicanh/evidence/screenshot/PlaywrightBrowserScreenshotProvider.ts` | **RUNTIME_CODE** |
| `a838b99e` | ci: isolate Approved Learning E2E verification | `.github/workflows/mysticos-learning-e2e.yml` | **TOOLING_CODE** |
| `c9924c50` | ci: preserve branch-scoped run concurrency | `.github/workflows/mysticos-ci.yml` | **TOOLING_CODE** |
| `9b271c45` | ci: isolate verification runs by commit | `.github/workflows/mysticos-ci.yml` | **TOOLING_CODE** |
| `de3b8912` | ci: align changed-file formatting exclusions | `.github/workflows/mysticos-ci.yml` | **TOOLING_CODE** |
| `3141d439` | style(learning): format Approved Learning E2E test | `ui/command-center/tools/council/learning/__tests__/ApprovedLearningConsumer.e2e.test.ts` | **RUNTIME_CODE** |
| `27b41aa1` | test(evidence): cover catalog-relative public resource lookup | `ui/command-center/src/core/bicanh/evidence/retrieval/__tests__/NodeCouncilBicanhEvidenceFileProvider.test.ts` | **RUNTIME_CODE** |
| `ac545409` | test(learning): provide observable reality surface in E2E | `ui/command-center/tools/council/learning/__tests__/ApprovedLearningConsumer.e2e.test.ts` | **RUNTIME_CODE** |
| `2335af8a` | fix(evidence): resolve catalog resources from public directory | `ui/command-center/src/core/bicanh/evidence/retrieval/NodeCouncilBicanhEvidenceFileProvider.ts` | **RUNTIME_CODE** |
| `bf9bcedb` | test(council): expose reality assessment gate diagnostics | `ui/command-center/src/core/bicanh/consultation/evidence/CouncilBicanhRealityAssessmentInvocation.ts` | **RUNTIME_CODE** |
| `793a77c2` | test(council): diagnose blocked decision context | `ui/command-center/src/core/council/work/CouncilWorkContinuationExecutor.ts` | **RUNTIME_CODE** |
| `b6c1fb79` | test(learning): isolate reality inspection from local dev server | `ui/command-center/tools/council/learning/__tests__/ApprovedLearningConsumer.e2e.test.ts` | **RUNTIME_CODE** |
| `d73d19af` | test(learning): use boot-configured Council work loop | `ui/command-center/tools/council/learning/__tests__/ApprovedLearningConsumer.e2e.test.ts` | **RUNTIME_CODE** |
| `f5bce7fa` | fix(boot): expose configured Council work loop | `ui/command-center/src/core/kernel/boot/bootCommunication.ts` | **RUNTIME_CODE** |
| `78883a72` | fix(council): inject booted work loop into activation | `ui/command-center/src/core/council/work/CouncilAutonomousActivation.ts` | **RUNTIME_CODE** |
| `b6caa7fa` | build(types): include DOM types for Playwright page callbacks | `ui/command-center/tsconfig.node.json` | **TOOLING_CODE** |
| `891ac7be` | test(reality-proof): narrow lifecycle options safely | `ui/command-center/src/core/bicanh/evidence/verification/LiveCouncilBicanhRealityProofVerificationProvider.test.ts` | **RUNTIME_CODE** |
| `ec008739` | test(council): keep learning E2E proof fixture fresh | `ui/command-center/tools/council/learning/__tests__/ApprovedLearningConsumer.e2e.test.ts` | **RUNTIME_CODE** |
| `1806669a` | test(council): assert learning replay stays idempotent | `ui/command-center/tools/council/learning/__tests__/ApprovedLearningConsumer.e2e.test.ts` | **RUNTIME_CODE** |
| `94df0e3e` | test(council): cover replay after learning consumption | `ui/command-center/tools/council/learning/__tests__/ApprovedLearningConsumer.test.ts` | **RUNTIME_CODE** |
| `f8e794a9` | fix(council): deduplicate consumed learning intents | `ui/command-center/src/core/council/work/CouncilWorkIntentSource.ts` | **RUNTIME_CODE** |
| `dae437f1` | feat(council): advance learning idempotency | `ui/command-center/tools/council/learning/__tests__/ApprovedLearningConsumer.e2e.test.ts` | **RUNTIME_CODE** |
| `6fffe4a9` | fix: preserve council work continuity at iteration limit | `ui/command-center/src/core/council/work/CouncilWorkLoop.ts` | **RUNTIME_CODE** |
| `6fffe4a9` | fix: preserve council work continuity at iteration limit | `ui/command-center/src/core/council/work/__tests__/CouncilWorkLoop.test.ts` | **RUNTIME_CODE** |
| `4d470843` | fix: deduplicate pending council learning intents | `ui/command-center/src/core/council/work/CouncilWorkIntentSource.ts` | **RUNTIME_CODE** |
| `4d470843` | fix: deduplicate pending council learning intents | `ui/command-center/tools/council/learning/ApprovedLearningConsumer.ts` | **RUNTIME_CODE** |
| `4d470843` | fix: deduplicate pending council learning intents | `ui/command-center/tools/council/learning/__tests__/ApprovedLearningConsumer.test.ts` | **RUNTIME_CODE** |
| `cd148f43` | feat: add MysticOS continuity bootstrap | `ui/command-center/package.json` | **TOOLING_CODE** |
| `cd148f43` | feat: add MysticOS continuity bootstrap | `ui/command-center/scripts/continuity-bootstrap.ps1` | **RUNTIME_CODE** |
| `bb05f250` | test: stabilize browser reality proof capture | `ui/command-center/src/core/bicanh/evidence/integration/RealBrowserEvidenceAcquisition.test.ts` | **RUNTIME_CODE** |
| `bb05f250` | test: stabilize browser reality proof capture | `ui/command-center/src/core/bicanh/evidence/screenshot/PlaywrightBrowserScreenshotProvider.test.ts` | **RUNTIME_CODE** |
| `bb05f250` | test: stabilize browser reality proof capture | `ui/command-center/src/core/bicanh/evidence/screenshot/PlaywrightBrowserScreenshotProvider.ts` | **RUNTIME_CODE** |
| `bb05f250` | test: stabilize browser reality proof capture | `ui/command-center/src/e2e/RealityTarget.tsx` | **RUNTIME_CODE** |
| `c612bcd4` | fix: stabilize reality proof evidence authority | `ui/command-center/src/core/bicanh/consultation/channel/__tests__/CouncilConsultationChannel.test.ts` | **RUNTIME_CODE** |
| `c612bcd4` | fix: stabilize reality proof evidence authority | `ui/command-center/src/core/bicanh/consultation/evidence/CouncilBicanhEvidenceFindingConsumer.ts` | **RUNTIME_CODE** |
| `c612bcd4` | fix: stabilize reality proof evidence authority | `ui/command-center/src/core/bicanh/consultation/evidence/CouncilBicanhRealityAssessmentInvocation.ts` | **RUNTIME_CODE** |
| `c612bcd4` | fix: stabilize reality proof evidence authority | `ui/command-center/src/core/bicanh/consultation/evidence/CouncilEvidenceAuthorityEvaluator.ts` | **RUNTIME_CODE** |
| `c612bcd4` | fix: stabilize reality proof evidence authority | `ui/command-center/src/core/bicanh/consultation/evidence/__tests__/CouncilBicanhAutonomousEvidenceWorkRuntime.test.ts` | **RUNTIME_CODE** |
| `c612bcd4` | fix: stabilize reality proof evidence authority | `ui/command-center/src/core/bicanh/consultation/evidence/__tests__/CouncilEvidenceAuthorityEvaluator.test.ts` | **RUNTIME_CODE** |
| `c612bcd4` | fix: stabilize reality proof evidence authority | `ui/command-center/src/core/bicanh/evidence/verification/LiveCouncilBicanhRealityProofVerificationProvider.test.ts` | **RUNTIME_CODE** |
| `c612bcd4` | fix: stabilize reality proof evidence authority | `ui/command-center/src/core/bicanh/evidence/verification/LiveCouncilBicanhRealityProofVerificationProvider.ts` | **RUNTIME_CODE** |
| `c612bcd4` | fix: stabilize reality proof evidence authority | `ui/command-center/src/core/bicanh/evidence/verification/RealityProofAttestation.ts` | **RUNTIME_CODE** |
| `c612bcd4` | fix: stabilize reality proof evidence authority | `ui/command-center/src/core/bicanh/evidence/verification/RealityProofVerificationLifecycle.test.ts` | **RUNTIME_CODE** |
| `c612bcd4` | fix: stabilize reality proof evidence authority | `ui/command-center/src/core/bicanh/evidence/verification/RealityProofVerificationLifecycle.ts` | **RUNTIME_CODE** |
| `c612bcd4` | fix: stabilize reality proof evidence authority | `ui/command-center/src/core/bicanh/evidence/verification/RealityProofVerificationLifecycleContract.ts` | **RUNTIME_CODE** |
| `c612bcd4` | fix: stabilize reality proof evidence authority | `ui/command-center/src/core/bicanh/evidence/verification/SqliteRealityProofNonceStore.test.ts` | **RUNTIME_CODE** |
| `38c04d07` | test: integrate HTTP Reality Proof verification coverage | `ui/command-center/package.json` | **TOOLING_CODE** |
| `38c04d07` | test: integrate HTTP Reality Proof verification coverage | `ui/command-center/src/core/bicanh/evidence/verification/HttpCouncilBicanhRealityProofVerificationProvider.test.ts` | **RUNTIME_CODE** |
| `e599eb6b` | feat: integrate council Reality Proof verification | `ui/command-center/src/composition/MysticOSApplicationBootstrap.ts` | **RUNTIME_CODE** |
| `e599eb6b` | feat: integrate council Reality Proof verification | `ui/command-center/src/core/bicanh/evidence/verification/HttpCouncilBicanhRealityProofVerificationProvider.ts` | **RUNTIME_CODE** |
| `e599eb6b` | feat: integrate council Reality Proof verification | `ui/command-center/src/core/kernel/boot/__tests__/bootCommunication.council-work.observed.production.test.ts` | **RUNTIME_CODE** |
| `e599eb6b` | feat: integrate council Reality Proof verification | `ui/command-center/vite.config.ts` | **TOOLING_CODE** |
| `d05ab9a1` | fix: normalize Reality Proof evidence imports | `ui/command-center/src/core/bicanh/evidence/EvidenceContentCapture.ts` | **RUNTIME_CODE** |
| `d05ab9a1` | fix: normalize Reality Proof evidence imports | `ui/command-center/src/core/bicanh/evidence/EvidenceContract.test.ts` | **RUNTIME_CODE** |
| `d05ab9a1` | fix: normalize Reality Proof evidence imports | `ui/command-center/src/core/bicanh/evidence/EvidenceContract.ts` | **RUNTIME_CODE** |
| `d05ab9a1` | fix: normalize Reality Proof evidence imports | `ui/command-center/src/core/bicanh/evidence/EvidenceRuntimeCapture.ts` | **RUNTIME_CODE** |
| `d05ab9a1` | fix: normalize Reality Proof evidence imports | `ui/command-center/src/core/bicanh/evidence/RealityEvidenceContract.test.ts` | **RUNTIME_CODE** |
| `d05ab9a1` | fix: normalize Reality Proof evidence imports | `ui/command-center/src/core/bicanh/evidence/ScreenshotEvidenceCapture.ts` | **RUNTIME_CODE** |
| `d05ab9a1` | fix: normalize Reality Proof evidence imports | `ui/command-center/src/core/bicanh/evidence/artifact/BrowserRealityProofArtifactBuilder.test.ts` | **RUNTIME_CODE** |
| `d05ab9a1` | fix: normalize Reality Proof evidence imports | `ui/command-center/src/core/bicanh/evidence/artifact/LiveBrowserRealityProofArtifactProducer.test.ts` | **RUNTIME_CODE** |
| `d05ab9a1` | fix: normalize Reality Proof evidence imports | `ui/command-center/src/core/bicanh/evidence/artifact/testing/createBrowserRealityProofArtifactFixture.ts` | **RUNTIME_CODE** |
| `d05ab9a1` | fix: normalize Reality Proof evidence imports | `ui/command-center/src/core/bicanh/evidence/artifact/testing/createBrowserRealityProofFixture.ts` | **RUNTIME_CODE** |
| `d05ab9a1` | fix: normalize Reality Proof evidence imports | `ui/command-center/src/core/bicanh/evidence/assembly/BrowserRealityEvidenceAssembler.test.ts` | **RUNTIME_CODE** |
| `d05ab9a1` | fix: normalize Reality Proof evidence imports | `ui/command-center/src/core/bicanh/evidence/bundle/CouncilBicanhEvidenceBundleAssembler.ts` | **RUNTIME_CODE** |
| `d05ab9a1` | fix: normalize Reality Proof evidence imports | `ui/command-center/src/core/bicanh/evidence/bundle/CouncilBicanhEvidenceBundleContract.ts` | **RUNTIME_CODE** |
| `d05ab9a1` | fix: normalize Reality Proof evidence imports | `ui/command-center/src/core/bicanh/evidence/consumer/BrowserRealityEvidenceConsumer.adversarial.test.ts` | **RUNTIME_CODE** |
| `d05ab9a1` | fix: normalize Reality Proof evidence imports | `ui/command-center/src/core/bicanh/evidence/consumer/BrowserRealityEvidenceConsumer.test.ts` | **RUNTIME_CODE** |
| `d05ab9a1` | fix: normalize Reality Proof evidence imports | `ui/command-center/src/core/bicanh/evidence/content/BrowserEvidenceContentSource.test.ts` | **RUNTIME_CODE** |
| `d05ab9a1` | fix: normalize Reality Proof evidence imports | `ui/command-center/src/core/bicanh/evidence/content/BrowserEvidenceContentSource.ts` | **RUNTIME_CODE** |
| `d05ab9a1` | fix: normalize Reality Proof evidence imports | `ui/command-center/src/core/bicanh/evidence/council/EvidenceCouncilConsumer.test.ts` | **RUNTIME_CODE** |
| `d05ab9a1` | fix: normalize Reality Proof evidence imports | `ui/command-center/src/core/bicanh/evidence/council/EvidenceCouncilConsumer.ts` | **RUNTIME_CODE** |
| `d05ab9a1` | fix: normalize Reality Proof evidence imports | `ui/command-center/src/core/bicanh/evidence/dashboard/BrowserCouncilBicanhDashboardSnapshotProvider.ts` | **RUNTIME_CODE** |
| `d05ab9a1` | fix: normalize Reality Proof evidence imports | `ui/command-center/src/core/bicanh/evidence/discovery/CouncilBicanhEvidenceResourceDiscovery.ts` | **RUNTIME_CODE** |
| `d05ab9a1` | fix: normalize Reality Proof evidence imports | `ui/command-center/src/core/bicanh/evidence/discovery/NodeCouncilBicanhEvidenceResourceCatalog.ts` | **RUNTIME_CODE** |
| `d05ab9a1` | fix: normalize Reality Proof evidence imports | `ui/command-center/src/core/bicanh/evidence/fingerprint/BrowserRealityProofFingerprintContract.ts` | **RUNTIME_CODE** |
| `d05ab9a1` | fix: normalize Reality Proof evidence imports | `ui/command-center/src/core/bicanh/evidence/fingerprint/Sha256BrowserRealityProofFingerprint.ts` | **RUNTIME_CODE** |
| `d05ab9a1` | fix: normalize Reality Proof evidence imports | `ui/command-center/src/core/bicanh/evidence/fingerprint/Sha256BrowserRealityProofTargetFingerprint.test.ts` | **RUNTIME_CODE** |
| `d05ab9a1` | fix: normalize Reality Proof evidence imports | `ui/command-center/src/core/bicanh/evidence/fingerprint/Sha256BrowserRealityProofTargetFingerprint.ts` | **RUNTIME_CODE** |
| `d05ab9a1` | fix: normalize Reality Proof evidence imports | `ui/command-center/src/core/bicanh/evidence/index.ts` | **RUNTIME_CODE** |
| `d05ab9a1` | fix: normalize Reality Proof evidence imports | `ui/command-center/src/core/bicanh/evidence/integration/RealBrowserEvidenceAcquisition.test.ts` | **RUNTIME_CODE** |
| `d05ab9a1` | fix: normalize Reality Proof evidence imports | `ui/command-center/src/core/bicanh/evidence/integration/RealBrowserEvidenceChain.test.ts` | **RUNTIME_CODE** |
| `d05ab9a1` | fix: normalize Reality Proof evidence imports | `ui/command-center/src/core/bicanh/evidence/integrity/BrowserRealityProofIntegrityContract.ts` | **RUNTIME_CODE** |
| `d05ab9a1` | fix: normalize Reality Proof evidence imports | `ui/command-center/src/core/bicanh/evidence/integrity/Sha256BrowserRealityProofIntegrityVerifier.test.ts` | **RUNTIME_CODE** |
| `d05ab9a1` | fix: normalize Reality Proof evidence imports | `ui/command-center/src/core/bicanh/evidence/integrity/Sha256BrowserRealityProofIntegrityVerifier.ts` | **RUNTIME_CODE** |
| `d05ab9a1` | fix: normalize Reality Proof evidence imports | `ui/command-center/src/core/bicanh/evidence/interaction/CouncilBicanhInteractionBridge.ts` | **RUNTIME_CODE** |
| `d05ab9a1` | fix: normalize Reality Proof evidence imports | `ui/command-center/src/core/bicanh/evidence/interaction/__tests__/CouncilBicanhInteractionBridge.test.ts` | **RUNTIME_CODE** |
| `d05ab9a1` | fix: normalize Reality Proof evidence imports | `ui/command-center/src/core/bicanh/evidence/interpretation/BrowserScreenshotRealityInterpreter.test.ts` | **RUNTIME_CODE** |
| `d05ab9a1` | fix: normalize Reality Proof evidence imports | `ui/command-center/src/core/bicanh/evidence/observation/BrowserScreenshotRealityObserver.test.ts` | **RUNTIME_CODE** |
| `d05ab9a1` | fix: normalize Reality Proof evidence imports | `ui/command-center/src/core/bicanh/evidence/retrieval/BicanhFileRetrievalAdapter.ts` | **RUNTIME_CODE** |
| `d05ab9a1` | fix: normalize Reality Proof evidence imports | `ui/command-center/src/core/bicanh/evidence/retrieval/BicanhHostRuntimeEvidenceBridge.ts` | **RUNTIME_CODE** |
| `d05ab9a1` | fix: normalize Reality Proof evidence imports | `ui/command-center/src/core/bicanh/evidence/retrieval/BicanhRuntimeFileProvider.ts` | **RUNTIME_CODE** |
| `d05ab9a1` | fix: normalize Reality Proof evidence imports | `ui/command-center/src/core/bicanh/evidence/retrieval/BicanhRuntimeFileReader.ts` | **RUNTIME_CODE** |
| `d05ab9a1` | fix: normalize Reality Proof evidence imports | `ui/command-center/src/core/bicanh/evidence/retrieval/BrowserCouncilBicanhCodeEvidenceProvider.ts` | **RUNTIME_CODE** |
| `d05ab9a1` | fix: normalize Reality Proof evidence imports | `ui/command-center/src/core/bicanh/evidence/retrieval/BrowserCouncilBicanhEvidenceFileProvider.test.ts` | **RUNTIME_CODE** |
| `d05ab9a1` | fix: normalize Reality Proof evidence imports | `ui/command-center/src/core/bicanh/evidence/retrieval/CouncilBicanhEvidenceQueryResolver.ts` | **RUNTIME_CODE** |
| `d05ab9a1` | fix: normalize Reality Proof evidence imports | `ui/command-center/src/core/bicanh/evidence/retrieval/CouncilBicanhEvidenceQueryService.ts` | **RUNTIME_CODE** |
| `d05ab9a1` | fix: normalize Reality Proof evidence imports | `ui/command-center/src/core/bicanh/evidence/retrieval/CouncilBicanhEvidenceRetrievalContract.ts` | **RUNTIME_CODE** |
| `d05ab9a1` | fix: normalize Reality Proof evidence imports | `ui/command-center/src/core/bicanh/evidence/retrieval/CouncilBicanhEvidenceRetrievalService.ts` | **RUNTIME_CODE** |
| `d05ab9a1` | fix: normalize Reality Proof evidence imports | `ui/command-center/src/core/bicanh/evidence/retrieval/CouncilBicanhFileContentRetrievalService.ts` | **RUNTIME_CODE** |
| `d05ab9a1` | fix: normalize Reality Proof evidence imports | `ui/command-center/src/core/bicanh/evidence/retrieval/NodeCouncilBicanhCodeDiscovery.ts` | **RUNTIME_CODE** |
| `d05ab9a1` | fix: normalize Reality Proof evidence imports | `ui/command-center/src/core/bicanh/evidence/retrieval/NodeCouncilBicanhEvidenceFileProvider.ts` | **RUNTIME_CODE** |
| `d05ab9a1` | fix: normalize Reality Proof evidence imports | `ui/command-center/src/core/bicanh/evidence/retrieval/__tests__/BicanhFileRetrieval.test.ts` | **RUNTIME_CODE** |
| `d05ab9a1` | fix: normalize Reality Proof evidence imports | `ui/command-center/src/core/bicanh/evidence/retrieval/__tests__/BicanhHostRuntimeEvidenceBridge.test.ts` | **RUNTIME_CODE** |
| `d05ab9a1` | fix: normalize Reality Proof evidence imports | `ui/command-center/src/core/bicanh/evidence/retrieval/__tests__/BicanhRuntimeFileProvider.test.ts` | **RUNTIME_CODE** |
| `d05ab9a1` | fix: normalize Reality Proof evidence imports | `ui/command-center/src/core/bicanh/evidence/retrieval/__tests__/CouncilBicanhEvidenceRetrieval.test.ts` | **RUNTIME_CODE** |
| `d05ab9a1` | fix: normalize Reality Proof evidence imports | `ui/command-center/src/core/bicanh/evidence/retrieval/__tests__/CouncilBicanhFileContentRetrieval.test.ts` | **RUNTIME_CODE** |
| `d05ab9a1` | fix: normalize Reality Proof evidence imports | `ui/command-center/src/core/bicanh/evidence/retrieval/runCouncilFileRetrieval.ts` | **RUNTIME_CODE** |
| `d05ab9a1` | fix: normalize Reality Proof evidence imports | `ui/command-center/src/core/bicanh/evidence/routing/EvidenceResponseRouter.test.ts` | **RUNTIME_CODE** |
| `d05ab9a1` | fix: normalize Reality Proof evidence imports | `ui/command-center/src/core/bicanh/evidence/routing/EvidenceResponseRouter.ts` | **RUNTIME_CODE** |
| `d05ab9a1` | fix: normalize Reality Proof evidence imports | `ui/command-center/src/core/bicanh/evidence/runtime/BrowserEvidenceRuntimeSource.test.ts` | **RUNTIME_CODE** |
| `d05ab9a1` | fix: normalize Reality Proof evidence imports | `ui/command-center/src/core/bicanh/evidence/runtime/PlaywrightBrowserRuntimeOwner.test.ts` | **RUNTIME_CODE** |
| `d05ab9a1` | fix: normalize Reality Proof evidence imports | `ui/command-center/src/core/bicanh/evidence/runtime/__tests__/BootCommunicationPlaywrightIsolatedWorker.test.ts` | **RUNTIME_CODE** |
| `d05ab9a1` | fix: normalize Reality Proof evidence imports | `ui/command-center/src/core/bicanh/evidence/screenshot/BrowserScreenshotEvidenceSource.test.ts` | **RUNTIME_CODE** |
| `d05ab9a1` | fix: normalize Reality Proof evidence imports | `ui/command-center/src/core/bicanh/evidence/screenshot/BrowserScreenshotEvidenceSource.ts` | **RUNTIME_CODE** |
| `d05ab9a1` | fix: normalize Reality Proof evidence imports | `ui/command-center/src/core/bicanh/evidence/screenshot/MysticEyesScreenshotAdapter.test.ts` | **RUNTIME_CODE** |
| `d05ab9a1` | fix: normalize Reality Proof evidence imports | `ui/command-center/src/core/bicanh/evidence/screenshot/MysticEyesScreenshotAdapter.ts` | **RUNTIME_CODE** |
| `d05ab9a1` | fix: normalize Reality Proof evidence imports | `ui/command-center/src/core/bicanh/evidence/screenshot/PlaywrightBrowserScreenshotProvider.test.ts` | **RUNTIME_CODE** |
| `d05ab9a1` | fix: normalize Reality Proof evidence imports | `ui/command-center/src/core/bicanh/evidence/serialization/BrowserRealityProofArtifactSerializerContract.ts` | **RUNTIME_CODE** |
| `d05ab9a1` | fix: normalize Reality Proof evidence imports | `ui/command-center/src/core/bicanh/evidence/serialization/JsonBrowserRealityProofArtifactSerializer.test.ts` | **RUNTIME_CODE** |
| `d05ab9a1` | fix: normalize Reality Proof evidence imports | `ui/command-center/src/core/bicanh/evidence/serialization/JsonBrowserRealityProofArtifactSerializer.ts` | **RUNTIME_CODE** |
| `d05ab9a1` | fix: normalize Reality Proof evidence imports | `ui/command-center/src/core/bicanh/evidence/verification/BrowserRealityProofVerificationGate.test.ts` | **RUNTIME_CODE** |
| `d05ab9a1` | fix: normalize Reality Proof evidence imports | `ui/command-center/src/core/bicanh/evidence/verification/BrowserRealityProofVerificationGate.ts` | **RUNTIME_CODE** |
| `d05ab9a1` | fix: normalize Reality Proof evidence imports | `ui/command-center/src/core/bicanh/evidence/verification/CouncilBicanhRealityProofVerificationProvider.ts` | **RUNTIME_CODE** |
| `d05ab9a1` | fix: normalize Reality Proof evidence imports | `ui/command-center/src/core/bicanh/evidence/verification/DurableRealityProofVerificationBuilder.test.ts` | **RUNTIME_CODE** |
| `d05ab9a1` | fix: normalize Reality Proof evidence imports | `ui/command-center/src/core/bicanh/evidence/verification/DurableRealityProofVerificationBuilder.ts` | **RUNTIME_CODE** |
| `d05ab9a1` | fix: normalize Reality Proof evidence imports | `ui/command-center/src/core/bicanh/evidence/verification/HttpRealityProofAttestationExchange.test.ts` | **RUNTIME_CODE** |
| `d05ab9a1` | fix: normalize Reality Proof evidence imports | `ui/command-center/src/core/bicanh/evidence/verification/JsonRealityProofVerificationHistoryIntegrityPersistence.ts` | **RUNTIME_CODE** |
| `d05ab9a1` | fix: normalize Reality Proof evidence imports | `ui/command-center/src/core/bicanh/evidence/verification/JsonRealityProofVerificationSerializer.test.ts` | **RUNTIME_CODE** |
| `d05ab9a1` | fix: normalize Reality Proof evidence imports | `ui/command-center/src/core/bicanh/evidence/verification/JsonRealityProofVerificationSerializer.ts` | **RUNTIME_CODE** |
| `d05ab9a1` | fix: normalize Reality Proof evidence imports | `ui/command-center/src/core/bicanh/evidence/verification/LiveCouncilBicanhRealityProofVerificationProvider.test.ts` | **RUNTIME_CODE** |
| `d05ab9a1` | fix: normalize Reality Proof evidence imports | `ui/command-center/src/core/bicanh/evidence/verification/RealityProofVerificationContinuityVerifier.test.ts` | **RUNTIME_CODE** |
| `d05ab9a1` | fix: normalize Reality Proof evidence imports | `ui/command-center/src/core/bicanh/evidence/verification/RealityProofVerificationContinuityVerifier.ts` | **RUNTIME_CODE** |
| `d05ab9a1` | fix: normalize Reality Proof evidence imports | `ui/command-center/src/core/bicanh/evidence/verification/RealityProofVerificationHistoryAppender.test.ts` | **RUNTIME_CODE** |
| `d05ab9a1` | fix: normalize Reality Proof evidence imports | `ui/command-center/src/core/bicanh/evidence/verification/RealityProofVerificationHistoryAppender.ts` | **RUNTIME_CODE** |
| `d05ab9a1` | fix: normalize Reality Proof evidence imports | `ui/command-center/src/core/bicanh/evidence/verification/RealityProofVerificationHistoryIntegrityContinuityContract.ts` | **RUNTIME_CODE** |
| `d05ab9a1` | fix: normalize Reality Proof evidence imports | `ui/command-center/src/core/bicanh/evidence/verification/RealityProofVerificationHistoryIntegrityContinuityVerifier.test.ts` | **RUNTIME_CODE** |
| `d05ab9a1` | fix: normalize Reality Proof evidence imports | `ui/command-center/src/core/bicanh/evidence/verification/RealityProofVerificationHistoryIntegrityContinuityVerifier.ts` | **RUNTIME_CODE** |
| `d05ab9a1` | fix: normalize Reality Proof evidence imports | `ui/command-center/src/core/bicanh/evidence/verification/RealityProofVerificationHistoryIntegrityEvidenceRecordBuilder.test.ts` | **RUNTIME_CODE** |
| `d05ab9a1` | fix: normalize Reality Proof evidence imports | `ui/command-center/src/core/bicanh/evidence/verification/RealityProofVerificationHistoryIntegrityEvidenceRecordBuilder.ts` | **RUNTIME_CODE** |
| `d05ab9a1` | fix: normalize Reality Proof evidence imports | `ui/command-center/src/core/bicanh/evidence/verification/RealityProofVerificationHistoryIntegrityEvidenceRecordContract.ts` | **RUNTIME_CODE** |
| `d05ab9a1` | fix: normalize Reality Proof evidence imports | `ui/command-center/src/core/bicanh/evidence/verification/RealityProofVerificationHistoryIntegrityPersistence.test.ts` | **RUNTIME_CODE** |
| `d05ab9a1` | fix: normalize Reality Proof evidence imports | `ui/command-center/src/core/bicanh/evidence/verification/RealityProofVerificationHistoryIntegrityRehydrationContract.ts` | **RUNTIME_CODE** |
| `d05ab9a1` | fix: normalize Reality Proof evidence imports | `ui/command-center/src/core/bicanh/evidence/verification/RealityProofVerificationHistoryIntegrityRehydrator.test.ts` | **RUNTIME_CODE** |
| `d05ab9a1` | fix: normalize Reality Proof evidence imports | `ui/command-center/src/core/bicanh/evidence/verification/RealityProofVerificationHistoryIntegrityRehydrator.ts` | **RUNTIME_CODE** |
| `d05ab9a1` | fix: normalize Reality Proof evidence imports | `ui/command-center/src/core/bicanh/evidence/verification/RealityProofVerificationHistoryIntegrityVerifier.test.ts` | **RUNTIME_CODE** |
| `d05ab9a1` | fix: normalize Reality Proof evidence imports | `ui/command-center/src/core/bicanh/evidence/verification/RealityProofVerificationHistoryIntegrityVerifier.ts` | **RUNTIME_CODE** |
| `d05ab9a1` | fix: normalize Reality Proof evidence imports | `ui/command-center/src/core/bicanh/evidence/verification/RealityProofVerificationLifecycle.test.ts` | **RUNTIME_CODE** |
| `d05ab9a1` | fix: normalize Reality Proof evidence imports | `ui/command-center/src/core/bicanh/evidence/verification/RealityProofVerificationLifecycle.ts` | **RUNTIME_CODE** |
| `d05ab9a1` | fix: normalize Reality Proof evidence imports | `ui/command-center/src/core/bicanh/evidence/verification/RealityProofVerificationLifecycleContract.ts` | **RUNTIME_CODE** |
| `d05ab9a1` | fix: normalize Reality Proof evidence imports | `ui/command-center/src/core/bicanh/evidence/verification/RealityProofVerificationRehydrator.test.ts` | **RUNTIME_CODE** |
| `d05ab9a1` | fix: normalize Reality Proof evidence imports | `ui/command-center/src/core/bicanh/evidence/verification/RealityProofVerificationRehydrator.ts` | **RUNTIME_CODE** |
| `d05ab9a1` | fix: normalize Reality Proof evidence imports | `ui/command-center/src/core/bicanh/evidence/verification/RealityProofVerificationSerializationContract.ts` | **RUNTIME_CODE** |
| `d05ab9a1` | fix: normalize Reality Proof evidence imports | `ui/command-center/tools/fix-reality-proof-imports.ps1` | **RUNTIME_CODE** |
| `9b050fb4` | feat: harden Reality Proof attestation and provider wiring | `ui/command-center/src/core/bicanh/consultation/evidence/CouncilAutonomousEvidenceDecisionBridge.ts` | **RUNTIME_CODE** |
| `9b050fb4` | feat: harden Reality Proof attestation and provider wiring | `ui/command-center/src/core/bicanh/consultation/evidence/__tests__/CouncilAutonomousEvidenceDecisionBridge.test.ts` | **RUNTIME_CODE** |
| `9b050fb4` | feat: harden Reality Proof attestation and provider wiring | `ui/command-center/src/core/bicanh/consultation/evidence/__tests__/CouncilBicanhAutonomousEvidenceWork.test.ts` | **RUNTIME_CODE** |
| `9b050fb4` | feat: harden Reality Proof attestation and provider wiring | `ui/command-center/src/core/bicanh/consultation/evidence/__tests__/CouncilBicanhAutonomousEvidenceWorkLifecycle.test.ts` | **RUNTIME_CODE** |
| `9b050fb4` | feat: harden Reality Proof attestation and provider wiring | `ui/command-center/src/core/bicanh/consultation/evidence/__tests__/CouncilBicanhEvidenceDecisionContext.test.tsx` | **RUNTIME_CODE** |
| `9b050fb4` | feat: harden Reality Proof attestation and provider wiring | `ui/command-center/src/core/bicanh/consultation/evidence/__tests__/CouncilBicanhRealityAssessment.test.tsx` | **RUNTIME_CODE** |
| `9b050fb4` | feat: harden Reality Proof attestation and provider wiring | `ui/command-center/src/core/bicanh/consultation/evidence/__tests__/CouncilBicanhRealityAssessmentInvocation.test.ts` | **RUNTIME_CODE** |
| `9b050fb4` | feat: harden Reality Proof attestation and provider wiring | `ui/command-center/src/core/bicanh/consultation/reality/CouncilRealityInspectionHttpProvider.ts` | **RUNTIME_CODE** |
| `9b050fb4` | feat: harden Reality Proof attestation and provider wiring | `ui/command-center/src/core/bicanh/consultation/reality/__tests__/CouncilBicanhRealityInspectionInvocation.test.ts` | **RUNTIME_CODE** |
| `9b050fb4` | feat: harden Reality Proof attestation and provider wiring | `ui/command-center/src/core/bicanh/consultation/reality/__tests__/CouncilRealityInspectionHttpProvider.test.ts` | **RUNTIME_CODE** |
| `9b050fb4` | feat: harden Reality Proof attestation and provider wiring | `ui/command-center/src/core/bicanh/evidence/artifact/BrowserRealityProofArtifactProducer.ts` | **RUNTIME_CODE** |
| `9b050fb4` | feat: harden Reality Proof attestation and provider wiring | `ui/command-center/src/core/bicanh/evidence/artifact/LiveBrowserRealityProofArtifactProducer.test.ts` | **RUNTIME_CODE** |
| `9b050fb4` | feat: harden Reality Proof attestation and provider wiring | `ui/command-center/src/core/bicanh/evidence/fingerprint/Sha256BrowserRealityProofTargetFingerprint.ts` | **RUNTIME_CODE** |
| `9b050fb4` | feat: harden Reality Proof attestation and provider wiring | `ui/command-center/src/core/bicanh/evidence/integrity/Sha256BrowserRealityProofIntegrityVerifier.test.ts` | **RUNTIME_CODE** |
| `9b050fb4` | feat: harden Reality Proof attestation and provider wiring | `ui/command-center/src/core/bicanh/evidence/runtime/PlaywrightBrowserRuntimeOwner.test.ts` | **RUNTIME_CODE** |
| `9b050fb4` | feat: harden Reality Proof attestation and provider wiring | `ui/command-center/src/core/bicanh/evidence/runtime/PlaywrightBrowserRuntimeOwner.ts` | **RUNTIME_CODE** |
| `9b050fb4` | feat: harden Reality Proof attestation and provider wiring | `ui/command-center/src/core/bicanh/evidence/runtime/__tests__/LiveBrowserRealityProofArtifactProducerIsolatedWorker.test.ts` | **RUNTIME_CODE** |
| `9b050fb4` | feat: harden Reality Proof attestation and provider wiring | `ui/command-center/src/core/bicanh/evidence/screenshot/PlaywrightBrowserScreenshotProvider.test.ts` | **RUNTIME_CODE** |
| `9b050fb4` | feat: harden Reality Proof attestation and provider wiring | `ui/command-center/src/core/bicanh/evidence/verification/BrowserRealityProofVerificationGate.test.ts` | **RUNTIME_CODE** |
| `9b050fb4` | feat: harden Reality Proof attestation and provider wiring | `ui/command-center/src/core/bicanh/evidence/verification/BrowserRealityProofVerificationGate.ts` | **RUNTIME_CODE** |
| `9b050fb4` | feat: harden Reality Proof attestation and provider wiring | `ui/command-center/src/core/bicanh/evidence/verification/HttpRealityProofAttestationExchange.test.ts` | **RUNTIME_CODE** |
| `9b050fb4` | feat: harden Reality Proof attestation and provider wiring | `ui/command-center/src/core/bicanh/evidence/verification/HttpRealityProofAttestationExchange.ts` | **RUNTIME_CODE** |
| `9b050fb4` | feat: harden Reality Proof attestation and provider wiring | `ui/command-center/src/core/bicanh/evidence/verification/LiveCouncilBicanhRealityProofVerificationProvider.test.ts` | **RUNTIME_CODE** |
| `9b050fb4` | feat: harden Reality Proof attestation and provider wiring | `ui/command-center/src/core/bicanh/evidence/verification/LiveCouncilBicanhRealityProofVerificationProvider.ts` | **RUNTIME_CODE** |
| `9b050fb4` | feat: harden Reality Proof attestation and provider wiring | `ui/command-center/src/core/bicanh/evidence/verification/RealityProofAttestation.test.ts` | **RUNTIME_CODE** |
| `9b050fb4` | feat: harden Reality Proof attestation and provider wiring | `ui/command-center/src/core/bicanh/evidence/verification/RealityProofAttestation.ts` | **RUNTIME_CODE** |
| `9b050fb4` | feat: harden Reality Proof attestation and provider wiring | `ui/command-center/src/core/bicanh/evidence/verification/RealityProofAttestationNodeHandler.test.ts` | **RUNTIME_CODE** |
| `9b050fb4` | feat: harden Reality Proof attestation and provider wiring | `ui/command-center/src/core/bicanh/evidence/verification/RealityProofAttestationNodeHandler.ts` | **RUNTIME_CODE** |
| `9b050fb4` | feat: harden Reality Proof attestation and provider wiring | `ui/command-center/src/core/bicanh/evidence/verification/RealityProofAttestationService.test.ts` | **RUNTIME_CODE** |
| `9b050fb4` | feat: harden Reality Proof attestation and provider wiring | `ui/command-center/src/core/bicanh/evidence/verification/RealityProofAttestationService.ts` | **RUNTIME_CODE** |
| `9b050fb4` | feat: harden Reality Proof attestation and provider wiring | `ui/command-center/src/core/bicanh/evidence/verification/RealityProofExpectedFingerprintResolver.test.ts` | **RUNTIME_CODE** |
| `9b050fb4` | feat: harden Reality Proof attestation and provider wiring | `ui/command-center/src/core/bicanh/evidence/verification/RealityProofExpectedFingerprintResolver.ts` | **RUNTIME_CODE** |
| `9b050fb4` | feat: harden Reality Proof attestation and provider wiring | `ui/command-center/src/core/bicanh/evidence/verification/RealityProofVerificationLifecycle.test.ts` | **RUNTIME_CODE** |
| `9b050fb4` | feat: harden Reality Proof attestation and provider wiring | `ui/command-center/src/core/bicanh/evidence/verification/RealityProofVerificationLifecycle.ts` | **RUNTIME_CODE** |
| `9b050fb4` | feat: harden Reality Proof attestation and provider wiring | `ui/command-center/src/core/bicanh/evidence/verification/SqliteRealityProofNonceStore.ts` | **RUNTIME_CODE** |
| `9b050fb4` | feat: harden Reality Proof attestation and provider wiring | `ui/command-center/src/core/kernel/boot/__tests__/bootCommunication.council-work.observed.production.test.ts` | **RUNTIME_CODE** |
| `9b050fb4` | feat: harden Reality Proof attestation and provider wiring | `ui/command-center/tools/reality-proof-verifier/fingerprint-target.ts` | **RUNTIME_CODE** |
| `9b050fb4` | feat: harden Reality Proof attestation and provider wiring | `ui/command-center/tools/reality-proof-verifier/start.ts` | **RUNTIME_CODE** |
| `9b050fb4` | feat: harden Reality Proof attestation and provider wiring | `ui/command-center/tools/reality-proof-verifier/verify.ts` | **RUNTIME_CODE** |
| `9b050fb4` | feat: harden Reality Proof attestation and provider wiring | `ui/command-center/vite.config.ts` | **TOOLING_CODE** |
| `67c089cd` | test: reject lifecycle results missing attestation audit history | `ui/command-center/src/core/bicanh/evidence/verification/LiveCouncilBicanhRealityProofVerificationProvider.test.ts` | **RUNTIME_CODE** |
| `6d4e688c` | security: require attestation provenance in returned history | `ui/command-center/src/core/bicanh/evidence/verification/LiveCouncilBicanhRealityProofVerificationProvider.ts` | **RUNTIME_CODE** |
| `66656b2e` | test: verify expired nonce pruning on challenge issuance | `ui/command-center/src/core/bicanh/evidence/verification/RealityProofAttestationService.test.ts` | **RUNTIME_CODE** |
| `28b2a50f` | security: prune expired nonce rows during challenge issuance | `ui/command-center/src/core/bicanh/evidence/verification/RealityProofAttestationService.ts` | **RUNTIME_CODE** |
| `5d7cdd0f` | ci: run build and tests even when formatting fails | `.github/workflows/mysticos-ci.yml` | **TOOLING_CODE** |
| `45f95ad8` | security: redact page-close diagnostics | `ui/command-center/src/core/bicanh/evidence/runtime/PlaywrightBrowserRuntimeOwner.ts` | **RUNTIME_CODE** |
| `310c28bc` | test: add verifier bind policy to focused suite | `ui/command-center/package.json` | **TOOLING_CODE** |
| `5edb4156` | test: enforce loopback-only verifier listener policy | `ui/command-center/tools/reality-proof-verifier/VerifierHostPolicy.test.ts` | **RUNTIME_CODE** |
| `517e5258` | security: reject remote plain-HTTP verifier binds | `ui/command-center/tools/reality-proof-verifier/start.ts` | **RUNTIME_CODE** |
| `4d1105fb` | security: define loopback-only verifier bind policy | `ui/command-center/tools/reality-proof-verifier/VerifierHostPolicy.ts` | **RUNTIME_CODE** |
| `50e86075` | security: redact browser shutdown URLs and error details | `ui/command-center/src/core/bicanh/evidence/runtime/PlaywrightBrowserRuntimeOwner.ts` | **RUNTIME_CODE** |
| `cea084e8` | test: include Council Work fail-closed integration coverage | `ui/command-center/package.json` | **TOOLING_CODE** |
| `11bc4c22` | test: require trusted attestation before Council Work can be OBSERVED | `ui/command-center/src/core/kernel/boot/__tests__/bootCommunication.council-work.observed.production.test.ts` | **RUNTIME_CODE** |
| `8ffceeab` | test: block requests to alternate ports on an allowlisted hostname | `ui/command-center/src/core/bicanh/evidence/runtime/PlaywrightBrowserRuntimeOwner.test.ts` | **RUNTIME_CODE** |
| `426d481a` | security: restrict browser requests to approved origins and ports | `ui/command-center/src/core/bicanh/evidence/runtime/PlaywrightBrowserRuntimeOwner.ts` | **RUNTIME_CODE** |
| `33f8cf72` | test: cover canonical target URL binding in verifier service | `ui/command-center/src/core/bicanh/evidence/verification/RealityProofAttestationService.test.ts` | **RUNTIME_CODE** |
| `ef4b4a26` | test: cover canonical target URL normalization | `ui/command-center/src/core/bicanh/evidence/verification/LiveCouncilBicanhRealityProofVerificationProvider.test.ts` | **RUNTIME_CODE** |
| `9912605c` | fix: normalize target URL before challenge and attestation binding | `ui/command-center/src/core/bicanh/evidence/verification/RealityProofAttestationService.ts` | **RUNTIME_CODE** |
| `8059756d` | fix: canonicalize verifier target URL at construction | `ui/command-center/src/core/bicanh/evidence/verification/LiveCouncilBicanhRealityProofVerificationProvider.ts` | **RUNTIME_CODE** |
| `cc75631b` | fix: validate expected fingerprint before running smoke-test | `ui/command-center/tools/reality-proof-verifier/verify.ts` | **RUNTIME_CODE** |
| `8001fad2` | test: include expected fingerprint configuration validation | `ui/command-center/package.json` | **TOOLING_CODE** |
| `793368f1` | fix: cover fail-closed malformed fingerprint configuration | `ui/command-center/src/core/bicanh/evidence/verification/LiveCouncilBicanhRealityProofVerificationProvider.test.ts` | **RUNTIME_CODE** |
| `1e483cb4` | test: use fixed-width SHA-256 baseline fingerprints | `ui/command-center/src/core/bicanh/evidence/verification/LiveCouncilBicanhRealityProofVerificationProvider.test.ts` | **RUNTIME_CODE** |
| `815137dc` | ci: restore read-only formatting verification | `.github/workflows/mysticos-ci.yml` | **TOOLING_CODE** |
| `e64f8483` | security: fail closed on malformed target fingerprint configuration | `ui/command-center/src/core/bicanh/evidence/verification/LiveCouncilBicanhRealityProofVerificationProvider.ts` | **RUNTIME_CODE** |
| `d1bacc35` | test: reject malformed expected fingerprints | `ui/command-center/src/core/bicanh/evidence/verification/RealityProofExpectedFingerprintResolver.test.ts` | **RUNTIME_CODE** |
| `1177b5ce` | security: accept only canonical SHA-256 baseline fingerprints | `ui/command-center/src/core/bicanh/evidence/verification/RealityProofExpectedFingerprintResolver.ts` | **RUNTIME_CODE** |
| `bc89e6bf` | fix: avoid reporting an unobserved verifier version | `ui/command-center/tools/reality-proof-verifier/verify.ts` | **RUNTIME_CODE** |
| `617dba48` | feat: expose Reality Proof transport smoke-test and focused tests | `ui/command-center/package.json` | **TOOLING_CODE** |
| `47b22bcc` | feat: add server-side Reality Proof verifier smoke test | `ui/command-center/tools/reality-proof-verifier/verify.ts` | **RUNTIME_CODE** |
| `2423c655` | test: cover authenticated HTTP attestation exchange | `ui/command-center/src/core/bicanh/evidence/verification/HttpRealityProofAttestationExchange.test.ts` | **RUNTIME_CODE** |
| `0b374b6b` | ci: persist formatter changes and rerun full verification | `.github/workflows/mysticos-ci.yml` | **TOOLING_CODE** |
| `d253e402` | test: configure allowlisted local host for Council reality inspection | `ui/command-center/src/core/bicanh/consultation/reality/__tests__/CouncilBicanhRealityInspectionInvocation.test.ts` | **RUNTIME_CODE** |
| `253f5de7` | fix: preserve verifier route prefix in HTTP exchange | `ui/command-center/src/core/bicanh/evidence/verification/HttpRealityProofAttestationExchange.ts` | **RUNTIME_CODE** |
| `9cf9de60` | feat: add bounded server-side HTTP attestation exchange | `ui/command-center/src/core/bicanh/evidence/verification/HttpRealityProofAttestationExchange.ts` | **RUNTIME_CODE** |
| `966435ab` | security: require configured allowlist for Vite Reality Inspection | `ui/command-center/vite.config.ts` | **TOOLING_CODE** |
| `4d67aade` | test: type HTTP handler requests as IncomingMessage | `ui/command-center/src/core/bicanh/evidence/verification/RealityProofAttestationNodeHandler.test.ts` | **RUNTIME_CODE** |
| `47794e7d` | fix: avoid parameter properties under erasableSyntaxOnly | `ui/command-center/src/core/bicanh/evidence/verification/RealityProofAttestationNodeHandler.ts` | **RUNTIME_CODE** |
| `3362a312` | fix: type Playwright runtime diagnostic result | `ui/command-center/src/core/bicanh/evidence/runtime/PlaywrightBrowserRuntimeOwner.ts` | **RUNTIME_CODE** |
| `d5494c27` | test: assert supported fail-closed Council assessment fields | `ui/command-center/src/core/bicanh/consultation/evidence/__tests__/CouncilBicanhRealityAssessmentInvocation.test.ts` | **RUNTIME_CODE** |
| `b72272eb` | security: keep CI read-only and formatter check-only | `.github/workflows/mysticos-ci.yml` | **TOOLING_CODE** |
| `3ad885ed` | ci: temporarily format and persist Reality Proof PR changes | `.github/workflows/mysticos-ci.yml` | **TOOLING_CODE** |
| `f1a315eb` | security: require explicit host allowlist in browser producer API | `ui/command-center/src/core/bicanh/evidence/artifact/BrowserRealityProofArtifactProducer.ts` | **RUNTIME_CODE** |
| `e865354d` | test: block redirects outside Reality Proof host allowlist | `ui/command-center/src/core/bicanh/evidence/runtime/PlaywrightBrowserRuntimeOwner.test.ts` | **RUNTIME_CODE** |
| `0719cf89` | test: use allowlisted local HTTP pages for Playwright screenshots | `ui/command-center/src/core/bicanh/evidence/screenshot/PlaywrightBrowserScreenshotProvider.test.ts` | **RUNTIME_CODE** |
| `ce6d19aa` | test: pass isolated host allowlist to Playwright producer | `ui/command-center/src/core/bicanh/evidence/runtime/__tests__/LiveBrowserRealityProofArtifactProducerIsolatedWorker.test.ts` | **RUNTIME_CODE** |
| `aa1c41ae` | test: configure exact host allowlist in browser producer fixture | `ui/command-center/src/core/bicanh/evidence/artifact/LiveBrowserRealityProofArtifactProducer.test.ts` | **RUNTIME_CODE** |
| `c67f603b` | security: validate baseline target URL before provisioning | `ui/command-center/tools/reality-proof-verifier/fingerprint-target.ts` | **RUNTIME_CODE** |
| `55381c53` | docs: clarify durable fingerprint baseline semantics | `ui/command-center/src/core/bicanh/evidence/verification/DurableRealityProofVerificationContract.ts` | **RUNTIME_CODE** |
| `3ead1510` | test: distinguish full per-capture artifact digest from stable target baseline | `ui/command-center/src/core/bicanh/evidence/integrity/Sha256BrowserRealityProofIntegrityVerifier.test.ts` | **RUNTIME_CODE** |
| `661ca309` | test: include target baseline and per-capture integrity tests | `ui/command-center/package.json` | **TOOLING_CODE** |
| `a521c177` | feat: add controlled target fingerprint provisioning tool | `ui/command-center/tools/reality-proof-verifier/fingerprint-target.ts` | **RUNTIME_CODE** |
| `c10c4ea5` | test: cover stable target fingerprint normalization | `ui/command-center/src/core/bicanh/evidence/fingerprint/Sha256BrowserRealityProofTargetFingerprint.test.ts` | **RUNTIME_CODE** |
| `c95485db` | test: distinguish stable target baseline from artifact digest | `ui/command-center/src/core/bicanh/evidence/verification/BrowserRealityProofVerificationGate.test.ts` | **RUNTIME_CODE** |
| `e3741e21` | test: use stable target fingerprint in lifecycle contract tests | `ui/command-center/src/core/bicanh/evidence/verification/RealityProofVerificationLifecycle.test.ts` | **RUNTIME_CODE** |
| `9c20f931` | security: use stable target fingerprint after signature verification | `ui/command-center/src/core/bicanh/evidence/verification/LiveCouncilBicanhRealityProofVerificationProvider.ts` | **RUNTIME_CODE** |
| `1c022b3c` | security: validate stable versioned Reality Proof target baseline | `ui/command-center/src/core/bicanh/evidence/verification/BrowserRealityProofVerificationGate.ts` | **RUNTIME_CODE** |
| `e7abc99f` | feat: define versioned stable Reality Proof target fingerprint | `ui/command-center/src/core/bicanh/evidence/fingerprint/Sha256BrowserRealityProofTargetFingerprint.ts` | **RUNTIME_CODE** |
| `2eedb3c0` | ci: run MysticOS verification for Reality Proof PR base | `.github/workflows/mysticos-ci.yml` | **TOOLING_CODE** |
| `7ab46262` | style: format provider attestation test | `ui/command-center/src/core/bicanh/evidence/verification/LiveCouncilBicanhRealityProofVerificationProvider.test.ts` | **RUNTIME_CODE** |
| `6450b6b3` | style: format persisted attestation reasons | `ui/command-center/src/core/bicanh/evidence/verification/RealityProofVerificationLifecycle.ts` | **RUNTIME_CODE** |
| `a8bd5302` | style: clarify attestation provider validation and audit marker | `ui/command-center/src/core/bicanh/evidence/verification/LiveCouncilBicanhRealityProofVerificationProvider.ts` | **RUNTIME_CODE** |
| `3d31e0e1` | security: reject unsafe configured target URLs before attestation | `ui/command-center/src/core/bicanh/evidence/verification/LiveCouncilBicanhRealityProofVerificationProvider.ts` | **RUNTIME_CODE** |
| `be9b923f` | test: include attestation audit persistence in focused suite | `ui/command-center/package.json` | **TOOLING_CODE** |
| `328da614` | test: ensure attestation provenance is persisted in history | `ui/command-center/src/core/bicanh/evidence/verification/RealityProofVerificationLifecycle.test.ts` | **RUNTIME_CODE** |
| `e494d2ee` | style: normalize attestation lifecycle contract signature | `ui/command-center/src/core/bicanh/evidence/verification/RealityProofVerificationLifecycleContract.ts` | **RUNTIME_CODE** |
| `d2811e85` | fix: expose attestation reasons in lifecycle contract | `ui/command-center/src/core/bicanh/evidence/verification/RealityProofVerificationLifecycleContract.ts` | **RUNTIME_CODE** |
| `4e114e2e` | test: assert audit lifecycle records signature verification provenance | `ui/command-center/src/core/bicanh/evidence/verification/LiveCouncilBicanhRealityProofVerificationProvider.test.ts` | **RUNTIME_CODE** |
| `7563364a` | security: pass attestation provenance into audited lifecycle | `ui/command-center/src/core/bicanh/evidence/verification/LiveCouncilBicanhRealityProofVerificationProvider.ts` | **RUNTIME_CODE** |
| `6dadaa88` | feat: persist attestation provenance in verification history | `ui/command-center/src/core/bicanh/evidence/verification/RealityProofVerificationLifecycle.ts` | **RUNTIME_CODE** |
| `6356f87d` | test: exercise lifecycle guard after attestation verification | `ui/command-center/src/core/bicanh/evidence/verification/LiveCouncilBicanhRealityProofVerificationProvider.test.ts` | **RUNTIME_CODE** |
| `91614609` | fix: validate attestation reason list at authority boundary | `ui/command-center/src/core/bicanh/consultation/evidence/CouncilBicanhRealityAssessmentInvocation.ts` | **RUNTIME_CODE** |
| `49122180` | fix: keep attestation provider fail-closed and bounded | `ui/command-center/src/core/bicanh/evidence/verification/LiveCouncilBicanhRealityProofVerificationProvider.ts` | **RUNTIME_CODE** |
| `39a894d5` | test: include Council authority gate in Reality Proof suite | `ui/command-center/package.json` | **TOOLING_CODE** |
| `80304d6b` | test: assert attestation verification is carried to Council result | `ui/command-center/src/core/bicanh/evidence/verification/LiveCouncilBicanhRealityProofVerificationProvider.test.ts` | **RUNTIME_CODE** |
| `9fc3b411` | test: block OBSERVED when attestation marker is absent | `ui/command-center/src/core/bicanh/consultation/evidence/__tests__/CouncilBicanhRealityAssessmentInvocation.test.ts` | **RUNTIME_CODE** |
| `c2f16e3a` | security: require verified attestation marker before OBSERVED | `ui/command-center/src/core/bicanh/consultation/evidence/CouncilBicanhRealityAssessmentInvocation.ts` | **RUNTIME_CODE** |
| `1dfc8fee` | security: mark signature-verified result for Council authority gate | `ui/command-center/src/core/bicanh/evidence/verification/LiveCouncilBicanhRealityProofVerificationProvider.ts` | **RUNTIME_CODE** |
| `5390f903` | test: add authority attestation tests to focused suite | `ui/command-center/package.json` | **TOOLING_CODE** |
| `47441fca` | test: reject mismatched Reality Proof challenge targets | `ui/command-center/src/core/bicanh/evidence/verification/LiveCouncilBicanhRealityProofVerificationProvider.test.ts` | **RUNTIME_CODE** |
| `f3f7ba09` | test: configure attestation verifier in authority provider tests | `ui/command-center/src/core/bicanh/evidence/verification/LiveCouncilBicanhRealityProofVerificationProvider.test.ts` | **RUNTIME_CODE** |
| `97ab579e` | test: cover signed attestation authority boundary | `ui/command-center/src/core/bicanh/evidence/verification/LiveCouncilBicanhRealityProofVerificationProvider.test.ts` | **RUNTIME_CODE** |
| `c33908bf` | security: require signed Reality Proof attestation before Council verification | `ui/command-center/src/core/bicanh/evidence/verification/LiveCouncilBicanhRealityProofVerificationProvider.ts` | **RUNTIME_CODE** |
| `c952d1f3` | test: reject missing Playwright allowlist | `ui/command-center/src/core/bicanh/evidence/runtime/PlaywrightBrowserRuntimeOwner.test.ts` | **RUNTIME_CODE** |
| `31ae4ae0` | fix: fail closed on missing browser host allowlist | `ui/command-center/src/core/bicanh/evidence/runtime/PlaywrightBrowserRuntimeOwner.ts` | **RUNTIME_CODE** |
| `f57335de` | test: require explicit Playwright host allowlist | `ui/command-center/src/core/bicanh/evidence/runtime/PlaywrightBrowserRuntimeOwner.test.ts` | **RUNTIME_CODE** |
| `ca2d963d` | security: require explicit browser network host allowlist | `ui/command-center/src/core/bicanh/evidence/runtime/PlaywrightBrowserRuntimeOwner.ts` | **RUNTIME_CODE** |
| `6f9e63dd` | security: redact browser error details from verifier logs | `ui/command-center/src/core/bicanh/evidence/runtime/PlaywrightBrowserRuntimeOwner.ts` | **RUNTIME_CODE** |
| `c043e9d1` | security: redact target URL from producer logs | `ui/command-center/src/core/bicanh/evidence/artifact/BrowserRealityProofArtifactProducer.ts` | **RUNTIME_CODE** |
| `972b62ca` | test: include browser runtime policy in Reality Proof test script | `ui/command-center/package.json` | **TOOLING_CODE** |
| `20257e95` | test: cover Playwright target allowlist and safe lifecycle | `ui/command-center/src/core/bicanh/evidence/runtime/PlaywrightBrowserRuntimeOwner.test.ts` | **RUNTIME_CODE** |
| `cb5c97c4` | security: redact target page console text from verifier logs | `ui/command-center/src/core/bicanh/evidence/runtime/PlaywrightBrowserRuntimeOwner.ts` | **RUNTIME_CODE** |
| `0e20d1ad` | security: enforce target host policy in Playwright runtime | `ui/command-center/tools/reality-proof-verifier/start.ts` | **RUNTIME_CODE** |
| `f0444d67` | feat: pass target host policy to browser producer | `ui/command-center/src/core/bicanh/evidence/artifact/BrowserRealityProofArtifactProducer.ts` | **RUNTIME_CODE** |
| `203af4ee` | security: restrict Playwright requests and redact sensitive URL logs | `ui/command-center/src/core/bicanh/evidence/runtime/PlaywrightBrowserRuntimeOwner.ts` | **RUNTIME_CODE** |
| `63590d51` | test: add focused Reality Proof test scripts | `ui/command-center/package.json` | **TOOLING_CODE** |
| `c5c6a0e6` | security: authenticate Reality Proof attestation HTTP requests | `ui/command-center/src/core/bicanh/evidence/verification/RealityProofAttestationNodeHandler.ts` | **RUNTIME_CODE** |
| `3f273047` | chore: add Reality Proof verifier start script | `ui/command-center/package.json` | **TOOLING_CODE** |
| `05134c38` | feat: add fail-closed Reality Proof verifier composition root | `ui/command-center/tools/reality-proof-verifier/start.ts` | **RUNTIME_CODE** |
| `c8e5d2e2` | test: require authentication for Reality Proof HTTP handler | `ui/command-center/src/core/bicanh/evidence/verification/RealityProofAttestationNodeHandler.test.ts` | **RUNTIME_CODE** |
| `bdc485a6` | test: require explicit Reality Proof target host allowlist | `ui/command-center/src/core/bicanh/evidence/verification/RealityProofAttestationService.test.ts` | **RUNTIME_CODE** |
| `86137e77` | security: require explicit Reality Proof target host allowlist | `ui/command-center/src/core/bicanh/evidence/verification/RealityProofAttestationService.ts` | **RUNTIME_CODE** |
| `72449f0a` | feat: add durable SQLite nonce store for Reality Proof | `ui/command-center/src/core/bicanh/evidence/verification/SqliteRealityProofNonceStore.ts` | **RUNTIME_CODE** |
| `46b22ff2` | test: cover persistent and atomic Reality Proof nonce consumption | `ui/command-center/src/core/bicanh/evidence/verification/SqliteRealityProofNonceStore.test.ts` | **RUNTIME_CODE** |
| `d074ad0c` | feat: expose challenge-based Reality Proof attestation handler | `ui/command-center/src/core/bicanh/evidence/verification/RealityProofAttestationNodeHandler.ts` | **RUNTIME_CODE** |
| `936d2d82` | test: cover Reality Proof challenge issuance and replay prevention | `ui/command-center/src/core/bicanh/evidence/verification/RealityProofAttestationService.test.ts` | **RUNTIME_CODE** |
| `3e94b895` | feat: add challenge-based Reality Proof attestation service | `ui/command-center/src/core/bicanh/evidence/verification/RealityProofAttestationService.ts` | **RUNTIME_CODE** |
| `f431c50f` | test: reject invalid targets and failed proof flags before signing | `ui/command-center/src/core/bicanh/evidence/verification/RealityProofAttestation.test.ts` | **RUNTIME_CODE** |
| `2be59cd0` | fix: bind signed attestation to valid artifact target and capture time | `ui/command-center/src/core/bicanh/evidence/verification/RealityProofAttestation.ts` | **RUNTIME_CODE** |
| `926fc3f9` | test: use RSA key pair for SHA-256 attestation signatures | `ui/command-center/src/core/bicanh/evidence/verification/RealityProofAttestation.test.ts` | **RUNTIME_CODE** |
| `c3fc27bf` | fix: make attestation canonical serialization total | `ui/command-center/src/core/bicanh/evidence/verification/RealityProofAttestation.ts` | **RUNTIME_CODE** |
| `bad9e098` | test: cover signed Reality Proof attestation verification | `ui/command-center/src/core/bicanh/evidence/verification/RealityProofAttestation.test.ts` | **RUNTIME_CODE** |
| `55487ac3` | feat: add signed Reality Proof attestation primitives | `ui/command-center/src/core/bicanh/evidence/verification/RealityProofAttestation.ts` | **RUNTIME_CODE** |
| `683b7da8` | fix: validate Reality Proof payload structure and proof flags | `ui/command-center/src/core/bicanh/consultation/reality/CouncilRealityInspectionHttpProvider.ts` | **RUNTIME_CODE** |
| `976b3815` | test: reject Reality Proof with failed screenshot integrity flag | `ui/command-center/src/core/bicanh/consultation/reality/__tests__/CouncilRealityInspectionHttpProvider.test.ts` | **RUNTIME_CODE** |
| `83f0bd7e` | test: cover synthetic Reality evidence and production endpoint policy | `ui/command-center/src/core/bicanh/consultation/reality/__tests__/CouncilRealityInspectionHttpProvider.test.ts` | **RUNTIME_CODE** |
| `fd324a9c` | fix: require explicit production inspection endpoint and reject synthetic evidence | `ui/command-center/src/core/bicanh/consultation/reality/CouncilRealityInspectionHttpProvider.ts` | **RUNTIME_CODE** |
| `f2047c55` | fix: forbid synthetic Reality Inspection fallback in production | `ui/command-center/src/core/bicanh/consultation/reality/CouncilRealityInspectionHttpProvider.ts` | **RUNTIME_CODE** |
| `52a00e00` | test: reject mismatched Reality Proof request target | `ui/command-center/src/core/bicanh/evidence/verification/LiveCouncilBicanhRealityProofVerificationProvider.test.ts` | **RUNTIME_CODE** |
| `abd1692c` | fix: bind Reality Proof verification to requested target URL | `ui/command-center/src/core/bicanh/evidence/verification/LiveCouncilBicanhRealityProofVerificationProvider.ts` | **RUNTIME_CODE** |
| `367c664d` | test: correct expected fingerprint in valid provider fixture | `ui/command-center/src/core/bicanh/evidence/verification/LiveCouncilBicanhRealityProofVerificationProvider.test.ts` | **RUNTIME_CODE** |
| `76c8be01` | test: reject inconsistent Reality Proof verification results | `ui/command-center/src/core/bicanh/evidence/verification/LiveCouncilBicanhRealityProofVerificationProvider.test.ts` | **RUNTIME_CODE** |
| `757e9219` | test: align Reality Proof verification fixtures with fail-closed contract | `ui/command-center/src/core/bicanh/evidence/verification/LiveCouncilBicanhRealityProofVerificationProvider.test.ts` | **RUNTIME_CODE** |
| `ebec5072` | fix: reject inconsistent Reality Proof verification results | `ui/command-center/src/core/bicanh/evidence/verification/LiveCouncilBicanhRealityProofVerificationProvider.ts` | **RUNTIME_CODE** |
| `d07e03e6` | chore: add targeted file verification script | `ui/command-center/scripts/verify-file.ps1` | **RUNTIME_CODE** |
| `c69e547f` | test: inject reality proof verifier in runtime tests | `ui/command-center/src/core/bicanh/consultation/evidence/__tests__/CouncilBicanhAutonomousEvidenceWorkRuntime.test.ts` | **RUNTIME_CODE** |
| `b1ad711e` | test: verify visible canvas pixels in screenshot | `ui/command-center/src/core/bicanh/evidence/screenshot/PlaywrightBrowserScreenshotProvider.test.ts` | **RUNTIME_CODE** |
| `48fb271e` | fix: preserve reality canvas in browser evidence | `ui/command-center/src/core/bicanh/evidence/screenshot/PlaywrightBrowserScreenshotProvider.ts` | **RUNTIME_CODE** |
| `bdafa9d2` | chore: synchronize MysticOS runtime and tooling updates | `ui/command-center/scripts/format-changed.mjs` | **TOOLING_CODE** |
| `bdafa9d2` | chore: synchronize MysticOS runtime and tooling updates | `ui/command-center/scripts/verify.ps1` | **TOOLING_CODE** |
| `bdafa9d2` | chore: synchronize MysticOS runtime and tooling updates | `ui/command-center/src/core/bicanh/evidence/runtime/PlaywrightBrowserRuntimeOwner.test.ts` | **RUNTIME_CODE** |
| `bdafa9d2` | chore: synchronize MysticOS runtime and tooling updates | `ui/command-center/src/core/bicanh/evidence/runtime/PlaywrightBrowserRuntimeOwner.ts` | **RUNTIME_CODE** |
| `afbba056` | build: pin Node.js and npm versions | `.nvmrc` | **TOOLING_CODE** |
| `afbba056` | build: pin Node.js and npm versions | `ui/command-center/package.json` | **TOOLING_CODE** |
| `bce140af` | test(council): align evidence authority evaluator expectations | `ui/command-center/src/core/bicanh/consultation/evidence/__tests__/CouncilEvidenceAuthorityEvaluator.test.ts` | **RUNTIME_CODE** |
| `77485e80` | fix(council): keep handoff heading ASCII on PowerShell 5.1 | `scripts/council/council-end.ps1` | **TOOLING_CODE** |
| `4c4cb680` | fix(council): make end script PowerShell 5.1 encoding-safe | `scripts/council/council-end.ps1` | **TOOLING_CODE** |
| `3d4c82b3` | fix(council): make start script PowerShell 5.1 encoding-safe | `scripts/council/council-start.ps1` | **TOOLING_CODE** |
| `8af53717` | docs(council): add field manual council-end.ps1 | `scripts/council/council-end.ps1` | **TOOLING_CODE** |
| `770066d7` | docs(council): add field manual council-start.ps1 | `scripts/council/council-start.ps1` | **TOOLING_CODE** |
| `e294df80` | fix(council): inject autonomous evidence work into runtime | `ui/command-center/src/core/council/work/CouncilWork.autonomous-evidence.decision-context.production.test.ts` | **RUNTIME_CODE** |
| `e294df80` | fix(council): inject autonomous evidence work into runtime | `ui/command-center/src/core/kernel/boot/bootCommunication.ts` | **RUNTIME_CODE** |
| `da372ed5` | wip: checkpoint Council Reality Proof authority | `.github/workflows/mysticos-ci.yml` | **TOOLING_CODE** |
| `da372ed5` | wip: checkpoint Council Reality Proof authority | `.github/workflows/python-app.yml` | **TOOLING_CODE** |
| `da372ed5` | wip: checkpoint Council Reality Proof authority | `ui/command-center/src/core/bicanh/consultation/evidence/CouncilBicanhEvidenceDecisionContextInvocation.ts` | **RUNTIME_CODE** |
| `da372ed5` | wip: checkpoint Council Reality Proof authority | `ui/command-center/src/core/bicanh/consultation/evidence/CouncilBicanhRealityAssessmentInvocation.ts` | **RUNTIME_CODE** |
| `da372ed5` | wip: checkpoint Council Reality Proof authority | `ui/command-center/src/core/bicanh/consultation/evidence/CouncilEvidenceAuthorityEvaluator.ts` | **RUNTIME_CODE** |
| `da372ed5` | wip: checkpoint Council Reality Proof authority | `ui/command-center/src/core/bicanh/consultation/evidence/__tests__/CouncilEvidenceAuthorityEvaluator.test.ts` | **RUNTIME_CODE** |
| `da372ed5` | wip: checkpoint Council Reality Proof authority | `ui/command-center/src/core/bicanh/evidence/runtime/__tests__/VitePlaywrightDOMContentLoadedIsolatedWorker.test.ts` | **RUNTIME_CODE** |
| `da372ed5` | wip: checkpoint Council Reality Proof authority | `ui/command-center/src/core/council/work/CouncilWork.autonomous-evidence.decision-context.production.test.ts` | **RUNTIME_CODE** |
| `cb92a8cb` | fix(mysticos): type constitution workflow contracts | `ui/command-center/tools/council/constitution/ConstitutionApprovalConnector.ts` | **RUNTIME_CODE** |
| `cb92a8cb` | fix(mysticos): type constitution workflow contracts | `ui/command-center/tools/council/constitution/ConstitutionApprovalWorkflow.ts` | **RUNTIME_CODE** |
| `cb92a8cb` | fix(mysticos): type constitution workflow contracts | `ui/command-center/tools/council/constitution/ConstitutionEvolutionRecord.ts` | **RUNTIME_CODE** |
| `cb92a8cb` | fix(mysticos): type constitution workflow contracts | `ui/command-center/tools/council/constitution/ConstitutionEvolutionStore.ts` | **RUNTIME_CODE** |
| `cb92a8cb` | fix(mysticos): type constitution workflow contracts | `ui/command-center/tools/council/constitution/ConstitutionImpactAnalyzer.ts` | **RUNTIME_CODE** |
| `cb92a8cb` | fix(mysticos): type constitution workflow contracts | `ui/command-center/tools/council/constitution/ConstitutionImpactReport.ts` | **RUNTIME_CODE** |
| `cb92a8cb` | fix(mysticos): type constitution workflow contracts | `ui/command-center/tools/council/constitution/ConstitutionProposalGenerator.ts` | **RUNTIME_CODE** |
| `3bc7ab43` | fix(mysticos): type bootstrap validation contracts | `ui/command-center/tools/council/bootstrap/ArchitectureStatusReader.ts` | **RUNTIME_CODE** |
| `3bc7ab43` | fix(mysticos): type bootstrap validation contracts | `ui/command-center/tools/council/bootstrap/BootstrapReport.ts` | **RUNTIME_CODE** |
| `3bc7ab43` | fix(mysticos): type bootstrap validation contracts | `ui/command-center/tools/council/bootstrap/report/UnifiedBootstrapReport.ts` | **RUNTIME_CODE** |
| `3bc7ab43` | fix(mysticos): type bootstrap validation contracts | `ui/command-center/tools/council/bootstrap/report/UnifiedBootstrapRunner.ts` | **RUNTIME_CODE** |
| `3bc7ab43` | fix(mysticos): type bootstrap validation contracts | `ui/command-center/tools/council/bootstrap/verification/BootstrapRuntimeValidator.ts` | **RUNTIME_CODE** |
| `743a3383` | fix(mysticos): type recommendation report and test fixtures | `ui/command-center/tools/council/recommendation/RecommendationReport.ts` | **RUNTIME_CODE** |
| `743a3383` | fix(mysticos): type recommendation report and test fixtures | `ui/command-center/tools/council/recommendation/RecommendationRunner.test.ts` | **RUNTIME_CODE** |
| `4218f891` | chore(mysticos): remove empty knowledge graph scripts | `ui/command-center/src/core/memory/MysticMemoryToolRegistry.generated.ts` | **RUNTIME_CODE** |
| `4218f891` | chore(mysticos): remove empty knowledge graph scripts | `ui/command-center/tools/dev/mck-civilization-knowledge-graph-001-materialize.ps1` | **RUNTIME_CODE** |
| `4218f891` | chore(mysticos): remove empty knowledge graph scripts | `ui/command-center/tools/dev/mck-civilization-knowledge-graph-002-materialize.ps1` | **RUNTIME_CODE** |
| `4218f891` | chore(mysticos): remove empty knowledge graph scripts | `ui/command-center/tools/dev/mck-civilization-knowledge-graph-003-materialize.ps1` | **RUNTIME_CODE** |
| `4218f891` | chore(mysticos): remove empty knowledge graph scripts | `ui/command-center/tools/dev/mck-civilization-knowledge-graph-004-materialize.ps1` | **RUNTIME_CODE** |
| `4218f891` | chore(mysticos): remove empty knowledge graph scripts | `ui/command-center/tools/dev/mck-civilization-knowledge-graph-005-materialize.ps1` | **RUNTIME_CODE** |
| `4218f891` | chore(mysticos): remove empty knowledge graph scripts | `ui/command-center/tools/dev/mck-civilization-knowledge-graph-006-materialize.ps1` | **RUNTIME_CODE** |
| `4218f891` | chore(mysticos): remove empty knowledge graph scripts | `ui/command-center/tools/dev/mck-civilization-knowledge-graph-007-materialize.ps1` | **RUNTIME_CODE** |
| `4218f891` | chore(mysticos): remove empty knowledge graph scripts | `ui/command-center/tools/dev/mck-civilization-knowledge-graph-008-materialize.ps1` | **RUNTIME_CODE** |
| `4218f891` | chore(mysticos): remove empty knowledge graph scripts | `ui/command-center/tools/dev/mck-civilization-knowledge-graph-009-materialize.ps1` | **RUNTIME_CODE** |
| `4218f891` | chore(mysticos): remove empty knowledge graph scripts | `ui/command-center/tools/dev/mck-civilization-knowledge-graph-010-materialize.ps1` | **RUNTIME_CODE** |
| `4218f891` | chore(mysticos): remove empty knowledge graph scripts | `ui/command-center/tools/dev/mck-civilization-knowledge-graph-011-materialize.ps1` | **RUNTIME_CODE** |
| `4218f891` | chore(mysticos): remove empty knowledge graph scripts | `ui/command-center/tools/dev/mck-civilization-knowledge-graph-012-materialize.ps1` | **RUNTIME_CODE** |
| `f5017445` | chore(mysticos): remove empty presence test stub | `ui/command-center/src/core/agent/domain/manifestation/presence/tests/ThanhDienPresenceEvolutionTest.ts` | **RUNTIME_CODE** |
| `3cc8f3e9` | chore(mysticos): remove empty semantic test stub | `ui/command-center/src/core/intelligence/eye/architecture/mutation/SemanticEmptyTest.ts` | **RUNTIME_CODE** |
| `47cfda14` | chore(mysticos): remove isolated repair simulation prototype | `ui/command-center/src/core/intelligence/eye/architecture/approval/RepairApprovalDecision.ts` | **RUNTIME_CODE** |
| `47cfda14` | chore(mysticos): remove isolated repair simulation prototype | `ui/command-center/src/core/intelligence/eye/architecture/approval/RepairApprovalGate.ts` | **RUNTIME_CODE** |
| `47cfda14` | chore(mysticos): remove isolated repair simulation prototype | `ui/command-center/src/core/intelligence/eye/architecture/approval/RepairSimulation.ts` | **RUNTIME_CODE** |
| `47cfda14` | chore(mysticos): remove isolated repair simulation prototype | `ui/command-center/src/core/intelligence/eye/architecture/approval/RepairSimulationEngine.ts` | **RUNTIME_CODE** |
| `47cfda14` | chore(mysticos): remove isolated repair simulation prototype | `ui/command-center/tools/dev/mck-eye-003-6-repair-simulation-test.ts` | **RUNTIME_CODE** |
| `056c6b70` | chore(mysticos): remove unsafe repair executor prototype | `ui/command-center/src/core/intelligence/eye/architecture/executor/ArchitectureRepairExecutor.ts` | **RUNTIME_CODE** |
| `056c6b70` | chore(mysticos): remove unsafe repair executor prototype | `ui/command-center/src/core/intelligence/eye/architecture/executor/RepairExecutionContext.ts` | **RUNTIME_CODE** |
| `056c6b70` | chore(mysticos): remove unsafe repair executor prototype | `ui/command-center/src/core/intelligence/eye/architecture/executor/RepairExecutionResult.ts` | **RUNTIME_CODE** |
| `056c6b70` | chore(mysticos): remove unsafe repair executor prototype | `ui/command-center/src/core/intelligence/eye/architecture/executor/RepairRollback.ts` | **RUNTIME_CODE** |
| `056c6b70` | chore(mysticos): remove unsafe repair executor prototype | `ui/command-center/src/core/intelligence/eye/architecture/executor/RepairTransaction.ts` | **RUNTIME_CODE** |
| `056c6b70` | chore(mysticos): remove unsafe repair executor prototype | `ui/command-center/tools/dev/mck-eye-003-7-executor-test.ts` | **RUNTIME_CODE** |
| `72e8592c` | chore(mysticos): stabilize council learning loop | `ui/command-center/src/core/council/intelligence/VerificationPatternAnalyzer.ts` | **RUNTIME_CODE** |
| `72e8592c` | chore(mysticos): stabilize council learning loop | `ui/command-center/tools/council/review/learning/LearningLoopConnector.ts` | **RUNTIME_CODE** |
| `72e8592c` | chore(mysticos): stabilize council learning loop | `ui/command-center/tools/council/review/learning/LessonExtractor.ts` | **RUNTIME_CODE** |
| `72e8592c` | chore(mysticos): stabilize council learning loop | `ui/command-center/tools/council/review/learning/SelfReviewEngine.ts` | **RUNTIME_CODE** |
| `72e8592c` | chore(mysticos): stabilize council learning loop | `ui/command-center/tools/dev/mck-eye-003-6-repair-simulation-test.ts` | **RUNTIME_CODE** |
| `72e8592c` | chore(mysticos): stabilize council learning loop | `ui/command-center/tools/mystic-brain/council-intelligence-loop-test.ts` | **RUNTIME_CODE** |
| `cb3aba3f` | feat: bind formatter automation to founder intent | `ui/command-center/package.json` | **TOOLING_CODE** |
| `cb3aba3f` | feat: bind formatter automation to founder intent | `ui/command-center/scripts/format-changed.mjs` | **TOOLING_CODE** |
| `cb3aba3f` | feat: bind formatter automation to founder intent | `ui/command-center/scripts/verify.ps1` | **TOOLING_CODE** |
| `80443adc` | security: harden Reality Proof authority evaluation | `ui/command-center/src/core/bicanh/consultation/evidence/CouncilEvidenceAuthorityEvaluator.ts` | **RUNTIME_CODE** |
| `80443adc` | security: harden Reality Proof authority evaluation | `ui/command-center/src/core/bicanh/consultation/evidence/__tests__/CouncilEvidenceAuthorityEvaluator.test.ts` | **RUNTIME_CODE** |
| `6269ea4b` | fix: harden reality evidence verification | `ui/command-center/src/core/bicanh/consultation/evidence/CouncilBicanhRealityAssessmentInvocation.ts` | **RUNTIME_CODE** |
| `6269ea4b` | fix: harden reality evidence verification | `ui/command-center/src/core/bicanh/consultation/evidence/__tests__/CouncilBicanhRealityAssessment.test.tsx` | **RUNTIME_CODE** |
| `6269ea4b` | fix: harden reality evidence verification | `ui/command-center/src/core/bicanh/evidence/consumer/BrowserRealityEvidenceConsumer.adversarial.test.ts` | **RUNTIME_CODE** |
| `6269ea4b` | fix: harden reality evidence verification | `ui/command-center/src/core/bicanh/evidence/consumer/BrowserRealityEvidenceConsumer.ts` | **RUNTIME_CODE** |
| `6269ea4b` | fix: harden reality evidence verification | `ui/command-center/src/core/bicanh/evidence/fingerprint/BrowserRealityProofFingerprintContract.ts` | **RUNTIME_CODE** |
| `6269ea4b` | fix: harden reality evidence verification | `ui/command-center/src/core/bicanh/evidence/fingerprint/Sha256BrowserRealityProofFingerprint.ts` | **RUNTIME_CODE** |
| `6269ea4b` | fix: harden reality evidence verification | `ui/command-center/src/core/bicanh/evidence/verification/BrowserRealityProofVerificationGate.ts` | **RUNTIME_CODE** |
| `cf2e907f` | chore: verify council learning approval continuity | `ui/command-center/architecture-report.json` | **RUNTIME_CODE** |
| `cf2e907f` | chore: verify council learning approval continuity | `ui/command-center/package.json` | **TOOLING_CODE** |
| `cf2e907f` | chore: verify council learning approval continuity | `ui/command-center/scripts/verify.ps1` | **TOOLING_CODE** |
| `cf2e907f` | chore: verify council learning approval continuity | `ui/command-center/src/core/bicanh/consultation/evidence/__tests__/CouncilBicanhEvidenceBundleLive.test.ts` | **RUNTIME_CODE** |
| `cf2e907f` | chore: verify council learning approval continuity | `ui/command-center/src/core/bicanh/evidence/verification/BrowserRealityProofVerificationGate.ts` | **RUNTIME_CODE** |
| `cf2e907f` | chore: verify council learning approval continuity | `ui/command-center/src/core/runtime/RuntimeHealingAutonomousLoop.ts` | **RUNTIME_CODE** |
| `cf2e907f` | chore: verify council learning approval continuity | `ui/command-center/tools/architecture/ArchitectureHistoryCleanup.ts` | **RUNTIME_CODE** |
| `cf2e907f` | chore: verify council learning approval continuity | `ui/command-center/tools/architecture/ArchitectureIntelligenceRunner.ts` | **RUNTIME_CODE** |
| `cf2e907f` | chore: verify council learning approval continuity | `ui/command-center/tools/architecture/ArchitectureReport.ts` | **RUNTIME_CODE** |
| `cf2e907f` | chore: verify council learning approval continuity | `ui/command-center/tools/architecture/governance/ApprovedViolations.ts` | **RUNTIME_CODE** |
| `cf2e907f` | chore: verify council learning approval continuity | `ui/command-center/tools/architecture/governance/GovernanceResolver.ts` | **RUNTIME_CODE** |
| `cf2e907f` | chore: verify council learning approval continuity | `ui/command-center/tools/architecture/governance/ViolationIdentityMapper.ts` | **RUNTIME_CODE** |
| `cf2e907f` | chore: verify council learning approval continuity | `ui/command-center/tools/architecture/governance/__tests__/ArchitectureReport.test.ts` | **RUNTIME_CODE** |
| `cf2e907f` | chore: verify council learning approval continuity | `ui/command-center/tools/architecture/governance/__tests__/GovernanceResolver.test.ts` | **RUNTIME_CODE** |
| `cf2e907f` | chore: verify council learning approval continuity | `ui/command-center/tools/architecture/history/2026-10-10T00-50-26-867Z.json` | **RUNTIME_CODE** |
| `cf2e907f` | chore: verify council learning approval continuity | `ui/command-center/tools/architecture/history/2026-10-10T02-30-31-221Z.json` | **RUNTIME_CODE** |
| `cf2e907f` | chore: verify council learning approval continuity | `ui/command-center/tools/architecture/run.ts` | **RUNTIME_CODE** |
| `cf2e907f` | chore: verify council learning approval continuity | `ui/command-center/tools/council/constitution/ConstitutionDiffAnalyzer.ts` | **RUNTIME_CODE** |
| `cf2e907f` | chore: verify council learning approval continuity | `ui/command-center/tools/council/constitution/ConstitutionRollbackManager.ts` | **RUNTIME_CODE** |
| `cf2e907f` | chore: verify council learning approval continuity | `ui/command-center/tools/council/constitution/ConstitutionSafetyGuard.ts` | **RUNTIME_CODE** |
| `cf2e907f` | chore: verify council learning approval continuity | `ui/command-center/tools/council/constitution/ConstitutionSnapshot.ts` | **RUNTIME_CODE** |
| `cf2e907f` | chore: verify council learning approval continuity | `ui/command-center/tools/council/dashboard/DashboardReport.ts` | **RUNTIME_CODE** |
| `cf2e907f` | chore: verify council learning approval continuity | `ui/command-center/tools/council/decision/DecisionPersistence.ts` | **RUNTIME_CODE** |
| `cf2e907f` | chore: verify council learning approval continuity | `ui/command-center/tools/council/decision/DecisionRecord.ts` | **RUNTIME_CODE** |
| `cf2e907f` | chore: verify council learning approval continuity | `ui/command-center/tools/council/decision/FounderDecisionQueue.ts` | **RUNTIME_CODE** |
| `cf2e907f` | chore: verify council learning approval continuity | `ui/command-center/tools/council/decision/storage/DecisionStore.ts` | **RUNTIME_CODE** |
| `4f7dc965` | fix(runtime): separate healing governance decisions | `ui/command-center/src/core/runtime/RuntimeHealingGovernanceFeedback.test.ts` | **RUNTIME_CODE** |
| `4f7dc965` | fix(runtime): separate healing governance decisions | `ui/command-center/src/core/runtime/RuntimeHealingGovernanceFeedbackService.ts` | **RUNTIME_CODE** |
| `4f7dc965` | fix(runtime): separate healing governance decisions | `ui/command-center/src/core/runtime/RuntimeHealingLearningSignal.test.ts` | **RUNTIME_CODE** |
| `4f7dc965` | fix(runtime): separate healing governance decisions | `ui/command-center/src/core/runtime/RuntimeHealingLearningSignal.ts` | **RUNTIME_CODE** |
| `1d13c564` | refactor(runtime): isolate healing memory governance adapter | `ui/command-center/src/core/runtime/RuntimeHealingMemoryGovernanceBridge.test.ts` | **RUNTIME_CODE** |
| `1d13c564` | refactor(runtime): isolate healing memory governance adapter | `ui/command-center/src/core/runtime/RuntimeHealingMemoryGovernanceBridge.ts` | **RUNTIME_CODE** |
| `1d13c564` | refactor(runtime): isolate healing memory governance adapter | `ui/command-center/src/core/runtime/adapters/RuntimeHealingMemoryGovernanceAdapter.ts` | **RUNTIME_CODE** |
| `61ee67e7` | refactor(runtime): decouple governance feedback from audit log | `ui/command-center/src/core/runtime/RuntimeHealingGovernanceFeedback.test.ts` | **RUNTIME_CODE** |
| `61ee67e7` | refactor(runtime): decouple governance feedback from audit log | `ui/command-center/src/core/runtime/RuntimeHealingGovernanceFeedback.ts` | **RUNTIME_CODE** |
| `61ee67e7` | refactor(runtime): decouple governance feedback from audit log | `ui/command-center/src/core/runtime/RuntimeHealingGovernanceFeedbackService.ts` | **RUNTIME_CODE** |
| `61ee67e7` | refactor(runtime): decouple governance feedback from audit log | `ui/command-center/src/core/runtime/adapters/RuntimeHealingGovernanceFeedbackAdapter.ts` | **RUNTIME_CODE** |
| `61ee67e7` | refactor(runtime): decouple governance feedback from audit log | `ui/command-center/src/core/runtime/contracts/RuntimeHealingMemoryGovernancePort.ts` | **RUNTIME_CODE** |
| `48cc7839` | chore: stabilize reality evidence verification | `ui/command-center/src/core/bicanh/consultation/channel/__tests__/CouncilAutonomousEvidenceWorkResultChannel.test.ts` | **RUNTIME_CODE** |
| `48cc7839` | chore: stabilize reality evidence verification | `ui/command-center/src/core/bicanh/consultation/evidence/CouncilBicanhAutonomousEvidenceWorkInvocation.ts` | **RUNTIME_CODE** |
| `48cc7839` | chore: stabilize reality evidence verification | `ui/command-center/src/core/bicanh/consultation/evidence/CouncilBicanhEvidenceBundleInvocation.ts` | **RUNTIME_CODE** |
| `48cc7839` | chore: stabilize reality evidence verification | `ui/command-center/src/core/bicanh/consultation/evidence/CouncilBicanhEvidenceDecisionContextInvocation.ts` | **RUNTIME_CODE** |
| `48cc7839` | chore: stabilize reality evidence verification | `ui/command-center/src/core/bicanh/consultation/evidence/CouncilBicanhEvidenceDecisionContextWorkingMemoryInvocation.ts` | **RUNTIME_CODE** |
| `48cc7839` | chore: stabilize reality evidence verification | `ui/command-center/src/core/bicanh/consultation/evidence/CouncilBicanhRealityAssessmentInvocation.ts` | **RUNTIME_CODE** |
| `48cc7839` | chore: stabilize reality evidence verification | `ui/command-center/src/core/bicanh/consultation/evidence/__tests__/CouncilBicanhEvidenceBundleLive.test.ts` | **RUNTIME_CODE** |
| `48cc7839` | chore: stabilize reality evidence verification | `ui/command-center/src/core/bicanh/consultation/evidence/__tests__/CouncilBicanhEvidenceDecisionContext.test.tsx` | **RUNTIME_CODE** |
| `48cc7839` | chore: stabilize reality evidence verification | `ui/command-center/src/core/bicanh/consultation/evidence/__tests__/CouncilBicanhFileContentLive.test.ts` | **RUNTIME_CODE** |
| `48cc7839` | chore: stabilize reality evidence verification | `ui/command-center/src/core/bicanh/consultation/evidence/__tests__/CouncilBicanhRealityAssessment.test.tsx` | **RUNTIME_CODE** |
| `48cc7839` | chore: stabilize reality evidence verification | `ui/command-center/src/core/bicanh/consultation/evidence/__tests__/CouncilBicanhRealityAssessmentInvocation.test.ts` | **RUNTIME_CODE** |
| `48cc7839` | chore: stabilize reality evidence verification | `ui/command-center/src/core/bicanh/consultation/evidence/__tests__/CouncilEvidenceAuthorityEvaluator.test.ts` | **RUNTIME_CODE** |
| `48cc7839` | chore: stabilize reality evidence verification | `ui/command-center/src/core/bicanh/evidence/retrieval/NodeCouncilBicanhEvidenceFileProvider.ts` | **RUNTIME_CODE** |
| `48cc7839` | chore: stabilize reality evidence verification | `ui/command-center/src/core/bicanh/evidence/runtime/PlaywrightBrowserRuntimeOwner.ts` | **RUNTIME_CODE** |
| `48cc7839` | chore: stabilize reality evidence verification | `ui/command-center/src/core/bicanh/evidence/screenshot/PlaywrightBrowserScreenshotProvider.ts` | **RUNTIME_CODE** |
| `48cc7839` | chore: stabilize reality evidence verification | `ui/command-center/src/core/bicanh/evidence/verification/BrowserRealityProofVerificationContract.ts` | **RUNTIME_CODE** |
| `48cc7839` | chore: stabilize reality evidence verification | `ui/command-center/src/core/bicanh/evidence/verification/BrowserRealityProofVerificationGate.test.ts` | **RUNTIME_CODE** |
| `48cc7839` | chore: stabilize reality evidence verification | `ui/command-center/src/core/bicanh/evidence/verification/BrowserRealityProofVerificationGate.ts` | **RUNTIME_CODE** |
| `48cc7839` | chore: stabilize reality evidence verification | `ui/command-center/src/core/bicanh/evidence/verification/DurableRealityProofVerificationBuilder.test.ts` | **RUNTIME_CODE** |
| `48cc7839` | chore: stabilize reality evidence verification | `ui/command-center/src/core/bicanh/evidence/verification/DurableRealityProofVerificationBuilder.ts` | **RUNTIME_CODE** |
| `48cc7839` | chore: stabilize reality evidence verification | `ui/command-center/src/core/bicanh/evidence/verification/DurableRealityProofVerificationContract.ts` | **RUNTIME_CODE** |
| `48cc7839` | chore: stabilize reality evidence verification | `ui/command-center/src/core/bicanh/evidence/verification/JsonRealityProofVerificationSerializer.test.ts` | **RUNTIME_CODE** |
| `48cc7839` | chore: stabilize reality evidence verification | `ui/command-center/src/core/bicanh/evidence/verification/JsonRealityProofVerificationSerializer.ts` | **RUNTIME_CODE** |
| `48cc7839` | chore: stabilize reality evidence verification | `ui/command-center/src/core/bicanh/evidence/verification/LiveCouncilBicanhRealityProofVerificationProvider.test.ts` | **RUNTIME_CODE** |
| `48cc7839` | chore: stabilize reality evidence verification | `ui/command-center/src/core/bicanh/evidence/verification/LiveCouncilBicanhRealityProofVerificationProvider.ts` | **RUNTIME_CODE** |
| `48cc7839` | chore: stabilize reality evidence verification | `ui/command-center/src/core/bicanh/evidence/verification/RealityProofVerificationLifecycle.test.ts` | **RUNTIME_CODE** |
| `48cc7839` | chore: stabilize reality evidence verification | `ui/command-center/src/core/bicanh/evidence/verification/RealityProofVerificationLifecycle.ts` | **RUNTIME_CODE** |
| `48cc7839` | chore: stabilize reality evidence verification | `ui/command-center/src/core/bicanh/evidence/verification/RealityProofVerificationLifecycleContract.ts` | **RUNTIME_CODE** |
| `48cc7839` | chore: stabilize reality evidence verification | `ui/command-center/src/core/kernel/boot/bootCommunication.ts` | **RUNTIME_CODE** |
| `36b35dbd` | test: strengthen council decision evidence regression coverage | `ui/command-center/src/core/council/work/__tests__/CouncilDecisionDemandAuthorizationInvocation.test.ts` | **RUNTIME_CODE** |
| `36b35dbd` | test: strengthen council decision evidence regression coverage | `ui/command-center/src/core/council/work/__tests__/CouncilDecisionDemandRuntime.test.ts` | **RUNTIME_CODE** |
| `4b4ceb09` | fix: gate council decision demand on authoritative evidence | `ui/command-center/src/core/council/work/CouncilDecisionDemandRequestFormation.ts` | **RUNTIME_CODE** |
| `4b4ceb09` | fix: gate council decision demand on authoritative evidence | `ui/command-center/src/core/council/work/__tests__/CouncilDecisionDemandRequestFormation.test.ts` | **RUNTIME_CODE** |
| `325283a1` | chore: checkpoint reality evidence contract audit | `ui/command-center/tools/architecture/history/2026-10-08T07-04-52-632Z.json` | **RUNTIME_CODE** |
| `7de03ea5` | chore: record reality evidence architecture audit | `ui/command-center/tools/architecture/history/2026-10-08T06-48-58-052Z.json` | **RUNTIME_CODE** |
| `73a64269` | feat: establish reality evidence contract | `ui/command-center/architecture-report.json` | **RUNTIME_CODE** |
| `73a64269` | feat: establish reality evidence contract | `ui/command-center/src/core/bicanh/consultation/evidence/CouncilBicanhRealityAssessmentInvocation.ts` | **RUNTIME_CODE** |
| `73a64269` | feat: establish reality evidence contract | `ui/command-center/src/core/bicanh/consultation/evidence/__tests__/CouncilBicanhRealityAssessmentInvocation.test.ts` | **RUNTIME_CODE** |
| `73a64269` | feat: establish reality evidence contract | `ui/command-center/src/core/bicanh/consultation/reality/__tests__/CouncilRealityInspectionHttpProvider.test.ts` | **RUNTIME_CODE** |
| `73a64269` | feat: establish reality evidence contract | `ui/command-center/src/core/bicanh/evidence/runtime/__tests__/TwoVitePlaywrightIsolatedWorker.test.ts` | **RUNTIME_CODE** |
| `73a64269` | feat: establish reality evidence contract | `ui/command-center/src/core/bicanh/evidence/verification/LiveCouncilBicanhRealityProofVerificationProvider.test.ts` | **RUNTIME_CODE** |
| `73a64269` | feat: establish reality evidence contract | `ui/command-center/tools/architecture/history/2026-10-08T06-30-52-561Z.json` | **RUNTIME_CODE** |
| `fd1e67e8` | feat: wire reality proof verification through council evidence | `ui/command-center/src/core/bicanh/consultation/channel/CouncilConsultationChannel.ts` | **RUNTIME_CODE** |
| `fd1e67e8` | feat: wire reality proof verification through council evidence | `ui/command-center/src/core/bicanh/consultation/channel/CouncilConsultationChannelRuntime.ts` | **RUNTIME_CODE** |
| `fd1e67e8` | feat: wire reality proof verification through council evidence | `ui/command-center/src/core/bicanh/consultation/channel/__tests__/CouncilAutonomousEvidenceWorkResultChannel.test.ts` | **RUNTIME_CODE** |
| `fd1e67e8` | feat: wire reality proof verification through council evidence | `ui/command-center/src/core/bicanh/consultation/evidence/CouncilAutonomousEvidenceAcquisition.ts` | **RUNTIME_CODE** |
| `fd1e67e8` | feat: wire reality proof verification through council evidence | `ui/command-center/src/core/bicanh/consultation/evidence/CouncilBicanhAutonomousEvidenceWorkInvocation.ts` | **RUNTIME_CODE** |
| `fd1e67e8` | feat: wire reality proof verification through council evidence | `ui/command-center/src/core/bicanh/consultation/evidence/CouncilEvidenceRequestInvocation.ts` | **RUNTIME_CODE** |
| `fd1e67e8` | feat: wire reality proof verification through council evidence | `ui/command-center/src/core/bicanh/consultation/evidence/supply/CouncilAutonomousEvidenceSupply.ts` | **RUNTIME_CODE** |
| `fd1e67e8` | feat: wire reality proof verification through council evidence | `ui/command-center/src/core/bicanh/evidence/retrieval/NodeCouncilBicanhEvidenceFileProvider.ts` | **RUNTIME_CODE** |
| `fd1e67e8` | feat: wire reality proof verification through council evidence | `ui/command-center/src/core/bicanh/evidence/verification/LiveCouncilBicanhRealityProofVerificationProvider.ts` | **RUNTIME_CODE** |
| `fd1e67e8` | feat: wire reality proof verification through council evidence | `ui/command-center/src/core/kernel/boot/bootCommunication.ts` | **RUNTIME_CODE** |
| `343e87c9` | fix: clean reality proof verification provider | `ui/command-center/src/core/bicanh/evidence/verification/LiveCouncilBicanhRealityProofVerificationProvider.ts` | **RUNTIME_CODE** |
| `bf670848` | feat: enforce rejected reality proof authority gate | `ui/command-center/src/core/bicanh/consultation/evidence/CouncilEvidenceAuthorityEvaluator.ts` | **RUNTIME_CODE** |
| `bf670848` | feat: enforce rejected reality proof authority gate | `ui/command-center/src/core/bicanh/consultation/evidence/__tests__/CouncilEvidenceAuthorityEvaluator.test.ts` | **RUNTIME_CODE** |
| `bf670848` | feat: enforce rejected reality proof authority gate | `ui/command-center/src/core/bicanh/consultation/reality/CouncilRealityInspectionHttpProvider.ts` | **RUNTIME_CODE** |
| `bf670848` | feat: enforce rejected reality proof authority gate | `ui/command-center/src/core/bicanh/consultation/reality/__tests__/CouncilRealityInspectionHttpProvider.test.ts` | **RUNTIME_CODE** |
| `bf670848` | feat: enforce rejected reality proof authority gate | `ui/command-center/src/core/bicanh/evidence/verification/LiveCouncilBicanhRealityProofVerificationProvider.test.ts` | **RUNTIME_CODE** |
| `bf670848` | feat: enforce rejected reality proof authority gate | `ui/command-center/src/core/bicanh/evidence/verification/LiveCouncilBicanhRealityProofVerificationProvider.ts` | **RUNTIME_CODE** |
| `ca4fb1b8` | test: strengthen real browser reality proof | `ui/command-center/src/core/bicanh/evidence/runtime/__tests__/LiveBrowserRealityProofArtifactProducerIsolatedWorker.test.ts` | **RUNTIME_CODE** |
| `e7305ad3` | feat: wire durable reality proof verification | `ui/command-center/src/core/bicanh/consultation/__tests__/BicanhConsultationGateway.test.ts` | **RUNTIME_CODE** |
| `e7305ad3` | feat: wire durable reality proof verification | `ui/command-center/src/core/bicanh/consultation/evidence/CouncilBicanhEvidenceBundleInvocation.ts` | **RUNTIME_CODE** |
| `e7305ad3` | feat: wire durable reality proof verification | `ui/command-center/src/core/bicanh/consultation/evidence/__tests__/CouncilBicanhEvidenceBundleLive.test.ts` | **RUNTIME_CODE** |
| `e7305ad3` | feat: wire durable reality proof verification | `ui/command-center/src/core/bicanh/consultation/evidence/__tests__/CouncilBicanhFileContentLive.test.ts` | **RUNTIME_CODE** |
| `e7305ad3` | feat: wire durable reality proof verification | `ui/command-center/src/core/bicanh/consultation/evidence/__tests__/CouncilEvidenceAuthorityEvaluator.test.ts` | **RUNTIME_CODE** |
| `e7305ad3` | feat: wire durable reality proof verification | `ui/command-center/src/core/bicanh/evidence/bundle/CouncilBicanhEvidenceBundleAssembler.ts` | **RUNTIME_CODE** |
| `e7305ad3` | feat: wire durable reality proof verification | `ui/command-center/src/core/bicanh/evidence/bundle/CouncilBicanhEvidenceBundleContract.ts` | **RUNTIME_CODE** |
| `e7305ad3` | feat: wire durable reality proof verification | `ui/command-center/src/core/bicanh/evidence/verification/CouncilBicanhRealityProofVerificationProvider.ts` | **RUNTIME_CODE** |
| `e7305ad3` | feat: wire durable reality proof verification | `ui/command-center/src/core/bicanh/evidence/verification/LiveCouncilBicanhRealityProofVerificationProvider.test.ts` | **RUNTIME_CODE** |
| `e7305ad3` | feat: wire durable reality proof verification | `ui/command-center/src/core/bicanh/evidence/verification/LiveCouncilBicanhRealityProofVerificationProvider.ts` | **RUNTIME_CODE** |
| `e7305ad3` | feat: wire durable reality proof verification | `ui/command-center/src/core/bicanh/evidence/verification/RealityProofExpectedFingerprintResolver.test.ts` | **RUNTIME_CODE** |
| `e7305ad3` | feat: wire durable reality proof verification | `ui/command-center/src/core/bicanh/evidence/verification/RealityProofExpectedFingerprintResolver.ts` | **RUNTIME_CODE** |
| `e7305ad3` | feat: wire durable reality proof verification | `ui/command-center/src/core/kernel/boot/bootCommunication.ts` | **RUNTIME_CODE** |
| `0b0c4a55` | fix: stabilize real browser reality evidence build | `ui/command-center/src/core/bicanh/consultation/evidence/__tests__/CouncilBicanhFileContentLive.test.ts` | **RUNTIME_CODE** |
| `0b0c4a55` | fix: stabilize real browser reality evidence build | `ui/command-center/src/core/bicanh/evidence/RealityEvidenceContract.ts` | **RUNTIME_CODE** |
| `0b0c4a55` | fix: stabilize real browser reality evidence build | `ui/command-center/src/core/bicanh/evidence/artifact/BrowserRealityProofArtifactProducer.ts` | **RUNTIME_CODE** |
| `0b0c4a55` | fix: stabilize real browser reality evidence build | `ui/command-center/src/core/bicanh/evidence/integration/RealBrowserEvidenceAcquisition.test.ts` | **RUNTIME_CODE** |
| `0b0c4a55` | fix: stabilize real browser reality evidence build | `ui/command-center/src/core/bicanh/evidence/screenshot/PlaywrightBrowserScreenshotProvider.ts` | **RUNTIME_CODE** |
| `803976ba` | test: compose real browser reality evidence | `ui/command-center/src/core/bicanh/evidence/RealityEvidenceContract.test.ts` | **RUNTIME_CODE** |
| `803976ba` | test: compose real browser reality evidence | `ui/command-center/src/core/bicanh/evidence/RealityEvidenceContract.ts` | **RUNTIME_CODE** |
| `803976ba` | test: compose real browser reality evidence | `ui/command-center/src/core/bicanh/evidence/artifact/BrowserRealityProofArtifactProducer.ts` | **RUNTIME_CODE** |
| `803976ba` | test: compose real browser reality evidence | `ui/command-center/src/core/bicanh/evidence/integration/RealBrowserEvidenceAcquisition.test.ts` | **RUNTIME_CODE** |
| `803976ba` | test: compose real browser reality evidence | `ui/command-center/src/core/bicanh/evidence/screenshot/PlaywrightBrowserScreenshotProvider.ts` | **RUNTIME_CODE** |
| `99a24cc0` | feat: stabilize real browser evidence runtime | `ui/command-center/src/core/bicanh/evidence/artifact/BrowserRealityProofArtifactProducer.ts` | **RUNTIME_CODE** |
| `99a24cc0` | feat: stabilize real browser evidence runtime | `ui/command-center/src/core/bicanh/evidence/runtime/PlaywrightBrowserRuntimeOwner.ts` | **RUNTIME_CODE** |
| `99a24cc0` | feat: stabilize real browser evidence runtime | `ui/command-center/src/core/bicanh/evidence/screenshot/PlaywrightBrowserScreenshotProvider.ts` | **RUNTIME_CODE** |
| `99a24cc0` | feat: stabilize real browser evidence runtime | `ui/command-center/src/test/e2e/ViteE2ERuntime.ts` | **RUNTIME_CODE** |
| `99a24cc0` | feat: stabilize real browser evidence runtime | `ui/command-center/src/ui/mystic-space/render3d/components/MysticReality3DRenderer.tsx` | **RUNTIME_CODE** |
| `99a24cc0` | feat: stabilize real browser evidence runtime | `ui/command-center/vite.config.ts` | **TOOLING_CODE** |
| `c8d43ae3` | test: make reality inspection e2e strict | `ui/command-center/src/core/bicanh/consultation/reality/CouncilRealityInspectionHttpProvider.e2e.test.ts` | **RUNTIME_CODE** |
| `c8d43ae3` | test: make reality inspection e2e strict | `ui/command-center/src/core/bicanh/consultation/reality/CouncilRealityInspectionHttpProvider.ts` | **RUNTIME_CODE** |
| `f00f443f` | fix: allow reality e2e render startup | `ui/command-center/src/core/bicanh/evidence/screenshot/PlaywrightBrowserScreenshotProvider.ts` | **RUNTIME_CODE** |
| `f88f916e` | wip: stabilize e2e runtime lifecycle | `ui/command-center/src/core/bicanh/consultation/evidence/__tests__/CouncilBicanhFileContentLive.test.ts` | **RUNTIME_CODE** |
| `f88f916e` | wip: stabilize e2e runtime lifecycle | `ui/command-center/src/core/bicanh/evidence/runtime/PlaywrightBrowserRuntimeOwner.ts` | **RUNTIME_CODE** |
| `f88f916e` | wip: stabilize e2e runtime lifecycle | `ui/command-center/src/core/bicanh/evidence/screenshot/PlaywrightBrowserScreenshotProvider.ts` | **RUNTIME_CODE** |
| `f88f916e` | wip: stabilize e2e runtime lifecycle | `ui/command-center/src/test/browser/bootstrapCouncilCommunication.ts` | **RUNTIME_CODE** |
| `f88f916e` | wip: stabilize e2e runtime lifecycle | `ui/command-center/src/test/e2e/ViteE2ERuntime.ts` | **RUNTIME_CODE** |
| `f88f916e` | wip: stabilize e2e runtime lifecycle | `ui/command-center/src/test/e2e/globalSetup.ts` | **RUNTIME_CODE** |
| `f88f916e` | wip: stabilize e2e runtime lifecycle | `ui/command-center/tsconfig.app.json` | **TOOLING_CODE** |
| `f88f916e` | wip: stabilize e2e runtime lifecycle | `ui/command-center/vitest.e2e.config.ts` | **TOOLING_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/architecture-report.json` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/eslint.config.js` | **TOOLING_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/src/core/bicanh/consultation/BicanhConsultationGateway.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/src/core/bicanh/consultation/__tests__/BicanhConsultationEvidenceBundle.test.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/src/core/bicanh/consultation/__tests__/BicanhConsultationGateway.test.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/src/core/bicanh/consultation/challenge/CouncilChallengeProtocol.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/src/core/bicanh/consultation/evidence/CouncilBicanhEvidenceBundleInvocation.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/src/core/bicanh/consultation/evidence/CouncilBicanhEvidenceRuntimeInvocation.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/src/core/bicanh/evidence/artifact/BrowserRealityProofArtifactProducer.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/src/core/bicanh/evidence/bundle/CouncilBicanhEvidenceBundleAssembler.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/src/core/bicanh/evidence/runtime/BrowserEvidenceRuntimeSource.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/src/core/bicanh/evidence/runtime/PlaywrightBrowserRuntimeOwner.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/src/core/bicanh/evidence/screenshot/PlaywrightBrowserScreenshotProvider.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/src/core/council/work/CouncilWorkContract.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/src/core/council/work/__tests__/CouncilWorkLoop.test.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/src/core/founder/council/FounderCouncilAwarenessBridge.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/src/core/founder/council/FounderCouncilAwarenessIntegration.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/src/core/founder/council/FounderCouncilAwarenessRuntimeBridge.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/src/core/founder/council/FounderCouncilBridge.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/src/core/founder/council/FounderCouncilContextInvocation.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/src/core/founder/council/FounderCouncilMemoryBridge.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/src/core/founder/council/FounderCouncilRuntime.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/src/core/founder/council/__tests__/FounderCouncilAwarenessBridge.test.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/src/core/founder/council/__tests__/FounderCouncilAwarenessIntegration.test.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/src/core/founder/council/__tests__/FounderCouncilContextInvocation.test.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/src/core/founder/council/__tests__/FounderCouncilDecisionExecutionIntegration.test.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/src/core/founder/council/__tests__/FounderCouncilDecisionExecutionLivePath.test.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/src/core/founder/council/__tests__/FounderCouncilProductionIntegration.test.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/src/core/founder/council/__tests__/FounderCouncilRuntime.test.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/src/core/kernel/boot/__tests__/bootCommunication.council-work.test.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/src/e2e/RealityTarget.tsx` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/src/test/e2e/ViteE2ERuntime.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/src/ui/mystic-space/render3d/components/MysticReality3DRenderer.tsx` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/src/ui/mystic-space/render3d/components/MysticTempleEnvironment.tsx` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/src/ui/mystic-space/render3d/scene/MysticLivingReality3DScene.tsx` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/tools/architecture/history/2026-10-05T03-36-04-525Z.json` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/tools/architecture/history/2026-10-05T05-05-13-454Z.json` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/tools/mystic-eye/adaptive/AdaptiveObservationEngine.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/tools/mystic-eye/adaptive/AdaptiveObservationPolicy.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/tools/mystic-eye/adaptive/AttentionAllocation.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/tools/mystic-eye/adaptive/AttentionAllocator.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/tools/mystic-eye/adaptive/AwarenessPatternEvolution.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/tools/mystic-eye/adaptive/AwarenessPatternEvolutionEngine.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/tools/mystic-eye/adaptive/AwarenessPriorityLearning.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/tools/mystic-eye/adaptive/AwarenessPriorityLearningEngine.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/tools/mystic-eye/adaptive/DynamicAttentionAdaptation.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/tools/mystic-eye/adaptive/DynamicAttentionEngine.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/tools/mystic-eye/adaptive/FounderAdaptiveAwareness.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/tools/mystic-eye/adaptive/FounderAdaptiveAwarenessGenerator.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/tools/mystic-eye/adaptive/SelfOptimizationEngine.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/tools/mystic-eye/adaptive/SelfOptimizationLoop.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/tools/mystic-eye/analyzer/PerceptionTrendAnalyzer.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/tools/mystic-eye/autonomous/AttentionFocus.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/tools/mystic-eye/autonomous/AttentionFocusManager.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/tools/mystic-eye/autonomous/EarlyWarning.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/tools/mystic-eye/autonomous/EarlyWarningDetector.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/tools/mystic-eye/autonomous/FounderAwarenessStream.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/tools/mystic-eye/autonomous/FounderAwarenessStreamGenerator.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/tools/mystic-eye/autonomous/PerceptionPriority.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/tools/mystic-eye/autonomous/PerceptionPriorityEngine.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/tools/mystic-eye/awareness/AwarenessSignal.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/tools/mystic-eye/awareness/AwarenessSignalGenerator.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/tools/mystic-eye/awareness/AwarenessSignalRecord.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/tools/mystic-eye/awareness/AwarenessSignalStore.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/tools/mystic-eye/brain/BrainContext.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/tools/mystic-eye/brain/BrainContextEnricher.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/tools/mystic-eye/brain/BrainPerceptionReceiver.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/tools/mystic-eye/bridge/IntelligenceBridgeContract.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/tools/mystic-eye/bridge/MysticEyeIntelligenceBridge.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/tools/mystic-eye/bridge/RuntimeEvidenceBridge.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/tools/mystic-eye/cognitive/AwarenessGraphBuilder.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/tools/mystic-eye/cognitive/AwarenessKnowledgeGraph.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/tools/mystic-eye/cognitive/ContextUnderstandingEngine.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/tools/mystic-eye/cognitive/FounderCognitiveAwareness.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/tools/mystic-eye/cognitive/FounderCognitiveAwarenessGenerator.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/tools/mystic-eye/cognitive/MeaningExtractor.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/tools/mystic-eye/cognitive/ObservationMeaning.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/tools/mystic-eye/connectors/CouncilEyeConnector.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/tools/mystic-eye/connectors/CouncilLearningConnector.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/tools/mystic-eye/connectors/EvidencePersistenceConnector.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/tools/mystic-eye/connectors/RuntimeEyeConnector.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/tools/mystic-eye/context-focus/AdaptiveLearningStrategy.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/tools/mystic-eye/context-focus/ArgumentEvaluationModel.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/tools/mystic-eye/context-focus/AttentionResourceManager.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/tools/mystic-eye/context-focus/CognitiveStateModel.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/tools/mystic-eye/context-focus/ConsensusKnowledgeAggregator.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/tools/mystic-eye/context-focus/ContextEvidenceAnalyzer.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/tools/mystic-eye/context-focus/ContextHypothesisBuilder.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/tools/mystic-eye/context-focus/ContextMeaningAnalyzer.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/tools/mystic-eye/context-focus/ContextMemoryIndexer.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/tools/mystic-eye/context-focus/ContextPerformanceAnalyzer.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/tools/mystic-eye/context-focus/ContextPriorityModel.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/tools/mystic-eye/context-focus/ContextQualityScorer.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/tools/mystic-eye/context-focus/ContextRecommendationModel.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/tools/mystic-eye/context-focus/ContextRiskAnalyzer.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/tools/mystic-eye/context-focus/DecisionModelAnalyzer.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/tools/mystic-eye/context-focus/ExperiencePatternAnalyzer.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/tools/mystic-eye/context-focus/FeedbackAnalysisModel.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/tools/mystic-eye/context-focus/FeedbackLearningEngine.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/tools/mystic-eye/context-focus/FuturePatternAnalyzer.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/tools/mystic-eye/context-focus/FutureStateSimulator.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/tools/mystic-eye/context-focus/InferenceQualityEvaluator.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/tools/mystic-eye/context-focus/InsightClassificationModel.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/tools/mystic-eye/context-focus/InsightDiscoveryModel.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/tools/mystic-eye/context-focus/InsightPriorityRanker.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/tools/mystic-eye/context-focus/InsightRankingEngine.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/tools/mystic-eye/context-focus/IntelligenceAdaptationPlanner.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/tools/mystic-eye/context-focus/IntelligenceConsensusManager.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/tools/mystic-eye/context-focus/KnowledgeAbstractionManager.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/tools/mystic-eye/context-focus/KnowledgeFeedbackLoop.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/tools/mystic-eye/context-focus/KnowledgeInferenceEngine.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/tools/mystic-eye/context-focus/LearningAdjustmentManager.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/tools/mystic-eye/context-focus/LearningPatternAnalyzer.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/tools/mystic-eye/context-focus/LearningStrategyAnalyzer.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/tools/mystic-eye/context-focus/LearningStrategyOptimizer.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/tools/mystic-eye/context-focus/LongTermImpactAnalyzer.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/tools/mystic-eye/context-focus/OptimizationFeedbackLoop.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/tools/mystic-eye/context-focus/OptimizationProposalManager.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/tools/mystic-eye/context-focus/OutcomePredictionEvaluator.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/tools/mystic-eye/context-focus/PatternRecognitionModel.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/tools/mystic-eye/context-focus/PerformanceAnalyzer.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/tools/mystic-eye/context-focus/ReasoningConsensusManager.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/tools/mystic-eye/context-focus/ReasoningPathAnalyzer.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/tools/mystic-eye/context-focus/RecommendationGenerator.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/tools/mystic-eye/context-focus/RiskOpportunityAnalyzer.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/tools/mystic-eye/context-focus/ScenarioEvaluationModel.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/tools/mystic-eye/context-focus/ScenarioModelGenerator.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/tools/mystic-eye/context-focus/ScenarioPlanningAnalyzer.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/tools/mystic-eye/context-focus/SelfImprovementEvaluator.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/tools/mystic-eye/context-focus/StrategicGuidanceModel.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/tools/mystic-eye/context-focus/StrategicOptionEvaluator.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/tools/mystic-eye/context-focus/StrategicPriorityMapper.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/tools/mystic-eye/context-focus/StrategicReasoningOutput.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/tools/mystic-eye/context-focus/StrategyOutcomeEvaluator.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/tools/mystic-eye/context-focus/StrategyRefinementModel.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/tools/mystic-eye/context-focus/UnifiedInsightModel.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/tools/mystic-eye/context-focus/WisdomPatternRecognizer.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/tools/mystic-eye/core/PerceptionSnapshot.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/tools/mystic-eye/core/SnapshotBuilder.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/tools/mystic-eye/core/SnapshotStore.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/tools/mystic-eye/dashboard/CouncilAwarenessDashboard.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/tools/mystic-eye/dashboard/CouncilAwarenessStatus.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/tools/mystic-eye/events/PerceptionEvent.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/tools/mystic-eye/feedback/IntelligenceFeedbackContract.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/tools/mystic-eye/feedback/IntelligenceFeedbackLoop.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/tools/mystic-eye/founder/FounderPerception.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/tools/mystic-eye/founder/FounderPerceptionInterface.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/tools/mystic-eye/fusion/MysticPerceptionFusionCore.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/tools/mystic-eye/intelligence/AdaptiveObservationStrategy.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/tools/mystic-eye/intelligence/EvidencePattern.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/tools/mystic-eye/intelligence/EvidencePatternRecognizer.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/tools/mystic-eye/intelligence/PerceptionAnomalyDetector.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/tools/mystic-eye/intelligence/PerceptionPredictor.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/tools/mystic-eye/intelligence/RuntimeHealthScorer.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/tools/mystic-eye/learning/LearningExtractor.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/tools/mystic-eye/learning/analyzer/LearningPatternAnalyzer.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/tools/mystic-eye/learning/storage/LessonMemoryStore.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/tools/mystic-eye/memory/AwarenessTemporalMemory.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/tools/mystic-eye/memory/AwarenessTimeline.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/tools/mystic-eye/memory/AwarenessTimelineBuilder.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/tools/mystic-eye/memory/FounderInsightExtractor.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/tools/mystic-eye/memory/FounderMemoryInsight.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/tools/mystic-eye/memory/MemoryPattern.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/tools/mystic-eye/memory/PatternMemoryRecognizer.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/tools/mystic-eye/memory/PerceptionHistory.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/tools/mystic-eye/memory/PerceptionHistoryStore.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/tools/mystic-eye/network/AwarenessFusion.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/tools/mystic-eye/network/AwarenessFusionEngine.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/tools/mystic-eye/network/AwarenessIntelligenceMesh.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/tools/mystic-eye/network/AwarenessMeshBuilder.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/tools/mystic-eye/network/CrossDomainAwarenessMap.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/tools/mystic-eye/network/CrossDomainMapper.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/tools/mystic-eye/network/FounderStrategicAwareness.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/tools/mystic-eye/network/FounderStrategicAwarenessGenerator.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/tools/mystic-eye/normalizers/ArchitecturePerceptionNormalizer.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/tools/mystic-eye/prediction/FounderForesightGenerator.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/tools/mystic-eye/prediction/FounderForesightStream.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/tools/mystic-eye/prediction/FutureAwarenessGenerator.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/tools/mystic-eye/prediction/FutureAwarenessSignal.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/tools/mystic-eye/prediction/RiskForecast.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/tools/mystic-eye/prediction/RiskForecaster.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/tools/mystic-eye/prediction/TrendPrediction.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/tools/mystic-eye/prediction/TrendPredictionEngine.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/tools/mystic-eye/proposals/ImprovementProposalGenerator.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/tools/mystic-eye/runtime/MysticEyeRuntimeService.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/tools/mystic-eye/storage/PerceptionSnapshotStore.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/tools/mystic-eye/telemetry/EyeTelemetryRecord.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/tools/mystic-eye/telemetry/EyeTelemetryStore.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/tools/mystic-eye/temporal/TemporalEvidencePattern.ts` | **RUNTIME_CODE** |
| `ddcc26d3` | chore: checkpoint reality e2e runtime investigation | `ui/command-center/tools/mystic-eye/temporal/TemporalPatternAnalyzer.ts` | **RUNTIME_CODE** |
| `2e2173fd` | stabilize Reality E2E runtime and evidence proof | `ui/command-center/src/core/bicanh/evidence/runtime/EvidenceRuntimeContract.ts` | **RUNTIME_CODE** |
| `2e2173fd` | stabilize Reality E2E runtime and evidence proof | `ui/command-center/src/core/bicanh/evidence/runtime/PlaywrightBrowserRuntimeOwner.ts` | **RUNTIME_CODE** |
| `2e2173fd` | stabilize Reality E2E runtime and evidence proof | `ui/command-center/src/core/bicanh/evidence/runtime/__tests__/LiveBrowserRealityProofArtifactProducerIsolatedWorker.test.ts` | **RUNTIME_CODE** |
| `2e2173fd` | stabilize Reality E2E runtime and evidence proof | `ui/command-center/src/core/bicanh/evidence/screenshot/PlaywrightBrowserScreenshotProvider.ts` | **RUNTIME_CODE** |
| `2e2173fd` | stabilize Reality E2E runtime and evidence proof | `ui/command-center/src/core/council/work/CouncilWorkContinuityContract.ts` | **RUNTIME_CODE** |
| `2e2173fd` | stabilize Reality E2E runtime and evidence proof | `ui/command-center/src/core/council/work/CouncilWorkContinuitySerializerContract.ts` | **RUNTIME_CODE** |
| `2e2173fd` | stabilize Reality E2E runtime and evidence proof | `ui/command-center/src/core/council/work/CouncilWorkLoop.ts` | **RUNTIME_CODE** |
| `2e2173fd` | stabilize Reality E2E runtime and evidence proof | `ui/command-center/src/core/council/work/FileCouncilWorkContinuityStore.ts` | **RUNTIME_CODE** |
| `2e2173fd` | stabilize Reality E2E runtime and evidence proof | `ui/command-center/src/core/council/work/InMemoryCouncilWorkContinuityStore.ts` | **RUNTIME_CODE** |
| `2e2173fd` | stabilize Reality E2E runtime and evidence proof | `ui/command-center/src/core/council/work/JsonCouncilWorkContinuitySerializer.ts` | **RUNTIME_CODE** |
| `2e2173fd` | stabilize Reality E2E runtime and evidence proof | `ui/command-center/src/core/council/work/__tests__/CouncilWorkLoop.test.ts` | **RUNTIME_CODE** |
| `2e2173fd` | stabilize Reality E2E runtime and evidence proof | `ui/command-center/src/core/council/work/__tests__/FileCouncilWorkContinuityStore.test.ts` | **RUNTIME_CODE** |
| `2e2173fd` | stabilize Reality E2E runtime and evidence proof | `ui/command-center/src/core/council/work/__tests__/InMemoryCouncilWorkContinuityStore.test.ts` | **RUNTIME_CODE** |
| `2e2173fd` | stabilize Reality E2E runtime and evidence proof | `ui/command-center/src/core/council/work/__tests__/JsonCouncilWorkContinuitySerializer.test.ts` | **RUNTIME_CODE** |
| `2e2173fd` | stabilize Reality E2E runtime and evidence proof | `ui/command-center/src/e2e/RealityTarget.tsx` | **RUNTIME_CODE** |
| `2e2173fd` | stabilize Reality E2E runtime and evidence proof | `ui/command-center/src/ui/mystic-space/render3d/components/MysticReality3DRenderer.tsx` | **RUNTIME_CODE** |
| `88037cff` | fix council intent activation trace | `ui/command-center/src/core/council/work/CouncilAutonomousActivation.ts` | **RUNTIME_CODE** |

### Architecture Impact

- `ui/command-center/src/core/bicanh/consultation/daily/__tests__/CouncilDailyWorkInvocation.test.ts` -> **`Contract`** -> `TRACEABLE`
- `ui/command-center/src/core/bicanh/consultation/daily/__tests__/CouncilDailyWorkInvocation.test.ts` -> **`Checkpoint`** -> `TRACEABLE`
- `ui/command-center/src/core/council/work/CouncilWorkCheckpointIntentInterpreter.ts` -> **`WorkIntent`** -> `TRACEABLE`
- `ui/command-center/src/core/council/work/CouncilWorkLoop.ts` -> **`WorkIntent`** -> `TRACEABLE`
- `ui/command-center/src/core/council/work/CouncilAutonomousActivation.test.ts` -> **`WorkIntent`** -> `TRACEABLE`
- `ui/command-center/src/core/council/work/CouncilAutonomousActivation.ts` -> **`WorkIntent`** -> `TRACEABLE`
- `ui/command-center/src/core/council/work/__tests__/CouncilAutonomousWorkRuntime.test.ts` -> **`WorkIntent`** -> `TRACEABLE`
- `ui/command-center/src/core/council/work/CouncilAutonomousWorkRuntime.ts` -> **`WorkIntent`** -> `TRACEABLE`
- `ui/command-center/src/core/council/work/CouncilWorkIntentSource.ts` -> **`WorkIntent`** -> `TRACEABLE`
- `ui/command-center/src/core/council/work/CouncilWorkIntentSource.test.ts` -> **`WorkIntent`** -> `TRACEABLE`
- `ui/command-center/src/core/council/work/CouncilAutonomousEvidenceContinuity.e2e.production.test.ts` -> **`WorkIntent`** -> `TRACEABLE`
- `ui/command-center/src/core/council/work/CouncilAutonomousEvidenceActivation.e2e.production.test.ts` -> **`WorkIntent`** -> `TRACEABLE`
- `ui/command-center/src/core/council/work/__tests__/CouncilWork.failure.recovery.e2e.production.test.ts` -> **`WorkIntent`** -> `TRACEABLE`
- `ui/command-center/src/core/council/work/__tests__/CouncilWork.intent-burst.drain.e2e.production.test.ts` -> **`WorkIntent`** -> `TRACEABLE`
- `ui/command-center/src/core/council/work/__tests__/CouncilWork.long-running.autonomy.e2e.production.test.ts` -> **`WorkIntent`** -> `TRACEABLE`
- `ui/command-center/src/core/council/work/__tests__/ProductionRealityDemandActivation.e2e.production.test.ts` -> **`WorkIntent`** -> `TRACEABLE`
- `ui/command-center/src/core/council/work/CouncilAutonomousActivation.test.ts` -> **`Activation`** -> `TRACEABLE`
- `ui/command-center/src/core/council/work/CouncilAutonomousActivation.ts` -> **`Activation`** -> `TRACEABLE`
- `ui/command-center/src/core/council/work/__tests__/CouncilAutonomousWorkRuntime.test.ts` -> **`Activation`** -> `TRACEABLE`
- `ui/command-center/src/core/council/work/CouncilAutonomousWorkRuntime.ts` -> **`Activation`** -> `TRACEABLE`
- `ui/command-center/src/core/council/work/CouncilAutonomousEvidenceContinuity.e2e.production.test.ts` -> **`Activation`** -> `TRACEABLE`
- `ui/command-center/src/core/council/work/CouncilAutonomousEvidenceActivation.e2e.production.test.ts` -> **`Activation`** -> `TRACEABLE`
- `ui/command-center/src/core/council/work/__tests__/CouncilWork.failure.recovery.e2e.production.test.ts` -> **`Activation`** -> `TRACEABLE`
- `ui/command-center/src/core/council/work/__tests__/CouncilWork.intent-burst.drain.e2e.production.test.ts` -> **`Activation`** -> `TRACEABLE`
- `ui/command-center/src/core/council/work/__tests__/CouncilWork.long-running.autonomy.e2e.production.test.ts` -> **`Activation`** -> `TRACEABLE`
- `ui/command-center/src/core/council/work/__tests__/ProductionRealityDemandActivation.e2e.production.test.ts` -> **`Activation`** -> `TRACEABLE`
- `ui/command-center/src/core/bicanh/evidence/verification/RealityProofAttestation.integration.test.ts` -> **`RealityEvidence`** -> `TRACEABLE`
- `ui/command-center/src/core/bicanh/consultation/evidence/CouncilBicanhAutonomousEvidenceWorkInvocation.ts` -> **`RealityEvidence`** -> `TRACEABLE`
- `ui/command-center/src/core/bicanh/consultation/reality/CouncilBicanhRealityInspectionInvocation.ts` -> **`RealityEvidence`** -> `TRACEABLE`
- `ui/command-center/src/core/bicanh/consultation/evidence/CouncilBicanhRealityAssessmentInvocation.ts` -> **`RealityEvidence`** -> `TRACEABLE`
- `ui/command-center/src/core/bicanh/consultation/evidence/__tests__/CouncilBicanhEvidenceDecisionContext.test.tsx` -> **`RealityEvidence`** -> `TRACEABLE`
- `ui/command-center/src/core/bicanh/consultation/evidence/__tests__/CouncilBicanhRealityAssessmentInvocation.test.ts` -> **`RealityEvidence`** -> `TRACEABLE`
- `ui/command-center/src/core/bicanh/consultation/evidence/CouncilBicanhEvidenceDecisionContextInvocation.ts` -> **`RealityEvidence`** -> `TRACEABLE`
- `ui/command-center/src/core/bicanh/consultation/evidence/CouncilBicanhEvidenceDecisionContextWorkingMemoryInvocation.ts` -> **`RealityEvidence`** -> `TRACEABLE`

> Regression evidence explains the verification decision; architecture impact is derived from existing boundary evidence.

## FOUNDER INTENT

- Source: `docs/architecture/FOUNDER-INTENT.md`
- ID: **NOT_DEFINED**
- State: **DEFINED**
- Priority: **NOT_DEFINED**
- Statement:

MysticOS SHALL minimize unnecessary manual work performed by the Founder.

When an operation is safe, deterministic, repetitive, low-risk, and objectively
verifiable, MysticOS SHALL prefer automation over manual execution.

The preferred execution order is:

**Automation > Script > Command > Manual Editing**

Automation SHALL reduce Founder cognitive load and human error without reducing
Founder authority.

The Founder retains final authority over:

- architecture
- contract semantics
- authority boundaries
- evidence provenance
- security-sensitive changes
- irreversible migrations
- governance
- final decisions
- Desired Outcome: **NOT_DEFINED**

> Founder Intent is human-owned. The Technical Map may analyze it, but must never autonomously modify it.

## INTENT -> SYSTEM ALIGNMENT

- Required boundaries: **0**
- Gap boundaries: **0**
- Review boundaries: **0**

| Founder Intent Boundary | System State | Coverage |
|---|---|---|
| - | - | NO_BOUNDARIES_DECLARED |

> Intent alignment is observational. The Map does not modify Founder Intent.

## CHECKPOINT

- ID: **A.1**
- Name: **Verified Foundation**
- State: **CLOSED**
- Verified commit: **c33d2a62**
- Test files: **518 / 518 PASS**
- Tests: **1221 / 1221 PASS**

## VERIFICATION

- Verified commit: **c33d2a62**
- Current HEAD: **d09149d4**
- Verification state: **HISTORICAL**
- Scope: **code changes exist after verified checkpoint**
- Regression required: **YES**

```text
LAST VERIFIED CODE
        v
c33d2a62
        |
        |  docs/tooling changes do not alter code baseline
        |
        v
CURRENT HEAD
d09149d4
```

## ACTIVE WORK

### A.2 - Council Daily Work Continuity

- State: **READY**
- Objective: turn a completed Daily Work result into a durable checkpoint that can drive the next work intent.


## COUNCIL WORK CHECKPOINT / SECURE RESUME

**Implementation status: code committed; focused tests and build passed; full regression review pending.**

The continuation path defines a versioned CouncilWorkCheckpoint and browser localStorage persistence. Checkpoints carry resumable request metadata, phase (RUNNING, CONTINUATION_PENDING, COMPLETED, BLOCKED), an authorized Daily Work interpretation summary, authority reasons, evidence provenance, and next-work metadata.

Security properties:
- SecurityContext is not persisted in checkpoint schemas. Activation validates the current in-memory context before reading and publishing a recovery intent, then revalidates immediately before publication.
- Raw Reality Inspection payloads and undocumented fields are not persisted. Serialization uses an explicit field whitelist and rejects unsafe request payloads.
- Resumable results must match checkpoint/resource provenance and include the canonical BICANH_EVIDENCE_AUTHORITATIVE reason, complete/available authority, and available evidence. Completed and blocked checkpoints are not re-queued.
- Runtime listens for SecurityContextManager changes so a checkpoint not resumed during Genesis can be retried when a valid context arrives. A per-runtime root-work guard prevents duplicate publication.
- Browser localStorage replaces the single checkpoint key atomically; invalid JSON/schema fails closed. This is browser-origin persistence, not a server-side durable database.

Focused regression files:
- CouncilWorkLoop.test.ts
- BrowserLocalStorageCouncilWorkCheckpointStore.test.ts
- CouncilWorkCheckpointIntentInterpreter.test.ts
- CouncilAutonomousActivation.test.ts
- CouncilAutonomousWorkRuntime.test.ts
- JsonCouncilWorkContinuitySerializer.test.ts
- FileCouncilWorkContinuityStore.test.ts

Validation gate: focused tests and command-center build passed in the integrated worktree. Full regression and security review remain required before the PR leaves Draft or the production bridge is enabled.

## ARCHITECTURE TRACE

| Boundary | State |
|---|---|
| Council Daily Work Contract | TRACEABLE |
| Council Daily Work Invocation | TRACEABLE |
| Checkpoint | TRACEABLE |
| Persistence | UNKNOWN |
| Interpretation | TRACEABLE |
| Next Work Intent | TRACEABLE |
| Autonomous Activation | TRACEABLE |
| Reality / Evidence | TRACEABLE |

> State semantics: **UNKNOWN -> FOUND -> TRACEABLE -> VERIFIED**.

## ARCHITECTURE EVIDENCE

### Council Daily Work Contract
- `src/core/bicanh/consultation/daily/__tests__/CouncilDailyWorkInterpretation.test.ts`
- `src/core/bicanh/consultation/daily/__tests__/CouncilDailyWorkInvocation.test.ts`
- `src/core/bicanh/consultation/daily/CouncilDailyWorkInterpretationContract.ts`
- `src/core/bicanh/consultation/daily/CouncilDailyWorkInvocation.ts`
- `src/core/bicanh/consultation/daily/index.ts`

### Council Daily Work Invocation
- `src/core/bicanh/consultation/daily/CouncilDailyWorkInterpretation.ts`
- `src/core/bicanh/consultation/daily/CouncilDailyWorkInvocation.ts`
- `src/core/bicanh/consultation/daily/index.ts`

### Checkpoint
- `src/core/bicanh/consultation/daily/__tests__/CouncilDailyWorkAuthorityIntegration.test.ts`
- `src/core/bicanh/consultation/daily/__tests__/CouncilDailyWorkInterpretation.test.ts`
- `src/core/bicanh/consultation/daily/__tests__/CouncilDailyWorkInvocation.test.ts`
- `src/core/bicanh/consultation/daily/CouncilDailyWorkContract.ts`
- `src/core/bicanh/consultation/daily/CouncilDailyWorkInterpretation.ts`
- `src/core/bicanh/consultation/daily/CouncilDailyWorkInvocation.ts`

### Persistence
- Evidence: **NONE**

### Interpretation
- `src/core/bicanh/consultation/daily/__tests__/CouncilDailyWorkAuthorityIntegration.test.ts`
- `src/core/bicanh/consultation/daily/__tests__/CouncilDailyWorkInterpretation.test.ts`
- `src/core/bicanh/consultation/daily/CouncilDailyWorkInterpretation.ts`
- `src/core/bicanh/consultation/daily/CouncilDailyWorkInterpretationContract.ts`
- `src/core/bicanh/consultation/daily/CouncilDailyWorkInvocation.ts`
- `src/core/bicanh/consultation/daily/index.ts`

### Next Work Intent
- `src/core/council/work/__tests__/CouncilAutonomousWorkRuntime.test.ts`
- `src/core/council/work/__tests__/CouncilGenesisActivation.test.ts`
- `src/core/council/work/__tests__/CouncilPostBootAutonomousConsumption.e2e.production.test.ts`
- `src/core/council/work/__tests__/CouncilWork.failure.recovery.e2e.production.test.ts`
- `src/core/council/work/__tests__/CouncilWork.intent-burst.drain.e2e.production.test.ts`
- `src/core/council/work/__tests__/CouncilWork.long-running.autonomy.e2e.production.test.ts`
- `src/core/council/work/__tests__/ProductionCivilizationDirectorDemand.test.ts`
- `src/core/council/work/__tests__/ProductionRealityDemandActivation.e2e.production.test.ts`
- `src/core/council/work/__tests__/ProductionRealityDemandFormation.test.ts`
- `src/core/council/work/CouncilAutonomousActivation.test.ts`
- `src/core/council/work/CouncilAutonomousActivation.ts`
- `src/core/council/work/CouncilAutonomousEvidenceActivation.e2e.production.test.ts`
- `src/core/council/work/CouncilAutonomousEvidenceContinuity.e2e.production.test.ts`
- `src/core/council/work/CouncilAutonomousWorkRuntime.ts`
- `src/core/council/work/CouncilWorkCheckpointIntentInterpreter.ts`
- `src/core/council/work/CouncilWorkIntentSource.test.ts`
- `src/core/council/work/CouncilWorkIntentSource.ts`
- `src/core/council/work/CouncilWorkLoop.ts`
- `src/core/council/work/DemandCandidateQualification.ts`
- `src/core/council/work/ProductionDemandFormationBoundary.test.ts`
- `src/core/council/work/ProductionDemandFormationBoundary.ts`
- `src/core/council/work/StrategicAwarenessDemandProducer.test.ts`
- `src/core/council/work/StrategicAwarenessDemandProducer.ts`

### Autonomous Activation
- `src/core/council/work/__tests__/CouncilAutonomousWorkRuntime.test.ts`
- `src/core/council/work/__tests__/CouncilGenesisActivation.test.ts`
- `src/core/council/work/__tests__/CouncilWork.failure.recovery.e2e.production.test.ts`
- `src/core/council/work/__tests__/CouncilWork.intent-burst.drain.e2e.production.test.ts`
- `src/core/council/work/__tests__/CouncilWork.long-running.autonomy.e2e.production.test.ts`
- `src/core/council/work/__tests__/ProductionCivilizationDirectorDemand.test.ts`
- `src/core/council/work/__tests__/ProductionRealityDemandActivation.e2e.production.test.ts`
- `src/core/council/work/__tests__/ProductionRealityDemandFormation.test.ts`
- `src/core/council/work/CouncilAutonomousActivation.test.ts`
- `src/core/council/work/CouncilAutonomousActivation.ts`
- `src/core/council/work/CouncilAutonomousEvidenceActivation.e2e.production.test.ts`
- `src/core/council/work/CouncilAutonomousEvidenceContinuity.e2e.production.test.ts`
- `src/core/council/work/CouncilAutonomousWorkRuntime.ts`

### Reality / Evidence
- `src/core/bicanh/consultation/daily/__tests__/CouncilDailyWorkAuthorityIntegration.test.ts`
- `src/core/bicanh/consultation/daily/__tests__/CouncilDailyWorkInterpretation.test.ts`
- `src/core/bicanh/consultation/daily/CouncilDailyWorkContract.ts`
- `src/core/bicanh/consultation/daily/CouncilDailyWorkInterpretationContract.ts`
- `src/core/bicanh/consultation/evidence/__tests__/CouncilBicanhEvidenceDecisionContext.test.tsx`
- `src/core/bicanh/consultation/evidence/__tests__/CouncilBicanhEvidenceDecisionContextProvenance.test.ts`
- `src/core/bicanh/consultation/evidence/__tests__/CouncilBicanhRealityAssessmentInvocation.test.ts`
- `src/core/bicanh/consultation/evidence/CouncilBicanhAutonomousEvidenceWorkContract.ts`
- `src/core/bicanh/consultation/evidence/CouncilBicanhAutonomousEvidenceWorkInvocation.ts`
- `src/core/bicanh/consultation/evidence/CouncilBicanhEvidenceDecisionContextContract.ts`
- `src/core/bicanh/consultation/evidence/CouncilBicanhEvidenceDecisionContextInvocation.ts`
- `src/core/bicanh/consultation/evidence/CouncilBicanhEvidenceDecisionContextProvenanceContract.ts`
- `src/core/bicanh/consultation/evidence/CouncilBicanhEvidenceDecisionContextProvenanceInvocation.ts`
- `src/core/bicanh/consultation/evidence/CouncilBicanhEvidenceDecisionContextWorkingMemoryInvocation.ts`
- `src/core/bicanh/consultation/evidence/CouncilBicanhRealityAssessmentInvocation.ts`
- `src/core/bicanh/consultation/evidence/index.ts`
- `src/core/bicanh/consultation/memory/CouncilDecisionContextWorkingMemoryContract.ts`
- `src/core/bicanh/consultation/memory/CouncilDecisionContextWorkingMemoryRuntime.ts`
- `src/core/bicanh/consultation/reality/CouncilBicanhRealityInspectionContract.ts`
- `src/core/bicanh/consultation/reality/CouncilBicanhRealityInspectionInvocation.ts`
- `src/core/bicanh/consultation/reality/CouncilRealityInspectionInvocation.ts`
- `src/core/bicanh/evidence/verification/RealityProofAttestation.integration.test.ts`

## INTENT -> SYSTEM GAP

Defined Founder Intent has no explicit Required Boundaries.

The Map observes the gap and proposes investigation. It does not decide or mutate Founder Intent.

## NEXT ACTION

1. **Founder review: declare Required Boundaries for DEFINED Intent; activation remains a Founder decision**
2. Preserve existing architecture boundaries.
3. Implement only the smallest missing A.2 boundary.
4. Add targeted verification.

## ACCEPTANCE CRITERIA

- Completed work produces a durable checkpoint.
- Durable persistence is explicitly evidenced.
- Verified result survives persistence.
- Checkpoint can be interpreted.
- Interpretation can produce Next Work Intent.
- Next Work Intent enters existing activation.
- Reality / Evidence behavior remains intact.
- Regression remains GREEN after implementation.

## DECISION LOG

- A.1 remains CLOSED against its verified code checkpoint.
- Existing architecture must be reused before introducing new abstractions.
- Text discovery is not treated as architectural verification.
- Architecture state progresses UNKNOWN -> FOUND -> TRACEABLE -> VERIFIED.
- Checkpoint and Persistence are distinct boundaries.
- Documentation/tooling changes do not automatically invalidate the verified code baseline.
- Historical regression results are never silently attributed to newer code.
- Founder Intent remains human-owned.
- The Map proposes investigation; human decision remains authoritative.

## RISKS

- Verification may be historical.
- Architecture boundaries marked UNKNOWN require source inspection.
- Generic keyword matches are intentionally excluded from architectural proof.
- Active Founder Intent may still have unresolved system gaps.
- No active blocker is currently recorded.

## SYSTEM LOOP

```text
Current System State
        v
Reality Inspection
        v
Evidence
        v
Interpretation
        v
Next Work Intent
        v
Execution
        v
Verification
        v
Learning
        v
Current System State
        ^
```

## MAP PRESENCE

```text
OBSERVE
   v
ANALYZE
   v
SURFACE STATE
   v
PROPOSE NEXT ACTION
   v
HUMAN DECISION
```

The Map is an observer and technical control surface, not an autonomous architecture modifier.

## REALITY RUNTIME

```text
Playwright
    v
PlaywrightBrowserRuntimeOwner
    v
Reality E2E Target
    v
Evidence / Reality Inspection
```

## ARCHITECTURE AREAS
- `src/core/council/`
- `src/core/bicanh/`
- `src/core/world/`
- `src/core/agent/`
- `src/ui/mystic-space/`
- `src/test/e2e/`

## REPOSITORY SNAPSHOT

- Branch: **integration/reality-proof-checkpoint-integrated**
- HEAD: **d09149d4**
- Full HEAD: **d09149d47d8e283ae5114615604e5df7083f557f**
- Latest commit: **d09149d4 fix(council): repair checkpoint serializer typing**
- Working tree at inspection: **CLEAN**

> Repository metadata is a generation-time snapshot.

## PLANNED

- A.3 - Reality -> Evidence Loop
- A.4 - Evidence -> Decision Loop
- A.5 - Autonomous Continuation
- A.6 - Core / Agent Integration
- A.7 - Mystic Space / 3D Integration
- A.8 - Observability and System State
- A.9 - Architecture Checkpoint

## DONE

- A.1 - Verified Foundation
- Playwright Reality runtime navigation stabilization
- Reality evidence URL restoration
- Learning proposal persistence collision fix
- Automated Technical Map
- Founder Intent awareness

## MAP PURPOSE

The Map observes repository state, verification state, Founder Intent, architecture boundaries, milestone state, risks, and the next investigation.

Its operating loop is:

```text
OBSERVE -> ANALYZE -> SURFACE -> PROPOSE -> HUMAN DECIDES
```

> The Map can become a presence in Mystic Space, but its authority remains observational and propositional.

> Update this map at every meaningful architecture checkpoint.
