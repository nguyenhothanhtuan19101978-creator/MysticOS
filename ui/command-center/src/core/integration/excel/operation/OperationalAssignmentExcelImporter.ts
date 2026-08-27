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

    private readonly mapper:
        OperationalAssignmentExcelMapper;


    constructor(
        mapper:
            OperationalAssignmentExcelMapper =
                new OperationalAssignmentExcelMapper()
    ) {

        this.mapper = mapper;

    }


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
