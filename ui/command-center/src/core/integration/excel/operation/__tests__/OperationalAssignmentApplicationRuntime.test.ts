import ExcelJS from "exceljs";
import { describe, expect, it, vi } from "vitest";

import { ExcelEngine } from "../../ExcelEngine";
import { OperationalAssignmentApplicationRuntime } from "../OperationalAssignmentApplicationRuntime";
import { OperationalAssignmentEvidenceBuilder } from "../evidence/OperationalAssignmentEvidenceBuilder";
import { OperationalAssignmentEvidenceStore } from "../evidence/OperationalAssignmentEvidenceStore";
import { OperationalAssignmentRealityMapper } from "../reality/OperationalAssignmentRealityMapper";
import { OperationalAssignmentRealityRegistry } from "../reality/OperationalAssignmentRealityRegistry";
import { OperationalAssignmentRealitySyncEngine } from "../reality/OperationalAssignmentRealitySyncEngine";
import { OperationalAssignmentSyncEngine } from "../OperationalAssignmentSyncEngine";

function workbookBytes(status = "RUNNING") {
    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet("Assignments");
    sheet.addRow(["id", "journey", "objective", "owner", "domain", "resource", "status"]);
    sheet.addRow(["OA-RUNTIME-1", "Journey", "Import through app runtime", "Founder", "DATA_EXCHANGE", "Excel", status]);
    return new ExcelEngine().write(workbook);
}

function createRuntime() {
    const evidenceStore = new OperationalAssignmentEvidenceStore();
    const evidenceBuilder = new OperationalAssignmentEvidenceBuilder();
    const realityRegistry = new OperationalAssignmentRealityRegistry();
    const realityMapper = new OperationalAssignmentRealityMapper();
    const realitySyncEngine = new OperationalAssignmentRealitySyncEngine(
        realityRegistry,
        evidenceBuilder,
        evidenceStore
    );
    const syncEngine = new OperationalAssignmentSyncEngine(
        evidenceStore,
        evidenceBuilder,
        realityMapper,
        realityRegistry,
        realitySyncEngine
    );
    return { runtime: new OperationalAssignmentApplicationRuntime(syncEngine), syncEngine };
}

describe("OperationalAssignmentApplicationRuntime", () => {
    it("commits a valid workbook into the shared assignment, evidence, and reality stores", async () => {
        const { runtime } = createRuntime();
        const bytes = await workbookBytes();

        const result = await runtime.importWorkbook({
            source: "assignments.xlsx",
            workbook: bytes
        });

        expect(result.success).toBe(true);
        expect(result.count).toBe(1);
        expect(runtime.getAssignments()).toHaveLength(1);
        expect(runtime.getAssignment("OA-RUNTIME-1")?.source).toBe("EXCEL");
        expect(runtime.getEvidence("OA-RUNTIME-1").map(item => item.action)).toEqual([
            "IMPORT",
            "REALITY_SYNCHRONIZED"
        ]);
        expect(runtime.getRealityState("OA-RUNTIME-1")).toMatchObject({
            assignmentId: "OA-RUNTIME-1",
            realityNode: "DATA_EXCHANGE",
            operationalState: "ACTIVE"
        });
    });

    it("keeps the previous canonical snapshot when workbook validation fails", async () => {
        const { runtime } = createRuntime();
        const validBytes = await workbookBytes();
        const committed = await runtime.importWorkbook({
            source: "valid.xlsx",
            workbook: validBytes
        });
        expect(committed.success).toBe(true);

        const invalidBytes = await workbookBytes("NOT_A_STATUS");
        const rejected = await runtime.importWorkbook({
            source: "invalid.xlsx",
            workbook: invalidBytes
        });

        expect(rejected.success).toBe(false);
        expect(runtime.getAssignments()).toHaveLength(1);
        expect(runtime.getAssignment("OA-RUNTIME-1")?.status).toBe("RUNNING");
        expect(runtime.getEvidence("OA-RUNTIME-1")).toHaveLength(2);
    });

    it("serves export from the same canonical assignment snapshot", async () => {
        const { runtime } = createRuntime();
        const bytes = await workbookBytes();
        await runtime.importWorkbook({ source: "assignments.xlsx", workbook: bytes });

        const exported = await runtime.exportWorkbook();
        expect(exported.success).toBe(true);
        expect(exported.file).toBe("OperationalAssignment.xlsx");
        expect(exported.output).toBeInstanceOf(Uint8Array);
    });

    it("shares one engine snapshot across multiple runtime facades", async () => {
        const { runtime: first, syncEngine } = createRuntime();
        const second = new OperationalAssignmentApplicationRuntime(syncEngine);
        const bytes = await workbookBytes();

        await first.importWorkbook({ source: "assignments.xlsx", workbook: bytes });

        expect(second.getAssignment("OA-RUNTIME-1")?.objective).toBe(
            "Import through app runtime"
        );
    });
    it("publishes a revision after successful import and stops after unsubscribe", async () => {
        const { runtime } = createRuntime();
        const listener = vi.fn();
        const unsubscribe = runtime.subscribe(listener);
        const bytes = await workbookBytes();

        await runtime.importWorkbook({
            source: "assignments.xlsx",
            workbook: bytes
        });

        expect(runtime.getRevision()).toBe(1);
        expect(listener).toHaveBeenCalledTimes(1);

        unsubscribe();
        await runtime.importWorkbook({
            source: "assignments.xlsx",
            workbook: bytes
        });

        expect(runtime.getRevision()).toBe(2);
        expect(listener).toHaveBeenCalledTimes(1);
    });

});
