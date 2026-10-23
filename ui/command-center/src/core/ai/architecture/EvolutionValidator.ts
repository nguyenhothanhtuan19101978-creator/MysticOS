/**
 * MysticOS Architecture Intelligence
 *
 * Evolution Validator
 *
 * Validates evolution execution results.
 *
 * MCK-019.C.6.6.9
 */



import type {
    EvolutionExecutionPlan
} from "./EvolutionExecutionPlan";





export interface EvolutionValidationResult {


    success:boolean;



    issues:string[];



}







export class EvolutionValidator {





    static validate(

        plan:EvolutionExecutionPlan

    ):
    EvolutionValidationResult {



        const issues:string[] = [];





        if(
            plan.steps.length === 0
        ){

            issues.push(
                "Execution plan has no steps."
            );

        }




        if(
            plan.risk === "HIGH"
        ){

            issues.push(
                "High risk evolution requires additional approval."
            );

        }





        return {


            success:
                issues.length === 0,



            issues


        };


    }



}