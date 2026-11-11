import type {
    OperationalAssignment
} from "../../../operation/assignment/OperationalAssignment";

import {
    OperationalAssignmentStore
} from "../../../operation/assignment/OperationalAssignmentStore";

import type {
    OperationalAssignmentStoreContract
} from "../../../operation/assignment/OperationalAssignmentStoreContract";

import type {
    ExcelImportRequest
} from "../contracts/ExcelImportContract";

import {
    OperationalAssignmentExcelImporter
} from "./OperationalAssignmentExcelImporter";

import type {
    OperationalAssignmentExcelRow
} from "./contracts/OperationalAssignmentExcelContract";

import {
    OperationalAssignmentEvidenceBuilder
} from "./evidence/OperationalAssignmentEvidenceBuilder";

import {
    OperationalAssignmentEvidenceStore
} from "./evidence/OperationalAssignmentEvidenceStore";

import {
    OperationalAssignmentRealityMapper
} from "./reality/OperationalAssignmentRealityMapper";

import {
    OperationalAssignmentRealityRegistry
} from "./reality/OperationalAssignmentRealityRegistry";

import {
    OperationalAssignmentRealitySyncEngine
} from "./reality/OperationalAssignmentRealitySyncEngine";


export interface OperationalAssignmentSyncResult {
    imported: OperationalAssignment[];
    count: number;
}

export interface OperationalAssignmentWorkbookSyncResult {
    success: boolean;
    imported: OperationalAssignment[];
    count: number;
    errors: string[];
}

export interface OperationalAssignmentSynchronizationResult {
    imported: number;
    exported: number;
    validationPassed: boolean;
    evidenceCreated: boolean;
}


export class OperationalAssignmentSyncEngine {
    private readonly store: OperationalAssignmentStoreContract;
    private readonly importer: OperationalAssignmentExcelImporter;
    private readonly evidenceStore: OperationalAssignmentEvidenceStore;
    private readonly evidenceBuilder: OperationalAssignmentEvidenceBuilder;
    private readonly realityMapper: OperationalAssignmentRealityMapper;
    private readonly realityRegistry: OperationalAssignmentRealityRegistry;
    private readonly realitySyncEngine: OperationalAssignmentRealitySyncEngine;
    private synchronizationQueue: Promise<void> = Promise.resolve();

    constructor(
        evidenceStore: OperationalAssignmentEvidenceStore = new OperationalAssignmentEvidenceStore(),
        evidenceBuilder: OperationalAssignmentEvidenceBuilder = new OperationalAssignmentEvidenceBuilder(),
        realityMapper: OperationalAssignmentRealityMapper = new OperationalAssignmentRealityMapper(),
        realityRegistry: OperationalAssignmentRealityRegistry = new OperationalAssignmentRealityRegistry(),
        realitySyncEngine: OperationalAssignmentRealitySyncEngine = new OperationalAssignmentRealitySyncEngine(
            realityRegistry,
            evidenceBuilder,
            evidenceStore
        ),
        store: OperationalAssignmentStoreContract = new OperationalAssignmentStore()
    ) {
        this.store = store;
        this.importer = new OperationalAssignmentExcelImporter();
        this.evidenceStore = evidenceStore;
        this.evidenceBuilder = evidenceBuilder;
        this.realityMapper = realityMapper;
        this.realityRegistry = realityRegistry;
        this.realitySyncEngine = realitySyncEngine;

        // Rollback snapshots are authoritative only when the Reality pipeline
        // mutates these exact same in-memory stores and builder.
        if (
            realitySyncEngine.getRegistry() !== realityRegistry ||
            realitySyncEngine.getEvidenceBuilder() !== evidenceBuilder ||
            realitySyncEngine.getEvidenceStore() !== evidenceStore
        ) {
            throw new Error(
                "OperationalAssignmentSyncEngine dependencies must share the same Reality registry, Evidence builder, and Evidence store"
            );
        }
    }

    /**
     * @deprecated Compatibility-only low-level write API. New application code
     * must use OperationalAssignmentApplicationRuntime.importWorkbook() so
     * parsing, synchronization, rollback, and change publication stay coordinated.
     */
    sync(rows: OperationalAssignmentExcelRow[]): OperationalAssignmentSyncResult {
        const assignments = this.importer.import(rows);
        this.store.replaceAll(assignments);
        const imported = this.store.getAll();
        return { imported, count: imported.length };
    }

    /**
     * @deprecated Compatibility-only low-level write API. It replaces only the
     * assignment snapshot and deliberately bypasses Evidence, Reality, rollback
     * coordination, and Runtime change notifications. Use
     * OperationalAssignmentApplicationRuntime.importWorkbook() instead.
     */
    async syncWorkbook(
        request: ExcelImportRequest
    ): Promise<OperationalAssignmentWorkbookSyncResult> {
        const parsed = await this.importer.importWorkbook(request);

        if (!parsed.success) {
            return { success: false, imported: [], count: 0, errors: parsed.errors };
        }

        try {
            const synchronized = this.sync(parsed.rows);
            return {
                success: true,
                imported: synchronized.imported,
                count: synchronized.count,
                errors: []
            };
        } catch (error) {
            return {
                success: false,
                imported: [],
                count: 0,
                errors: [
                    `Unable to synchronize Operational Assignment workbook: ${error instanceof Error ? error.message : String(error)}`
                ]
            };
        }
    }

