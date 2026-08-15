export type MysticOSArchitectVerificationStatus =
    | "VERIFIED"
    | "PARTIAL"
    | "FAILED";

export interface MysticOSArchitectRealityObservation {

    observationId:string;

    stepId:string;

    expected:string;

    actual:string;

    matched:boolean;

    observedAt:number;

}

export interface MysticOSArchitectVerificationResult {

    planId:string;

    status:
        MysticOSArchitectVerificationStatus;

    verifiedSteps:string[];

    failedSteps:string[];

    observations:
        MysticOSArchitectRealityObservation[];

    realityAlignment:number;

    learningEligible:boolean;

    verifiedAt:number;

}
