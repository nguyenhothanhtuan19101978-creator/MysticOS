import type {
    ArchitectureDecision
} from "../decision-memory/ArchitectureDecision";


import {
    constitutionRegistry
} from "./ConstitutionRegistry";




export interface ConstitutionValidationResult {


    valid:boolean;


    violations:string[];


}




export class ConstitutionValidator {



    validate(

        decision:ArchitectureDecision

    ):

    ConstitutionValidationResult {



        const rules =

            constitutionRegistry

                .getAll();



        const violations:string[] = [];



        const decisionContent =

            JSON.stringify(

                decision

            )

            .toLowerCase();





        rules.forEach(

            rule => {



                if(

                    rule.type === "MANDATORY"

                    &&

                    decisionContent.includes(

                        "ignore"

                    )

                ){

                    violations.push(

                        rule.statement

                    );

                }



            }

        );





        return {


            valid:

                violations.length === 0,



            violations



        };


    }



}





export const constitutionValidator =

    new ConstitutionValidator();