    /**
     * Application synchronization pipeline with in-memory rollback.
     * All domain/reality mapping is preflighted before state is mutated.
     */
    synchronize(
        assignments: OperationalAssignment[]
    ): Promise<OperationalAssignmentSynchronizationResult> {
        // The lock belongs to the shared engine, not a Runtime facade, so every facade
        // using this canonical store observes one serialized mutation stream.
        const queued = this.synchronizationQueue.then(
            () => this.synchronizeExclusive(assignments)
        );
        this.synchronizationQueue = queued.then(() => undefined, () => undefined);
        return queued;
    }

    private async synchronizeExclusive(
        assignments: OperationalAssignment[]
    ): Promise<OperationalAssignmentSynchronizationResult> {
        const validationPassed = this.areValidAssignments(assignments);

        if (!validationPassed) {
            return {
                imported: 0,
                exported: 0,
                validationPassed: false,
                evidenceCreated: false
            };
        }

        let mappedReality: Array<{
            assignment: OperationalAssignment;
            state: ReturnType<OperationalAssignmentRealityMapper["map"]>;
        }>;
        try {
            mappedReality = assignments.map(assignment => ({
                assignment,
                state: this.realityMapper.map(assignment)
            }));
        } catch {
            return {
                imported: 0,
                exported: 0,
                validationPassed: false,
                evidenceCreated: false
            };
        }

        const previousAssignments = this.store.getAll();
        const previousEvidence = this.evidenceStore.getAll();
        const previousReality = this.realityRegistry.getAll();

        try {
            this.store.replaceAll(assignments);
            // Reality is a current-state projection, so replace it with the same snapshot.
            // Historical Evidence remains append-only and is intentionally preserved.
            this.realityRegistry.replaceAll(mappedReality.map(({ state }) => state));

            let evidenceCreated = false;

            for (const { assignment, state } of mappedReality) {
                this.evidenceStore.append(
                    this.evidenceBuilder.create(
                        assignment.id,
                        "IMPORT",
                        [
                            "Operational assignment imported",
                            "source=EXCEL",
                            `journey=${assignment.journey}`,
                            `objective=${assignment.objective}`
                        ].join(", "),
                        "EXCEL"
                    )
                );

                evidenceCreated = true;
                this.realityRegistry.synchronize(state);

                const realityResult = await this.realitySyncEngine.sync(assignment.id);
                if (!realityResult.synchronized || !realityResult.evidenceGenerated) {
                    throw new Error(
                        `Reality synchronization did not complete for assignment ${assignment.id}`
                    );
                }
            }

            return {
                imported: assignments.length,
                exported: 0,
                validationPassed: true,
                evidenceCreated
            };
        } catch (error) {
            this.store.replaceAll(previousAssignments);
            this.evidenceStore.replaceAll(previousEvidence);
            this.realityRegistry.replaceAll(previousReality);
            throw error;
        }
    }

    private areValidAssignments(assignments: unknown): assignments is OperationalAssignment[] {
        if (!Array.isArray(assignments)) return false;

        const seenIds = new Set<string>();
        return assignments.every(assignment => {
            if (!this.isValidAssignment(assignment)) return false;

            const normalizedId = assignment.id.trim();
            if (assignment.id !== normalizedId || seenIds.has(normalizedId)) return false;

            seenIds.add(normalizedId);
            return true;
        });
    }

    private isValidAssignment(assignment: OperationalAssignment): boolean {
        return (
            typeof assignment?.id === "string" &&
            assignment.id.trim().length > 0 &&
            typeof assignment.journey === "string" &&
            assignment.journey.trim().length > 0 &&
            typeof assignment.objective === "string" &&
            assignment.objective.trim().length > 0 &&
            typeof assignment.owner === "string" &&
            assignment.owner.trim().length > 0 &&
            typeof assignment.domain === "string" &&
            assignment.domain.trim().length > 0 &&
            Array.isArray(assignment.resource) &&
            typeof assignment.evidenceRequired === "boolean" &&
            (assignment.source === "EXCEL" || assignment.source === "FOUNDER_UI") &&
            typeof assignment.createdAt === "string" &&
            assignment.createdAt.trim().length > 0 &&
            typeof assignment.updatedAt === "string" &&
            assignment.updatedAt.trim().length > 0
        );
    }

    /**
     * Read-only view. Mutation methods remain private to the synchronization engine.
     */
    getStore(): Pick<OperationalAssignmentStoreContract, "getAll" | "getById"> {
        return {
            getAll: () => this.store.getAll(),
            getById: id => this.store.getById(id)
        };
    }

    getAssignments(): OperationalAssignment[] {
        return this.store.getAll();
    }

    /** Read-only evidence view; append/replace remain engine-owned. */
    getEvidenceStore(): Pick<OperationalAssignmentEvidenceStore, "getAll" | "getByAssignment"> {
        return {
            getAll: () => this.evidenceStore.getAll(),
            getByAssignment: assignmentId => this.evidenceStore.getByAssignment(assignmentId)
        };
    }

    /** Read-only Reality view; synchronize/replace remain engine-owned. */
    getRealityRegistry(): Pick<OperationalAssignmentRealityRegistry, "getAll" | "getRealityState"> {
        return {
            getAll: () => this.realityRegistry.getAll(),
            getRealityState: assignmentId => this.realityRegistry.getRealityState(assignmentId)
        };
    }

    getAssignment(id: string): OperationalAssignment | undefined {
        return this.store.getById(id);
    }
}
