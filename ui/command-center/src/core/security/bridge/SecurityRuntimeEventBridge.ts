import {
    runtimeEventBus
}
from "../../events/RuntimeEventBus";


import {
    securityRuntimeCoordinator
}
from "../runtime/SecurityRuntimeCoordinator";


import type {
    SecurityEventRecord
}
from "../events/SecurityEventTypes";





function mapSecurityEventType(

    type:string

):

SecurityEventRecord["type"] {


    if(
        type.includes("AUTH")
        ||
        type.includes("IDENTITY")
    ){

        return "IDENTITY_FAILURE";

    }



    if(
        type.includes("ACCESS")
        ||
        type.includes("PERMISSION")
    ){

        return "PERMISSION_DENIED";

    }



    if(
        type.includes("THREAT")
        ||
        type.includes("SUSPICIOUS")
    ){

        return "SUSPICIOUS_ACTIVITY";

    }



    return "ACCESS_ANOMALY";

}





function isSecurityRelevant(

    eventType:string

){

    return (

        eventType.includes("SECURITY")

        ||

        eventType.includes("THREAT")

        ||

        eventType.includes("AUTH")

        ||

        eventType.includes("ACCESS")

    );

}





export class SecurityRuntimeEventBridge {



    start(){


        runtimeEventBus.subscribe(

            event => {


                if(
                    !isSecurityRelevant(
                        event.type
                    )
                ){

                    return;

                }





                const securityEvent:

                SecurityEventRecord = {


                    id:

                        event.id,



                    type:

                        mapSecurityEventType(

                            event.type

                        ),



                    source:

                        event.source,



                    description:

                        event.message,



                    severity:

                        "MEDIUM",



                    timestamp:

                        event.timestamp


                };





                securityRuntimeCoordinator.process(

                    securityEvent

                );


            }

        );


    }



}





export const securityRuntimeEventBridge =

    new SecurityRuntimeEventBridge();

