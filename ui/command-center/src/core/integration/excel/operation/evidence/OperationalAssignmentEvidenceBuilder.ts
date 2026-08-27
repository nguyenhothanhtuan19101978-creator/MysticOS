import type {
    OperationalAssignmentEvidence
} from "./contracts/OperationalAssignmentEvidenceContract";


export class OperationalAssignmentEvidenceBuilder {

    create(
        assignmentId: string,
        action: string,
        details: string,
        source:
            OperationalAssignmentEvidence["source"] = "SYSTEM"
    ): OperationalAssignmentEvidence {

        return {

            id:
                crypto.randomUUID(),

            assignmentId,

            action,

            source,

            timestamp:
                new Date().toISOString(),

            details

        };

    }

}