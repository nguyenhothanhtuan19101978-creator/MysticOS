import type {
    OperationalAssignmentRealityState
}
from "./contracts/OperationalAssignmentRealityContract";


interface OperationalAssignmentInput {
    id: string;
    domain: string;
    status: string;
    progress?: number;
}

export class OperationalAssignmentRealityMapper {


    map(
        assignment: OperationalAssignmentInput
    ):
        OperationalAssignmentRealityState {

        const operationalState =
            this.mapOperationalState(
                assignment.status
            );


        return {

            assignmentId:
                assignment.id,

            realityNode:
                assignment.domain,

            operationalState,

            progress:
                assignment.progress ?? 0,

            updatedAt:
                new Date().toISOString()

        };

    }


    private mapOperationalState(
        status: string
    ):
        OperationalAssignmentRealityState["operationalState"] {

        switch (status) {

            case "PLANNING":
            case "ASSIGNED":
                return "PLANNED";

            case "RUNNING":
            case "REVIEW":
                return "ACTIVE";

            case "COMPLETED":
                return "COMPLETED";

            default:
                throw new Error(
                    `Unsupported operational assignment status: ${status}`
                );

        }

    }

}
