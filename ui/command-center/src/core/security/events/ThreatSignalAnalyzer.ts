import type {

    SecurityEventRecord

}
from "./SecurityEventTypes";



import type {

    ThreatSignal

}
from "./ThreatSignalTypes";





export class ThreatSignalAnalyzer {



    analyze(

        event:SecurityEventRecord

    ):ThreatSignal {



        let level:

            ThreatSignal["level"] =

                "LOW";



        let description =

            "Normal security event";





        if(

            event.severity === "HIGH"

        ){


            level = "HIGH";


            description =

                "High severity security event detected";


        }

        else if(

            event.severity === "MEDIUM"

        ){


            level = "MEDIUM";


            description =

                "Medium risk security event detected";


        }





        return {


            id:

                crypto.randomUUID(),


            sourceEventId:

                event.id,


            level,


            description,


            timestamp:

                Date.now()


        };


    }


}





export const threatSignalAnalyzer =

    new ThreatSignalAnalyzer();
