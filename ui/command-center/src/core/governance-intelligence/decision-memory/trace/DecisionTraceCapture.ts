import type {
    ArchitectureDecision
} from "../ArchitectureDecision";


import type {
    DecisionTrace,
    DecisionTraceAction
} from "./DecisionTrace";


import {
    decisionTraceRegistry
} from "./DecisionTraceRegistry";




export class DecisionTraceCapture {



    private capture(
        decision: ArchitectureDecision,
        action: DecisionTraceAction,
        reason: string,
        evidence?: string
    ): void {



        const trace: DecisionTrace =
        {

            id:
                crypto.randomUUID(),


            decisionId:
                decision.id,


            action,


            decision,


            reason,


            timestamp:
                Date.now(),


            evidence

        };



        decisionTraceRegistry
            .register(
                trace
            );


    }





    captureCreated(
        decision: ArchitectureDecision
    ): void {


        this.capture(
            decision,
            "CREATED",
            "Architecture decision registered"
        );


    }





    captureApproved(
        decision: ArchitectureDecision
    ): void {


        this.capture(
            decision,
            "APPROVED",
            "Architecture decision approved"
        );


    }





    captureUpdated(
        decision: ArchitectureDecision,
        evidence?: string
    ): void {


        this.capture(
            decision,
            "UPDATED",
            "Architecture decision updated",
            evidence
        );


    }





    captureDeprecated(
        decision: ArchitectureDecision,
        evidence?: string
    ): void {


        this.capture(
            decision,
            "DEPRECATED",
            "Architecture decision deprecated",
            evidence
        );


    }





    captureRejected(
        decision: ArchitectureDecision,
        evidence?: string
    ): void {


        this.capture(
            decision,
            "REJECTED",
            "Architecture decision rejected",
            evidence
        );


    }



}



export const decisionTraceCapture =
    new DecisionTraceCapture();

