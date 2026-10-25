# Council Technical Blueprint

**Project:** MysticOS / Command Center
**Subsystem:** Council Work / Decision Demand
**Blueprint version:** v1
**Checkpoint:** `d410c8d79b38e6fbd7b265152a324b73e7f9ef86`
**Branch:** `council-daily-work-016`

---

## 1. Purpose

This document is the technical source of truth for the Council Work and Decision Demand architecture.

The purpose is to prevent repeated repository excavation and accidental architectural drift between milestones.

Implementation should follow this blueprint unless the blueprint is explicitly revised first.

---

## 2. Production Activation

Current confirmed production boot path:

```text
GenesisActivation
      │
      ├── StrategicAwarenessDemandProducer.start()
      │
      ├── ProductionCouncilObjectiveActivation.start()
      │
      └── CouncilAutonomousWorkRuntime.start()
```

---

## 3. Autonomous Awareness → Work Path

Confirmed production construction:

```text
StrategicAwarenessSurfaceSignal
              │
              ▼
StrategicAwarenessDemandProducer
              │
              ▼
ProductionDemandFormationBoundary
              │
              ▼
CouncilWorkIntentQueue
              │
              ▼
Council autonomous work execution
```

`BootSequence.ts` currently constructs:

```text
StrategicAwarenessDemandProducer(
    strategicAwarenessSurfaceSignal,
    ProductionDemandFormationBoundary(),
    councilWorkIntentQueue
)
```

and starts it during `GenesisActivation()`.

This is an established production path.

---

## 4. Decision Demand Foundation

The Decision Demand foundation currently consists of:

```text
CouncilDecisionDemandContract
              │
              ▼
CouncilDecisionDemandFormation
              │
              ▼
CouncilDecisionDemandProducer
              │
              ▼
CouncilDecisionDemandQueue
```

### Contract

A `CouncilDecisionDemand` contains:

```text
demandId
requester
question
reason
```

### Producer

`CouncilDecisionDemandProducer`:

1. forms a demand;
2. publishes the formed demand;
3. returns the demand.

Its publisher boundary is:

```text
CouncilDecisionDemandPublisher
```

---

## 5. Decision Demand Queue

The production-capable queue is:

```text
CouncilDecisionDemandQueue
```

It implements:

```text
publish(demand)
getNextDemand()
size()
subscribe(listener)
```

Current lifecycle:

```text
Producer
   │
   ▼
publish()
   │
   ▼
CouncilDecisionDemandQueue
   │
   ├── getNextDemand()
   └── subscribe()
```

The queue therefore already supports both pull-based consumption and notification-based integration.

---

## 6. Decision Request Formation

After a demand reaches the authorization boundary:

```text
CouncilDecisionDemand
        │
        ▼
CouncilDecisionDemandRequestFormation
        │
        ▼
Decision request
+
Decision context
+
Evidence authority
```

The request formation requires the original demand and evidence work.

---

## 7. Authorization Boundary

The authorization invocation is:

```text
CouncilDecisionDemandAuthorizationInvocation
```

Its input is:

```text
demand
evidenceWork
securityContext
```

Its output is:

```text
authorization
handoff
```

The invocation delegates to:

```text
CouncilAuthorizedDecisionInvocation
```

Therefore:

```text
DecisionDemand
      │
      ▼
RequestFormation
      │
      ├── DecisionRequest
      ├── DecisionContext
      └── EvidenceAuthority
              │
              ▼
CouncilAuthorizedDecisionInvocation
              │
              ▼
Authorized Decision Handoff
```

---

## 8. Important Architectural Boundary

`CouncilDecisionDemandAuthorizationInvocation` is **not** the queue consumer.

It requires:

```text
demand
+
evidenceWork
+
securityContext
```

Therefore a future production integration must provide an explicit boundary where those three inputs legitimately coexist.

Do not directly inject authorization into `CouncilWorkLoop` merely because both belong to Council Work.

The correct integration point must be determined from the existing work/evidence lifecycle.

---

## 9. Current Production Gap

The following production wiring is confirmed:

```text
StrategicAwareness
      ↓
Production Demand
      ↓
CouncilWorkIntent
      ↓
Autonomous Work
```

The following Decision Demand production consumer has **not yet been confirmed**:

```text
CouncilDecisionDemandQueue
      ↓
      ???
      ↓
CouncilDecisionDemandAuthorizationInvocation
```

No implementation should be assumed for this missing segment until repository inspection confirms it.

---

## 10. Knowledge Graph Relationship

The Knowledge Graph runtime is a separate established path:

```text
CouncilDecisionMemoryStore
          │
          ▼
CouncilKnowledgeGraphRuntime
          │
          ▼
CouncilKnowledgeGraph
          │
          ▼
Governed Knowledge Query
```

