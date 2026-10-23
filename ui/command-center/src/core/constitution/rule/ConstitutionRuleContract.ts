export type ConstitutionRuleCategory =

    "AUTHORITY" |

    "BOUNDARY" |

    "GOVERNANCE" |

    "SECURITY";



export type ConstitutionRuleDecision =

    "ALLOW" |

    "DENY";



export interface ConstitutionRuleContract {


    /**
     * Unique rule identity
     */
    ruleId:

        string;



    /**
     * Rule classification
     */
    category:

        ConstitutionRuleCategory;



    /**
     * Human readable rule description
     */
    description:

        string;



    /**
     * Evaluate action against rule
     */
    evaluate(

        action:

            string

    ):

        ConstitutionRuleDecision;

}