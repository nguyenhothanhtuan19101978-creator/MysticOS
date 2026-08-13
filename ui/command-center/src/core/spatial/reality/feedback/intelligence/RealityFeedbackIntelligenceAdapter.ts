import type {
RealityFeedbackState
}
from "../RealityFeedbackState";


export interface RealityFeedbackIntelligenceState {


presenceId:string;


level:
"low"
|"medium"
|"high";


confidence:number;

}



export class RealityFeedbackIntelligenceAdapter {


static adapt(
state:RealityFeedbackState
)
:RealityFeedbackIntelligenceState{


return {

presenceId:
state.presenceId,


level:
state.confidence > 0.7
?"high"
:
state.confidence > 0.3
?"medium"
:
"low",


confidence:
state.confidence

};


}

}
