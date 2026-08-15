export interface OperationalUpgradeVerificationContext {

    planId:string;

    baselineScore:number;

    observedScore:number;

    evidenceAvailable:boolean;

    confidence:number;

}
