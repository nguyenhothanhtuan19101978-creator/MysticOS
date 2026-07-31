import type {
    IService
} from "../kernel/types";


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
    RuntimeLifecycleManager
} from "./RuntimeLifecycleManager";


import {
    RuntimeHealingManager
} from "./RuntimeHealingManager";


import {
    RuntimeDiagnosticsManager
} from "./RuntimeDiagnosticsManager";


import type {
    KernelStatusProvider
} from "./providers/KernelStatusProvider";


import type {
    MemoryStatusProvider
} from "./providers/MemoryStatusProvider";


import {
    DefaultKernelStatusProvider
} from "./providers/DefaultKernelStatusProvider";


import {
    DefaultMemoryStatusProvider
} from "./providers/DefaultMemoryStatusProvider";


export class RuntimeService

implements IService {



    public readonly id =
        "runtime";



    private readonly registry:
        RuntimeRegistry;



    private readonly selfHealingEngine:
        RuntimeSelfHealingEngine;



    private readonly lifecycleManager:
        RuntimeLifecycleManager;



    private readonly healingManager:
        RuntimeHealingManager;



    private readonly diagnosticsManager:
        RuntimeDiagnosticsManager;


    private readonly kernelStatusProvider:
        KernelStatusProvider;


    private readonly memoryStatusProvider:
        MemoryStatusProvider;




    constructor(
        registry?: RuntimeRegistry
    ){


        this.registry =
            registry
            ??
            new RuntimeRegistry();



        this.selfHealingEngine =
            new RuntimeSelfHealingEngine(
                this.registry
            );



        this.lifecycleManager =
            new RuntimeLifecycleManager(
                this.registry
            );



        this.healingManager =
            new RuntimeHealingManager(
                this.registry,
                this.selfHealingEngine
            );



        this.kernelStatusProvider =
            new DefaultKernelStatusProvider();


        this.memoryStatusProvider =
            new DefaultMemoryStatusProvider();


        this.diagnosticsManager =
            new RuntimeDiagnosticsManager(
                this.registry,
                this.lifecycleManager,
                this.healingManager,
                this.kernelStatusProvider,
                this.memoryStatusProvider
            );


    }





    async initialize():
    Promise<void>{


        return this.lifecycleManager
            .initialize();


    }





    async start():
    Promise<void>{


        return this.lifecycleManager
            .start();


    }





    async stop():
    Promise<void>{


        return this.lifecycleManager
            .stop();


    }





    async dispose():
    Promise<void>{


        return this.lifecycleManager
            .dispose();


    }





    health(){


        return this.diagnosticsManager
            .health();


    }





    healthStats(){


        return this.diagnosticsManager
            .healthStats();


    }





    async heal():
    Promise<RuntimeHealingReport[]>{


        return this.healingManager
            .heal();


    }





    async autoHeal():
    Promise<RuntimeHealingReport[]>{


        const state =
            this.lifecycleManager
            .getState();



        if(!state.active){


            return [];


        }



        return this.healingManager
            .autoHeal();


    }





    healingStatus(){


        return this.healingManager
            .healingStatus();


    }





    healingHistory(){


        return this.healingManager
            .healingHistory();


    }





    diagnostics(){


        return this.diagnosticsManager
            .diagnostics();


    }





    getState(){


        return this.diagnosticsManager
            .getState();


    }





    isActive(){


        return this.lifecycleManager
            .getState()
            .active;


    }





    status(){


        return this.diagnosticsManager
            .status();


    }



}



export const runtimeService =
    new RuntimeService();












