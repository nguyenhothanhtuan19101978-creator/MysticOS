/**
 * Mystic Intelligence Framework (MIF)
 *
 * IntelligenceCommandService
 *
 * Kernel managed service boundary
 * for Intelligence Commands.
 *
 * MCK-027.9
 * Extended MCK-028.4
 * Constitution Intelligence Expansion
 */


import type {
    IService
}
from "../../kernel/types";


import type {
    ConstitutionObservationBridge
}
from "../../constitution/ConstitutionObservationBridge";


import type {
    ConstitutionQueryService
}
from "../../constitution/ConstitutionQueryService";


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
    GetConstitutionObservationCommand
}
from "./commands/GetConstitutionObservationCommand";


import {
    GetConstitutionStatusCommand
}
from "./commands/GetConstitutionStatusCommand";


import {
    GetConstitutionRulesCommand
}
from "./commands/GetConstitutionRulesCommand";


import {
    GetConstitutionAuditCommand
}
from "./commands/GetConstitutionAuditCommand";


import {
    IntelligenceQueryBridge
}
from "../query/IntelligenceQueryBridge";


import {
    ExecutionTelemetryStore
}
from "../telemetry/ExecutionTelemetryStore";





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



    private readonly constitutionQueryService:
        ConstitutionQueryService | null;






    constructor(


        constitutionObservationBridge?:
            ConstitutionObservationBridge,


        constitutionQueryService?:
            ConstitutionQueryService


    ){


        this.registry =
            new IntelligenceCommandRegistry();



        this.telemetryStore =
            new ExecutionTelemetryStore();



        this.constitutionObservationBridge =
            constitutionObservationBridge ?? null;



        this.constitutionQueryService =
            constitutionQueryService ?? null;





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







        if(this.constitutionQueryService){


            this.registry.register(

                new GetConstitutionStatusCommand(

                    this.constitutionQueryService

                )

            );



            this.registry.register(

                new GetConstitutionRulesCommand(

                    this.constitutionQueryService

                )

            );



            this.registry.register(

                new GetConstitutionAuditCommand(

                    this.constitutionQueryService

                )

            );


        }







        console.log(

            "🧠 Intelligence Commands Registered:",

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

            "🧠 Intelligence Command Service INITIALIZED"

        );


    }






    async start():

    Promise<void>{


        console.log(

            "🧠 Intelligence Command Service ONLINE"

        );


    }






    async stop():

    Promise<void>{


        console.log(

            "🛑 Intelligence Command Service STOPPED"

        );


    }






    async dispose():

    Promise<void>{


        console.log(

            "🧹 Intelligence Command Service DISPOSED"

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