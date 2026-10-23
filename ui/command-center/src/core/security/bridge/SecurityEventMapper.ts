import type {
    RuntimeEvent
}
from "../../events/RuntimeEvent";


import type {
    SecurityEventRecord
}
from "../events/SecurityEventTypes";



export class SecurityEventMapper {


    map(
        event:RuntimeEvent
    ):SecurityEventRecord | null {


        const securityTypes:Record<string, SecurityEventRecord["type"]> = {


            "LOGIN_FAILED":
                "IDENTITY_FAILURE",


            "PERMISSION_DENIED":
                "PERMISSION_DENIED",


            "ACCESS_ANOMALY":
                "ACCESS_ANOMALY",


            "SUSPICIOUS_ACTIVITY":
                "SUSPICIOUS_ACTIVITY"


        };



        const securityType =
            securityTypes[event.type];



        if(!securityType){

            return null;

        }



        return {


            id:
                "security-"
                +
                event.id,


            type:
                securityType,


            source:
                event.source,


            description:
                event.message,


            severity:
                "MEDIUM",


            timestamp:
                event.timestamp


        };

    }


}


export const securityEventMapper =
    new SecurityEventMapper();
