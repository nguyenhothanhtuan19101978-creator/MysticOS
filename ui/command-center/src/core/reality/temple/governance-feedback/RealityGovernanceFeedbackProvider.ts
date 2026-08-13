import type {
    RealityGovernanceFeedbackState
} from "./RealityGovernanceFeedbackState";


export class RealityGovernanceFeedbackProvider {


    private readonly state:
        RealityGovernanceFeedbackState;


    constructor(
        state:RealityGovernanceFeedbackState
    ){

        this.state = state;

    }


    provide():
        RealityGovernanceFeedbackState {

        return this.state;

    }

}
