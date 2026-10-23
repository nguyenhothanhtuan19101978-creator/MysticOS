/**
 * MysticOS Memory Supervisor Bridge
 *
 * Runtime facade.
 *
 * MCK-A1.2.3
 */


import type {
    MemoryIntelligencePort
} from "./contracts/MemoryIntelligencePort";


import {
    memoryIntelligenceAdapter
} from "./adapters/MemoryIntelligenceAdapter";






export class MemorySupervisorBridge {



    private active =
        false;



    private readonly memory:
    MemoryIntelligencePort;





    constructor(
        memory:
        MemoryIntelligencePort =
            memoryIntelligenceAdapter
    ){

        this.memory =
            memory;

    }







    async start():
    Promise<void>{


        if(this.active){

            return;

        }



        await this.memory.start();



        this.active =
            true;



        console.log(
            "ðŸ§  Memory Supervisor Online..."
        );


    }






    inspect(){


        return this.memory.inspect();


    }






    evolve(){


        return this.memory.evolve();


    }






    status(){


        return {


            active:
                this.active,


            memory:
                this.memory.status()


        };


    }







    async stop():
    Promise<void>{


        await this.memory.stop();



        this.active =
            false;


    }


}





export const memorySupervisorBridge =
    new MemorySupervisorBridge();

