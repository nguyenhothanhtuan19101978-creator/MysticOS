export type MysticOSArchitectValidationSeverity =
    | "INFO"
    | "WARNING"
    | "CRITICAL";

export interface MysticOSArchitectPlanValidationFinding {

    findingId:string;

    severity:
        MysticOSArchitectValidationSeverity;

    rule:string;

    message:string;

    passed:boolean;

}

export interface MysticOSArchitectPlanValidationResult {

    planId:string;

    valid:boolean;

    governanceEligible:boolean;

    findings:
        MysticOSArchitectPlanValidationFinding[];

    riskScore:number;

}
