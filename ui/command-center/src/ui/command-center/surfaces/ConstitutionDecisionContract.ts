/**
 * MysticOS Constitution Decision Contract
 *
 * MCK-UI-REALITY-009.6
 *
 * Visualization boundary only.
 */


export type ConstitutionDecisionStatus =

    | "ALLOWED"

    | "DENIED"

    | "UNKNOWN";




export interface ConstitutionDecisionView {


    id:
        string;



    operation:
        string;



    status:
        ConstitutionDecisionStatus;



    reason:
        string;



    evidenceRequired:
        boolean;



    createdAt:
        number;


}