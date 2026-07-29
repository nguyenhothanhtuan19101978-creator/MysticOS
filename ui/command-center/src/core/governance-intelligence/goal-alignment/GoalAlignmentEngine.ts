import type {

    FounderGoal

}

from "./FounderGoal";


import type {

    GoalAlignmentScore

}

from "./GoalAlignmentScore";





export class GoalAlignmentEngine {



    evaluate(


        goal:FounderGoal,


        targetId:string,


        alignment:number


    ):

    GoalAlignmentScore {



        return {


            goalId:

                goal.id,


            targetId,


            score:

                alignment,


            recommendation:


                alignment >= goal.importance

                ?

                "Aligned"

                :

                "Needs Review",


            timestamp:

                Date.now()



        };


    }



}





export const goalAlignmentEngine =

    new GoalAlignmentEngine();

