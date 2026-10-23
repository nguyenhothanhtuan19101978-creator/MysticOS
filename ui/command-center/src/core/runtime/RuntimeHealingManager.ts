// src/core/runtime/RuntimeHealingManager.ts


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



import {
    RuntimeProtocolService
} from "./protocol/RuntimeProtocolService";


import {
    RuntimeProtocolHealingAdapter
} from "./protocol/RuntimeProtocolHealingAdapter";








export class RuntimeHealingManager {




    private readonly registry:
        RuntimeRegistry;



    private readonly selfHealingEngine:
        RuntimeSelfHealingEngine;



    /**
     * Runtime Protocol Layer
     *
     * MCK-029A.6
     */
    private readonly protocolService:
        RuntimeProtocolService;



    private readonly protocolAdapter:
        RuntimeProtocolHealingAdapter;








    constructor(

        registry:
            RuntimeRegistry,


        selfHealingEngine:
            RuntimeSelfHealingEngine

    ){


        this.registry =
            registry;


        this.selfHealingEngine =
            selfHealingEngine;



        this.protocolService =
            new RuntimeProtocolService();



        this.protocolAdapter =
            new RuntimeProtocolHealingAdapter();


    }









    async heal():
    Promise<RuntimeHealingReport[]> {



        const protocolRequest =
            this.protocolAdapter.createRequest({

                runtime:
                    "RUNTIME_HEALING",


                action:
                    "HEAL",


                source:
                    "RuntimeHealingManager"

            });





        const protocolContext =
            this.protocolAdapter.createContext(
                protocolRequest
            );







        this.protocolService.transition(

            "REQUESTED",

            "VALIDATING",

            protocolRequest,

            protocolContext

        );









        const reports =
            this.registry
                .healthReports();








        const result =
            await this.selfHealingEngine
                .heal(
                    reports
                );








        this.protocolService.transition(

            "VALIDATING",

            "AUTHORIZED",

            protocolRequest,

            protocolContext

        );



        this.protocolService.transition(

            "AUTHORIZED",

            "APPROVED",

            protocolRequest,

            protocolContext

        );



        this.protocolService.transition(

            "APPROVED",

            "EXECUTING",

            protocolRequest,

            protocolContext

        );



        this.protocolService.transition(

            "EXECUTING",

            "VERIFYING",

            protocolRequest,

            protocolContext

        );



        this.protocolService.transition(

            "VERIFYING",

            "COMPLETED",

            protocolRequest,

            protocolContext

        );



        this.protocolService.transition(

            "COMPLETED",

            "OBSERVED",

            protocolRequest,

            protocolContext

        );









        runtimeEventStore.publish({

            id:
                crypto.randomUUID(),



            type:
                "RUNTIME_HEALING_EXECUTION",



            source:
                "RuntimeHealingManager",



            message:
                "Runtime healing executed through protocol.",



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
    Promise<RuntimeHealingReport[]> {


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









    protocolHistory(){


        return this.protocolService
            .historyRecords();


    }




}
