// src/core/security/bridge/RuntimeSecurityEventListener.ts


import {
    runtimeEventStream
}
from "../../events/RuntimeEventStream";


import {
    securityEventMapper
}
from "./SecurityEventMapper";


import {
    securityEventRegistry
}
from "../events/SecurityEventRegistry";


import {
    securityRuntimeCoordinator
}
from "../runtime/SecurityRuntimeCoordinator";





export class RuntimeSecurityEventListener {


    private started:boolean = false;



    start():void {


        if(this.started){

            return;

        }


        this.started = true;



        runtimeEventStream.subscribe(

            event => {



                const securityEvent =

                    securityEventMapper.map(
                        event
                    );



                if(!securityEvent){

                    return;

                }




                /*
                 * Store security evidence
                 */

                securityEventRegistry.record(

                    securityEvent

                );





                /*
                 * Activate security intelligence pipeline
                 *
                 * Security Event
                 *        |
                 *        v
                 * Threat Analysis
                 *        |
                 * Governance
                 *        |
                 * Response Planning
                 */

                securityRuntimeCoordinator.process(

                    securityEvent

                );



            }

        );


    }


}




export const runtimeSecurityEventListener =

    new RuntimeSecurityEventListener();
