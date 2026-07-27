/**
 * MysticOS Architecture Intelligence
 *
 * EvolutionAnalyzer
 *
 * Analyzes architecture changes
 * across historical snapshots.
 */



import {
    ArchitectureSnapshot
} from "./ArchitectureHistory";





export interface EvolutionResult {


    direction:
        "IMPROVING"
        |
        "STABLE"
        |
        "DEGRADING";



    scoreChange:number;


    riskChange:string;


    stability:string;


    signals:string[];


    recommendations:string[];

}








export class EvolutionAnalyzer {





    static analyze(
        history:ArchitectureSnapshot[]
    ):
    EvolutionResult {





        if(
            history.length < 2
        ){

            return {

                direction:
                    "STABLE",


                scoreChange:
                    0,


                riskChange:
                    "NO CHANGE",


                stability:
                    "INSUFFICIENT DATA",


                signals:[

                    "Only one architecture snapshot available."

                ],


                recommendations:[

                    "Collect more architecture history."

                ]

            };

        }








        const current =
            history[
                history.length - 1
            ];



        const previous =
            history[
                history.length - 2
            ];








        const scoreChange =
            current.score -
            previous.score;








        let direction:
        "IMPROVING"
        |
        "STABLE"
        |
        "DEGRADING";



        if(
            scoreChange > 0
        ){

            direction =
                "IMPROVING";

        }
        else if(
            scoreChange < 0
        ){

            direction =
                "DEGRADING";

        }
        else
        {

            direction =
                "STABLE";

        }









        const riskChange =
            this.compareRisk(
                previous.risk,
                current.risk
            );








        const signals:string[] =
            [];



        const recommendations:string[] =
            [];








        signals.push(

            `Architecture score changed by ${scoreChange}`

        );





        signals.push(

            `Evolution direction: ${direction}`

        );





        signals.push(

            `Risk movement: ${riskChange}`

        );








        if(
            direction === "DEGRADING"
        ){

            recommendations.push(

                "Investigate recent architecture changes."

            );


            recommendations.push(

                "Review dependency hotspots."

            );

        }






        if(
            current.risk === "HIGH"
        ){

            recommendations.push(

                "Prioritize architecture stabilization."

            );

        }








        return {


            direction,


            scoreChange,


            riskChange,


            stability:
                this.calculateStability(
                    history
                ),


            signals,


            recommendations


        };

    }









    private static compareRisk(
        oldRisk:string,
        newRisk:string
    ):
    string {


        if(
            oldRisk === newRisk
        ){

            return "NO CHANGE";

        }



        return (

            `${oldRisk} -> ${newRisk}`

        );

    }









    private static calculateStability(
        history:ArchitectureSnapshot[]
    ):
    string {


        const scores =
            history.map(
                item =>
                    item.score
            );



        const max =
            Math.max(
                ...scores
            );



        const min =
            Math.min(
                ...scores
            );



        const difference =
            max - min;



        if(
            difference <= 5
        ){

            return "HIGH";

        }



        if(
            difference <= 15
        ){

            return "MEDIUM";

        }



        return "LOW";

    }



}