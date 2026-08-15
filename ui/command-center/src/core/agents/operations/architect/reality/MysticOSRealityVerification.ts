export type MysticOSRealityVerdict =
    | "CONFIRMED"
    | "PARTIALLY_CONFIRMED"
    | "FAILED"
    | "INCONCLUSIVE";

export type MysticOSRealitySignal =
    | "POSITIVE"
    | "NEUTRAL"
    | "NEGATIVE"
    | "UNKNOWN";

export interface MysticOSExpectedOutcome {

    outcomeId:string;

    description:string;

    expectedValue:number;

    tolerance:number;

    unit:string;

}

export interface MysticOSRealityObservation {

    observationId:string;

    decisionId:string;

    outcomeId:string;

    observedValue:number;

    observedAt:number;

    sourceId:string;

    signal:MysticOSRealitySignal;

    confidence:number;

    sealed:boolean;

}

export interface MysticOSRealityVerification {

    verificationId:string;

    decisionId:string;

    outcomeId:string;

    expectedValue:number;

    actualValue:number;

    deviation:number;

    deviationPercent:number;

    tolerance:number;

    verdict:MysticOSRealityVerdict;

    confidence:number;

    observationIds:string[];

    createdAt:number;

    sealed:boolean;

}
