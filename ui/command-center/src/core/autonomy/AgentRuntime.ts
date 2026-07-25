// src/core/autonomy/AgentRuntime.ts


import type {

    PlanModel

} from "./PlanningEngine";







/**
 * Agent Status
 */
export type AgentStatus =

    | "IDLE"
    | "PLANNING"
    | "EXECUTING"
    | "COMPLETED"
    | "FAILED";







/**
 * MysticOS Agent Runtime
 *
 * Represents an autonomous actor.
 */
export class AgentRuntime {



    id:string;



    status:

        AgentStatus;



    private currentPlan:

        PlanModel | null;







    constructor(){


        this.id =

            crypto.randomUUID();



        this.status =

            "IDLE";



        this.currentPlan =

            null;


    }







    /**
     * Assign plan
     */
    assignPlan(

        plan:PlanModel

    ):


    void {


        this.currentPlan =

            plan;



        this.status =

            "PLANNING";


    }







    /**
     * Execute current plan
     */
    execute():

    boolean {



        if(
            !this.currentPlan
        ){

            this.status =

                "FAILED";


            return false;

        }






        this.status =

            "EXECUTING";






        for(

            const step

            of

            this.currentPlan.steps

        ){

            step.completed = true;

        }






        this.status =

            "COMPLETED";






        return true;


    }







    getPlan():

    PlanModel | null {


        return this.currentPlan;


    }




}