import type {

    ConstitutionRuleContract,

    ConstitutionRuleDecision

}
from "./ConstitutionRuleContract";



export class ConstitutionRuleEngine {



    private readonly rules:

        ConstitutionRuleContract[] = [];



    registerRule(

        rule:

            ConstitutionRuleContract

    ):

        void {



        this.rules.push(

            rule

        );

    }



    evaluate(

        action:

            string

    ):

        ConstitutionRuleDecision {



        for (

            const rule

            of this.rules

        ) {



            const decision =

                rule.evaluate(

                    action

                );



            if (

                decision === "DENY"

            ) {


                return "DENY";

            }

        }



        return "ALLOW";

    }



    getRules():

        ConstitutionRuleContract[] {



        return [

            ...this.rules

        ];

    }


}