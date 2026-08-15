import type { OperationalOptimizationScenario }
from "./OperationalOptimizationScenario";


export class OperationalScenarioEngine {



create(

feedbackId:string,

routeId:string

):OperationalOptimizationScenario {


return {


id:
"scenario-"+feedbackId,


sourceFeedbackId:
feedbackId,


routeId,


objective:
"Operational improvement",


currentState:
"Observed operational state",


targetState:
"Optimized operational state",


status:
"CREATED"


};


}



}
