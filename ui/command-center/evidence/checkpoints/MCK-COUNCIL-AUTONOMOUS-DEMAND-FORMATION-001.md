# MCK-COUNCIL-AUTONOMOUS-DEMAND-FORMATION-001

Status: DESIGN / ROADMAP READY — NOT IMPLEMENTED
Date: 2026-09-17
Implementation target: Machine 1

## Goal

Add a Production Demand Formation Boundary so MysticOS can autonomously
turn sufficiently qualified intelligence/runtime signals into CouncilWorkIntent.

Target:

REAL PRODUCTION SIGNAL
→ DEMAND FORMATION
→ CouncilWorkIntent
→ AUTONOMOUS ACTIVATION
→ CouncilWorkLoop
→ REALITY INSPECTION
→ COUNCIL-DETERMINED EVIDENCE
→ BÍ CẢNH
→ EVIDENCE BUNDLE
→ DECISION CONTEXT
→ ASSESSMENT

## Verified Foundation

Council Autonomous Evidence Acquisition: VERIFIED
CouncilWorkIntent contract: EXISTS
CouncilWorkIntentQueue: EXISTS
CouncilAutonomousActivation: EXISTS
CouncilWorkLoop: EXISTS
CouncilDailyWorkInvocation: EXISTS
Bí Cảnh / Evidence path: VERIFIED
Founder role: DECISION_ONLY

## Critical Finding

No verified production producer currently publishes CouncilWorkIntent
into CouncilWorkIntentQueue.

## Evolution Finding

Evolution / Runtime chain is NOT a Council Demand Producer.

Do NOT implement:

EVOLVE → councilWorkIntentQueue.publish()

Do NOT implement:

EvolutionProposal → CouncilWorkIntent

Do NOT fabricate objective/question/checkpoint/resource.

## Missing Architecture

Intelligence / Runtime Signals
→ Demand Formation Boundary
→ Qualified Demand
→ CouncilWorkIntent
→ CouncilWorkIntentQueue
→ Autonomous Activation
→ CouncilWorkLoop

## Demand Formation Responsibilities

1. Receive intelligence/runtime signal.
2. Preserve provenance.
3. Qualify semantic sufficiency.
4. Return WAIT for weak/ambiguous signals.
5. Form CouncilWorkIntent only when semantics are sufficient.
6. Publish only qualified demand.
7. Never acquire evidence directly.
8. Never bypass Council security.
9. Never replace Council evidence ownership.
10. Never require Founder for routine work.

## Qualification

Signal
→ specific issue?
→ specific target?
→ provenance?
→ observable/evidence path?
→ valid objective/question semantics?

NO → WAIT
YES → FORM DEMAND

## Activation Gap

BootSequence currently calls activateNext() during Genesis.

A producer publishing after boot needs a post-publish activation trigger.

This must be designed before changing lifecycle code.

## Protection

Need:
- deduplication identity
- provenance
- cooldown/suppression
- bounded publication

## Founder Boundary

Routine autonomous demand:
Founder approval NOT REQUIRED

Governance-required decision:
Founder DECISION_ONLY

## Implementation Order — Machine 1

1. Restore/read checkpoint.
2. Verify branch, HEAD, origin, working tree.
3. Read CouncilWorkIntent.
4. Read CouncilAutonomousActivation.
5. Read CouncilWorkLoop / BootSequence lifecycle.
6. Design DemandCandidate contract.
7. Design Qualification boundary.
8. Select first source adapter.
9. TDD.
10. Implement Demand Formation Boundary.
11. Wire queue publication.
12. Design/wire post-boot activation trigger.
13. Add dedup/storm protection.
14. Live integration test.
15. Full verification.
16. Checkpoint.

## Non-negotiables

- Preserve Council Autonomous Evidence Acquisition.
- Evidence acquisition remains Council-owned.
- Founder remains DECISION_ONLY.
- No fabricated Council demand.
- No direct EVOLVE → Council queue mapping.
- Do not modify downstream evidence architecture merely to create demand.

## Definition of Done

REAL PRODUCTION SIGNAL
→ DEMAND FORMATION
→ VALID CouncilWorkIntent
→ AUTONOMOUS ACTIVATION
→ CouncilWorkLoop
→ REALITY
→ EVIDENCE ACQUISITION
→ EVIDENCE AUTHORITY
→ EVIDENCE BUNDLE
→ DECISION CONTEXT
→ ASSESSMENT

without Founder supplying routine evidence or routine work activation.

## Current Status

Council Autonomous Evidence Acquisition     VERIFIED
Council Work Loop                           VERIFIED
Council Work Intent                         VERIFIED
Council Work Intent Queue                   VERIFIED
Production Demand Producer                  NOT FOUND
Demand Formation Boundary                   NOT IMPLEMENTED
Post-boot Activation                        DESIGN REQUIRED
Deduplication                               DESIGN REQUIRED
TDD                                         NEXT
Implementation                              MACHINE 1
