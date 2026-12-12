# P5.DO.3c.37.0-A — XOSOMB Nested-Only Adapter Contract Decision

**Status: APPROVED DECISION — SOURCE IMPLEMENTATION APPLIED; MACHINE VERIFICATION PENDING**  
**Decision authority:** explicit user approval  
**Decision:** Contract A — nested-only adapter  
**Decision baseline:** .37.0 source audit on main at 955071f2f23ee29d8d4b7a8aa6fcfa148579d147  
**Reviewed source blobs:** XOSOMB adapter e354fb1756a27d884ad27be633e22f4fc34e0702; XOSOMB Worker d963c16802903eddd94dbc77216111814f4917cc; participant manifest b0f0ca16be84070803fbcfabf2391ccd7ec1f000  
**Production:** **BLOCKED**
**Implementation commits:** `8a0e385d77af37115419177d104fdbfe11148106`, `a180d255b6747b7472bc1bf48be42933de1485ba`, `4a16901d822e283a8592d44f5ce5685d30a8b4d5`, `1570ddae3ab8f2ee7a4260a4245545f1a5143784`, `eec289646fb176ee2b3760c9943224355b6fe0ce`, `ab444819d56d3e8a8e348453ad786d0e8a0934b6`, `a345b7f014e12d98da96352a9d3d94d8621afae1`, `120da1dd661075ff793f31a9bb465e2a69135bb1`, `1b0d46320c8737de9eb488e13cf2112e5f30482f`, `68bafb11dacd55b0d009f8163a0ec8d3cd45c02a`, `295daeadc50492d8fe27b5e7e8757c7d6ab9d070`.

## 1. Decision

The XOSOMB execution adapter is **nested-only**. The supported top-level execution entry point is:

```text
XosombCaptureExecutionWorker.execute()
  └─ coordinator operation: xosomb.capture
      └─ XosombCaptureExecutionAdapter.execute()
          └─ coordinator participant: object.publish
              └─ immutable store.putIfAbsent()
```

The Worker owns the complete logical XOSOMB operation, including the durable attempt lifecycle, transport execution, immutable object publication, audit append and final result settlement. The adapter is an internal execution port within that operation. It is not a second public top-level capture API.

This decision selects Contract A from the alternatives documented in .37.0. It does not claim that the current source already enforces the contract.

## 2. Source facts supporting the decision

The audited Worker source defines the adapter port as an injected XosombCaptureExecutionAdapterPort and its execute() method coordinates the attempt ledger, adapter invocation and audit lifecycle.

The audited adapter source documents that durable attempt leasing, retry/recovery orchestration and audit delivery are intentionally outside the adapter. It performs transport, validates the response and generated manifest, then calls the injected immutable store's putIfAbsent().

The current adapter source does not receive or call the quiescence coordinator. The current Worker source also has no coordinator operation scope. The participant manifest already contains:

- capture.xosomb.direct for the Worker-owned top-level operation;
- object.publish for immutable publication.

The manifest does not contain a separate direct-adapter operation participant. The selected contract therefore preserves the existing conceptual ownership model instead of adding a parallel top-level entry.

## 3. Required enforcement contract

The future implementation must enforce all of the following:

1. XosombCaptureExecutionWorker.execute() acquires the single top-level xosomb.capture operation lease before the first protected logical-operation side effect.
2. The Worker holds that lease through attempt reservation/renewal, adapter execution, object publication, audit delivery and final settlement.
3. XosombCaptureExecutionAdapter.execute() must verify that it is running inside the exact active parent XOSOMB operation context before starting transport.
4. A direct adapter invocation without that parent context fails closed **before transport is called** and before any object-store method is called.
5. The adapter's immutable publication is wrapped in the code-owned object.publish participant, nested under and reusing the exact parent operation lease. It must not claim a second top-level operation lease.
6. The participant is held until putIfAbsent() has settled and its returned storage key has been validated.
7. The adapter cannot accept a caller-selected participant ID, operation kind, lease identity or arbitrary scope token.
8. Context from a completed/released parent operation cannot be reused to start another adapter execution.
9. Missing, wrong-operation, wrong-coordinator, wrong-manifest, released or otherwise invalid parent scope fails closed.
10. No transport, object-store publication or other mutation is performed after a failed scope check.

