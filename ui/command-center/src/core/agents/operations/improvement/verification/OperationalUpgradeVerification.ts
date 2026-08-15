export interface OperationalUpgradeVerification {

    verificationId:string;

    planId:string;

    status:
        | "PENDING"
        | "IMPROVED"
        | "UNCHANGED"
        | "REGRESSED"
        | "INCONCLUSIVE";

    baselineScore:number;

    observedScore:number;

    improvementDelta:number;

    confidence:number;

}
