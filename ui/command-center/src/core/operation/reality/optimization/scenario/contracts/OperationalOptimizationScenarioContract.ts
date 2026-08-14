export interface OperationalOptimizationScenario {


    scenarioId:string;


    routeId:string;


    scenarioType:string;


    currentValue:string;


    proposedValue:string;


    riskScore:number;


}


export type OperationalScenarioType =

    | "SCHEDULE_SHIFT"

    | "DRIVER_CHANGE_SIMULATION"

    | "ROUTE_TIME_ADJUSTMENT"

    | "CAPACITY_ADJUSTMENT";
