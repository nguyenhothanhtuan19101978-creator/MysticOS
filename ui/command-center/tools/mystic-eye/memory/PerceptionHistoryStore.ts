/**
 * Mystic Eye Perception History Store
 *
 * MXA-EYE-008.A.1
 */


import {
 PerceptionHistory
}
from "./PerceptionHistory";



export class PerceptionHistoryStore {


    private history:
    PerceptionHistory[] = [];



    save(
        observation:any
    ){


        const record:
        PerceptionHistory = {


            source:
                "MYSTIC_EYE",


            timestamp:
                new Date().toISOString(),


            observation,



            authority:
                "PERCEPTION_ONLY"



        };



        this.history.push(record);


        return record;


    }



    getHistory(){


        return this.history;


    }


}
