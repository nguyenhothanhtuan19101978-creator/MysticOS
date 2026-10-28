// src/ui/temple/strategy/MissionPlanner.ts


import type {

    StrategicGoal

} from "./StrategicGoal";





export class MissionPlanner {



    createMission(

        goal:string

    ):StrategicGoal {



        return {


            goal,


            horizon:

                "LONG_TERM",


            status:

                "PLANNED"


        };


    }


}