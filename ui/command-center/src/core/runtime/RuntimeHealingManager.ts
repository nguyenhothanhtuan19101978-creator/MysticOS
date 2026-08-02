import {
    RuntimeRegistry
} from "./RuntimeRegistry";


import {
    RuntimeSelfHealingEngine
} from "./RuntimeSelfHealingEngine";


import type {
    RuntimeHealingReport
} from "./RuntimeSelfHealingEngine";


import {
    runtimeEventStore
} from "../events/RuntimeEventStore";




export class RuntimeHealingManager {


    private readonly registry:
        RuntimeRegistry;


    private readonly selfHealingEngine:
        RuntimeSelfHealingEngine;



    constructor(
        registry: RuntimeRegistry,
        selfHealingEngine: RuntimeSelfHealingEngine
    ){

        this.registry = registry;

        this.selfHealingEngine = selfHealingEngine;

    }





    async heal():
    Promise<RuntimeHealingReport[]>{


        const reports =
            this.registry
            .healthReports();



        const result =
            await this.selfHealingEngine
            .heal(
                reports
            );



        runtimeEventStore.publish({

            id:
                crypto.randomUUID(),


            type:
                "RUNTIME_HEALING_EXECUTION",


            source:
                "RuntimeHealingManager",


            message:
                "Runtime healing executed.",


            timestamp:
                Date.now(),


            payload:{

                reports:
                    result

            }

        });



        return result;


    }





    async autoHeal():
    Promise<RuntimeHealingReport[]>{


        return this.heal();


    }





    healingStatus(){


        return this.selfHealingEngine
            .stats();


    }





    healingHistory(){


        return this.selfHealingEngine
            .getHistory();


    }


}