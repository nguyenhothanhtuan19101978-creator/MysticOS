export interface OperationalOptimizationScenario {


id:string;


sourceFeedbackId:string;


routeId:string;


objective:string;


currentState:string;


targetState:string;


status:
| "CREATED"
| "EVALUATING"
| "READY";


}
