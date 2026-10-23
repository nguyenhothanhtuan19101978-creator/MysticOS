import {

    ConstitutionRuleIntelligenceAnalyzer

} from "../ConstitutionRuleIntelligenceAnalyzer";



export class ConstitutionRuleIntelligenceTest {



    run(){


        const analyzer =

            new ConstitutionRuleIntelligenceAnalyzer();



        const result =

            analyzer.analyze(

                "CONSTITUTION-V1",

                [

                    {

                        ruleId:

                            "RULE-001",


                        name:

                            "Founder Sovereignty",


                        category:

                            "CORE",


                        active:

                            true,


                        priority:

                            1

                    },

                    {

                        ruleId:

                            "RULE-002",


                        name:

                            "Governance Boundary",


                        category:

                            "GOVERNANCE",


                        active:

                            true,


                        priority:

                            2

                    }

                ]

            );





        return {


            success:

                result.totalRules === 2,


            coreRules:

                result.categories.CORE

        };

    }

}