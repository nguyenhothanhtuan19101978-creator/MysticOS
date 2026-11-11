---
name: excel-verification
description: Verify MysticOS XLSX import/export correctness, security, and data fidelity. Use when adding or changing Excel adapters, mappers, workbook generation, download handling, or import/export round-trip behavior.
---

# MysticOS Excel Verification Skill

## Purpose

Provide evidence that workbook bytes, worksheet structure, mapping, and data survive import/export. A successful unit test of a mapper alone is not proof that XLSX import/export works end to end.

## Verification layers

### T1 — focused checks

- Run lint for changed Excel source and test files.
- Run direct tests for the changed engine, importer/exporter, mapper, or adapter.
- Inspect the complete diff and run `git diff --check`.

### T2 — Excel module checks

- Run the complete Excel integration test directory.
- Run TypeScript build/type-check when contracts, imports, or shared types change.
- Verify no browser-incompatible Node APIs or new unapproved dependencies were introduced.

### T3 — release/handoff checks

- Run the repository's required full verification and architecture scan when the change affects shared contracts, dependencies, build configuration, or release readiness.
- Record the exact commands and results. Do not infer a full-system PASS from T1/T2.

## Required test matrix

| Area | Required evidence |
|---|---|
| Engine read | Blob, ArrayBuffer, Uint8Array load into workbook |
| Engine write | Workbook serializes to non-empty Uint8Array |
| Import selection | Named sheet, first sheet, custom header row |
| Import validation | Missing sheet, invalid header, empty/duplicate/missing headers |
| Cell fidelity | Sparse cells, empty values, 0, false, dates, formula cached values, rich text |
| Domain mapping | Valid mapping, invalid status, missing/invalid required fields |
| Export structure | Sheet name, ordered headers, row count, cell values |
| Export validation | Invalid data, duplicate columns, serialization failures |
| Round trip | Export bytes, re-import bytes, compare normalized records |
| Failure safety | Invalid workbook leaves existing assignment snapshot unchanged |
| Browser download | XLSX MIME type, safe filename, object URL lifecycle |

## Round-trip procedure

1. Create a representative domain fixture with sparse/optional values and boundary values.
2. Map it to the stable export row contract.
3. Export through `OperationalAssignmentExcelExporter` to `Uint8Array`.
4. Read those bytes through `OperationalAssignmentExcelImporter.importWorkbook`.
5. Compare normalized row values, headers, worksheet name, and row count.
6. Verify invalid input returns no rows and does not replace the existing assignment snapshot.

## Evidence record

For each verification run, capture:

- commit SHA and branch,
- exact command,
- test file/count and pass/fail outcome,
- build/type-check result if run,
- known warnings and whether they are blocking,
- untested paths and residual risks.

Do not record historical output as current evidence. Do not call a test PASS if it was not executed in the current verification run.

## Security and integrity checks

- Treat uploaded workbook data as untrusted.
- Confirm formulas/macros are never executed by import.
- Confirm formula-like untrusted text is not emitted as executable formulas.
- Confirm arbitrary headers cannot mutate object prototypes.
- Confirm no unauthorized fields are exported.
- Confirm malformed workbook input fails closed with structured errors.
- Confirm a failed import cannot partially replace domain state or create evidence.

## Known gaps to track

- The generic importer/exporter currently cover a basic single-worksheet/header-row path; do not assume advanced formatting, multi-sheet workflows, CSV, or macro support.
- The Operational Assignment path now has a binary workbook importer, a real XLSX exporter, and a validated `syncWorkbook` entry point. The UI download action and any production callers still need local call-site review.
- Repository code search has not confirmed production callers for SnapshotExporter. Re-check call sites locally before treating it as an active production flow.
