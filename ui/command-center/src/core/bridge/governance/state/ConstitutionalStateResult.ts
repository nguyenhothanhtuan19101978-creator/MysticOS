/**
 * MCK-BRIDGE-002.3.1
 * Constitutional State Result
 */


export type ConstitutionalValidationStatus =
    | "APPROVED"
    | "REJECTED"
    | "REVIEW";


export interface ConstitutionalStateResult {


    stateId:
        string;


    status:
        ConstitutionalValidationStatus;


    reason:
        string;


    timestamp:
        string;

}