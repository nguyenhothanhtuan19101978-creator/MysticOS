import type {
    GovernanceRuntimeState
} from "./GovernanceRuntimeState";


export class GovernanceRuntimeContext {


    private state:
        GovernanceRuntimeState;



    constructor(){

        this.state = {

            initialized:false,

            decisionCount:0,

            initializedAt:0

        };

    }



    activate(
        decisionCount:number
    ):void {


        this.state = {

            initialized:true,

            decisionCount,

            initializedAt:
                Date.now()

        };

    }



    getState():
        GovernanceRuntimeState {

        return this.state;

    }


}



export const governanceRuntimeContext =
    new GovernanceRuntimeContext();
