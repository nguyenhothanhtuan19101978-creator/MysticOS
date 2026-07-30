import type {
    MysticEyeSignal
}
from "../MysticEyeObservationGateway";


import type {
    MysticEyeAttentionScore
}
from "../attention/MysticEyeAttentionScore";


import type {
    MysticEyeContextFocusRecord,
    MysticEyeContext
}
from "./MysticEyeContextFocusRecord";




export class MysticEyeContextResolver {



    resolve(

        signal:MysticEyeSignal,

        attention:MysticEyeAttentionScore

    ):
        MysticEyeContextFocusRecord {



        const context =
            this.resolveContext(
                signal.source
            );




        return {


            source:
                "MYSTIC_EYE",



            type:
                "CONTEXT_FOCUS_RECORD",



            context,



            attention:
                attention.priority,



            reason:

                `Signal observed in ${context} context`,



            authority:
                "PERCEPTION_ONLY"


        };


    }







    private resolveContext(
        source:string
    ):
        MysticEyeContext {



        const value =
            source.toLowerCase();




        if(
            value.includes("founder")
        ){

            return "FOUNDER_SANCTUM";

        }




        if(
            value.includes("command")
        ){

            return "COMMAND_CENTER";

        }




        if(
            value.includes("council")
        ){

            return "AI_COUNCIL_SPACE";

        }




        if(
            value.includes("knowledge")
        ){

            return "KNOWLEDGE_GALAXY";

        }




        if(
            value.includes("simulation")
        ){

            return "SIMULATION_LAB";

        }




        return "UNKNOWN";


    }


}
