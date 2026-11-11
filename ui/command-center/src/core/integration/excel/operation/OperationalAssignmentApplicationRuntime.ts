import type { ExcelImportRequest } from "../contracts/ExcelImportContract";
import type { OperationalAssignment } from "../../../operation/assignment/OperationalAssignment";
import { OperationalAssignmentExcelExporter } from "./OperationalAssignmentExcelExporter";
import { OperationalAssignmentExcelImporter } from "./OperationalAssignmentExcelImporter";
import {
    OperationalAssignmentSyncEngine
} from "./OperationalAssignmentSyncEngine";

export interface OperationalAssignmentImportResult {
    success: boolean;
    imported: OperationalAssignment[];
    count: number;
    errors: string[];
}

/**
 * Application-owned facade for Operational Assignment data exchange.
 *
 * Construct once at the application composition boundary and share this
 * instance with all UI surfaces. It owns one sync engine and therefore one
 * canonical in-memory assignment/evidence/reality set for this app lifetime.
 */
export class OperationalAssignmentApplicationRuntime {
    private readonly syncEngine: OperationalAssignmentSyncEngine;
    private readonly importer: OperationalAssignmentExcelImporter;
    private readonly exporter: OperationalAssignmentExcelExporter;
    private readonly listeners = new Set<() => void>();
    private revision = 0;

    subscribe = (listener: () => void): (() => void) => {
        this.listeners.add(listener);
        return () => this.listeners.delete(listener);
    };

    getRevision = (): number => this.revision;

    private publishChange(): void {
        this.revision += 1;
        this.listeners.forEach(listener => listener());
    }

    constructor(
        syncEngine: OperationalAssignmentSyncEngine = new OperationalAssignmentSyncEngine(),
        importer: OperationalAssignmentExcelImporter = new OperationalAssignmentExcelImporter(),
        exporter: OperationalAssignmentExcelExporter = new OperationalAssignmentExcelExporter()
    ) {
        this.syncEngine = syncEngine;
        this.importer = importer;
        this.exporter = exporter;
    }

    getAssignments(): OperationalAssignment[] {
        return this.syncEngine.getAssignments();
    }

    getAssignment(id: string): OperationalAssignment | undefined {
        return this.syncEngine.getAssignment(id);
    }

    getEvidence(assignmentId: string) {
        return this.syncEngine.getEvidenceStore().getByAssignment(assignmentId);
    }

    getAllEvidence() {
        return this.syncEngine.getEvidenceStore().getAll();
    }

    getRealityState(assignmentId: string) {
        return this.syncEngine.getRealityRegistry().getRealityState(assignmentId);
    }

    async previewWorkbook(request: ExcelImportRequest) {
        return this.importer.importWorkbook(request);
    }

    async importWorkbook(request: ExcelImportRequest): Promise<OperationalAssignmentImportResult> {
        const parsed = await this.importer.importWorkbook(request);
        if (!parsed.success) {
            return {
                success: false,
                imported: [],
                count: 0,
                errors: parsed.errors
            };
        }

        try {
            const assignments = this.importer.import(parsed.rows);
            const synchronized = await this.syncEngine.synchronize(assignments);
            if (!synchronized.validationPassed) {
                return {
                    success: false,
                    imported: [],
                    count: 0,
                    errors: ["Operational Assignment validation failed; no changes were committed"]
                };
            }

            this.publishChange();
            return {
                success: true,
                imported: this.getAssignments(),
                count: synchronized.imported,
                errors: []
            };
        } catch (error) {
            return {
                success: false,
                imported: [],
                count: 0,
                errors: [
                    `Operational Assignment import was rolled back: ${error instanceof Error ? error.message : String(error)}`
                ]
            };
        }
    }

    async exportWorkbook() {
        return this.exporter.export(this.getAssignments());
    }
}

/** One module-scoped instance shared by the application composition root. */
export const operationalAssignmentRuntime = new OperationalAssignmentApplicationRuntime();
