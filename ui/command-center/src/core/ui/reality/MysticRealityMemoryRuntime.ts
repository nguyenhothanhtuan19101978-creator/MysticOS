// src/core/ui/reality/MysticRealityMemoryRuntime.ts


import {
    MysticRealityEvidenceStream
} from "./MysticRealityEvidenceStream";


import {
    MysticRealityMemoryStore
} from "./MysticRealityMemoryStore";



export class MysticRealityMemoryRuntime {



    private readonly stream:
        MysticRealityEvidenceStream;



    private readonly store:
        MysticRealityMemoryStore;



    private unsubscribe:
        (() => void) | null = null;




    constructor(

        stream:
            MysticRealityEvidenceStream,


        store:
            MysticRealityMemoryStore

    ){

        this.stream = stream;

        this.store = store;

    }





    activate(){


        this.unsubscribe =

            this.stream.subscribe(

                evidence => {


                    this.store.store(

                        evidence

                    );


                }

            );


    }





    deactivate(){


        if(this.unsubscribe){

            this.unsubscribe();

            this.unsubscribe = null;

        }


    }


}