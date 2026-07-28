import type {
    Service
} from "./ServiceRegistry";


import {
    memorySupervisor
} from "../ai/memory/supervisor";


import {
    consolidationRuntime
} from "../ai/memory/consolidation";



export class MemoryRuntimeService
implements Service {


    name =
        "memory-runtime";




    async start():
    Promise<void>{


        console.log(
            "🧠 Starting Memory Runtime..."
        );



        memorySupervisor.start();



        consolidationRuntime.start();



        console.log(
            "🧠 Memory Runtime ONLINE"
        );


    }





    async stop():
    Promise<void>{


        consolidationRuntime.stop();



        console.log(
            "🧠 Memory Runtime STOPPED"
        );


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




export const memoryRuntimeService =
    new MemoryRuntimeService();