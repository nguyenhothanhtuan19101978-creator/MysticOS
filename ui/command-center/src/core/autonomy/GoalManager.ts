// src/core/autonomy/GoalManager.ts


import type {

    GoalModel

} from "./GoalModel";






/**
 * MysticOS Goal Manager
 *
 * Controls autonomous objectives.
 */
export class GoalManager {



    id =
        "goal-manager";



    private goals:

        Map<string, GoalModel>;







    constructor(){


        this.goals =

            new Map();


    }







    /**
     * Create new goal
     */
    create(

        goal:GoalModel

    ):

    GoalModel {


        this.goals.set(

            goal.id,

            goal

        );


        return goal;

    }







    /**
     * Get goal
     */
    get(

        id:string

    ):

    GoalModel | undefined {


        return this.goals.get(
            id
        );

    }







    /**
     * Update goal
     */
    update(

        id:string,

        changes:

        Partial<GoalModel>

    ):

    GoalModel | undefined {



        const goal =

            this.goals.get(
                id
            );




        if(!goal){

            return undefined;

        }





        const updated = {


            ...goal,


            ...changes,


            updatedAt:

                Date.now()


        };





        this.goals.set(

            id,

            updated

        );





        return updated;


    }







    /**
     * Complete goal
     */
    complete(

        id:string

    ):

    GoalModel | undefined {


        return this.update(

            id,

            {

                status:

                    "COMPLETED",


                progress:

                    100


            }

        );


    }







    /**
     * List goals
     */
    all():

    GoalModel[] {


        return Array.from(

            this.goals.values()

        );

    }







    count():

    number {


        return this.goals.size;

    }







    clear():

    void {


        this.goals.clear();

    }



}