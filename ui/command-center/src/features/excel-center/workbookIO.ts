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
 */
export async function loadXlsxWorkbook(bytes: Uint8Array): Promise<ExcelJS.Workbook> {
    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.load(bytes as unknown as Parameters<typeof workbook.xlsx.load>[0]);
    return workbook;
}
