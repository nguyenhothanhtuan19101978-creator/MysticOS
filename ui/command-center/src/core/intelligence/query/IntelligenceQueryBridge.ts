/**
 * Mystic Intelligence Framework (MIF)
 *
 * IntelligenceQueryBridge
 *
 * External query boundary for
 * Intelligence Command Runtime.
 *
 * MCK-027.5
 */


import type {
    IntelligenceCommandResult
}
from "../command/IntelligenceCommandResult";


import {
    RuntimeCommandGateway
}
from "../command/RuntimeCommandGateway";






export class IntelligenceQueryBridge {



    private readonly gateway:
        RuntimeCommandGateway;







    constructor(

        gateway:
            RuntimeCommandGateway

    ){


        this.gateway =
            gateway;


    }









    async query(

        commandId:string,

        payload?:
            unknown

    ):
    Promise<IntelligenceCommandResult>{



        return this.gateway.dispatch(

            commandId,

            payload

        );


    }









    async health():

    Promise<IntelligenceCommandResult>{



        return this.query(

            "runtime.health"

        );


    }









    async telemetry():

    Promise<IntelligenceCommandResult>{



        return this.query(

            "runtime.telemetry"

        );


    }









    async stages():

    Promise<IntelligenceCommandResult>{



        return this.query(

            "intelligence.stages"

        );


    }



}