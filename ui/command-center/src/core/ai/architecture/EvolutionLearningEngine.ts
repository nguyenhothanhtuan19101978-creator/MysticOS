/**
 * MysticOS Architecture Intelligence
 *
 * Evolution Learning Engine
 *
 * Learns from architecture evolution history.
 *
 * MCK-019.C.6.6.6
 */



import type {
    EvolutionRecord
} from "./EvolutionRecord";


import type {
    EvolutionLearning
} from "./EvolutionLearning";







export class EvolutionLearningEngine {






    static analyze(
        records:EvolutionRecord[]
    ):
    EvolutionLearning {



        const total =
            records.length;



        const successful =
            records.filter(
                item =>
                item.success
            )
            .length;



        const failed =
            total -
            successful;







        const successRate =
            total === 0
            ?
            0
            :
            Math.round(
                (
                    successful /
                    total
                )
                *
                100
            );







        const recommendations:string[] =
            [];






        if(
            successRate >= 80
        ){

            recommendations.push(
                "Current evolution strategies are effective."
            );

        }


        else if(
            successRate < 50
        ){

            recommendations.push(
                "Review evolution strategies before applying changes."
            );

        }


        else
        {

            recommendations.push(
                "Collect more evolution feedback."
            );

        }







        return {


            total,


            successful,


            failed,


            successRate,


            recommendations


        };


    }





}