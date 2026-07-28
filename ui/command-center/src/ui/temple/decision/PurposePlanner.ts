// src/ui/temple/decision/PurposePlanner.ts


import type {

    GoalState

} from "./GoalState";





export class PurposePlanner {



    createGoal(

        purpose:string

    ):GoalState {



        return {


            goal:

                purpose,


            status:

                "READY",


            progress:

                0


        };


    }


}