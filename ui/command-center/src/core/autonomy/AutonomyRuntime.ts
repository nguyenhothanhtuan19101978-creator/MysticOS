// src/core/autonomy/AutonomyRuntime.ts


import {

    GoalManager

} from "./GoalManager";



import {

    PlanningEngine

} from "./PlanningEngine";



import {

    AgentRuntime

} from "./AgentRuntime";



import type {

    GoalModel

} from "./GoalModel";







/**
 * MysticOS Autonomous Runtime
 *
 * Controls autonomous lifecycle.
 */
export class AutonomyRuntime {



    id =

        "autonomy-runtime";



    private goalManager:

        GoalManager;



    private planner:

        PlanningEngine;



    private agent:

        AgentRuntime;



    private running:

        boolean = false;







    constructor(){


        this.goalManager =

            new GoalManager();



        this.planner =

            new PlanningEngine();



        this.agent =

            new AgentRuntime();


    }







    async initialize():

    Promise<void>{


        console.log(
            "[AutonomyRuntime] initialized"
        );


    }







    async start():

    Promise<void>{


        this.running = true;


        console.log(
            "[AutonomyRuntime] ONLINE"
        );


    }







    async stop():

    Promise<void>{


        this.running = false;


        console.log(
            "[AutonomyRuntime] STOPPED"
        );


    }







    createGoal(

        goal:GoalModel

    ):


    GoalModel {



        return this.goalManager.create(
            goal
        );


    }







    executeGoal(

        goalId:string

    ):


    boolean {



        if(!this.running){

            throw new Error(
                "AutonomyRuntime is offline"
            );

        }





        const goal =

            this.goalManager.get(
                goalId
            );





        if(!goal){

            return false;

        }






        const plan =

            this.planner.createPlan(
                goal
            );






        this.agent.assignPlan(
            plan
        );






        return this.agent.execute();


    }







    getStatus(){

        return {


            running:

                this.running,


            agent:

                this.agent.status,


            goals:

                this.goalManager.count()


        };


    }



}