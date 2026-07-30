/**
 * MysticOS Decision Memory Adapter
 *
 * MXA-AUTO-002.B.5
 */


export class DecisionMemoryAdapter {



    adapt(
        decision:any
    ){


        return {


            memoryType:
                "FOUNDER_DECISION",


            authority:
                "FOUNDER_ONLY",


            content:
                decision


        };


    }


}
