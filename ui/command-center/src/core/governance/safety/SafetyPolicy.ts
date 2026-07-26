/**
 * MysticOS Autonomous Safety Policy
 *
 * MCK-003.GOV.SEC.6.2
 */


export type RiskLevel =


    | "LOW"

    | "MEDIUM"

    | "HIGH"

    | "CRITICAL";





export interface SafetyPolicy {


    maxRiskAllowed:RiskLevel;


    requireApproval:boolean;


    enableSandbox:boolean;


}