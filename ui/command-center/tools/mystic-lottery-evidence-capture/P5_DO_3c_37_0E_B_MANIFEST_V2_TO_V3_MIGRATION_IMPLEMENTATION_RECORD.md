# P5.DO.3c.37.0-E-B — Participant Manifest v2→v3 Migration Implementation Record

**Status: IMPLEMENTED — LOCAL ACCEPTANCE GATES PASS**  
**Approval:** “Phê duyệt triển khai manifest v2 → v3 theo kế hoạch .37.0-E-B.”  
**Reviewed baseline:** `4c6e29fb7927e0f2d2d5f823415778202682f079`  
**Implementation source SHA:** `2c479eb60bf5dea1527bf90fade565ad8a1e8f90`  
**Branch:** `main`  
**Production:** **BLOCKED**

## 1. Implemented scope

The approved Option A participant-manifest compatibility migration is implemented:

- Participant-manifest schema advances from v2 to v3; coordinator SQLite storage schema remains v3.
- The existing `archive.append` participant is included in `recovery.restore` and `recovery.orchestrator`; the participant inventory remains 29 IDs and eight operation policies.
- Historical v1 and v2 manifest identities remain pinned; the approved v3 digest is pinned independently.
- The explicit `migrateLotteryEvidenceCaptureQuiescenceManifestV2ToV3()` API performs the OPEN/zero-active-lease v2→v3 transition with an immutable receipt and transactional compare-and-swap. Coordinator construction does not invoke migration automatically.
- Synthetic tests cover migration success, preservation, rejection, receipt immutability, idempotency, concurrency and nested operation-lease policy.
- The existing archive-provider regression assertion now expects `archive.append` inside the nested `recovery.restore` lease, matching the v3 policy.

No production composition, service, route, scheduler, live capture, SQLite snapshot restore, or deployment activation was added. No real coordinator database was migrated.

## 2. Exact-SHA review

GitHub comparison from baseline `4c6e29fb7927e0f2d2d5f823415778202682f079` to implementation SHA `2c479eb60bf5dea1527bf90fade565ad8a1e8f90` reports 28 commits ahead and no commits behind. The compared file perimeter is:

1. `LotteryEvidenceCaptureQuiescenceParticipants.ts`
2. `LotteryEvidenceCaptureQuiescenceCoordinator.ts`
3. `LotteryEvidenceCaptureQuiescenceCoordinator.test.ts`
4. `LotteryEvidenceCaptureQuiescenceManifestMigration.ts` (new)
5. `LotteryEvidenceCaptureQuiescenceManifestMigration.test.ts` (new)
6. `SqliteLotteryEvidenceCaptureAuditCheckpointArchiveProvider.test.ts` (one policy-expectation assertion updated)
7. This implementation plan.

The additional archive-provider test change is limited to the required nested-lease compatibility assertion; provider runtime code is unchanged. The README and this implementation record are acceptance documentation, not runtime changes.

At the final local verification point, `HEAD` and `origin/main` both equaled `2c479eb60bf5dea1527bf90fade565ad8a1e8f90`.

## 3. Operator-supplied local verification

Environment: Windows PowerShell, Vitest 4.1.10.

| Gate | Result | Evidence |
|---|---:|---|
| Targeted coordinator + manifest migration tests | PASS | 2 files, 43/43 tests |
| Archive-provider regression test | PASS | 1 file, 19/19 tests |
| Complete evidence-capture feature folder | PASS | 40 files, 425/425 tests |
| TypeScript worker project | PASS | `tsc -p tsconfig.lottery-worker.json --noEmit`; no diagnostics before returning to the final status output |
| Prettier | PASS | `--check --end-of-line auto` on the five locally formatted quiescence source/test files |
| ESLint | PASS | Targeted ESLint command completed with exit code 0; PowerShell proceeded to the final status block |

The full feature suite initially exposed one stale assertion in the archive-provider test. The assertion was corrected in the one-line test-only change above; the isolated archive-provider test then passed 19/19, followed by the complete feature suite passing 425/425. The earlier cleanup `EPERM` did not recur after the assertion correction.

These are operator-supplied local results; they were not executed independently by this record's author.

## 4. Working-tree qualification

After documentation synchronization at `15e23bd4628a1dc8fb87828ec319a3b23190ff9c`, the branch was synchronized with `origin/main`, but five local files remained modified by Prettier formatting:

- `LotteryEvidenceCaptureQuiescenceParticipants.ts`
- `LotteryEvidenceCaptureQuiescenceCoordinator.ts`
- `LotteryEvidenceCaptureQuiescenceCoordinator.test.ts`
- `LotteryEvidenceCaptureQuiescenceManifestMigration.ts`
- `LotteryEvidenceCaptureQuiescenceManifestMigration.test.ts`

Those formatting-only working-tree changes were not included in implementation SHA `2c479eb60bf5dea1527bf90fade565ad8a1e8f90`. Therefore the remote branch SHA is verified, but a clean local working tree was not established by the supplied final status.

## 5. Operational boundary

The migration implementation and synthetic verification do not execute the migration against any real coordinator database. An operator must separately assess the exact target database and its OPEN/zero-lease preconditions before any real migration invocation. No such invocation is authorized or reported here.

Production activation, production composition, live capture and deployment remain **BLOCKED**.
