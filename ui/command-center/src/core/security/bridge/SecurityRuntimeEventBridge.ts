// src/core/security/bridge/SecurityRuntimeEventBridge.ts

import {
    runtimeEventStream
} from "../../events/RuntimeEventStream";


import type {
    SecurityEventRecord
} from "../events/SecurityEventTypes";



export class SecurityRuntimeEventBridge {



    publishSecurityEvent(
        event: SecurityEventRecord
    ):void {


        runtimeEventStream.publish({

            id:
                event.id,


            type:
                "SECURITY_EVENT",


            source:
                event.source,


            message:
                event.description,


            timestamp:
                event.timestamp,


            payload:{

                securityType:
                    event.type,


                severity:
                    event.severity,


                identityId:
                    event.identityId

            }

        });


    }


}



export const securityRuntimeEventBridge =

    new SecurityRuntimeEventBridge();
