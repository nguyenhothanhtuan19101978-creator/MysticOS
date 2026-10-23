export type ConstitutionAuthoritySource =

    "FOUNDER";



export type ConstitutionDecision =

    "ALLOW" |

    "DENY";



export interface ConstitutionKernelContract {


    /**
     * Constitution identity
     */
    id:

        string;



    /**
     * Source of constitutional authority
     */
    authoritySource:

        ConstitutionAuthoritySource;



    /**
     * Constitution version
     */
    version:

        string;



    /**
     * Evaluate a requested action
     */
    evaluate(

        action:

            string

    ):

        ConstitutionDecision;



    /**
     * Verify kernel availability
     */
    isActive():

        boolean;

}