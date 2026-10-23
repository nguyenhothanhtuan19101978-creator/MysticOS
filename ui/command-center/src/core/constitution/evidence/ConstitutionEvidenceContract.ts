export type ConstitutionEvidenceDecision =

    "ALLOW" |

    "DENY";



export interface ConstitutionEvidenceContract {


    evidenceId:

        string;



    action:

        string;



    decision:

        ConstitutionEvidenceDecision;



    reason:

        string;



    timestamp:

        number;



    source:

        "CONSTITUTION_KERNEL";

}