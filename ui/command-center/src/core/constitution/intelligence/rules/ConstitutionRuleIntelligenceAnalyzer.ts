import type {

    ConstitutionRuleRecord,

    ConstitutionRuleIntelligenceMap

} from "./ConstitutionRuleIntelligenceContract";



export class ConstitutionRuleIntelligenceAnalyzer {



    analyze(

        constitutionId:

            string,

        rules:

            ConstitutionRuleRecord[]

    ):

        ConstitutionRuleIntelligenceMap {



        const categories = {


            CORE:

                0,


            GOVERNANCE:

                0,


            SECURITY:

                0,


            RUNTIME:

                0

        };





        for(

            const rule

            of rules

        ){


            categories[

                rule.category

            ]++;

        }





        return {


            constitutionId,


            totalRules:

                rules.length,


            activeRules:

                rules.filter(

                    rule =>

                        rule.active

                ).length,


            categories,


            generatedAt:

                Date.now()

        };

    }

}