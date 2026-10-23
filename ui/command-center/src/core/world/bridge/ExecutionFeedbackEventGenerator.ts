import type {
    MachineExecutionEvidence
} from "../machine/evidence/MachineExecutionEvidence";


import type {
    ExecutionFeedbackEvent,
    ExecutionFeedbackTargetWorld,
    ExecutionFeedbackType
} from "./ExecutionFeedbackEvent";


export class ExecutionFeedbackEventGenerator {


    createEvent(
        evidence: MachineExecutionEvidence
    ): ExecutionFeedbackEvent {


        return {

            eventId:
                this.generateEventId(),


            sourceWorld:
                "MACHINE_WORLD",


            targetWorld:
                this.resolveTargetWorld(evidence),


            evidenceId:
                evidence.evidenceId,


            eventType:
                this.resolveEventType(evidence),


            timestamp:
                Date.now()
        };
    }



    private resolveEventType(
        evidence: MachineExecutionEvidence
    ): ExecutionFeedbackType {


        if (
            evidence.result.status === "SUCCESS"
        ) {
            return "EXECUTION_COMPLETED";
        }


        return "EXECUTION_FAILED";
    }



    private resolveTargetWorld(
        evidence: MachineExecutionEvidence
    ): ExecutionFeedbackTargetWorld {


        if (
            evidence.governance.approved
        ) {
            return "CONSTITUTION_WORLD";
        }


        return "LIVING_WORLD";
    }



    private generateEventId(): string {

        return (
            "FE-" +
            Date.now().toString(36)
        );
    }

}