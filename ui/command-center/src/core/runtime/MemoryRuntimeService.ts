import type {
    Service
} from "./ServiceRegistry";


import {
    memorySupervisor
} from "../ai/memory/supervisor";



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



        console.log(
            "🧠 Memory Runtime ONLINE"
        );

    }




    async stop():
    Promise<void>{


        console.log(
            "🧠 Memory Runtime STOPPED"
        );

    }




    status(){


        return memorySupervisor.status();


    }


}



export const memoryRuntimeService =
    new MemoryRuntimeService();