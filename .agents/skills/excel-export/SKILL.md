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
- `src/core/integration/excel/contracts/ExcelExportContract.ts`: request/result contract.
- Domain-specific mapping belongs in the corresponding integration folder.

## Workflow

1. Obtain domain records from an explicit read/query boundary.
2. Map domain records to a stable, documented export-row contract. Do not serialize arbitrary runtime objects.
3. Define column order explicitly for business-facing exports; do not rely on incidental object property order.
4. Call `ExcelExporter.export({ source, data, worksheetName, columns })`.
5. Check `success`; if false, surface `errors` and do not offer a download.
6. On success, use `output` as XLSX bytes. Create a browser `Blob` with the XLSX MIME type and a temporary object URL for download, then revoke the object URL after the download handoff.
7. Keep the filename separate from the workbook bytes and sanitize user-controlled filename components.

## Operational Assignment integration

- Use `OperationalAssignmentExcelMapper.mapToRow` to map assignments to `OperationalAssignmentExcelRow`.
- Use the stable column sequence: `id`, `journey`, `objective`, `owner`, `domain`, `resource`, `status`.
- The current `OperationalAssignmentExcelExporter` is a placeholder: it returns `{ file, rows }` and does not create XLSX bytes. Replace it only through an explicit, tested integration change that delegates to the generic `ExcelExporter`.
- Preserve the existing domain contract and avoid coupling the generic exporter to Operational Assignment types.

## Workbook rules

- Validate that data is an array of plain record-like objects and that requested columns are unique.
- Preserve deterministic column order and include fields that are explicitly part of the export contract.
- Convert unsupported nested values using a deliberate serialization policy; do not silently stringify arbitrary class instances.
- Sanitize worksheet names to Excel's length and character constraints.
- Do not include secrets, credentials, internal authority metadata, or data outside the caller's authorization scope.
- Formula values must be explicit and reviewed; never turn untrusted strings beginning with formula markers into executable formulas.
- Keep formatting, filters, freeze panes, widths, and multi-sheet support as explicit feature work with tests. Do not claim these capabilities until implemented.

## Error and download behavior

- Export failures return structured errors and no output bytes.
- Do not report success before XLSX bytes are produced.
- Do not create a zero-byte or fake file as a fallback.
- Browser download handling belongs in the UI/application boundary, not in the generic workbook engine.

## Tests required

- Empty data and explicit columns.
- Stable header order and late-appearing keys.
- Duplicate columns, invalid records, nulls, booleans, numbers, dates, and nested values.
- Worksheet name sanitization and maximum length.
- Valid XLSX bytes can be read back by ExcelJS.
- Exported workbook has expected worksheet, headers, row count, and cell values.
- Failure produces `success: false`, `output: null`, and useful errors.
- Browser download adapter creates correct MIME type and filename without leaking object URLs.

## Constraints

- Keep ExcelJS and browser-native Blob/object-URL APIs for browser downloads.
- Do not use Node `fs`, Node Buffer-only APIs, or Python `openpyxl` in browser code.
- Do not add dependencies without explicit approval.
