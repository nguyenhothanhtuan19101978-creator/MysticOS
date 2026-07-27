// src/core/operations/ActivityTracker.ts


export interface ActivityRecord {


    id:string;


    type:

        | "command"

        | "runtime"

        | "security"

        | "system";


    message:string;


    source:string;


    timestamp:number;


}




class ActivityTrackerService {



    private activities:

    ActivityRecord[] = [];





    add(

        activity:ActivityRecord

    ){


        this.activities.push(

            activity

        );


    }





    getRecent(

        limit:number = 20

    ){


        return this.activities

            .slice(-limit)

            .reverse();


    }





    clear(){


        this.activities = [];


    }





    count(){


        return this.activities.length;


    }



}




export const activityTracker =

new ActivityTrackerService();