/**
 * MysticOS Architecture Intelligence
 *
 * TrendAnalyzer
 *
 * Analyzes architecture evolution
 * across multiple snapshots.
 */



export interface ArchitectureSnapshot {


    timestamp:string;


    files:number;


    imports:number;


    cycles:number;


    violations:number;


    score:number;


}






export interface TrendResult {


    direction:
        "IMPROVING"
        |
        "STABLE"
        |
        "DEGRADING";



    scoreChange:number;



    dependencyChange:number;



    riskChange:number;



    insights:string[];

}





export class TrendAnalyzer {





    /**
     * Analyze architecture trend
     */
    static analyze(
        history:ArchitectureSnapshot[]
    ):
    TrendResult {



        if(
            history.length < 2
        ){

            return {

                direction:
                "STABLE",


                scoreChange:0,


                dependencyChange:0,


                riskChange:0,


                insights:
                [
                    "Not enough historical data."
                ]

            };

        }






        const previous =
            history[
                history.length - 2
            ];



        const current =
            history[
                history.length - 1
            ];








        const scoreChange =
            current.score -
            previous.score;





        const dependencyChange =
            current.imports -
            previous.imports;





        const riskChange =
            (
                current.cycles +
                current.violations
            )
            -
            (
                previous.cycles +
                previous.violations
            );








        const insights:string[] =
            [];







        if(
            scoreChange > 0
        ){

            insights.push(
                "Architecture quality is improving."
            );

        }



        else if(
            scoreChange < 0
        ){

            insights.push(
                "Architecture quality is degrading."
            );

        }



        else
        {

            insights.push(
                "Architecture quality remains stable."
            );

        }








        if(
            dependencyChange > 0
        ){

            insights.push(
                "Dependency graph is growing."
            );

        }


        else if(
            dependencyChange < 0
        ){

            insights.push(
                "Dependency complexity is decreasing."
            );

        }








        if(
            riskChange > 0
        ){

            insights.push(
                "Architecture risks increased."
            );

        }


        else if(
            riskChange < 0
        ){

            insights.push(
                "Architecture risks reduced."
            );

        }









        return {


            direction:
                this.calculateDirection(
                    scoreChange,
                    riskChange
                ),



            scoreChange,


            dependencyChange,


            riskChange,


            insights


        };


    }








    private static calculateDirection(
        scoreChange:number,
        riskChange:number
    ):


    TrendResult["direction"] {



        if(
            scoreChange > 0 &&
            riskChange <= 0
        ){

            return "IMPROVING";

        }





        if(
            scoreChange < 0 ||
            riskChange > 0
        ){

            return "DEGRADING";

        }




        return "STABLE";


    }





}