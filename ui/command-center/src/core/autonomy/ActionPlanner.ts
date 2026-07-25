// src/core/autonomy/ActionPlanner.ts



import type {

    Decision

}

from "./DecisionEngine";





export interface PlannedAction {


    type:string;


    payload?:unknown;


}





export class ActionPlanner {



    plan(

        decision:Decision

    ):PlannedAction {



        return {


            type:

            decision.action,



            payload:{


                confidence:

                decision.confidence


            }



        };


    }



}





export const actionPlanner =

new ActionPlanner();