The concrete API for asserting the current parent operation and entering object.publish must be reconciled with the actual coordinator implementation during .37.1/.37.2. This document intentionally does not invent an API signature.

## 4. Required test cases

Synthetic tests must prove:

- Worker invocation acquires exactly one top-level XOSOMB lease.
- Adapter invoked by the Worker observes the same operation lease identity.
- object.publish is entered as a nested participant and reuses the parent lease.
- Freeze/drain waits while transport is pending and while immutable publication is pending.
- Direct adapter invocation with no parent scope rejects before transport invocation.
- Direct adapter invocation rejects before putIfAbsent().
- A parent scope for a different operation kind is rejected.
- A parent scope from another coordinator instance or manifest digest is rejected.
- A released/stale parent context is rejected.
- An exception or rejection from transport/publication propagates through the Worker operation and does not release the durable lease before nested work settles.
- No detached async work continues after the parent operation settles.
- Existing adapter validation, transport security, exact-byte hashing, content-addressed storage and Worker attempt/audit regressions remain unchanged.

All tests use synthetic transport, temporary storage and isolated coordinator databases. No live network capture or production evidence store is permitted.

## 5. Participant manifest disposition

No new participant ID is approved by this decision.

Keep the existing conceptual mapping:

- capture.xosomb.direct — top-level Worker operation under xosomb.capture;
- object.publish — nested immutable object publication participant.

The current manifest remains an allowlist definition, not proof of enforcement. The implementation must demonstrate that both source entry points use the required scopes. Any future need for a new participant requires a separate source-backed policy review and manifest-version/digest compatibility analysis; it must not be introduced merely to permit standalone adapter execution.

## 6. Non-goals and safety boundaries

This decision does not:

- modify Worker or adapter runtime code;
- make the adapter coordinator-aware today;
- create a standalone adapter operation;
- add a new participant ID;
- change attempt-ledger or evidence-store schema;
- change capture authorization, transport policy or immutable-store semantics;
- enable network capture, scheduler, HTTP route or production composition;
- change leases, receipts, audit/archive entries, immutable objects or recovery candidates;
- implement Windows supervisor, Job Object, ACL or process-fencing behavior;
- authorize production activation.

## 7. Relationship to .37.0 closure

This decision resolves only the XOSOMB direct-entry contract question recorded in .37.0.

The inventory remains **OPEN** until:

1. the concrete archive restore adapter is identified and mapped to archive.restore;
2. the complete feature-directory constructor/mutator sweep is finished;
3. production-facing composition sites, re-exports and direct call paths are traced;
4. each participant and protected source entry point has a source-backed mapping;
5. the source-to-manifest coverage artifact is ready for a regression test.

After the remaining .37.0 items close, proceed to .37.1 canonical coordinator bootstrap. Implementation of this decision belongs in the separately reviewed .37.1/.37.2 slices; do not make runtime changes solely because this contract has been approved.

**Disposition:** Contract A — nested-only adapter — is approved. Enforcement is pending implementation and tests. .37.0 remains open. Production remains **BLOCKED**.

## 8. Implementation disposition

The approved contract is now enforced in source: the XOSOMB Worker owns the top-level `xosomb.capture` operation and `capture.xosomb.direct` participant; the adapter requires the canonical coordinator dependency, rejects standalone/wrong-operation execution before transport, and wraps immutable publication in nested `object.publish`. The Worker and adapter tests, child-process recovery fixture and offline TLS integration were updated to use canonical coordinator dependencies. Synthetic regressions include FREEZING admission rejection, standalone adapter rejection and nested publication lease reuse. Machine-local Prettier, ESLint, TypeScript and targeted Vitest results remain pending; no test pass is claimed here. The source change does not close the broader .37.0 inventory or authorize production activation.
