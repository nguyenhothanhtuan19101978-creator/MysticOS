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


**P5 crash-consistency verification (pending Máy 2):** the durable browser harness now injects a synchronous failure after the snapshot and lease-watermark writes are queued but before the IndexedDB transaction commits. It verifies that neither write survives the abort, then retries the same append successfully. Run `npm run test:mystic-number-lab:durable-browser` together with the focused Vitest suites and `npm run build`. No GitHub Actions were run.


**Harness follow-up (2026-11-30):** Máy 2 confirmed focused Vitest 25/25 and TypeScript/Vite build PASS. The durable browser harness initially failed before completing its checks with `ReferenceError: __name is not defined` inside `page.evaluate`. The browser callback was revised to avoid inferred-name arrow callbacks in the injected crash-consistency block. Durable browser verification remains pending a rerun; do not mark transaction rollback PASS until all four atomicity fields are true.
