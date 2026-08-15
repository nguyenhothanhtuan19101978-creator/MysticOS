export interface MysticOSArchitectRealityObservation {

    observationId:string;

    executionId:string;

    capabilityId:string;

    metric:string;

    baselineValue:number;

    observedValue:number;

    expectedValue:number;

    direction:
        "HIGHER_IS_BETTER"
        | "LOWER_IS_BETTER";

    evidenceId:string;

    confidence:number;

    createdAt:number;

    sealed:boolean;

}
