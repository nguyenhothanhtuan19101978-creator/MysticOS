import type {
    Service
} from "./ServiceRegistry";


import type {
    MemoryIntelligencePort
} from "./contracts/MemoryIntelligencePort";



import {
    memoryIntelligenceAdapter
} from "./adapters/MemoryIntelligenceAdapter";





export class MemoryRuntimeService
implements Service {



    name =
        "memory-runtime";




    private intelligence:
    MemoryIntelligencePort;



    constructor(
        intelligence:
        MemoryIntelligencePort =
            memoryIntelligenceAdapter
    ){

        this.intelligence =
            intelligence;

    }





    async start():
    Promise<void>{


        console.log(
            "🧠 Starting Memory Runtime..."
        );



        await this.intelligence.start();



        console.log(
            "🧠 Memory Runtime ONLINE"
        );


    }






    async stop():
    Promise<void>{


        await this.intelligence.stop();



        console.log(
            "🧠 Memory Runtime STOPPED"
        );


    }







    status(){


        return this.intelligence.status();


    }


}





export const memoryRuntimeService =
    new MemoryRuntimeService();
