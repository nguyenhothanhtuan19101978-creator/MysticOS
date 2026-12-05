# P5.DO.3c.30 — Read-only Diagnostic Source-Race Verification

**Status: IMPLEMENTED — MACHINE 2 VITEST PASS + TYPESCRIPT PASS**  
**Production: BLOCKED**

## Objective

Test and narrow the time-of-check/time-of-use window in the read-only recovery diagnostic. The diagnostic copies four SQLite databases (activation pointer, target-pair registry, audit, archive), including present WAL/SHM source components in its source manifest, then reads only temporary copies.

The operator's `captureAdmissionFrozen: true` attestation remains mandatory. This milestone does not claim an atomic cross-database snapshot or provide a SQLite writer lock.

## Change on main

- After all temporary-copy reads and cryptographic snapshot verification, the diagnostic now runs `assertSourceSnapshotUnchanged(sourceManifest)` again.
- Any source DB/WAL/SHM component changed after the initial cross-database manifest check and before this final check causes a fail-closed `recovery-required` report.
- This detects a race that the prior initial-after-copy check could miss: a source mutation occurring while temporary copies are being read or cryptographically verified.
- No source database is opened through SQLite by the diagnostic. The adversarial test itself mutates a synthetic source database to model a concurrent writer; it is test-only behavior.

## Deterministic regression test

The new test wraps the synthetic trusted-anchor resolver. During cryptographic verification, the resolver inserts a synthetic audit event into the source audit SQLite database. This occurs after temporary copies have been created and after the initial all-source manifest check.

Expected result:
- Diagnostic status is `recovery-required`.
- Error includes `diagnostic_source_changed_after_copy:audit.sqlite`.
- No verified snapshot is returned.

This test exercises a deterministic mutation point without adding production-only test hooks or timing-dependent sleeps.

## Remaining race limits

The final manifest recheck narrows but cannot eliminate all races:

1. A writer can mutate a source after that component has been checked in the final sequential manifest pass.
2. A writer can mutate a source after the final manifest pass and before the function returns.
3. The four databases are copied sequentially; without a shared writer-quiescence protocol or external coordination, there is no atomic cross-database point-in-time snapshot.
4. File fingerprints and hashes detect observed changes; they do not prevent concurrent writes or prove that a writer has stopped.

Therefore, the diagnostic must continue to require operator-confirmed capture admission freeze and recovery-mutation freeze. A stronger future design would need an independently enforced quiescence mechanism or a coordinated snapshot protocol across all four stores. Do not describe the manifest checks as a lock.

## Machine 2 verification record

Target revision containing the source recheck and deterministic race test:

- Diagnostic implementation commit: `eea14dd518ce10babd12640bb283bed9257d5b1e`
- Regression test commit: `1bfe89a22faf663604bf6b228d685b970e02d11e`

**Pending operator evidence:** focused diagnostic test, complete feature-folder suite, and TypeScript `--noEmit` check on Machine 2. Do not mark this milestone PASS until the exact outputs are supplied.

## Safety boundary

This milestone is synthetic regression coverage only. It does not authorize production capture, scheduler or endpoint activation, recovery mutation, cloud transfer, independent custody, WORM claims, or RPO/RTO claims. **Production remains BLOCKED.**

## Machine 2 verification update — 2026-12-06

Operator-supplied output confirms Machine 2 fast-forwarded to `fbfe4346f1d89c13a1a8539a3f661f3b0cfbd142`.

- Focused `LotteryEvidenceCaptureReadOnlyRecoveryDiagnostic.test.ts`: **1 file / 7 tests PASS** (1.78s total).
- Complete `tools/mystic-lottery-evidence-capture` suite: **36 files / 320 tests PASS** (60.22s).
- The focused race regression is included in the 7 passing diagnostic tests; the full module suite also includes it.
- A separate TypeScript `tsc -p .\\tsconfig.lottery-worker.json --noEmit` invocation/output was not present in the supplied transcript. TypeScript verification remains pending and is not marked PASS.

The new source recheck and deterministic race test therefore have Machine 2 Vitest evidence. The residual final check-to-return race and lack of an atomic cross-database snapshot remain explicit limitations. Production remains **BLOCKED**.


## Machine 2 TypeScript verification update — 2026-12-06

Operator supplied the command and terminal result on Machine 2 at the project root:

```powershell
node .\node_modules\typescript\bin\tsc -p .\tsconfig.lottery-worker.json --noEmit
```

The command completed with no diagnostics and returned to the PowerShell prompt. Record this as **TypeScript PASS** for the source revision under test (`fbfe4346f1d89c13a1a8539a3f661f3b0cfbd142`). Together with the focused diagnostic result (1 file / 7 tests PASS) and complete feature-folder result (36 files / 320 tests PASS), the Machine 2 technical verification for P5.DO.3c.30 is complete.

This is a code/test verification result only. It does not close the documented concurrency windows, establish an atomic cross-database snapshot, or remove the requirement for independently enforced capture-admission freeze. Production remains **BLOCKED**.
