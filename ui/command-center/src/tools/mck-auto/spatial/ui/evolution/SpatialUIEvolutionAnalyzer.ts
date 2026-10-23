export class SpatialUIEvolutionAnalyzer {


    analyze(

        currentQuality:
            number,

        previousQuality:
            number

    ) {


        return {


            improvement:
                currentQuality -
                previousQuality,


            shouldEvolve:
                currentQuality >
                previousQuality

        };

    }

}