# React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend updating the configuration to enable type-aware lint rules:

```js
export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...

      // Remove tseslint.configs.recommended and replace with this
      tseslint.configs.recommendedTypeChecked,
      // Alternatively, use this for stricter rules
      tseslint.configs.strictTypeChecked,
      // Optionally, add this for stylistic rules
      tseslint.configs.stylisticTypeChecked,

      // Other configs...
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])

```

You can also install [eslint-plugin-react-x](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactX from 'eslint-plugin-react-x'
import reactDom from 'eslint-plugin-react-dom'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs['recommended-typescript'],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])

```
## Mystic Number Lab durable run verification

From this directory, run the focused lease/run tests and durable browser harness:

```powershell
.\node_modules\.bin\vitest.cmd run src/features/mystic-number-lab/research/ResearchPipelineRunCoordinator.test.ts src/features/mystic-number-lab/research/ResearchPipelineRunService.test.ts
npm run build
npm run test:mystic-number-lab:durable-browser
```

The lease contract treats `now === leaseExpiresAt` as expired. Per-run `lastObservedAt` watermarks reject lease operations whose supplied canonical UTC timestamp moves backwards relative to the latest committed observation. This is a regression guard, not a trusted cross-host clock; see `src/features/mystic-number-lab/research/RESEARCH_RUN_PERSISTENCE.md` for its limits and legacy-row recovery behavior.
**Máy 2 verification (2026-11-30): PASS.** `vitest@4.1.10`; focused coordinator/service suites 25/25 tests; TypeScript + Vite production build completed (1,195 modules, 1.07 s; large-chunk advisory only); durable browser harness `MYSTIC_NUMBER_LAB_DURABLE_RUN_BROWSER=PASS`. Exact-expiry, clock-regression, canonical timestamp, forward-time renewal, and snapshot-write fencing checks all passed. See the persistence document for the complete verification record. No GitHub Actions were run.


**P5 crash-consistency verification (Máy 2, 2026-11-30): PASS.** The durable browser harness injected a synchronous failure after the snapshot and lease-watermark writes were queued but before the IndexedDB transaction committed. All four assertions passed: `appendTransactionAbortObserved=true`, `rollbackSnapshotAbsent=true`, `rollbackWatermarkUnchanged=true`, and `appendRetryCommitted=true`. The same run also passed concurrent initial claims and expired-lease takeovers (exactly one `acquired` and one `busy`), exact-expiry fencing, clock rollback rejection, snapshot integrity, stale-worker fencing, process restart, canonical HMM restoration, and snapshot hash verification. The final restart report showed 8 run-history records and a completed durable run. The browser harness's earlier `__name` serialization failure was resolved by installing the esbuild-compatible helper in both browser contexts. This is deterministic IndexedDB transaction-abort verification, not a literal OS/browser power-loss test. Focused Vitest 25/25 and production build PASS were confirmed on the preceding code revision; this final rerun specifically verifies the durable browser harness. No GitHub Actions were run.


**P5 persisted run identity verification (Máy 2, 2026-11-30): PASS.** Focused coordinator/service/runtime Vitest suites passed 32/32 tests (16 + 9 + 7); `npm ls vitest` reported `vitest@4.1.10`. TypeScript + Vite production build completed successfully (1,195 modules, 1.01 s); the >500 kB chunk advisory was non-fatal. The durable browser harness reported `MYSTIC_NUMBER_LAB_DURABLE_RUN_BROWSER=PASS`, including `corruptFingerprintRejected=true` and `corruptIdentityRejected=true`. The latter mutates the persisted dataset region while retaining the original request hash, then confirms a matching claim fails closed. Concurrent claim/takeover races, expiry and clock guards, transaction rollback/retry, fencing, restart recovery, canonical HMM restoration and snapshot hash verification also passed. No GitHub Actions were run.


**P5 artifact payload integrity verification (Máy 2, 2026-11-30): PASS.** the durable run-save boundary now recomputes persisted artifact payload hashes before allowing a run state transition, then rereads and compares each verified snapshot inside the write transaction. The browser harness corrupts a stored payload while preserving the contentHash and expects `corruptArtifactPayloadRejected: true`, with run state unchanged. The durable browser harness confirmed `corruptArtifactPayloadRejected=true`; the corrupted payload was rejected and the run remained running. The focused coordinator/service/runtime suites had passed 33/33 tests and the TypeScript/Vite production build had completed on the immediately preceding code revision; subsequent changes were confined to browser-harness fixtures/assertions. No GitHub Actions were run.

**P5 idempotent snapshot replay integrity verification (Máy 2, 2026-11-30): PASS.** durable append now verifies an existing snapshot payload before a replay can advance the lease watermark and compares the stored record again inside the write transaction. The browser harness includes a corrupted-existing-snapshot retry and expects `idempotentAppendCorruptionRejected: true`. The durable browser harness confirmed `idempotentAppendCorruptionRejected=true`. The focused 33-test run and production build on the preceding code revision are recorded above. No GitHub Actions were run.

**P5 terminal recovery artifact/snapshot bijection (Máy 2, 2026-11-30): PASS.** terminal run replay now requires unique artifact references and a one-to-one mapping to persisted snapshots, rejecting duplicate references/orphan snapshots even if counts happen to match. A coordinator regression now injects a duplicate terminal artifact reference while preserving the snapshot set and asserts fail-closed. The focused coordinator/service/runtime suites passed 33/33 tests and the production build completed on the preceding code revision. The durable browser harness also passed after subsequent harness-only corrections. No GitHub Actions were run.

**P5 terminal run-history snapshot integrity (Máy 2, 2026-11-30): PASS.** durable `getRun()` and paginated `listRuns()` now verify terminal artifact/snapshot one-to-one integrity, including snapshot payload hashes, before returning history records. Browser regression creates a terminal run with an orphan snapshot and expects both read paths to reject it (`orphanGetRejected`, `orphanHistoryRejected`). The durable browser harness reported `orphanGetRejected=true` and `orphanHistoryRejected=true`, confirming both terminal history read paths fail closed for an orphan snapshot. The focused 33-test run and production build on the preceding code revision are recorded above. No GitHub Actions were run.

**P5 append acknowledgement/readback failure recovery (verification pending):** `ResearchPipelineRunService` now registers the expected artifact reference before the append/readback boundary. If an append commits but its acknowledgement or subsequent read fails, the terminal update retains the reference; the durable run store must verify it against the actual snapshot before accepting the terminal transition. If the snapshot is absent or mismatched, persistence rejects the terminal update and leaves the run recoverable. A focused service regression simulates a committed append followed by lost acknowledgement and readback failure. Focused Vitest, production build, and durable-browser verification are pending on Máy 2. No GitHub Actions were run.
