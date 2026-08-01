/**
 * Mystic Intelligence Framework (MIF)
 *
 * RuntimeCommandGateway
 *
 * Boundary between external callers
 * and Intelligence Command execution.
 *
 * MCK-027.2
 */



import {
    IntelligenceCommandExecutor
}
from "./IntelligenceCommandExecutor";


import type {
    IntelligenceCommandResult
}
from "./IntelligenceCommandResult";






export class RuntimeCommandGateway {



    private readonly executor:
        IntelligenceCommandExecutor;






    constructor(

        executor:
            IntelligenceCommandExecutor

    ){


        this.executor =
            executor;


    }









    async dispatch(

        commandId:string,

        payload?:
            unknown

    ):
    Promise<IntelligenceCommandResult> {



        return this.executor.execute(

            commandId,

            payload

        );


    }




}