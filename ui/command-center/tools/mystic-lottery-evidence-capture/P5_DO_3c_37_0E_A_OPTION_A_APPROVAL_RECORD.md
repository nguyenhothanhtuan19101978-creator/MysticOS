# P5.DO.3c.37.0-E-A — Option A Approval Record

**Status: DESIGN OPTION APPROVED — IMPLEMENTATION NOT YET AUTHORIZED**  
**Approval:** Explicit user approval received 2026-12-06 for Option A in .37.0-E.  
**Baseline main:** `66b9cf51426815059d3d01229b23287ea798a5a1`  
**Decision source:** `P5_DO_3c_37_0E_MANIFEST_POLICY_COMPATIBILITY_MIGRATION_DESIGN.md`  
**Runtime changes:** none  
**Coordinator manifest/database changes:** none  
**Tests/CI:** not run  
**Production:** **BLOCKED**

## 1. Approved decision

Option A is approved as the design direction:

- Add the existing `archive.append` participant to both `recovery.restore` and `recovery.orchestrator`.
- Advance the participant-manifest schema from v2 to v3; do not change the independent SQLite storage schema v3.
- Preserve frozen historical v1 and v2 manifest identities/digests independently of the mutable current manifest.
- Implement a separate, explicit v2-to-v3 manifest migration. Do not perform it implicitly in coordinator or adapter constructors.
- Permit migration only when storage schema is v3, integrity is valid, mode is exactly OPEN, there are zero active leases, and all active freeze identity fields are null.
- Atomically append an immutable migration receipt and compare-and-swap only the manifest digest, preserving all unrelated coordinator state, leases, receipts and takeover metadata.
- Fail closed without modifying state for every unmet precondition or ambiguous/partial state.

## 2. Approval boundary

This approval accepts the design direction only. It does **not** authorize immediate runtime implementation.

Implementation remains gated on:
1. Formal closure of .37.0 source/API coverage.
2. A separately reviewed and explicitly approved implementation slice/plan that identifies exact source files, migration API, transaction boundaries and tests.
3. Exact-SHA review and verification before any later milestone closure.

No production composition, service, route, scheduler, live capture or production deployment is authorized.

## 3. Preservation invariants

The future implementation must preserve:
- coordinator mode, epoch, freeze/owner/error/timestamp fields except the one explicitly approved manifest-digest transition;
- every operation lease row;
- all .33 reconciliation/freeze receipts;
- all .35 database UUID, takeover-generation metadata, challenge/receipt rows and append-only protections;
- all evidence, audit/archive entries, immutable objects and recovery candidates.

It must not clear freezes, delete leases, synthesize owner-termination proof, reset epochs, reopen RECOVERY_REQUIRED state or silently repair partial migrations.

## 4. Disposition

- Option A: **APPROVED AS DESIGN**.
- Manifest v3 policy/digest changes: **NOT IMPLEMENTED**.
- Manifest migration: **NOT IMPLEMENTED**.
- .37.0: **OPEN** pending source/API coverage closure.
- .37.1 and .37.2: not started.
- Production: **BLOCKED**.
