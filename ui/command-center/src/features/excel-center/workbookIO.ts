import ExcelJS from "exceljs";

/**
 * Serialize the current in-memory workbook to XLSX bytes.
 * Formula expressions and worksheet structure are delegated to ExcelJS.
 */
export async function serializeXlsxWorkbook(workbook: ExcelJS.Workbook): Promise<Uint8Array> {
    return new Uint8Array(await workbook.xlsx.writeBuffer());
}

/**
 * Re-open XLSX bytes into a fresh workbook instance.
 * Reject obvious non-XLSX input before passing bytes to the ZIP parser.
 */
export async function loadXlsxWorkbook(bytes: Uint8Array): Promise<ExcelJS.Workbook> {
    if (bytes.byteLength === 0) {
        throw new Error("The selected file is empty. Choose a valid .xlsx workbook.");
    }

    // XLSX files are ZIP containers. ExcelJS performs the deeper archive and
    // workbook validation after this inexpensive signature check.
    if (bytes[0] !== 0x50 || bytes[1] !== 0x4b) {
        throw new Error("The selected file is not a valid XLSX/ZIP workbook.");
    }

    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.load(bytes as unknown as Parameters<typeof workbook.xlsx.load>[0]);
    return workbook;
}
