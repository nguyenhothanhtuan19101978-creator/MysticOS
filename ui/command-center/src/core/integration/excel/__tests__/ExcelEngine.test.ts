import ExcelJS from "exceljs";
import { describe, expect, it } from "vitest";

import { ExcelEngine } from "../ExcelEngine";

describe("ExcelEngine", () => {
  it("writes and reads an XLSX workbook using browser-safe binary APIs", async () => {
    const engine = new ExcelEngine();
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet("RoundTrip");
    worksheet.addRow(["id", "owner"]);
    worksheet.addRow(["OA-001", "Founder"]);

    const bytes = await engine.write(workbook);
    expect(bytes).toBeInstanceOf(Uint8Array);

    const restored = await engine.read(bytes);
    expect(restored.getWorksheet("RoundTrip")?.getCell("A2").value).toBe("OA-001");
    expect(restored.getWorksheet("RoundTrip")?.getCell("B2").value).toBe("Founder");
  });
  
it("reads XLSX data from a Blob", async () => {
  const engine = new ExcelEngine();
  const sourceWorkbook = new ExcelJS.Workbook();

  const worksheet = sourceWorkbook.addWorksheet("BlobTest");
  worksheet.addRow(["id", "owner"]);
  worksheet.addRow(["OA-BLOB", "Founder"]);

  const bytes = await engine.write(sourceWorkbook);

  // Copy into a guaranteed ArrayBuffer for BlobPart compatibility.
  const blobBuffer = new ArrayBuffer(bytes.byteLength);
  new Uint8Array(blobBuffer).set(bytes);

  const blob = new Blob([blobBuffer], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });

  const restored = await engine.read(blob);

  expect(
    restored.getWorksheet("BlobTest")?.getCell("A2").value
  ).toBe("OA-BLOB");

  expect(
    restored.getWorksheet("BlobTest")?.getCell("B2").value
  ).toBe("Founder");
});


it("reads XLSX data from an ArrayBuffer", async () => {
  const engine = new ExcelEngine();
  const sourceWorkbook = new ExcelJS.Workbook();

  const worksheet = sourceWorkbook.addWorksheet("ArrayBufferTest");
  worksheet.addRow(["id"]);
  worksheet.addRow(["OA-ARRAYBUFFER"]);

  const bytes = await engine.write(sourceWorkbook);

  const arrayBuffer = bytes.buffer.slice(
    bytes.byteOffset,
    bytes.byteOffset + bytes.byteLength
  ) as ArrayBuffer;

  const restored = await engine.read(arrayBuffer);

  expect(
    restored.getWorksheet("ArrayBufferTest")?.getCell("A2").value
  ).toBe("OA-ARRAYBUFFER");
});
});
