// src/core/ui/reality/MysticRealityTimelineReplay.ts


import {
    MysticRealityMemoryStore
} from "./MysticRealityMemoryStore";


import type {
    MysticRealityTimelineContract
} from "./MysticRealityTimelineContract";



export class MysticRealityTimelineReplay {



    private readonly store:

        MysticRealityMemoryStore;




    constructor(

        store:

            MysticRealityMemoryStore

    ){

        this.store = store;

    }




    replay(

        realityId:

            string

    ):

        MysticRealityTimelineContract {



        const events =

            this.store

                .getAll()

                .filter(

                    memory =>

                        memory.evidence.realityId === realityId

                );



        return {


            realityId,


            events,



            generatedAt:

                Date.now()


        };


    }


}