import type {
    MachineExecutionEvidence,
    MachineExecutionStatus
} from "./MachineExecutionEvidence";


export interface RuntimeExecutionResult {

    executionId: string;

    actionType: string;

    target: string;

    status: MachineExecutionStatus;

    output?: unknown;

    error?: string;

    decisionId: string;

    approved: boolean;
}


export class MachineExecutionEvidenceAdapter {


    createEvidence(
        result: RuntimeExecutionResult
    ): MachineExecutionEvidence {


        return {

            evidenceId:
                this.generateEvidenceId(),


            executionId:
                result.executionId,


            action: {

                type:
                    result.actionType,

                target:
                    result.target
            },


            result: {

                status:
                    result.status,

                output:
                    result.output,

                error:
                    result.error
            },


            governance: {

                approved:
                    result.approved,

                decisionId:
                    result.decisionId
            },


            timestamp:
                Date.now()
        };
    }



    private generateEvidenceId(): string {

        return (
            "EV-" +
            Date.now().toString(36)
        );
    }

}