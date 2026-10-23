/**
 * MysticOS Memory Intelligence Gateway v1.0
 *
 * Role:
 * - Protect intelligence access to memory
 * - Apply MemoryIntelligencePolicy
 * - Bridge Intelligence and Memory Governance
 */


import type {
    MemoryRecord
}
from "../MemoryRecord";


import {
    memoryIntelligencePolicy
}
from "./MemoryIntelligencePolicy";


import type {
    MemoryAccessContext
}
from "./MemoryIntelligencePolicy";



import {
    unifiedMemoryService
}
from "../UnifiedMemoryService";





export class MemoryIntelligenceGateway {




    recallAll(

        context:
            MemoryAccessContext

    ):
    MemoryRecord[] {


        const memories =

            unifiedMemoryService.getAll();




        return memories.filter(

            memory => {


                const decision =

                    memoryIntelligencePolicy.evaluate(

                        memory,

                        context

                    );



                return (

                    decision.decision === "ALLOW"

                );


            }

        );


    }





    recallByAgent(

        agentId:string,

        context:
            MemoryAccessContext

    ):
    MemoryRecord[] {



        const memories =

            unifiedMemoryService.recall(

                agentId

            );





        return memories.filter(

            memory => {


                const decision =

                    memoryIntelligencePolicy.evaluate(

                        memory,

                        context

                    );



                return (

                    decision.decision === "ALLOW"

                );


            }

        );


    }





}



export const memoryIntelligenceGateway =

    new MemoryIntelligenceGateway();