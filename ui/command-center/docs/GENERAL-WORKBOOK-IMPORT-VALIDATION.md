# General Workbook Import — Validation Evidence

**Validation date:** 2026-11-13  
**Target:** MysticOS Command Center → Excel Center → Import General Workbook  
**Validation types:** Manual browser verification, focused Vitest coverage, browser-level regression, and production build

## Manual end-to-end result

The operator completed the following workflow in the browser using the workbook `Cách rà đề.xlsx`:

| Stage | Verification | Result |
|---|---|---|
| Read | Selected the `.xlsx` workbook and inspected its worksheets | Passed |
| Preview | Previewed the workbook before committing | Passed |
| Archive | Committed the original workbook and normalized worksheet data | Passed |
| Reload | Performed a hard refresh, reopened General Workbook Import, and found the archived workbook again | Passed |
| Metadata recovery | Confirmed the archived record still displayed 8 sheets, 852 rows, and 1,603 populated cells | Passed |
| Original export | Used **Download original**, opened the downloaded workbook, and compared all 8 worksheets with the source workbook | Passed |

### Archived workbook receipt

- File: `Cách rà đề.xlsx`
- Workbook ID: `54654c26-18d1-4c5e-995d-205fa872dd75`
- Worksheets: **8**
- Rows: **852**
- Populated cells: **1,603**
- Persistence confirmation: the workbook metadata was visible again after a hard refresh.
- Original-file confirmation: the downloaded workbook opened successfully and all 8 worksheets were checked against the source.

**Manual E2E conclusion:** Passed for the tested workbook and browser profile.

## Automated regression coverage

### Focused component tests

Tests are located at:

`src/features/excel-center/MysticOSGeneralWorkbookImport.test.tsx`

Latest focused run on 2026-11-13 passed **1 test file / 5 tests** in 7.21 seconds (`VITEST_EXIT_CODE=0`). Coverage includes:

- Arbitrary worksheet names and column layouts without requiring the Operational Assignment schema.
- Previewing workbook worksheets before commit.
- Passing original file bytes to the archive store and committing normalized worksheet data.
- Rejecting malformed workbook input without enabling commit.
- Reporting failed persistence without claiming that data was committed.

Run from `ui/command-center`:

```powershell
& ".\node_modules\.bin\vitest.cmd" run "src/features/excel-center/MysticOSGeneralWorkbookImport.test.tsx"
Write-Host "TEST_EXIT_CODE=$LASTEXITCODE"
```

### Browser-level reload and export runner

A real-browser regression runner has been added:

- Fixture: `tests/e2e/fixtures/general-workbook-import.html`
- React fixture: `tests/e2e/fixtures/GeneralWorkbookImportFixture.tsx`
- Runner: `tools/excel-center/verify-general-workbook-import-browser.ts`

It creates an 8-worksheet XLSX fixture, opens the actual import component in Chromium, previews and commits the workbook to the browser's IndexedDB, reloads the page, verifies the stored metadata is restored, downloads the original workbook, and checks worksheet names, order, and representative cell values.

Prerequisites: install the project dependencies and the Playwright Chromium browser if it is not already installed.

```powershell
npx playwright install chromium
npx tsx tools/excel-center/verify-general-workbook-import-browser.ts
```

**Execution result (2026-11-13):** Passed locally with `GENERAL_WORKBOOK_BROWSER_E2E=PASS` and `BROWSER_E2E_EXIT_CODE=0`. The run reported `PREVIEW=8 worksheets`, `INDEXEDDB_COMMIT=PASS`, `PAGE_RELOAD_RESTORE=PASS`, and `ORIGINAL_DOWNLOAD_AND_WORKSHEET_VERIFICATION=PASS`. The generated fixture contains 8 worksheets, 16 rows, and 32 cells. Vite reported that port 5173 was occupied and selected another available port; this did not fail the runner.

### Production build

The production build was run on 2026-11-13 with `npm run build` (`tsc -b && vite build`) and completed successfully: **`BUILD_EXIT_CODE=0`**. Vite transformed 1,178 modules and completed the production build. It emitted a non-fatal chunk-size warning for bundles larger than 500 kB; the largest reported chunk was `RuntimeProtocolConstitutionGuard` at approximately 1.43 MB (1,433.80 kB). This is a bundle-optimization follow-up, not a build failure.

## Storage implementation and scope

The archive implementation is in `src/features/excel-center/workbookArchiveStore.ts`. It parses and normalizes the workbook before opening a read-write IndexedDB transaction, then writes the original workbook archive and worksheet records together.

- IndexedDB is scoped to the browser origin/profile; it does not imply cross-device synchronization.
- The manual comparison covers the tested workbook, not every possible XLSX feature or workbook size.
- The browser runner uses a deterministic generated 8-sheet fixture; it complements, but does not replace, the manual check against `Cách rà đề.xlsx`.
