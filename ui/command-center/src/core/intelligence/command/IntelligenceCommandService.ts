/**
 * Mystic Intelligence Framework (MIF)
 *
 * IntelligenceCommandService
 *
 * Kernel managed service boundary
 * for Intelligence Commands.
 *
 * MCK-027.3
 */


import type {
    IService
}
from "../../kernel/types";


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









    constructor(){



        this.registry =
            new IntelligenceCommandRegistry();



        this.executor =
            new IntelligenceCommandExecutor(

                this.registry

            );



        this.gateway =
            new RuntimeCommandGateway(

                this.executor

            );
this.registry.register(
    new GetRuntimeHealthCommand()
);


this.registry.register(
    new GetTelemetryCommand()
);


this.registry.register(
    new ListIntelligenceStagesCommand()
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



}