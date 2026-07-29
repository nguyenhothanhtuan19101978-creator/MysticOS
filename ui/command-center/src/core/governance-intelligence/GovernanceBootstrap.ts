import {
    decisionMemoryInitializer
} from "./decision-memory/runtime/DecisionMemoryInitializer";


import {
    decisionTraceEventBridge
} from "./decision-memory/trace/DecisionTraceEventBridge";


import {
    architectureDecisionRegistry
} from "./decision-memory/DecisionRegistry";


import {
    governanceRuntimeContext
} from "./runtime";




export class GovernanceBootstrap {



    async initialize(): Promise<void> {



        decisionMemoryInitializer
            .initialize();




        decisionTraceEventBridge
            .initialize();




        const decisionCount =
            architectureDecisionRegistry
                .getAll()
                .length;




        governanceRuntimeContext
            .activate(
                decisionCount
            );




        console.log(
            "?? Governance Intelligence initialized"
        );


        console.log(
            `Architecture Decisions Loaded: ${decisionCount}`
        );


    }



}



export const governanceBootstrap =
    new GovernanceBootstrap();

