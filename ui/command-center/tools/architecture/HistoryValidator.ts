/**
 * MysticOS Architecture Intelligence
 *
 * HistoryValidator
 *
 * Validates architecture history snapshots
 * before evolution analysis.
 *
 * MCK-019.C.6.6.1.5
 */


import {
    ArchitectureSnapshot
} from "./ArchitectureHistory";





export interface HistoryValidationResult {


    valid:boolean;


    errors:string[];


}





export class HistoryValidator {





    static validate(
        snapshot:ArchitectureSnapshot
    ):
    HistoryValidationResult {


        const errors:string[] =
        [];





        // =============================
        // Score Validation
        // =============================


        if(
            !Number.isFinite(
                snapshot.score
            )
        ){

            errors.push(
                "Invalid architecture score."
            );

        }






        // =============================
        // Numeric Metrics
        // =============================


        const metrics = [

            {
                name:"files",
                value:snapshot.files
            },

            {
                name:"imports",
                value:snapshot.imports
            },

            {
                name:"cycles",
                value:snapshot.cycles
            },

            {
                name:"violations",
                value:snapshot.violations
            }

        ];





        for(
            const metric of metrics
        ){

            if(
                !Number.isFinite(
                    metric.value
                )
            ){

                errors.push(
                    `Invalid ${metric.name} metric.`
                );

            }


            if(
                metric.value < 0
            ){

                errors.push(
                    `${metric.name} cannot be negative.`
                );

            }

        }







        // =============================
        // Text Validation
        // =============================


        if(
            !snapshot.timestamp
        ){

            errors.push(
                "Missing timestamp."
            );

        }




        if(
            !snapshot.health
        ){

            errors.push(
                "Missing health status."
            );

        }





        if(
            !snapshot.risk
        ){

            errors.push(
                "Missing risk level."
            );

        }





        return {


            valid:
                errors.length === 0,


            errors


        };


    }





}