// src/core/intelligence/runtime/RuntimeMonitor.ts


import {
    kernel
} from "../../kernel";


import {
    KernelMonitor
} from "./KernelMonitor";


import {
    WorldMonitor
} from "./WorldMonitor";


import {
    AgentMonitor
} from "./AgentMonitor";


import type {
    RuntimeSnapshot
} from "./RuntimeSnapshot";





export class RuntimeMonitor {



    private readonly kernelMonitor:
        KernelMonitor;



    private readonly worldMonitor:
        WorldMonitor;



    private readonly agentMonitor:
        AgentMonitor;





    constructor(){


        this.kernelMonitor =
            new KernelMonitor();



        this.worldMonitor =
            new WorldMonitor();



        this.agentMonitor =
            new AgentMonitor();


    }






    /**
     * Capture current MysticOS runtime state
     */
    capture():
    RuntimeSnapshot {



        const state =
            kernel.getState();




        return {


            timestamp:
                Date.now(),



            kernel:{


                online:
                    state.online,


                uptime:
                    state.uptime,


                services:
                    state.services


            },



            worlds:
                this.worldMonitor
                    .inspect()
                    .worlds,



            agents:
                this.agentMonitor
                    .inspect()
                    .agents,



            tasks:[],



            memory:{


                count:0


            }


        };


    }







    /**
     * Kernel health
     */
    getKernelHealth(){


        return this.kernelMonitor.inspect();


    }






    /**
     * World runtime status
     */
    getWorldStatus(){


        return this.worldMonitor.inspect();


    }







    /**
     * Agent runtime status
     */
    getAgentStatus(){


        return this.agentMonitor.inspect();


    }



}