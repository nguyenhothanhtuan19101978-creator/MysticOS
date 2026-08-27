import type {
    OperationalAssignment
} from "../../../operation/assignment/OperationalAssignment";

import type {
    OperationalAssignmentSyncContract,
    OperationalAssignmentSyncResult
} from "./contracts/OperationalAssignmentSyncContract";

import {
    OperationalAssignmentEvidenceBuilder
} from "./evidence/OperationalAssignmentEvidenceBuilder";

import {
    OperationalAssignmentEvidenceStore
} from "./evidence/OperationalAssignmentEvidenceStore";


export class OperationalAssignmentSyncEngine
implements OperationalAssignmentSyncContract {

    constructor(
        private readonly evidenceStore:
            OperationalAssignmentEvidenceStore,

        private readonly evidenceBuilder:
            OperationalAssignmentEvidenceBuilder
    ) {}


    async synchronize(
        assignments: OperationalAssignment[]
    ): Promise<OperationalAssignmentSyncResult> {

        const validAssignments =
            assignments.filter(
                assignment =>
                    this.isValid(assignment)
            );


        for (const assignment of validAssignments) {

            const evidence =
                this.evidenceBuilder.create(
                    assignment.id,
                    "IMPORT",
                    `Operational assignment ${assignment.id} synchronized from Excel`,
                    "EXCEL"
                );

            this.evidenceStore.append(evidence);

        }


        return {

            imported:
                validAssignments.length,

            exported:
                0,

            validationPassed:
                validAssignments.length === assignments.length,

            evidenceCreated:
                validAssignments.length > 0

        };

    }


    private isValid(
        assignment: OperationalAssignment
    ): boolean {

        return (

            assignment.id.trim().length > 0 &&

            assignment.journey.trim().length > 0 &&

            assignment.objective.trim().length > 0 &&

            assignment.owner.trim().length > 0 &&

            assignment.domain.trim().length > 0 &&

            assignment.status !== undefined

        );

    }

}