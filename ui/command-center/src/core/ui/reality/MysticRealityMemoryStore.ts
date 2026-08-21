// src/core/ui/reality/MysticRealityMemoryStore.ts


import type {
    MysticRealityEvidenceContract
} from "./MysticRealityEvidenceContract";


import type {
    MysticRealityMemoryContract
} from "./MysticRealityMemoryContract";



export class MysticRealityMemoryStore {



    private memories:

        MysticRealityMemoryContract[] = [];





    store(

        evidence:

            MysticRealityEvidenceContract

    ){


        const memory:

            MysticRealityMemoryContract = {


                memoryId:

                    `memory-${Date.now()}`,



                evidence,



                storedAt:

                    Date.now()


            };



        this.memories.push(

            memory

        );



        return memory;


    }





    getAll(){


        return [

            ...this.memories

        ];


    }




    clear(){


        this.memories = [];


    }


}