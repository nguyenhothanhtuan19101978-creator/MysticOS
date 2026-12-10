# MysticOS — CI Vitest Node Environment Optimization

- **Status:** Investigation completed; configuration change pending
- **Target branch:** `main`
- **Target commit:** `0cb398b5303d1c23e11c3d030936b5513213e8e8`
- **GitHub Actions run:** `48515098949`
- **Scope:** Vitest environment overhead and safe test isolation
  **Last verified state:** Working tree clean; no source/config changes; no commit created.

---

## 1. Executive Summary

GitHub Actions run `48515098949`, executed against the target commit, was cancelled after reaching the workflow's 30-minute job timeout.

The full Vitest run completed successfully before the job timeout:

- 755 test files passed.
- 3,161 tests passed.
- 2 tests skipped.
- 0 test failures.
- Vitest duration: approximately 1,586.89 seconds.

ESLint started near the end of the job but was cancelled before a completion result or diagnostics were available. Therefore, this CI run does not establish ESLint PASS or FAIL.

An investigation tested eight candidate test files under both `jsdom` and `node`. All eight passed with identical test counts in both environments: **59/59 tests**.

The evidence supports investigating a per-file Node environment configuration. It does not support changing the global default environment or enabling global test-file parallelism.

## 2. CI Baseline and Timeout

Workflow: `.github/workflows/mysticos-ci.yml`

Configured job timeout: 30 minutes.

Observed workflow sequence:

1. Checkout.
2. Node 24 setup.
3. `npm ci`.
4. Excel Encryption dependency installation.
5. Playwright Chromium installation.
6. Changed-file Prettier check.
7. `npm run verify`.
8. `npm run lint`.

The full Vitest run consumed approximately 26 minutes and 27 seconds.

### Vitest component timing

| Component           |       Duration |    Share |
| ------------------- | -------------: | -------: |
| Environment (jsdom) |       668.44 s |    42.1% |
| Test execution      |       619.71 s |    39.0% |
| Setup               |       102.84 s |     6.5% |
| Import              |        56.80 s |     3.6% |
| Transform           |        23.76 s |     1.5% |
| **Total**           | **1,586.89 s** | **100%** |

Environment initialization and test execution account for approximately 81% of total Vitest duration.

**CI conclusion:** the observed blocker was the 30-minute workflow time budget, primarily consumed by the full Vitest run. ESLint outcome remains unknown for this run.

## 3. Parallelism Safety Investigation

`vitest.config.ts` currently uses:

- `environment: "jsdom"`
- `setupFiles: ["./src/test/setup.ts"]`
- `fileParallelism: false`

The shared helper `src/test/e2e/ViteE2ERuntime.ts` has shared runtime characteristics:

- Fixed Vite ports 5173 and 5174.
- Creates two Vite servers.
- Writes shared `process.env.MYSTICOS_REALITY_*` values.
- Uses a shared idempotency directory.
- Maintains module-level server/runtime reference-count state.

Approximately 20 active test files use this helper.

### Parallel experiment results

| Experiment                             | Result                                          |
| -------------------------------------- | ----------------------------------------------- |
| Three isolated-worker tests, 2 workers | PASS, 3/3; 15.23 s versus 22.40 s serial        |
| Five heavy tests, serial               | PASS; 5 files, 24 tests; approximately 190.65 s |
| Same five heavy tests, 2 workers       | FAIL                                            |

Parallel failure evidence:

- Two tests failed with `Port 5173 is already in use`.
- A redirect-allowlist test timed out at 15 seconds.
- The timeout's independent root cause was not established.

**Decision:** retain `fileParallelism: false`. The isolated-worker result does not establish that global parallelism is safe.

## 4. Node Environment Candidate Verification

Eight test files were selected by static screening for the absence of obvious DOM, Testing Library, browser automation, and shared Vite E2E indicators.

Each candidate was executed under both `jsdom` and `node`, retaining the existing global setup file.

### Candidate inventory

