export type ConstitutionRuleCategory =

    | "CORE"

    | "GOVERNANCE"

    | "SECURITY"

    | "RUNTIME";



export interface ConstitutionRuleRecord {


    ruleId:

        string;


    name:

        string;


    category:

        ConstitutionRuleCategory;


    active:

        boolean;


    priority:

        number;


}



export interface ConstitutionRuleIntelligenceMap {


    constitutionId:

        string;


    totalRules:

        number;


    activeRules:

        number;


    categories:

        Record<
            ConstitutionRuleCategory,
            number
        >;


    generatedAt:

        number;

}