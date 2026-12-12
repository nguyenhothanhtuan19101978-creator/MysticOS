# P5.DO.3c.37.6 — Read-only Diagnostic Freeze-Capability Cutover Implementation Record

## Status

**IMPLEMENTED — source-level cutover and local acceptance gates PASS. Production remains BLOCKED.**

## Implementation boundary

`LotteryEvidenceCaptureReadOnlyRecoveryDiagnostic` no longer accepts the caller-controlled `captureAdmissionFrozen` boolean. Its input requires the canonical `LotteryEvidenceCaptureQuiescenceCoordinator` dependency and the opaque freeze capability produced by a successful `beginFreeze()` followed by `waitForDrain()`.

Before creating a temporary source copy, the diagnostic validates coordinator provenance and the supplied capability against the coordinator's in-memory capability registry and durable FROZEN state. Validation binds the exact freeze ID, epoch, owner, participant-manifest digest and zero-active-lease condition. The diagnostic validates the same capability again after source-copy and cryptographic verification. If the freeze is invalidated, the diagnostic fails closed and requires recovery.

Positive synthetic tests acquire actual coordinator freezes. A forged capability is rejected before source paths are accessed.

## Exact source identity

| File | Commit | Git blob SHA at `main` HEAD `c7bfc827f451aa423f0e25dd90d9aadcb1b18d6e` |
|---|---|---|
| `LotteryEvidenceCaptureReadOnlyRecoveryDiagnostic.ts` | `c7bfc827f451aa423f0e25dd90d9aadcb1b18d6e` — `style(P5.DO.3c.37.4): format LotteryEvidenceCaptureReadOnlyRecoveryDiagnostic.ts` | `f199e2aef201589fd3435a0798a8f1494c4e39c8` |
| `LotteryEvidenceCaptureReadOnlyRecoveryDiagnostic.test.ts` | `e1362ef5f2661408404ede24248229dd71a5e0e8` — `Apply Prettier formatting to recovery diagnostic tests` | `baf64a94702062850ae886ae8deba4588ca99a5f` |

The source commit is formatting-only relative to the already verified implementation. The test formatting commit predates the source formatting commit. Blob identities were read from the operator's local `HEAD` using the repository-root-prefixed tree paths.

## Local acceptance evidence

Operator-supplied Machine 2 verification on Windows PowerShell:

- Targeted diagnostic Vitest suite: **7/7 PASS**.
- Prettier write followed by targeted `--check`: **PASS**.
- Targeted ESLint: **PASS**.
- TypeScript project check: **PASS**.

The implementation gates were completed on `e1362ef5f2661408404ede24248229dd71a5e0e8`. Commit `c7bfc827f451aa423f0e25dd90d9aadcb1b18d6e` subsequently applied formatting to the diagnostic source only; no logic change followed the successful gates. The formatting commit was pushed to `origin/main`. These results are recorded as operator-supplied local evidence, not as CI evidence.

## Operational limits

A coordinator freeze is an explicit operation and must remain valid for the full diagnostic. This cutover does not itself freeze external or uncoordinated writers and does not provide OS-level process fencing. A successful diagnostic is not proof of deployment readiness or external writer quiescence.

No real coordinator or evidence database was migrated or modified. No production composition, endpoint, scheduler, live capture or activation was enabled. No production service was started.

**Production remains BLOCKED.**
