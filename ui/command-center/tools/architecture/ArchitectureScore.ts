/**
 * MysticOS Architecture Intelligence
 *
 * ArchitectureScore
 *
 * Calculates architecture health score
 * from analysis evidence.
 */



export interface ArchitectureScoreInput {


    files:number;


    imports:number;


    cycles:number;


    violations:number;


    hotspots:number;


}





export interface ArchitectureScoreResult {


    score:number;


    health:
        "EXCELLENT"
        |
        "GOOD"
        |
        "WARNING"
        |
        "CRITICAL";



    factors:{

        dependency:number;

        circular:number;

        layering:number;

        complexity:number;

    };


}





export class ArchitectureScore {





    /**
     * Calculate architecture health
     */
    static calculate(
        input:ArchitectureScoreInput
    ):
    ArchitectureScoreResult {



        const dependencyScore =
            this.calculateDependencyScore(
                input
            );



        const circularScore =
            this.calculateCircularScore(
                input
            );



        const layerScore =
            this.calculateLayerScore(
                input
            );



        const complexityScore =
            this.calculateComplexityScore(
                input
            );





        const score =
            Math.round(

                (
                    dependencyScore +
                    circularScore +
                    layerScore +
                    complexityScore

                )
                /4

            );






        return {


            score,


            health:
                this.getHealth(
                    score
                ),



            factors:
            {

                dependency:
                    dependencyScore,


                circular:
                    circularScore,


                layering:
                    layerScore,


                complexity:
                    complexityScore

            }


        };


    }







    private static calculateDependencyScore(
        input:ArchitectureScoreInput
    ):
    number {



        if(
            input.imports === 0
        ){

            return 100;

        }



        const ratio =
            input.imports /
            input.files;



        if(
            ratio < 5
        ){

            return 100;

        }


        if(
            ratio < 10
        ){

            return 85;

        }


        if(
            ratio < 20
        ){

            return 70;

        }



        return 50;


    }







    private static calculateCircularScore(
        input:ArchitectureScoreInput
    ):
    number {


        if(
            input.cycles === 0
        ){

            return 100;

        }



        return Math.max(
            0,
            100 -
            (
                input.cycles * 20
            )
        );

    }







    private static calculateLayerScore(
        input:ArchitectureScoreInput
    ):
    number {


        if(
            input.violations === 0
        ){

            return 100;

        }



        return Math.max(
            0,
            100 -
            (
                input.violations * 15
            )
        );

    }







    private static calculateComplexityScore(
        input:ArchitectureScoreInput
    ):
    number {


        if(
            input.hotspots <= 3
        ){

            return 100;

        }



        if(
            input.hotspots <= 10
        ){

            return 85;

        }



        return 70;


    }







    private static getHealth(
        score:number
    ):


    ArchitectureScoreResult["health"] {



        if(
            score >= 90
        ){

            return "EXCELLENT";

        }



        if(
            score >= 75
        ){

            return "GOOD";

        }



        if(
            score >= 50
        ){

            return "WARNING";

        }



        return "CRITICAL";


    }



}