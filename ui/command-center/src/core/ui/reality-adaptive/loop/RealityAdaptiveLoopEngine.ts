import {
FeedbackProcessor
}
from "./FeedbackProcessor";


import {
InterfaceAdjustmentPlanner
}
from "./InterfaceAdjustmentPlanner";


export class RealityAdaptiveLoopEngine {


feedback =
new FeedbackProcessor();


planner =
new InterfaceAdjustmentPlanner();



adapt(surface:string,issue:string){


const analysis =
this.feedback.process({

issue

});


const proposal =
this.planner.plan(
surface
);



return {


analysis,

proposal,


cycle:

"WAITING_ARCHITECT_APPROVAL"


};


}


}
