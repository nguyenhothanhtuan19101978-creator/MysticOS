---
name: excel-export
description: Create real browser-downloadable XLSX workbooks in MysticOS using ExcelJS and the shared ExcelExporter. Use when exporting domain records, defining worksheet columns, formatting workbooks, or integrating an export action.
---

# MysticOS Excel Export Skill

## Purpose

Generate valid XLSX bytes in the browser runtime through the shared ExcelJS pipeline. Avoid placeholder objects that merely return a filename and rows.

## Canonical implementation

- `src/core/integration/excel/ExcelEngine.ts`: serializes an ExcelJS workbook to `Uint8Array`.
- `src/core/integration/excel/ExcelExporter.ts`: validates records/columns and creates a worksheet.
- `src/core/integration/excel/operation/OperationalAssignmentExcelExporter.ts`: maps Operational Assignment records to the stable seven-column contract and delegates XLSX creation to the shared exporter.
- `src/core/integration/excel/contracts/ExcelExportContract.ts`: shared export request/result contract.

## Workflow

1. Obtain domain records from an explicit read/query boundary.
2. Map domain records to a stable, documented export-row contract; do not serialize arbitrary runtime objects.
3. Define column order explicitly: `id`, `journey`, `objective`, `owner`, `domain`, `resource`, `status`.
4. Call `OperationalAssignmentExcelExporter.export(assignments)` for Operational Assignment data. The result includes `file`, `success`, `output` (XLSX bytes), and `errors`.
5. Check `success`; if false, surface `errors` and do not offer a download.
6. On success, create a browser `Blob` using the XLSX MIME type and a temporary object URL for download, then revoke the object URL after the download handoff.
7. Keep the filename separate from workbook bytes; the domain exporter currently uses the fixed safe filename `OperationalAssignment.xlsx`.

## Workbook rules

- Validate that data is an array of record-like objects and that requested columns are unique.
- Preserve deterministic column order.
- Do not include secrets, credentials, internal authority metadata, or data outside the caller's authorization scope.
- Keep formatting, filters, freeze panes, widths, and multi-sheet support as explicit feature work with tests. Do not claim these capabilities until implemented.

## Error and download behavior

- Export failures return structured errors and no output bytes.
- Do not report success before XLSX bytes are produced.
- Browser download handling belongs in the UI/application boundary, not in the generic workbook engine.

## Tests required

- Valid XLSX bytes can be read back by ExcelJS.
- Exported workbook has expected worksheet, headers, row count, and cell values.
- Export→import round trip preserves all seven contract fields.
- Failure produces `success: false`, `output: null`, and useful errors.
- Browser download adapter creates correct MIME type and filename without leaking object URLs.

## Constraints

- Keep ExcelJS and browser-native Blob/object-URL APIs for browser downloads.
- Do not use Node `fs`, Node Buffer-only APIs, or Python `openpyxl` in browser code.
- Do not add dependencies without explicit approval.