The runtime is already wired from boot and supports:

```text
start()
current()
refresh()
```

Decision memory can therefore project into the Knowledge Graph independently of the Decision Demand execution path.

---

## 11. Architecture Rules

### Rule 1 — Contracts before wiring

Do not connect components based only on similar names.

Verify:

```text
input contract
output contract
lifecycle
security boundary
ownership
```

before wiring.

### Rule 2 — One execution path

Do not create a second autonomous work path when an existing Council Work runtime already owns execution.

### Rule 3 — Queue ownership must be explicit

A queue producer and queue consumer must have clearly defined ownership.

### Rule 4 — Authorization remains authoritative

Decision authorization must retain its existing security context and evidence authority boundaries.

### Rule 5 — Blueprint before excavation

Before investigating a new milestone:

1. read this blueprint;
2. identify the exact unresolved node;
3. inspect only the files necessary to resolve that node;
4. update the blueprint;
5. implement;
6. test;
7. record the resulting production wiring.

---

## 12. Current Milestone

**Milestone:** Council Decision Demand 016

### Completed

- Decision Demand contract
- Demand formation
- Demand producer
- Demand request formation
- Authorization invocation
- Decision Demand queue
- Queue subscription mechanism
- Associated unit tests
- Existing Awareness → Production Demand → WorkIntent production path
- Knowledge Graph decision projection/runtime

---

## 13. Next Investigation

The Decision Demand runtime activation milestone is complete.

The next investigation should begin from the existing authorized decision handoff boundary rather than reopening the Decision Demand or Evidence Work wiring.

Future work must preserve the established separation between:

Council Decision Demand
→ Evidence Work
→ Authorization
→ Authorized Decision Handoff
→ Decision Actor / Decision Execution

No new evidence acquisition path should be introduced downstream of the canonical Evidence Work boundary.

## 14. Change Protocol

For every future Council milestone:

```text
1. Read blueprint
2. Identify missing node
3. Inspect existing contracts
4. Draw proposed wiring
5. Implement smallest change
6. Run focused tests
7. Run integration/E2E tests
8. Verify production boot path
9. Update blueprint
10. Commit
```

The blueprint must describe the architecture **after each completed milestone**.

---

## 15. Checkpoint

Current known checkpoint:

```text
branch:
council-daily-work-016

HEAD:
d410c8d79b38e6fbd7b265152a324b73e7f9ef86

status:
clean at last verified checkpoint
```

TThis checkpoint records the completed Decision Demand runtime integration baseline.

### Decision Demand Runtime Activation

The production Decision Demand path is now wired through:

CouncilDecisionDemandQueue
→ CouncilDecisionDemandRuntime
→ CouncilBicanhAutonomousEvidenceWorkInvocation
→ CouncilDecisionDemandAuthorizationInvocation
→ Authorized Decision Handoff

`CouncilDecisionDemandRuntime` is started by `bootCommunication()` and receives the
canonical `CouncilBicanhAutonomousEvidenceWorkInvocation` instance already constructed
by production boot.

The runtime validates the active security context before consuming a demand. Each
consumed demand is mapped to canonical autonomous evidence work using:

- `workId = demand.demandId`
- `requester = demand.requester`
- `question = demand.question`
- `objective = "COUNCIL_DECISION_DEMAND"`
- `checkpoint = "LIVE"`

Evidence acquisition and decision-context formation remain owned by the canonical
`CouncilBicanhAutonomousEvidenceWorkInvocation`.

After authoritative evidence work completes, the runtime invokes
`CouncilDecisionDemandAuthorizationInvocation` with the original demand, canonical
evidence work response, and validated security context.

The runtime does not directly execute decisions, create decision outcomes, or bypass
the authorized decision handoff boundary.

### Decision Demand Runtime — Completed

The Decision Demand production consumer is now implemented and activated.

The completed production path is:

CouncilDecisionDemandQueue
→ CouncilDecisionDemandRuntime
→ CouncilBicanhAutonomousEvidenceWorkInvocation
→ CouncilDecisionDemandAuthorizationInvocation
→ Authorized Decision Handoff

The runtime:

- validates the active security context before consuming a demand;
- consumes only when the security context is valid;
- delegates evidence acquisition to the canonical `CouncilBicanhAutonomousEvidenceWorkInvocation`;
- preserves `demandId`, `requester`, and `question` across the evidence-work boundary;
- invokes authorization only after canonical evidence work completes;
- does not create decision outcomes or bypass the authorized handoff boundary.

Production boot activates the runtime from `bootCommunication()` using the already-constructed canonical Evidence Work invocation.
