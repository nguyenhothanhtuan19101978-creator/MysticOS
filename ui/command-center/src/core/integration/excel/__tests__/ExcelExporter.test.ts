
import ExcelJS from "exceljs";
import { describe, expect, it } from "vitest";

import { ExcelExporter } from "../ExcelExporter";

describe("ExcelExporter", () => {
  it("exports object records into a readable XLSX workbook", async () => {
    const result = await new ExcelExporter<Record<string, unknown>>().export({
      source: "assignments",
      data: [
        {
          id: "OA-001",
          owner: "Founder",
          resource: ["Excel", "Repository"],
        },
      ],
    });

    expect(result.success).toBe(true);
    expect(result.output).toBeInstanceOf(Uint8Array);

    const workbook = new ExcelJS.Workbook();
    const output = result.output as Uint8Array;
    const loadableOutput =
      output as unknown as Parameters<typeof workbook.xlsx.load>[0];

    await workbook.xlsx.load(loadableOutput);

    const worksheet = workbook.getWorksheet("assignments");

    expect(worksheet?.getRow(1).values).toEqual([
      undefined,
      "id",
      "owner",
      "resource",
    ]);
    expect(worksheet?.getCell("A2").value).toBe("OA-001");
    expect(worksheet?.getCell("B2").value).toBe("Founder");
    expect(worksheet?.getCell("C2").value).toBe(
      '["Excel","Repository"]'
    );
  });

  it("preserves columns that appear only in later records", async () => {
    const result = await new ExcelExporter<
      Record<string, unknown>
    >().export({
      source: "assignments",
      data: [
        {
          id: "OA-001",
          owner: "Founder",
        },
        {
          id: "OA-002",
          owner: "Operator",
          evidence: "VERIFIED",
        },
      ],
    });

    expect(result.success).toBe(true);
    expect(result.output).toBeInstanceOf(Uint8Array);

    const workbook = new ExcelJS.Workbook();
    const output = result.output as Uint8Array;
    const loadableOutput =
      output as unknown as Parameters<typeof workbook.xlsx.load>[0];

    await workbook.xlsx.load(loadableOutput);

    const worksheet = workbook.getWorksheet("assignments");

    expect(worksheet?.getRow(1).values).toEqual([
      undefined,
      "id",
      "owner",
      "evidence",
    ]);

    expect(worksheet?.getCell("A2").value).toBe("OA-001");
    expect(worksheet?.getCell("B2").value).toBe("Founder");

    expect(worksheet?.getCell("A3").value).toBe("OA-002");
    expect(worksheet?.getCell("B3").value).toBe("Operator");
    expect(worksheet?.getCell("C3").value).toBe("VERIFIED");
  });

  it("supports explicit columns for an empty export", async () => {
    const result = await new ExcelExporter().export({
      source: "empty",
      data: [],
      columns: ["id", "owner"],
    });

    expect(result.success).toBe(true);
    expect(result.output).toBeInstanceOf(Uint8Array);
  });

  it("rejects invalid records and duplicate columns", async () => {
    const invalid = await new ExcelExporter<unknown>().export({
      source: "invalid",
      data: ["not-an-object"],
    });

    expect(invalid.success).toBe(false);
    expect(invalid.output).toBeNull();

    const duplicate = await new ExcelExporter().export({
      source: "duplicate",
      data: [{ id: "OA-001" }],
      columns: ["id", "id"],
    });

    expect(duplicate.success).toBe(false);
    expect(duplicate.errors).toContain(
      "Export columns must not contain duplicates"
    );
  });

  it("returns a controlled error for circular record data", async () => {
    const record: Record<string, unknown> = {
      id: "OA-003",
    };

    record.self = record;

    const result = await new ExcelExporter().export({
      source: "circular",
      data: [record],
    });

    expect(result.success).toBe(false);
    expect(result.output).toBeNull();
    expect(result.errors[0]).toContain(
      "Unable to create XLSX workbook"
    );
  });

  it("returns a controlled error for BigInt values", async () => {
    const result = await new ExcelExporter().export({
      source: "bigint",
      data: [
        {
          id: "OA-004",
          value: BigInt(123),
        },
      ],
    });

    expect(result.success).toBe(false);
    expect(result.output).toBeNull();
    expect(result.errors[0]).toContain(
      "Unable to create XLSX workbook"
    );
  });
});
