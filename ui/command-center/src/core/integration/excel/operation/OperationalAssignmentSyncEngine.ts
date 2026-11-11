import type {
    OperationalAssignment
} from "../../../operation/assignment/OperationalAssignment";

import {
    OperationalAssignmentStore
} from "../../../operation/assignment/OperationalAssignmentStore";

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


    private readonly store:
        OperationalAssignmentStore;


    private readonly importer:
        OperationalAssignmentExcelImporter;


    private readonly evidenceStore:
        OperationalAssignmentEvidenceStore;


    private readonly evidenceBuilder:
        OperationalAssignmentEvidenceBuilder;


    private readonly realityMapper:
        OperationalAssignmentRealityMapper;


    private readonly realityRegistry:
        OperationalAssignmentRealityRegistry;


    private readonly realitySyncEngine:
        OperationalAssignmentRealitySyncEngine;


    constructor(

        evidenceStore:
            OperationalAssignmentEvidenceStore =
                new OperationalAssignmentEvidenceStore(),

        evidenceBuilder:
            OperationalAssignmentEvidenceBuilder =
                new OperationalAssignmentEvidenceBuilder(),

        realityMapper:
            OperationalAssignmentRealityMapper =
                new OperationalAssignmentRealityMapper(),

        realityRegistry:
            OperationalAssignmentRealityRegistry =
                new OperationalAssignmentRealityRegistry(),

        realitySyncEngine:
            OperationalAssignmentRealitySyncEngine =
                new OperationalAssignmentRealitySyncEngine(
                    realityRegistry,
                    evidenceBuilder,
                    evidenceStore
                )

    ) {

        this.store =
            new OperationalAssignmentStore();

        this.importer =
            new OperationalAssignmentExcelImporter();

        this.evidenceStore =
            evidenceStore;

        this.evidenceBuilder =
            evidenceBuilder;

        this.realityMapper =
            realityMapper;

        this.realityRegistry =
            realityRegistry;

        this.realitySyncEngine =
            realitySyncEngine;

    }


    /**
     * Excel snapshot synchronization.
     *
     * Preserved as the low-level Excel import path.
     */
    sync(
        rows: OperationalAssignmentExcelRow[]
    ): OperationalAssignmentSyncResult {

        const assignments =
            this.importer.import(rows);


        this.store.replaceAll(
            assignments
        );


        const imported =
            this.store.getAll();


        return {

            imported,

            count:
                imported.length

        };

    }


    /**
     * Binary XLSX import boundary. Parsing and all row validation complete
     * before the existing store is replaced.
     */
    async syncWorkbook(
        request: ExcelImportRequest
    ): Promise<OperationalAssignmentWorkbookSyncResult> {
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
     * Operational synchronization pipeline:
     *
     * Assignment
     *     ↓
     * Validation
     *     ↓
     * Store
     *     ↓
     * EXCEL Evidence
     *     ↓
     * Reality Mapper
     *     ↓
     * Reality Registry
     *     ↓
     * Reality Synchronization
     *     ↓
     * SYSTEM Evidence
     */
    async synchronize(
        assignments: OperationalAssignment[]
    ): Promise<OperationalAssignmentSynchronizationResult> {


        const validationPassed =
            assignments.every(
                assignment =>
                    this.isValidAssignment(
                        assignment
                    )
            );


        if (!validationPassed) {

            return {

                imported:
                    0,

                exported:
                    0,

                validationPassed:
                    false,

                evidenceCreated:
                    false

            };

        }


        this.store.replaceAll(
            assignments
        );


        let evidenceCreated =
            false;


        for (const assignment of assignments) {


            const importEvidence =
                this.evidenceBuilder.create(

                    assignment.id,

                    "IMPORT",

                    [
                        "Operational assignment imported",
                        `source=EXCEL`,
                        `journey=${assignment.journey}`,
                        `objective=${assignment.objective}`
                    ].join(", "),

                    "EXCEL"

                );


            this.evidenceStore.append(
                importEvidence
            );


            evidenceCreated =
                true;


            const realityState =
                this.realityMapper.map(
                    assignment
                );


            this.realityRegistry.synchronize(
                realityState
            );


            await this.realitySyncEngine.sync(
                assignment.id
            );

        }


        return {

            imported:
                assignments.length,

            exported:
                0,

            validationPassed:
                true,

            evidenceCreated

        };

    }


    private isValidAssignment(
        assignment: OperationalAssignment
    ): boolean {

        return (

            typeof assignment.id === "string" &&
            assignment.id.trim().length > 0 &&

            typeof assignment.journey === "string" &&
            assignment.journey.trim().length > 0 &&

            typeof assignment.objective === "string" &&
            assignment.objective.trim().length > 0 &&

            typeof assignment.owner === "string" &&
            assignment.owner.trim().length > 0 &&

            typeof assignment.domain === "string" &&
            assignment.domain.trim().length > 0 &&

            Array.isArray(
                assignment.resource
            ) &&

            typeof assignment.evidenceRequired === "boolean" &&

            (
                assignment.source === "EXCEL" ||
                assignment.source === "FOUNDER_UI"
            ) &&

            typeof assignment.createdAt === "string" &&
            assignment.createdAt.trim().length > 0 &&

            typeof assignment.updatedAt === "string" &&
            assignment.updatedAt.trim().length > 0

        );

    }


    getStore():
        OperationalAssignmentStore {

        return this.store;

    }


    getAssignments():
        OperationalAssignment[] {

        return this.store.getAll();

    }


    getAssignment(
        id: string
    ):
        OperationalAssignment | undefined {

        return this.store.getById(
            id
        );

    }

}
