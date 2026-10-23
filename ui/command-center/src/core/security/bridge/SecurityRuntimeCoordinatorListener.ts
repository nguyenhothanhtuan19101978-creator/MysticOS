// src/core/security/bridge/SecurityRuntimeCoordinatorListener.ts


import {
    runtimeEventStream
}
from "../../events/RuntimeEventStream";


import {
    securityEventMapper
}
from "./SecurityEventMapper";


import {
    securityRuntimeCoordinator
}
from "../runtime/SecurityRuntimeCoordinator";



export class SecurityRuntimeCoordinatorListener {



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



                const result =

                    securityRuntimeCoordinator.process(
                        securityEvent
                    );



                console.log(

                    "🛡️ Security Runtime Pipeline",

                    result

                );


            }

        );


    }


}




export const securityRuntimeCoordinatorListener =

    new SecurityRuntimeCoordinatorListener();
