/**
 * MysticOS Memory Governance Pipeline
 *
 * MXA-AUTO-002.B.5
 */


import {
    DecisionMemoryAdapter
}
from "./DecisionMemoryAdapter";


import {
    GovernanceMemoryConnector
}
from "./GovernanceMemoryConnector";



export class MemoryGovernancePipeline {



    record(
        decision:any
    ){


        const memoryRecord =

            new DecisionMemoryAdapter()
                .adapt(
                    decision
                );


        return new GovernanceMemoryConnector()
            .store(
                memoryRecord
            );


    }


}
