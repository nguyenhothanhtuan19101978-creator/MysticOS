import {
    mysticEyeUnifiedPerceptionHub
}
from "./MysticEyeUnifiedPerceptionHub";


import {
    MysticEyeAwarenessConnector
}
from "./MysticEyeAwarenessConnector";


import {
    FounderAwarenessService
}
from "../awareness/FounderAwarenessService";





export class MysticEyeAwarenessRuntimeConnector {



    private unsubscribe:
        (() => void) | null = null;



    private awarenessConnector:
        MysticEyeAwarenessConnector;





    constructor(
        awarenessService: FounderAwarenessService
    ){

        this.awarenessConnector =
            new MysticEyeAwarenessConnector(
                awarenessService
            );

    }








    start():void {



        if(this.unsubscribe){


            console.log(
                "⚠ Mystic Eye Awareness Connector already active"
            );


            return;

        }






        console.log(
            "👁 Mystic Eye Awareness Runtime Connector ONLINE"
        );







        this.unsubscribe =

            mysticEyeUnifiedPerceptionHub.subscribe(

                signal => {


                    this.awarenessConnector.connect(
                        signal
                    );


                }

            );



    }









    stop():void {



        this.unsubscribe?.();


        this.unsubscribe = null;



        console.log(
            "👁 Mystic Eye Awareness Runtime Connector OFFLINE"
        );


    }



}
