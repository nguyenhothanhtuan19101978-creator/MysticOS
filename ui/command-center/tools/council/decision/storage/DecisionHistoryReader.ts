/**
 * MysticOS Decision History Reader
 *
 * MXA-AUTO-002.B.4
 */


import {
    DecisionStore
}
from "./DecisionStore";



export class DecisionHistoryReader {



    read(){


        return {


            source:
                "FOUNDER_DECISION_HISTORY",


            records:
                new DecisionStore()
                    .list()


        };


    }


}
