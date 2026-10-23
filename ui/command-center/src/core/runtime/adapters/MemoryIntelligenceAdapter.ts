/**
 * MysticOS Runtime Memory Intelligence Adapter
 *
 * MCK-019.C.6.6.1.2
 *
 * Runtime boundary adapter.
 *
 * Runtime Core
 *      |
 *      v
 * Adapter
 *      |
 *      +--> Memory Supervisor
 *      |
 *      +--> Memory Consolidation
 */


import type {
    MemoryIntelligencePort
} from "../contracts/MemoryIntelligencePort";


import {
    memorySupervisor
} from "../../ai/memory/supervisor";


import {
    consolidationRuntime
} from "../../ai/memory/consolidation";





export class MemoryIntelligenceAdapter
implements MemoryIntelligencePort {



    async start():
    Promise<void> {


        memorySupervisor.start();


        consolidationRuntime.start();


    }





    async stop():
    Promise<void> {


        consolidationRuntime.stop();


    }





    inspect(){


        return {

            success:true,

            data:
                memorySupervisor.inspect(),


            message:
                "Memory inspection completed"

        };


    }





    evolve(){


        return {

            success:true,

            data:
                memorySupervisor.evolve(),


            message:
                "Memory evolution completed"

        };


    }





    status(){


        return {


            supervisor:
                memorySupervisor.status(),



            consolidation:
                consolidationRuntime.status()


        };


    }


}





export const memoryIntelligenceAdapter =
    new MemoryIntelligenceAdapter();
    