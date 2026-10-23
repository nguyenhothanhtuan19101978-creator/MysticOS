/**
 * Mystic Intelligence Framework (MIF)
 *
 * IntelligenceObservabilityService
 *
 * Kernel-ready boundary for
 * Intelligence Runtime Observability.
 *
 * MCK-027.8
 */


import type {
    IService
}
from "../../kernel/types";


import type {
    IntelligenceMetrics
}
from "./IntelligenceMetrics";


import {
    CommandExecutionMonitor
}
from "./CommandExecutionMonitor";








export class IntelligenceObservabilityService
implements IService {



    public readonly id =
        "intelligence-observability";





    private readonly monitor:
        CommandExecutionMonitor;








    constructor(

        monitor:
            CommandExecutionMonitor

    ){


        this.monitor =
            monitor;


    }









    async initialize():

    Promise<void>{


        console.log(

            "📊 Intelligence Observability INITIALIZED"

        );


    }









    async start():

    Promise<void>{


        console.log(

            "📊 Intelligence Observability ONLINE"

        );


    }









    async stop():

    Promise<void>{


        console.log(

            "📊 Intelligence Observability STOPPED"

        );


    }









    async dispose():

    Promise<void>{


        console.log(

            "📊 Intelligence Observability DISPOSED"

        );


    }









    metrics():

    IntelligenceMetrics {


        return this.monitor.collect();


    }



}