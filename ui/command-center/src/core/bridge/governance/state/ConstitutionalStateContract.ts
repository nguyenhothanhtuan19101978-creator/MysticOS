/**
 * MCK-BRIDGE-002.3.1
 * Constitutional State Contract
 */

export interface ConstitutionalStateContract {


    stateId:
        string;


    sourceWorld:
        string;


    constitutionVersion:
        string;


    ruleSet:
        string[];


    approved:
        boolean;


    timestamp:
        string;


    evidenceId?:
        string;

}