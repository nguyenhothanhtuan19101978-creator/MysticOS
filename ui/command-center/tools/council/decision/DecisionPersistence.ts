/**
 * MysticOS Decision Persistence
 *
 * MXA-AUTO-002.B.4
 */


import {
    DecisionStore
}
from "./storage/DecisionStore";



export class DecisionPersistence {



    persist(
        decision: unknown
    ){


        return new DecisionStore()
            .save({

                ...decision,


                recordedAt:
                    new Date()
                        .toISOString()

            });


    }


}
