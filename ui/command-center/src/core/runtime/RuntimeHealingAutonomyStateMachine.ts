/**
 * MysticOS Runtime Healing Autonomy State Machine v1.0
 *
 * Role:
 * - Track healing lifecycle
 * - Preserve governance boundaries
 * - No execution authority
 * - No automatic transition bypass
 */



export type RuntimeHealingState =

    | "DETECTED"
    | "ANALYZING"
    | "RECOMMENDED"
    | "COUNCIL_REVIEW"
    | "GOVERNANCE_APPROVED"
    | "SIMULATED"
    | "COMPLETED"
    | "BLOCKED";







export interface RuntimeHealingStateSnapshot {


    state:
        RuntimeHealingState;


    timestamp:number;


}







const transitionMap:

Record<RuntimeHealingState, RuntimeHealingState[]> = {


    DETECTED:

        [

            "ANALYZING",

            "BLOCKED"

        ],



    ANALYZING:

        [

            "RECOMMENDED",

            "BLOCKED"

        ],



    RECOMMENDED:

        [

            "COUNCIL_REVIEW",

            "BLOCKED"

        ],



    COUNCIL_REVIEW:

        [

            "GOVERNANCE_APPROVED",

            "BLOCKED"

        ],



    GOVERNANCE_APPROVED:

        [

            "SIMULATED",

            "BLOCKED"

        ],



    SIMULATED:

        [

            "COMPLETED",

            "BLOCKED"

        ],



    COMPLETED:

        [],



    BLOCKED:

        []

};









export class RuntimeHealingAutonomyStateMachine {





    private current:

        RuntimeHealingState =

            "DETECTED";







    private history:

        RuntimeHealingStateSnapshot[] = [];







    constructor(){

        this.record();

    }







    getState():

    RuntimeHealingState {


        return this.current;


    }







    transition(

        next:

            RuntimeHealingState

    ):

    boolean {





        const allowed =

            transitionMap[this.current]

                .includes(next);





        if(!allowed){

            return false;

        }





        this.current = next;


        this.record();


        return true;

    }








    block():

    boolean {


        return this.transition(

            "BLOCKED"

        );


    }








    getHistory():

    RuntimeHealingStateSnapshot[] {


        return [

            ...this.history

        ];

    }







    private record(){

        this.history.push({

            state:

                this.current,


            timestamp:

                Date.now()

        });

    }



}







export const runtimeHealingAutonomyStateMachine =

    new RuntimeHealingAutonomyStateMachine();