| Test file                                                                   |       jsdom |        node |
| --------------------------------------------------------------------------- | ----------: | ----------: |
| `scripts/build-provenance.test.ts`                                          |        PASS |        PASS |
| `scripts/independent-build-provenance.test.ts`                              |        PASS |        PASS |
| `scripts/provenance-trust-policy.test.ts`                                   |        PASS |        PASS |
| `scripts/release-keyring-policy.test.ts`                                    |        PASS |        PASS |
| `scripts/release-provenance-signature.test.ts`                              |        PASS |        PASS |
| `scripts/release-workflow-enforcement.test.ts`                              |        PASS |        PASS |
| `scripts/verify-build-integrity.test.ts`                                    |        PASS |        PASS |
| `src/application/mystic-number-lab/exportMysticNumberLabRunArchive.test.ts` |        PASS |        PASS |
| **Total**                                                                   | **8 files** | **8 files** |

### Test count evidence

| Verification batch                 | Files |  Tests |
| ---------------------------------- | ----: | -----: |
| Release keyring policy             |     1 |     12 |
| Mystic Number Lab archive export   |     1 |      3 |
| Six provenance/build/release tests |     6 |     44 |
| **Total**                          | **8** | **59** |

Both environments completed with exit code 0 and identical test counts.

### Targeted runtime comparison

Six-file batch:

| Metric           |     jsdom |      node |
| ---------------- | --------: | --------: |
| Test files       |  6 passed |  6 passed |
| Tests            | 44 passed | 44 passed |
| Environment time |    5.76 s |      1 ms |
| Setup time       |    931 ms |    949 ms |
| Total duration   |    8.25 s |    2.48 s |

Observed duration reduction: approximately 5.77 seconds, or 70%, for this targeted batch.

Single-file measurements:

- Release keyring policy: 1.27 s (`jsdom`) versus 425 ms (`node`).
- Mystic Number Lab archive export: 1.49 s (`jsdom`) versus 491 ms (`node`).

These are targeted measurements, not a full-suite runtime forecast.

## 5. Interpretation and Limitations

Established by direct test execution:

1. All eight selected files pass in both environments.
2. The existing global setup importing `@testing-library/react` does not prevent these eight files from running under Node.
3. Node removes the measured jsdom environment initialization cost for these files.
4. The global setup cost remains present.
5. The working tree remained clean during the experiments.

Not established:

1. That every test file in the repository can run under Node.
2. That the complete suite can be migrated to Node.
3. That changing the global environment is safe.
4. That all test files can execute concurrently.
5. That the targeted timing reduction will scale linearly to the full suite.

## 6. Current Decision

**GO — continue with a narrowly scoped configuration investigation.**

**NO-GO — do not yet:**

- Change the global Vitest environment.
- Enable global `fileParallelism`.
- Modify shared Vite E2E runtime behavior.
- Modify production source code.
- Commit an unverified configuration change.
- Claim the target CI run passed ESLint.

No source or configuration files were changed during this investigation. No commit was created.

## 7. Next Steps

1. Inspect the current Vitest configuration and test discovery rules.
2. Determine the safest supported way to assign Node environment only to the eight verified files.
3. Preserve `jsdom` for all other tests.
4. Apply the smallest configuration-only change after reviewing the exact diff.
5. Run the eight targeted files in the proposed configuration.
6. Run relevant targeted lint/format checks.
7. Verify unchanged test discovery and no regressions.
8. Only then consider a full verification run and a new GitHub Actions run.

## 8. Release Gate Evidence Checklist

- [x] Target SHA identified.
- [x] GitHub Actions timeout evidence recorded.
- [x] Full Vitest summary recorded.
- [x] ESLint result correctly marked inconclusive.
- [x] Shared Vite runtime parallelism risk documented.
- [x] Eight Node environment candidates tested.
- [x] 59/59 tests passed in both environments.
- [x] No source/config changes during investigation.
- [x] No commit created.
- [ ] Per-file Node configuration designed.
- [ ] Configuration diff reviewed.
- [ ] Targeted verification after configuration change.
- [ ] Full CI verification on a new run.

---

**Final status:** Investigation evidence captured. Configuration change not yet authorized or applied. Release gate remains open.
