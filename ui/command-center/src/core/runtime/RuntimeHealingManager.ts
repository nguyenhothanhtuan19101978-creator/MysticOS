import {
    RuntimeRegistry
} from "./RuntimeRegistry";


import {
    RuntimeSelfHealingEngine
} from "./RuntimeSelfHealingEngine";


import type {
    RuntimeHealingReport
} from "./RuntimeSelfHealingEngine";



export class RuntimeHealingManager {


    private readonly registry: RuntimeRegistry;

    private readonly selfHealingEngine: RuntimeSelfHealingEngine;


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



        return this.selfHealingEngine
            .heal(
                reports
            );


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


