# MysticOS Agent Skills

Skills for the browser-first Excel integration:

- [excel-import](./excel-import/SKILL.md) — workbook ingestion, validation, and domain mapping.
- [excel-export](./excel-export/SKILL.md) — workbook creation and browser download handoff.
- [excel-verification](./excel-verification/SKILL.md) — focused tests, round-trip fidelity, and evidence requirements.

## Usage

Load the relevant skill when working on Excel import, export, or verification. These files are agent workflow instructions; they are not runtime modules and do not install libraries.

The application implementation remains in `ui/command-center/src/core/integration/excel/`. Keep the existing ExcelJS browser-first design. Do not add Python `openpyxl` to the browser runtime.
