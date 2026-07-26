/**
 * Agent Action Risk Assessment
 */


import type {
    RiskLevel
}
from "./SafetyPolicy";





export interface SafetyAssessment {


    action:string;


    risk:RiskLevel;


    approved:boolean;


    reason:string;


}