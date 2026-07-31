// src/core/runtime/RuntimeAgentExecutionLoop.ts


import {
    runtimeDecisionAgent
} from "./RuntimeDecisionAgent";


import type {
    RuntimeDecision
} from "./RuntimeDecisionAgent";


import {
    runtimeLearningMemory
} from "./RuntimeLearningMemory";







/**
 * Execution cycle state
 */
export type ExecutionCycleState =

    | "IDLE"

    | "OBSERVING"

    | "DECIDING"

    | "EXECUTING"

    | "EVALUATING"

    | "LEARNING"

    | "COMPLETED"

    | "FAILED";







/**
 * Execution result
 */
export interface RuntimeExecutionResult {


    id:string;


    runtimeId:string;


    action:string;


    success:boolean;


    duration:number;


    state:
        ExecutionCycleState;


    timestamp:number;


}







/**
 * Execution cycle report
 */
export interface RuntimeCycleReport {


    cycle:number;


    state:
        ExecutionCycleState;


    decisions:
        RuntimeDecision[];


    results:
        RuntimeExecutionResult[];


    startedAt:number;


    completedAt:number;


}







/**
 * Runtime Agent Execution Loop
 *
 * MCK-002.3.4
 *
 * Autonomous operation engine.
 */
export class RuntimeAgentExecutionLoop {



    private cycle = 0;



    private state:
        ExecutionCycleState =
        "IDLE";



    private results:
        RuntimeExecutionResult[] =
        [];



    private history:
        RuntimeCycleReport[] =
        [];







    private readonly decisionAgent =
        runtimeDecisionAgent;







    /**
     * Execute one autonomous cycle
     */
    async executeCycle():

    Promise<RuntimeCycleReport> {



        const startedAt =
            Date.now();



        this.cycle++;




        try {



            this.state =
                "OBSERVING";



            const decisions =
                this.observe();




            this.state =
                "DECIDING";



            const selected =
                this.decide(
                    decisions
                );




            this.state =
                "EXECUTING";



            const executionResults =
                await this.execute(
                    selected
                );




            this.state =
                "EVALUATING";



            this.evaluate(
                executionResults
            );




            this.state =
                "LEARNING";



            this.learn(
                executionResults
            );




            this.state =
                "COMPLETED";




            const report:
            RuntimeCycleReport = {


                cycle:
                    this.cycle,


                state:
                    this.state,


                decisions,


                results:
                    executionResults,


                startedAt,


                completedAt:
                    Date.now()


            };



            this.history.push(
                report
            );



            return report;



        }
        catch(error){


            this.state =
                "FAILED";


            throw error;

        }


    }







    /**
     * Observe runtime intelligence
     */
    private observe():
    RuntimeDecision[] {


        return this.decisionAgent
            .decide();


    }







    /**
     * Decision filtering
     */
    private decide(

        decisions:
        RuntimeDecision[]

    ):
    RuntimeDecision[] {



        return decisions.filter(

            decision =>
            decision.confidence
            >=
            0.5

        );


    }







    /**
     * Execute runtime actions
     */
    private async execute(

        decisions:
        RuntimeDecision[]

    ):
    Promise<RuntimeExecutionResult[]> {



        const results:
        RuntimeExecutionResult[] =
        [];



        for(
            const decision
            of decisions
        ){



            const start =
                Date.now();



            /*
             * Execution Adapter
             *
             * Future:
             * RuntimeCommandBus
             */


            const success =
                true;



            results.push({


                id:
                    crypto.randomUUID(),



                runtimeId:
                    decision.runtimeId,



                action:
                    decision.action,



                success,



                duration:
                    Date.now()
                    -
                    start,



                state:
                    "COMPLETED",



                timestamp:
                    Date.now()


            });



        }



        return results;


    }







    /**
     * Evaluate execution result
     */
    private evaluate(

        results:
        RuntimeExecutionResult[]

    ):void {



        this.results.push(
            ...results
        );


    }







    /**
     * Learning feedback
     */
    private learn(

        results:
        RuntimeExecutionResult[]

    ):void {



        for(
            const result
            of results
        ){



            runtimeLearningMemory.add(


                result.runtimeId,



                result.success
                ?
                "BEHAVIOR"
                :
                "FAILURE",



                `Execution ${result.action}`,



                {


                    action:
                        result.action,


                    success:
                        result.success,


                    duration:
                        result.duration,


                    executionState:
                        result.state


                }


            );


        }


    }







    /**
     * Run multiple cycles
     */
    async run(

        cycles:number = 1

    ):
    Promise<RuntimeCycleReport[]> {



        const reports:
        RuntimeCycleReport[] =
        [];



        for(
            let i = 0;
            i < cycles;
            i++
        ){


            reports.push(

                await this.executeCycle()

            );


        }



        return reports;


    }







    /**
     * Current status
     */
    status(){


        return {


            cycle:
                this.cycle,


            state:
                this.state,


            executions:
                this.results.length,


            history:
                this.history.length


        };


    }







    /**
     * History
     */
    getHistory():
    RuntimeCycleReport[] {


        return [

            ...this.history

        ];

    }


}







export const runtimeAgentExecutionLoop =
    new RuntimeAgentExecutionLoop();
