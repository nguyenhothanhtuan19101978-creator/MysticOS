export type MysticOSArchitectVerificationStatus =
    | "PASS"
    | "FAIL"
    | "INCONCLUSIVE";

export interface MysticOSArchitectEvolutionVerification {

    verificationId:string;

    executionId:string;

    capabilityId:string;

    status:MysticOSArchitectVerificationStatus;

    baselineScore:number;

    observedScore:number;

    improvement:number;

    regressionDetected:boolean;

    evidenceCount:number;

    confidence:number;

    reason:string;

    createdAt:number;

    sealed:boolean;

}
