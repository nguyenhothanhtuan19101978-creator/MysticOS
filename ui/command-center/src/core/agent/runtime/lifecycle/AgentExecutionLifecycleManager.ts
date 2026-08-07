import type {

    AgentExecutionLifecycleContract,

    AgentExecutionLifecycleState,

    AgentExecutionLifecycleTransitionRequest,

    AgentExecutionLifecycleTransitionResult

} from "./AgentExecutionLifecycleContract";



export class AgentExecutionLifecycleManager

    implements AgentExecutionLifecycleContract {



    private state:

        AgentExecutionLifecycleState = "CREATED";



    transition(

        request:
            AgentExecutionLifecycleTransitionRequest

    ): AgentExecutionLifecycleTransitionResult {



        const valid =
            this.validateTransition(
                this.state,
                request.to
            );



        if (!valid) {


            return {


                success: false,


                runtimeId:
                    request.runtimeId,


                previousState:
                    this.state,


                currentState:
                    this.state,


                reason:
                    `Invalid transition ${this.state} -> ${request.to}`,


                timestamp:
                    Date.now()
            };
        }



        const previousState =
            this.state;



        this.state =
            request.to;



        return {


            success: true,


            runtimeId:
                request.runtimeId,


            previousState,


            currentState:
                this.state,


            reason:
                "Lifecycle transition accepted",


            timestamp:
                Date.now()
        };
    }



    getState():

        AgentExecutionLifecycleState {


        return this.state;
    }




    private validateTransition(

        from:
            AgentExecutionLifecycleState,


        to:
            AgentExecutionLifecycleState

    ): boolean {



        const transitions:

            Record<
                AgentExecutionLifecycleState,
                AgentExecutionLifecycleState[]
            > = {



                CREATED: [

                    "PLANNING"

                ],



                PLANNING: [

                    "READY",

                    "FAILED"

                ],



                READY: [

                    "EXECUTING",

                    "FAILED"

                ],



                EXECUTING: [

                    "COMPLETED",

                    "FAILED"

                ],



                COMPLETED: [

                    "LEARNED"

                ],



                FAILED: [

                    "PLANNING"

                ],



                LEARNED: []

            };



        return transitions[from]
            .includes(to);
    }
}