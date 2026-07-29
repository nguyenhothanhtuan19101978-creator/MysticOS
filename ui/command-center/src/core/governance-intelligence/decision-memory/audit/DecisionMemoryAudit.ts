import {
    decisionTraceRegistry
} from "../trace/DecisionTraceRegistry";



export interface DecisionMemoryAuditReport {


    totalTraces:number;


    decisions:string[];


    generatedAt:number;


}



export class DecisionMemoryAudit {



    generate():
        DecisionMemoryAuditReport {



        const traces =
            decisionTraceRegistry.getAll();



        return {


            totalTraces:
                traces.length,


            decisions:
                traces.map(
                    trace =>
                        trace.decisionId
                ),


            generatedAt:
                Date.now()


        };


    }


}



export const decisionMemoryAudit =
    new DecisionMemoryAudit();

