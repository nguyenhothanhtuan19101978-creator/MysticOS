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

function workbookBytes(status = "RUNNING", assignmentId = "OA-RUNTIME-1") {
    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet("Assignments");
    sheet.addRow(["id", "journey", "objective", "owner", "domain", "resource", "status"]);
    sheet.addRow([assignmentId, "Journey", `Import ${assignmentId}`, "Founder", "DATA_EXCHANGE", "Excel", status]);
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
    return { runtime: new OperationalAssignmentApplicationRuntime(syncEngine), syncEngine, evidenceStore, realityRegistry, realitySyncEngine };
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

    it("rejects duplicate assignment IDs atomically before changing canonical state", async () => {
        const { runtime } = createRuntime();
        const workbook = new ExcelJS.Workbook();
        const sheet = workbook.addWorksheet("Assignments");
        sheet.addRow(["id", "journey", "objective", "owner", "domain", "resource", "status"]);
        sheet.addRow(["OA-DUPLICATE", "Journey A", "First objective", "Founder", "DATA_EXCHANGE", "Excel", "RUNNING"]);
        sheet.addRow(["  OA-DUPLICATE  ", "Journey B", "Second objective", "Founder", "DATA_EXCHANGE", "Excel", "RUNNING"]);

        const result = await runtime.importWorkbook({
            source: "duplicate-assignments.xlsx",
            workbook: await new ExcelEngine().write(workbook)
        });

        expect(result.success).toBe(false);
        expect(result.errors.join(" ")).toContain("duplicates Operational Assignment id: OA-DUPLICATE");
        expect(runtime.getAssignments()).toHaveLength(0);
        expect(runtime.getAllEvidence()).toHaveLength(0);
        expect(runtime.getRealityState("OA-DUPLICATE")).toBeUndefined();
    });

    it("rejects duplicate IDs passed directly to the shared synchronization engine", async () => {
        const { runtime, syncEngine } = createRuntime();
        const seeded = await runtime.importWorkbook({
            source: "seed.xlsx",
            workbook: await workbookBytes("RUNNING", "OA-BASE")
        });
        expect(seeded.success).toBe(true);

        const existing = runtime.getAssignment("OA-BASE");
        expect(existing).toBeDefined();
        const duplicate = { ...existing!, objective: "Conflicting duplicate" };
        const result = await syncEngine.synchronize([existing!, duplicate]);

        expect(result.validationPassed).toBe(false);
        expect(runtime.getAssignments().map(item => item.id)).toEqual(["OA-BASE"]);
        expect(runtime.getAllEvidence()).toHaveLength(2);
        expect(runtime.getRealityState("OA-BASE")).toBeDefined();
    });

    it("normalizes assignment IDs before committing them to the canonical store", async () => {
        const { runtime } = createRuntime();
        const workbook = new ExcelJS.Workbook();
        const sheet = workbook.addWorksheet("Assignments");
        sheet.addRow(["id", "journey", "objective", "owner", "domain", "resource", "status"]);
        sheet.addRow(["  OA-TRIMMED  ", "Journey", "Trimmed ID", "Founder", "DATA_EXCHANGE", "", "RUNNING"]);

        const result = await runtime.importWorkbook({
            source: "trimmed-id.xlsx",
            workbook: await new ExcelEngine().write(workbook)
        });

        expect(result.success).toBe(true);
        expect(runtime.getAssignments().map(assignment => assignment.id)).toEqual(["OA-TRIMMED"]);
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
            "Import OA-RUNTIME-1"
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

    it("replaces stale Reality state when a new workbook removes an assignment", async () => {
        const { runtime } = createRuntime();

        const first = await runtime.importWorkbook({
            source: "first.xlsx",
            workbook: await workbookBytes("RUNNING", "OA-OLD")
        });
        expect(first.success).toBe(true);
        expect(runtime.getRealityState("OA-OLD")).toBeDefined();

        const second = await runtime.importWorkbook({
            source: "second.xlsx",
            workbook: await workbookBytes("RUNNING", "OA-NEW")
        });

        expect(second.success).toBe(true);
        expect(runtime.getAssignments().map(item => item.id)).toEqual(["OA-NEW"]);
        expect(runtime.getRealityState("OA-OLD")).toBeUndefined();
        expect(runtime.getRealityState("OA-NEW")).toBeDefined();
        // Evidence is an audit history, not a current-state projection.
        expect(runtime.getEvidence("OA-OLD")).toHaveLength(2);
    });

    it("restores assignment, evidence, and reality snapshots after a post-mutation pipeline failure", async () => {
        const { runtime, realitySyncEngine } = createRuntime();
        const initial = await runtime.importWorkbook({
            source: "initial.xlsx",
            workbook: await workbookBytes("RUNNING", "OA-BASELINE")
        });
        expect(initial.success).toBe(true);

        vi.spyOn(realitySyncEngine, "sync").mockRejectedValueOnce(
            new Error("forced reality pipeline failure")
        );

        const failed = await runtime.importWorkbook({
            source: "failing.xlsx",
            workbook: await workbookBytes("RUNNING", "OA-FAILED")
        });

        expect(failed.success).toBe(false);
        expect(failed.errors.join(" ")).toContain("rolled back");
        expect(runtime.getAssignments().map(item => item.id)).toEqual(["OA-BASELINE"]);
        expect(runtime.getRealityState("OA-BASELINE")).toBeDefined();
        expect(runtime.getRealityState("OA-FAILED")).toBeUndefined();
        expect(runtime.getAllEvidence().every(item => item.assignmentId === "OA-BASELINE")).toBe(true);
    });

    it("serializes concurrent workbook imports without overlapping synchronization", async () => {
        const { runtime, syncEngine } = createRuntime();
        const originalSynchronize = syncEngine.synchronize.bind(syncEngine);
        let active = 0;
        let maximumActive = 0;

        vi.spyOn(syncEngine, "synchronize").mockImplementation(async assignments => {
            active += 1;
            maximumActive = Math.max(maximumActive, active);
            try {
                await new Promise(resolve => setTimeout(resolve, 5));
                return await originalSynchronize(assignments);
            } finally {
                active -= 1;
            }
        });

        const [first, second] = await Promise.all([
            runtime.importWorkbook({
                source: "first.xlsx",
                workbook: await workbookBytes("RUNNING", "OA-FIRST")
            }),
            runtime.importWorkbook({
                source: "second.xlsx",
                workbook: await workbookBytes("RUNNING", "OA-SECOND")
            })
        ]);

        expect(first.success).toBe(true);
        expect(second.success).toBe(true);
        expect(maximumActive).toBe(1);
        expect(runtime.getAssignments().map(item => item.id)).toEqual(["OA-SECOND"]);
    });

    it("keeps a committed import successful when a subscriber throws", async () => {
        const { runtime } = createRuntime();
        const healthySubscriber = vi.fn();
        runtime.subscribe(() => {
            throw new Error("subscriber failure");
        });
        runtime.subscribe(healthySubscriber);

        const result = await runtime.importWorkbook({
            source: "assignments.xlsx",
            workbook: await workbookBytes()
        });

        expect(result.success).toBe(true);
        expect(runtime.getRevision()).toBe(1);
        expect(runtime.getAssignment("OA-RUNTIME-1")).toBeDefined();
        expect(healthySubscriber).toHaveBeenCalledTimes(1);
    });

    it("serializes mutations shared by separate runtime facades", async () => {
        const { runtime: firstRuntime, syncEngine, realitySyncEngine } = createRuntime();
        const secondRuntime = new OperationalAssignmentApplicationRuntime(syncEngine);
        const originalSync = realitySyncEngine.sync.bind(realitySyncEngine);
        let active = 0;
        let maximumActive = 0;

        vi.spyOn(realitySyncEngine, "sync").mockImplementation(async assignmentId => {
            active += 1;
            maximumActive = Math.max(maximumActive, active);
            try {
                await new Promise(resolve => setTimeout(resolve, 5));
                return await originalSync(assignmentId);
            } finally {
                active -= 1;
            }
        });

        const results = await Promise.all([
            firstRuntime.importWorkbook({
                source: "first.xlsx",
                workbook: await workbookBytes("RUNNING", "OA-FACADE-1")
            }),
            secondRuntime.importWorkbook({
                source: "second.xlsx",
                workbook: await workbookBytes("RUNNING", "OA-FACADE-2")
            })
        ]);

        expect(results.every(result => result.success)).toBe(true);
        expect(maximumActive).toBe(1);
        expect(syncEngine.getAssignments()).toHaveLength(1);
        expect(["OA-FACADE-1", "OA-FACADE-2"]).toContain(syncEngine.getAssignments()[0].id);
    });


    it("rejects a Reality pipeline wired to different rollback-managed dependencies", () => {
        const evidenceStore = new OperationalAssignmentEvidenceStore();
        const evidenceBuilder = new OperationalAssignmentEvidenceBuilder();
        const realityRegistry = new OperationalAssignmentRealityRegistry();
        const foreignRegistry = new OperationalAssignmentRealityRegistry();
        const realitySyncEngine = new OperationalAssignmentRealitySyncEngine(
            foreignRegistry,
            evidenceBuilder,
            evidenceStore
        );

        expect(() => new OperationalAssignmentSyncEngine(
            evidenceStore,
            evidenceBuilder,
            new OperationalAssignmentRealityMapper(),
            realityRegistry,
            realitySyncEngine
        )).toThrow(/must share the same Reality registry/);
    });

    it("rejects a Reality pipeline writing to a different Evidence store", () => {
        const evidenceStore = new OperationalAssignmentEvidenceStore();
        const foreignEvidenceStore = new OperationalAssignmentEvidenceStore();
        const evidenceBuilder = new OperationalAssignmentEvidenceBuilder();
        const realityRegistry = new OperationalAssignmentRealityRegistry();
        const realitySyncEngine = new OperationalAssignmentRealitySyncEngine(
            realityRegistry,
            evidenceBuilder,
            foreignEvidenceStore
        );

        expect(() => new OperationalAssignmentSyncEngine(
            evidenceStore,
            evidenceBuilder,
            new OperationalAssignmentRealityMapper(),
            realityRegistry,
            realitySyncEngine
        )).toThrow(/must share the same Reality registry/);
    });


});
