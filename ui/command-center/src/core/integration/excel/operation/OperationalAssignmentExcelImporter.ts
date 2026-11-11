
import ExcelJS from "exceljs";

import type {
    OperationalAssignment
} from "../../../operation/assignment/OperationalAssignment";

import type {
    ExcelImportRequest
} from "../contracts/ExcelImportContract";

import {
    ExcelEngine
} from "../ExcelEngine";

import {
    ExcelImporter
} from "../ExcelImporter";

import {
    OperationalAssignmentExcelMapper
} from "./OperationalAssignmentExcelMapper";

import type {
    OperationalAssignmentExcelRow
} from "./contracts/OperationalAssignmentExcelContract";


const OPERATIONAL_ASSIGNMENT_COLUMNS = [
    "id",
    "journey",
    "objective",
    "owner",
    "domain",
    "resource",
    "status"
] as const;


export interface OperationalAssignmentExcelImportResult {
    success: boolean;
    rows: OperationalAssignmentExcelRow[];
    errors: string[];
}


function isWorkbook(value: unknown): value is ExcelJS.Workbook {
    return (
        typeof value === "object" &&
        value !== null &&
        Array.isArray((value as ExcelJS.Workbook).worksheets) &&
        typeof (value as ExcelJS.Workbook).getWorksheet === "function"
    );
}


export class OperationalAssignmentExcelImporter {

    private readonly mapper: OperationalAssignmentExcelMapper;

    private readonly engine: ExcelEngine;

    private readonly genericImporter: ExcelImporter<Record<string, unknown>>;


    constructor(
        mapper: OperationalAssignmentExcelMapper = new OperationalAssignmentExcelMapper(),
        engine: ExcelEngine = new ExcelEngine()
    ) {
        this.mapper = mapper;
        this.engine = engine;
        this.genericImporter = new ExcelImporter<Record<string, unknown>>(engine);
    }


    /**
     * Maps already parsed domain rows. Kept for compatibility with existing callers.
     */
    import(
        rows: OperationalAssignmentExcelRow[]
    ): OperationalAssignment[] {
        return rows.map(row => this.mapper.mapFromRow(row));
    }


    /**
     * Reads an XLSX binary source, validates the domain headers and rows,
     * and returns typed rows without mutating stores or creating evidence.
     */
    async importWorkbook(
        request: ExcelImportRequest
    ): Promise<OperationalAssignmentExcelImportResult> {
        let workbook: ExcelJS.Workbook;

        try {
            workbook = isWorkbook(request.workbook)
                ? request.workbook
                : await this.engine.read(request.workbook);
        } catch (error) {
            return {
                success: false,
                rows: [],
                errors: [
                    `Unable to read Operational Assignment workbook${request.source ? ` (${request.source})` : ""}: ${error instanceof Error ? error.message : String(error)}`
                ]
            };
        }

        const worksheet = request.worksheetName
            ? workbook.getWorksheet(request.worksheetName)
            : workbook.worksheets[0];

        if (!worksheet) {
            return {
                success: false,
                rows: [],
                errors: [
                    request.worksheetName
                        ? `Worksheet not found: ${request.worksheetName}`
                        : "Workbook does not contain a worksheet"
                ]
            };
        }

        const headerRowNumber = request.headerRow ?? 1;

        if (!Number.isInteger(headerRowNumber) || headerRowNumber < 1) {
            return {
                success: false,
                rows: [],
                errors: ["Header row must be a positive integer"]
            };
        }

        const headerRow = worksheet.getRow(headerRowNumber);
        const headers = new Set<string>();

        for (let column = 1; column <= headerRow.cellCount; column += 1) {
            const header = String(
                headerRow.getCell(column).text ?? ""
            ).trim();

            if (header) {
                headers.add(header);
            }
        }

        const missingHeaders = OPERATIONAL_ASSIGNMENT_COLUMNS.filter(
            column => !headers.has(column)
        );

        if (missingHeaders.length > 0) {
            return {
                success: false,
                rows: [],
                errors: [
                    `Missing required Operational Assignment columns: ${missingHeaders.join(", ")}`
                ]
            };
        }

        const imported = await this.genericImporter.import({
            ...request,
            workbook
        });

        if (!imported.success) {
            return {
                success: false,
                rows: [],
                errors: imported.errors
            };
        }

        if (imported.records.length === 0) {
            return {
                success: false,
                rows: [],
                errors: [
                    "Worksheet contains no Operational Assignment data rows"
                ]
            };
        }

        const rows: OperationalAssignmentExcelRow[] = [];
        const errors: string[] = [];
        const seenAssignmentIds = new Set<string>();

        imported.records.forEach((record, index) => {

            // All columns except resource must contain text.
            // An empty resource cell is valid and represents [] in the domain model.
            const invalidFields = OPERATIONAL_ASSIGNMENT_COLUMNS.filter(
                column =>
                    column !== "resource" &&
                    typeof record[column] !== "string"
            );

            if (invalidFields.length > 0) {
                errors.push(
                    `Record ${index + 1} has missing or non-text values for: ${invalidFields.join(", ")}`
                );
                return;
            }

            // Resource may be blank, but non-empty values must be text.
            const rawResource = record.resource;

            if (
                rawResource !== null &&
                rawResource !== undefined &&
                typeof rawResource !== "string"
            ) {
                errors.push(
                    `Record ${index + 1} has missing or non-text values for: resource`
                );
                return;
            }

            // Normalize blank Excel cells to an empty string.
            const row = {
                ...record,
                resource: typeof rawResource === "string"
                    ? rawResource
                    : ""
            } as unknown as OperationalAssignmentExcelRow;

            const requiredValues = [
                row.id,
                row.journey,
                row.objective,
                row.owner,
                row.domain,
                row.status
            ];

            if (requiredValues.some(value => value.trim().length === 0)) {
                errors.push(
                    `Record ${index + 1} is missing a required value (id, journey, objective, owner, domain, or status)`
                );
                return;
            }

            const normalizedId = row.id.trim();
            row.id = normalizedId;
            if (seenAssignmentIds.has(normalizedId)) {
                errors.push(
                    `Record ${index + 1} duplicates Operational Assignment id: ${normalizedId}`
                );
                return;
            }
            seenAssignmentIds.add(normalizedId);

            try {
                // Validate domain enum and mapper assumptions before returning any rows.
                this.mapper.mapFromRow(row);
                rows.push(row);
            } catch (error) {
                errors.push(
                    `Record ${index + 1}: ${error instanceof Error ? error.message : String(error)}`
                );
            }
        });

        // Atomic validation: never return partial rows.
        if (errors.length > 0) {
            return {
                success: false,
                rows: [],
                errors
            };
        }

        return {
            success: true,
            rows,
            errors: []
        };
    }

}
