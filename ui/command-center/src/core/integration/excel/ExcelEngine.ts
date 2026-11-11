import ExcelJS from "exceljs";

export type ExcelBinarySource = Blob | ArrayBuffer | Uint8Array;

export class ExcelEngine {
  async read(source: ExcelBinarySource): Promise<ExcelJS.Workbook> {
    const workbook = new ExcelJS.Workbook();
    const data =
      source instanceof ArrayBuffer
        ? new Uint8Array(source)
        : source instanceof Uint8Array
          ? source
          : new Uint8Array(await source.arrayBuffer());

    const loadableData =
      data as unknown as Parameters<typeof workbook.xlsx.load>[0];

    await workbook.xlsx.load(loadableData);

    return workbook;
  }

  async write(workbook: ExcelJS.Workbook): Promise<Uint8Array> {
    const buffer = await workbook.xlsx.writeBuffer();
    return new Uint8Array(buffer);
  }
}