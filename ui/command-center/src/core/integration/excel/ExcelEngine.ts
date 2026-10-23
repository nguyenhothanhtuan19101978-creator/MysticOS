import ExcelJS from "exceljs";

export class ExcelEngine {
  async read(
    source: string
  ): Promise<ExcelJS.Workbook> {
    const workbook = new ExcelJS.Workbook();

    await workbook.xlsx.readFile(source);

    return workbook;
  }

  async write(
    workbook: ExcelJS.Workbook,
    destination: string
  ): Promise<void> {
    await workbook.xlsx.writeFile(destination);
  }
}