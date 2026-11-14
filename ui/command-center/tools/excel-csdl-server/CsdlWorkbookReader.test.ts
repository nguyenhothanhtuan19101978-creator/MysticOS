import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import ExcelJS from "exceljs";
import { afterEach, describe, expect, it } from "vitest";
import { CsdlWorkbookReader } from "./CsdlWorkbookReader.js";

const directories: string[] = [];

async function createSourceWorkbook(): Promise<string> {
  const directory = await mkdtemp(join(tmpdir(), "mysticos-csdl-"));
  directories.push(directory);
  const filePath = join(directory, "CSDL_MASTER.xlsx");
  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet("CSDL");
  worksheet.getCell("C1").value = "MA";
  worksheet.getCell("D1").value = "TEN";
  worksheet.getCell("E1").value = "DIEN_THOAI";
  worksheet.getCell("C2").value = "NV001";
  worksheet.getCell("D2").value = "Nguyen Van A";
  worksheet.getCell("E2").value = "0900000001";
  worksheet.getCell("C3").value = "NV002";
  worksheet.getCell("D3").value = "Tran Thi B";
  worksheet.getCell("E3").value = "0900000002";
  await workbook.xlsx.writeFile(filePath);
  return filePath;
}

afterEach(async () => {
  await Promise.all(directories.splice(0).map((directory) =>
    rm(directory, { recursive: true, force: true }),
  ));
});

describe("CsdlWorkbookReader", () => {
  it("performs an exact VLOOKUP against the configured CSDL range", async () => {
    const filePath = await createSourceWorkbook();
    const reader = new CsdlWorkbookReader({ filePath });
    const result = await reader.lookup({
      sheetName: "CSDL",
      range: "$C$1:$E$3",
      lookupValue: "NV002",
      columnIndex: 3,
    });

    expect(result.found).toBe(true);
    expect(result.value).toBe("0900000002");
    expect(result.sourceRevision).toMatch(/^\d+:\d+(\.\d+)?$/);
  });

  it("returns not-found without substituting a nearby row", async () => {
    const filePath = await createSourceWorkbook();
    const reader = new CsdlWorkbookReader({ filePath });
    const result = await reader.lookup({
      sheetName: "CSDL",
      range: "C1:E3",
      lookupValue: "NV999",
      columnIndex: 3,
    });

    expect(result).toMatchObject({ found: false, value: null });
  });

  it("rejects ranges and column indexes outside the requested table", async () => {
    const filePath = await createSourceWorkbook();
    const reader = new CsdlWorkbookReader({ filePath });

    await expect(reader.lookup({
      sheetName: "CSDL",
      range: "C1:E3",
      lookupValue: "NV001",
      columnIndex: 4,
    })).rejects.toThrow("column index");

    await expect(reader.lookup({
      sheetName: "OtherSheet",
      range: "C1:E3",
      lookupValue: "NV001",
      columnIndex: 3,
    })).rejects.toThrow("CSDL worksheet alias");
  });
});
