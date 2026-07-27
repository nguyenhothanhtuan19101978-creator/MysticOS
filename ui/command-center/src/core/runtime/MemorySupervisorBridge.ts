// src/core/runtime/MemorySupervisorBridge.ts


import {
    memorySupervisor
} from "../ai/memory";





export class MemorySupervisorBridge {



    private active:boolean =
        false;





    /**
     * Activate Memory Supervisor
     */
    start():void {



        if(this.active){

            return;

        }



        memorySupervisor
            .start();



        this.active =
            true;



        console.log(
            "🧠 Memory Supervisor Online..."
        );


    }







    /**
     * Inspect memory health
     */
    inspect(){


        return memorySupervisor
            .inspect();


    }







    /**
     * Trigger learning evolution cycle
     */
    evolve(){


        return memorySupervisor
            .evolve();


    }







    /**
     * Runtime memory diagnostics
     */
    status(){


        return {


            active:
                this.active,



            memory:
                memorySupervisor
                .status()



        };


    }







    /**
     * Shutdown bridge
     */
    stop():void{


        this.active =
            false;


    }




}





export const memorySupervisorBridge =
    new MemorySupervisorBridge();