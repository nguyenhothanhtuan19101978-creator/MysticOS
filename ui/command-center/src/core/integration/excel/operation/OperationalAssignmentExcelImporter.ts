import type {
    OperationalAssignment
} from "../../../operation/assignment/OperationalAssignment";

import {
    OperationalAssignmentExcelMapper
} from "./OperationalAssignmentExcelMapper";

import type {
    OperationalAssignmentExcelRow
} from "./contracts/OperationalAssignmentExcelContract";


export class OperationalAssignmentExcelImporter {

    constructor(
        private readonly mapper:
            OperationalAssignmentExcelMapper =
                new OperationalAssignmentExcelMapper()
    ) {}


    import(
        rows: OperationalAssignmentExcelRow[]
    ): OperationalAssignment[] {

        return rows.map(
            row =>
                this.mapper.mapFromRow(
                    row
                )
        );

    }

}
