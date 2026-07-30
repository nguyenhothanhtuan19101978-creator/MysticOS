import {
    mysticEyeUnifiedPerceptionHub
}
from "../MysticEyeUnifiedPerceptionHub";


import {
    MysticEyeAwarenessPipeline
}
from "../MysticEyeAwarenessPipeline";


import {
    founderAwarenessService
}
from "../../awareness/startFounderAwareness";



export class AwarenessPipelineRuntime {


    private pipeline:
        MysticEyeAwarenessPipeline;


    private unsubscribe:
        (()=>void) | null = null;



    constructor(){


        this.pipeline =
            new MysticEyeAwarenessPipeline(
                founderAwarenessService
            );


    }



    start():void {


        if(this.unsubscribe){

            console.log(
                "⚠ Awareness Pipeline Runtime already active"
            );

            return;

        }



        console.log(
            "👁 Awareness Pipeline Runtime ONLINE"
        );



        this.unsubscribe =
            mysticEyeUnifiedPerceptionHub.subscribe(

                signal => {

                    this.pipeline.process(
                        signal
                    );

                }

            );


    }


    stop():void {


        this.unsubscribe?.();


        this.unsubscribe = null;


    }


}
