import type {
    MemoryRecord
}
from "../../MemoryRecord";


import {
    memoryGateway
}
from "../MemoryGateway";


import type {
    MemoryRole
}
from "../MemoryAccessPolicy";



export interface CouncilMemoryIntent {


    actor:string;


    summary:string;


    content:unknown;


    importance?:number;


    confidence?:number;


}




export class CouncilMemoryIntentService {



    submit(

        intent:CouncilMemoryIntent

    ){



        const memory:MemoryRecord = {


            id:
                crypto.randomUUID(),


            agentId:
                intent.actor,


            category:
                "insight",


            source:
                "system",


            content:
            {

                summary:
                    intent.summary,


                content:
                    intent.content

            },


            importance:
                intent.importance ?? 0.5,


            confidence:
                intent.confidence ?? 0.7,


            createdAt:
                Date.now(),


            updatedAt:
                Date.now()


        };



        return memoryGateway.remember(

            intent.actor,

            "COUNCIL" as MemoryRole,

            memory

        );


    }


}



export const councilMemoryIntentService =
    new CouncilMemoryIntentService();
