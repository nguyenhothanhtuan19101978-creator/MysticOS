import type {
    DecisionTrace,
    DecisionTraceAction
} from "./DecisionTrace";


import {
    decisionTraceRegistry
} from "./DecisionTraceRegistry";




export class DecisionAuditQuery {



    getHistory(
        decisionId:string
    ):
        DecisionTrace[] {


        return decisionTraceRegistry
            .findByDecision(
                decisionId
            );


    }





    getByAction(
        action: DecisionTraceAction
    ):
        DecisionTrace[] {


        return decisionTraceRegistry
            .getAll()
            .filter(
                trace =>
                    trace.action === action
            );


    }





    latest(
        decisionId:string
    ):
        DecisionTrace | undefined {



        const history =
            this.getHistory(
                decisionId
            );



        return history
            .sort(
                (
                    a,
                    b
                ) =>
                    b.timestamp -
                    a.timestamp
            )[0];


    }



}



export const decisionAuditQuery =
    new DecisionAuditQuery();

