import type {
    SpatialUIEvolutionPolicy
}
from "./SpatialUIEvolutionPolicy";


import {
    SpatialUIEvolutionAnalyzer
}
from "./SpatialUIEvolutionAnalyzer";



export class SpatialUIEvolutionEngine {


    private analyzer =
        new SpatialUIEvolutionAnalyzer();



    evolve(

        currentQuality:
            number,

        previousQuality:
            number,

        policy:
            SpatialUIEvolutionPolicy

    ) {


        const result =
            this.analyzer.analyze(

                currentQuality,

                previousQuality

            );



        return {


            evolved:

                policy.allowEvolution
                &&
                result.improvement >=
                policy.minimumImprovement,


            improvement:
                result.improvement,


            quality:
                policy.targetQuality,


            timestamp:
                Date.now()

        };

    }

}