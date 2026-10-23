import type {
RealityFeedbackSignal
}
from "../RealityFeedbackSignal";


import type {
RealityFeedbackState
}
from "../RealityFeedbackState";


export class RealityFeedbackRuntimeEngine {


process(
signal:RealityFeedbackSignal
):RealityFeedbackState{


return {

presenceId:
signal.presenceId,


status:
signal.signal,


confidence:
signal.confidence,


active:true

};


}

}
