import type {
    OperationalAssignment
} from "../../../operation/assignment/OperationalAssignment";

import type {
    OperationalAssignmentExcelRow
} from "./contracts/OperationalAssignmentExcelContract";


const OPERATIONAL_ASSIGNMENT_STATUSES = [
    "PLANNING",
    "ASSIGNED",
    "RUNNING",
    "REVIEW",
    "COMPLETED"
] as const;


type OperationalAssignmentStatus =
    typeof OPERATIONAL_ASSIGNMENT_STATUSES[number];


function isOperationalAssignmentStatus(
    status: string
): status is OperationalAssignmentStatus {

    return (
        OPERATIONAL_ASSIGNMENT_STATUSES
            .includes(status as OperationalAssignmentStatus)
    );

}


export class OperationalAssignmentExcelMapper {


    mapToRow(
        assignment: OperationalAssignment
    ): OperationalAssignmentExcelRow {

        return {

            id: assignment.id,

            journey: assignment.journey,

            objective: assignment.objective,

            owner: assignment.owner,

            domain: assignment.domain,

            resource:
                assignment.resource.join(","),

            status:
                assignment.status

        };

    }


    mapFromRow(
        row: OperationalAssignmentExcelRow
    ): OperationalAssignment {

        if (!isOperationalAssignmentStatus(row.status)) {

            throw new Error(
                `Invalid operational assignment status: ${row.status}`
            );

        }


        const resource =
            row.resource
                .split(",")
                .map(
                    item => item.trim()
                )
                .filter(
                    item => item.length > 0
                );


        const now =
            new Date().toISOString();


        return {

            id: row.id,

            journey: row.journey,

            objective: row.objective,

            owner: row.owner,

            domain: row.domain,

            resource,

            status: row.status,

            evidenceRequired: false,

            source: "EXCEL",

            createdAt: now,

            updatedAt: now

        };

    }

}