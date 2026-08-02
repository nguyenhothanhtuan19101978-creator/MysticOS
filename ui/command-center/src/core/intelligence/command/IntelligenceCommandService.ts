/**
 * Mystic Intelligence Framework (MIF)
 *
 * IntelligenceCommandService
 *
 * Kernel managed service boundary
 * for Intelligence Commands.
 *
 * MCK-027.9
 */


import type {
    IService
}
from "../../kernel/types";


import type {
    ConstitutionObservationBridge
}
from "../../constitution/ConstitutionObservationBridge";


import {
    IntelligenceCommandRegistry
}
from "./IntelligenceCommandRegistry";


import {
    IntelligenceCommandExecutor
}
from "./IntelligenceCommandExecutor";


import {
    RuntimeCommandGateway
}
from "./RuntimeCommandGateway";


import {
    GetRuntimeHealthCommand
}
from "./commands/GetRuntimeHealthCommand";


import {
    GetTelemetryCommand
}
from "./commands/GetTelemetryCommand";


import {
    ListIntelligenceStagesCommand
}
from "./commands/ListIntelligenceStagesCommand";


import {
    IntelligenceQueryBridge
}
from "../query/IntelligenceQueryBridge";


import {
    ExecutionTelemetryStore
}
from "../telemetry/ExecutionTelemetryStore";


import {
    GetConstitutionObservationCommand
}
from "./commands/GetConstitutionObservationCommand";





export class IntelligenceCommandService
implements IService {



    public readonly id =
        "intelligence-command";







    private readonly registry:
        IntelligenceCommandRegistry;



    private readonly executor:
        IntelligenceCommandExecutor;



    private readonly gateway:
        RuntimeCommandGateway;



    private readonly queryBridge:
        IntelligenceQueryBridge;



    private readonly telemetryStore:
        ExecutionTelemetryStore;


    private readonly constitutionObservationBridge:
        ConstitutionObservationBridge | null;









    constructor(

        constitutionObservationBridge?:
            ConstitutionObservationBridge

    ){



        this.registry =
            new IntelligenceCommandRegistry();





        this.telemetryStore =
            new ExecutionTelemetryStore();


        this.constitutionObservationBridge =
            constitutionObservationBridge ?? null;





        this.executor =
            new IntelligenceCommandExecutor(

                this.registry,

                this.telemetryStore

            );





        this.gateway =
            new RuntimeCommandGateway(

                this.executor

            );





        this.queryBridge =
            new IntelligenceQueryBridge(

                this.gateway

            );





        this.registerDefaultCommands();



    }









    private registerDefaultCommands():

    void {



        this.registry.register(

            new GetRuntimeHealthCommand()

        );




        this.registry.register(

    new GetTelemetryCommand(

        () =>
            this.telemetryStore.list()

    )

);




        this.registry.register(

            new ListIntelligenceStagesCommand()

        );


        if(this.constitutionObservationBridge){

            this.registry.register(

                new GetConstitutionObservationCommand(

                    this.constitutionObservationBridge

                )

            );

        }





        console.log(

            "ðŸ§  Intelligence Commands Registered:",

            this.registry
                .list()
                .map(

                    command =>
                        command.id

                )

        );



    }









    async initialize():

    Promise<void>{



        console.log(

            "ðŸ§  Intelligence Command Service INITIALIZED"

        );



    }









    async start():

    Promise<void>{



        console.log(

            "ðŸ§  Intelligence Command Service ONLINE"

        );



    }









    async stop():

    Promise<void>{



        console.log(

            "ðŸ›‘ Intelligence Command Service STOPPED"

        );



    }









    async dispose():

    Promise<void>{



        console.log(

            "ðŸ§¹ Intelligence Command Service DISPOSED"

        );



    }









    getGateway():

    RuntimeCommandGateway {


        return this.gateway;


    }









    getRegistry():

    IntelligenceCommandRegistry {


        return this.registry;


    }









    getQueryBridge():

    IntelligenceQueryBridge {


        return this.queryBridge;


    }









    getTelemetryStore():

    ExecutionTelemetryStore {


        return this.telemetryStore;


    }



}







