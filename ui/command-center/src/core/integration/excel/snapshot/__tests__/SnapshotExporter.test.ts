
import { describe, expect, it } from "vitest";
import { ExcelEngine } from "../../ExcelEngine";
import { ExcelExporter } from "../../ExcelExporter";
import { SnapshotExporter } from "../SnapshotExporter";
import type { MysticOSSnapshot } from "../MysticOSSnapshot";

describe("SnapshotExporter", () => {
  it("exports a complete MysticOS snapshot and preserves nested records", async () => {
    const snapshot: MysticOSSnapshot = {
      generatedAt: "2026-11-11T09:00:00.000Z",
      domain: "Council",
      records: [
        {
          id: "record-001",
          status: "COMPLETED",
          evidence: {
            source: "EXCEL",
            verified: true,
          },
        },
        {
          id: "record-002",
          status: "REVIEW",
          evidence: {
            source: "SYSTEM",
            verified: false,
          },
        },
      ],
    };

    const exporter = new SnapshotExporter(
      new ExcelExporter()
    );

    const result = await exporter.export(snapshot);

    expect(result.success).toBe(true);
    expect(result.errors).toEqual([]);
    expect(result.output).toBeInstanceOf(Uint8Array);

    if (!(result.output instanceof Uint8Array)) {
      throw new Error("Snapshot export did not produce XLSX binary output");
    }

    const engine = new ExcelEngine();
    const workbook = await engine.read(result.output);

    const worksheet = workbook.getWorksheet("MysticOSSnapshot");

    expect(worksheet).toBeDefined();

    expect(worksheet?.getCell("A1").value).toBe("generatedAt");
    expect(worksheet?.getCell("B1").value).toBe("domain");
    expect(worksheet?.getCell("C1").value).toBe("records");

    expect(worksheet?.getCell("A2").value).toBe(snapshot.generatedAt);
    expect(worksheet?.getCell("B2").value).toBe(snapshot.domain);

    const recordsCell = worksheet?.getCell("C2").value;

    expect(typeof recordsCell).toBe("string");
    expect(JSON.parse(recordsCell as string)).toEqual(snapshot.records);
  });
});
