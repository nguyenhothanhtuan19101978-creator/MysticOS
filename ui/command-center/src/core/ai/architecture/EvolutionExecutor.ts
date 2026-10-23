/**
 * MysticOS Architecture Intelligence
 *
 * Evolution Executor
 *
 * Controlled evolution execution service.
 *
 * MCK-019.C.6.6.9
 */



import type {
    EvolutionExecutionPlan
} from "./EvolutionExecutionPlan";


import {
    EvolutionValidator
} from "./EvolutionValidator";


import {
    EvolutionRollback
} from "./EvolutionRollback";






export class EvolutionExecutor {





    constructor(){}





    execute(

        plan:EvolutionExecutionPlan

    ){



        const validation =
            EvolutionValidator.validate(
                plan
            );





        if(
            !validation.success
        ){

            return {


                status:
                    "BLOCKED",



                validation,



                rollback:

                    EvolutionRollback.execute()


            };


        }





        return {


            status:
                "EXECUTED",



            validation,



            rollback:null


        };


    }





}