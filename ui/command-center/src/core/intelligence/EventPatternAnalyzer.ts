// src/core/intelligence/EventPatternAnalyzer.ts


import type {

    RuntimeEvent

} from "../events";



import type {

    RuntimeInsight

} from "./RuntimeInsight";







export class EventPatternAnalyzer {



    analyze(

        event:RuntimeEvent

    ):RuntimeInsight | null {



        if(
            event.type === "error"
        ){

            return {

                id:
                    crypto.randomUUID(),


                category:
                    "runtime-health",


                severity:
                    "critical",


                message:
                    event.message,


                source:
                    event.source,


                timestamp:
                    Date.now(),


                metadata:
                    event.payload

            };

        }






        if(

            event.type.includes(
                "warning"
            )

        ){

            return {

                id:
                    crypto.randomUUID(),


                category:
                    "runtime-health",


                severity:
                    "warning",


                message:
                    event.message,


                source:
                    event.source,


                timestamp:
                    Date.now()


            };

        }





        return {


            id:
                crypto.randomUUID(),


            category:
                "runtime-activity",


            severity:
                "info",


            message:
                event.message,


            source:
                event.source,


            timestamp:
                Date.now()


        };


    }


}