import type {
    OperationalAssignment
} from "../../../operation/assignment/OperationalAssignment";

import {
    ExcelExporter
} from "../ExcelExporter";

import type {
    ExcelExportResult
} from "../contracts/ExcelExportContract";

import {
    OperationalAssignmentExcelMapper
} from "./OperationalAssignmentExcelMapper";

import type {
    OperationalAssignmentExcelRow
} from "./contracts/OperationalAssignmentExcelContract";


export interface OperationalAssignmentExcelExportResult extends ExcelExportResult {
    file: string;
}


const OPERATIONAL_ASSIGNMENT_COLUMNS = [
    "id",
    "journey",
    "objective",
    "owner",
    "domain",
    "resource",
    "status"
];


export class OperationalAssignmentExcelExporter {

    private readonly mapper: OperationalAssignmentExcelMapper;

    private readonly exporter: ExcelExporter<OperationalAssignmentExcelRow>;


    constructor(
        mapper: OperationalAssignmentExcelMapper = new OperationalAssignmentExcelMapper(),
        exporter: ExcelExporter<OperationalAssignmentExcelRow> = new ExcelExporter<OperationalAssignmentExcelRow>()
    ) {
        this.mapper = mapper;
        this.exporter = exporter;
    }


    async export(
        assignments: OperationalAssignment[]
    ): Promise<OperationalAssignmentExcelExportResult> {
        if (!Array.isArray(assignments)) {
            return {
                file: "OperationalAssignment.xlsx",
                success: false,
                output: null,
                errors: ["Operational Assignment export data must be an array"]
            };
        }

        try {
            const rows = assignments.map(
                assignment => this.mapper.mapToRow(assignment)
            );

            const result = await this.exporter.export({
                source: "OperationalAssignment",
                worksheetName: "Operational Assignments",
                data: rows,
                columns: OPERATIONAL_ASSIGNMENT_COLUMNS
            });

            return {
                file: "OperationalAssignment.xlsx",
                ...result
            };
        } catch (error) {
            return {
                file: "OperationalAssignment.xlsx",
                success: false,
                output: null,
                errors: [
                    `Unable to export Operational Assignments: ${error instanceof Error ? error.message : String(error)}`
                ]
            };
        }
    }

}
