import type {
 OperationalOptimizationScenario
}
from "../contracts/OperationalOptimizationScenarioContract";



export class OperationalOptimizationScenarioEngine {



 simulate(
    input:
    {
        routeId:string;

        currentValue:string;

        proposedValue:string;

    }
 )
 :
 OperationalOptimizationScenario
 {


    const changed =
    input.currentValue !== input.proposedValue;



    return {


        scenarioId:
        `${input.routeId}-SCENARIO-001`,


        routeId:
        input.routeId,


        scenarioType:
        "SCHEDULE_SHIFT",


        currentValue:
        input.currentValue,


        proposedValue:
        input.proposedValue,


        riskScore:
        changed
        ?
        0.2
        :
        0


    };


 }



}

