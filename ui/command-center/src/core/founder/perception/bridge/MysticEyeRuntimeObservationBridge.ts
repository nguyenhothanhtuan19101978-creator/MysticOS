import {
    runtimeEventStream
}
from "../../../events/RuntimeEventStream";


import {
    mysticEyeUnifiedPerceptionHub
}
from "../MysticEyeUnifiedPerceptionHub";


import {
    MysticEyeAttentionEngine
}
from "../attention/MysticEyeAttentionEngine";


import {
    MysticEyeContextResolver
}
from "../context-focus/MysticEyeContextResolver";


import {
    MysticEyeAwarenessConnector
}
from "../MysticEyeAwarenessConnector";


import {
    founderAwarenessService
}
from "../../awareness/startFounderAwareness";



export class MysticEyeRuntimeObservationBridge {


    private unsubscribe:
        (()=>void) | null = null;



    private attention:
        MysticEyeAttentionEngine;



    private contextResolver:
        MysticEyeContextResolver;



    private awarenessConnector:
        MysticEyeAwarenessConnector;




    constructor(){


        this.attention =
            new MysticEyeAttentionEngine();



        this.contextResolver =
            new MysticEyeContextResolver();



        this.awarenessConnector =
            new MysticEyeAwarenessConnector(
                founderAwarenessService
            );

    }






    start():void {



        if(this.unsubscribe){


            console.log(
                "⚠ Mystic Eye Runtime Bridge already active"
            );


            return;

        }





        console.log(
            "👁 Mystic Eye Runtime Observation Bridge ONLINE"
        );






        this.unsubscribe =

            runtimeEventStream.subscribe(

                event => {



                    const signal = {


                        source:
                            event.source,


                        type:
                            this.mapType(
                                event.type
                            ),


                        message:
                            event.message


                    };





                    this.awarenessConnector.connect(
                        signal
                    );





                    const attention =

                        this.attention.evaluate(
                            signal
                        );






                    const context =

                        this.contextResolver.resolve(

                            signal,

                            attention

                        );






                    console.log(

                        "👁 Mystic Eye Context Focus:",

                        context

                    );







                    mysticEyeUnifiedPerceptionHub.receive(

                        signal

                    );



                }

            );


    }






    stop():void {


        this.unsubscribe?.();


        this.unsubscribe = null;


    }






    private mapType(
        type:string
    ):

    "SYSTEM" | "RUNTIME" | "SECURITY" | "INTELLIGENCE" {



        if(
            type.includes("SECURITY")
        ){

            return "SECURITY";

        }




        if(
            type.includes("INTELLIGENCE")
        ){

            return "INTELLIGENCE";

        }




        if(
            type.includes("RUNTIME")
        ){

            return "RUNTIME";

        }




        return "SYSTEM";


    }


}
