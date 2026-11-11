
import ExcelJS from "exceljs";
import { describe, expect, it } from "vitest";

import { ExcelEngine } from "../../ExcelEngine";
import { OperationalAssignmentExcelExporter } from "../OperationalAssignmentExcelExporter";
import { OperationalAssignmentExcelImporter } from "../OperationalAssignmentExcelImporter";
import { OperationalAssignmentApplicationRuntime } from "../OperationalAssignmentApplicationRuntime";
import { OperationalAssignmentExcelMapper } from "../OperationalAssignmentExcelMapper";

import type {
    OperationalAssignment
} from "../../../../operation/assignment/OperationalAssignment";


function createAssignment(
    overrides: Partial<OperationalAssignment> = {}
): OperationalAssignment {
    return {
        id: "OA-001",
        journey: "Founder Journey",
        objective: "Validate XLSX round trip",
        owner: "Founder",
        domain: "DATA_EXCHANGE",
        resource: ["Excel", "Repository"],
        status: "PLANNING",
        evidenceRequired: true,
        source: "FOUNDER_UI",
        createdAt: "2026-11-11T08:00:00.000Z",
        updatedAt: "2026-11-11T08:00:00.000Z",
        ...overrides
    };
}


describe("OperationalAssignment Excel binary integration", () => {

    it("exports real XLSX bytes and imports them back without losing mapped fields", async () => {
        const assignment = createAssignment();

        const exported = await new OperationalAssignmentExcelExporter().export([
            assignment
        ]);

        expect(exported.file).toBe("OperationalAssignment.xlsx");
        expect(exported.success).toBe(true);
        expect(exported.output).toBeInstanceOf(Uint8Array);
        expect(exported.output?.byteLength).toBeGreaterThan(0);

        const workbook = new ExcelJS.Workbook();
        const bytes = exported.output as Uint8Array;
        const loadableBytes =
            bytes as unknown as Parameters<typeof workbook.xlsx.load>[0];

        await workbook.xlsx.load(loadableBytes);

        const worksheet = workbook.getWorksheet("Operational Assignments");

        expect(worksheet).toBeDefined();

        expect(worksheet?.getRow(1).values).toEqual([
            undefined,
            "id",
            "journey",
            "objective",
            "owner",
            "domain",
            "resource",
            "status"
        ]);

        expect(worksheet?.getRow(2).getCell(1).value).toBe("OA-001");

        const imported = await new OperationalAssignmentExcelImporter().importWorkbook({
            source: exported.file,
            workbook: bytes
        });

        expect(imported).toEqual({
            success: true,
            rows: [{
                id: "OA-001",
                journey: "Founder Journey",
                objective: "Validate XLSX round trip",
                owner: "Founder",
                domain: "DATA_EXCHANGE",
                resource: "Excel,Repository",
                status: "PLANNING"
            }],
            errors: []
        });
    });


    it("round-trips assignments with an empty resource list", async () => {
        const assignment = createAssignment({
            resource: []
        });

        const exported = await new OperationalAssignmentExcelExporter().export([
            assignment
        ]);

        expect(exported.success).toBe(true);
        expect(exported.output).toBeInstanceOf(Uint8Array);

        const imported = await new OperationalAssignmentExcelImporter().importWorkbook({
            source: exported.file,
            workbook: exported.output as Uint8Array
        });

        expect(imported.success).toBe(true);
        expect(imported.errors).toEqual([]);
        expect(imported.rows).toHaveLength(1);

        expect(imported.rows[0]).toMatchObject({
            id: "OA-001",
            journey: "Founder Journey",
            objective: "Validate XLSX round trip",
            owner: "Founder",
            domain: "DATA_EXCHANGE",
            resource: "",
            status: "PLANNING"
        });

        const restored = new OperationalAssignmentExcelMapper()
            .mapFromRow(imported.rows[0]);

        expect(restored.resource).toEqual([]);
    });


    it("imports browser Blob and ArrayBuffer sources", async () => {
        const source = new ExcelJS.Workbook();
        const sheet = source.addWorksheet("Assignments");

        sheet.addRow([
            "id",
            "journey",
            "objective",
            "owner",
            "domain",
            "resource",
            "status"
        ]);

        sheet.addRow([
            "OA-002",
            "Journey",
            "Objective",
            "Operator",
            "Logistics",
            "Vehicle A",
            "ASSIGNED"
        ]);

        const bytes = await new ExcelEngine().write(source);

        const blobBytes = new ArrayBuffer(bytes.byteLength);
        new Uint8Array(blobBytes).set(bytes);

        const arrayBuffer = new ArrayBuffer(bytes.byteLength);
        new Uint8Array(arrayBuffer).set(bytes);

        const blobResult = await new OperationalAssignmentExcelImporter().importWorkbook({
            source: "blob.xlsx",
            workbook: new Blob([blobBytes])
        });

        const arrayBufferResult = await new OperationalAssignmentExcelImporter().importWorkbook({
            source: "buffer.xlsx",
            workbook: arrayBuffer
        });

        expect(blobResult.success).toBe(true);
        expect(blobResult.rows[0].id).toBe("OA-002");

        expect(arrayBufferResult.success).toBe(true);
        expect(arrayBufferResult.rows[0].status).toBe("ASSIGNED");
    });


    it("rejects missing required headers before returning importable rows", async () => {
        const workbook = new ExcelJS.Workbook();
        const worksheet = workbook.addWorksheet("Assignments");

        worksheet.addRow([
            "id",
            "journey",
            "status"
        ]);

        worksheet.addRow([
            "OA-003",
            "Journey",
            "PLANNING"
        ]);

        const result = await new OperationalAssignmentExcelImporter().importWorkbook({
            source: "incomplete.xlsx",
            workbook
        });

        expect(result.success).toBe(false);
        expect(result.rows).toEqual([]);

        expect(result.errors[0]).toContain(
            "Missing required Operational Assignment columns"
        );

        expect(result.errors[0]).toContain("objective");
    });


    it("rejects a header-only workbook to prevent accidental snapshot clearing", async () => {
        const workbook = new ExcelJS.Workbook();
        const worksheet = workbook.addWorksheet("Assignments");

        worksheet.addRow([
            "id",
            "journey",
            "objective",
            "owner",
            "domain",
            "resource",
            "status"
        ]);

        const result = await new OperationalAssignmentExcelImporter().importWorkbook({
            source: "empty-assignments.xlsx",
            workbook
        });

        expect(result.success).toBe(false);
        expect(result.rows).toEqual([]);

        expect(result.errors).toContain(
            "Worksheet contains no Operational Assignment data rows"
        );
    });


    it("rejects invalid status and non-text required values atomically", async () => {
        const workbook = new ExcelJS.Workbook();
        const worksheet = workbook.addWorksheet("Assignments");

        worksheet.addRow([
            "id",
            "journey",
            "objective",
            "owner",
            "domain",
            "resource",
            "status"
        ]);

        worksheet.addRow([
            "OA-004",
            "Journey",
            "Objective",
            "Operator",
            "Logistics",
            "Vehicle A",
            "UNKNOWN"
        ]);

        const invalidStatus = await new OperationalAssignmentExcelImporter().importWorkbook({
            source: "invalid-status.xlsx",
            workbook
        });

        expect(invalidStatus.success).toBe(false);
        expect(invalidStatus.rows).toEqual([]);

        expect(invalidStatus.errors[0]).toContain(
            "Invalid operational assignment status"
        );

        worksheet.getRow(2).getCell(7).value = "PLANNING";
        worksheet.getRow(2).getCell(1).value = 4;

        const invalidType = await new OperationalAssignmentExcelImporter().importWorkbook({
            source: "invalid-type.xlsx",
            workbook
        });

        expect(invalidType.success).toBe(false);
        expect(invalidType.rows).toEqual([]);

        expect(invalidType.errors[0]).toContain("non-text values");
    });


    it("commits a workbook through the application Runtime only after validation succeeds", async () => {
        const source = new ExcelJS.Workbook();
        const sheet = source.addWorksheet("Assignments");

        sheet.addRow([
            "id",
            "journey",
            "objective",
            "owner",
            "domain",
            "resource",
            "status"
        ]);

        sheet.addRow([
            "OA-005",
            "Journey",
            "Objective",
            "Operator",
            "Logistics",
            "Vehicle B",
            "RUNNING"
        ]);

        const bytes = await new ExcelEngine().write(source);
        const runtime = new OperationalAssignmentApplicationRuntime();

        const result = await runtime.importWorkbook({
            source: "assignments.xlsx",
            workbook: bytes
        });

        expect(result.success).toBe(true);
        expect(result.count).toBe(1);

        expect(runtime.getAssignment("OA-005")).toMatchObject({
            id: "OA-005",
            status: "RUNNING",
            source: "EXCEL"
        });

        sheet.getRow(2).getCell(7).value = "NOT_A_STATUS";

        const invalidBytes = await new ExcelEngine().write(source);

        const rejected = await runtime.importWorkbook({
            source: "invalid.xlsx",
            workbook: invalidBytes
        });

        expect(rejected.success).toBe(false);
        expect(rejected.count).toBe(0);

        // Existing valid assignment must remain unchanged after invalid import.
        expect(runtime.getAssignment("OA-005")).toBeDefined();
        expect(runtime.getAssignment("OA-005")?.status).toBe("RUNNING");
    });

});
