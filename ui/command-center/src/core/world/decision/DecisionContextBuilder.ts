import type {
    WorldIdentifier
} from "../events/WorldEventContract";


import type {
    WorldObservationContract
} from "../observation/WorldObservationContract";


import type {
    PatternAnalysisResult
} from "../observation/CrossWorldPatternAnalyzer";



export interface DecisionContext {


    contextId:
        string;



    world:
        WorldIdentifier;



    observations:
        WorldObservationContract[];



    patternDetected:
        boolean;



    confidence:
        number;



    createdAt:
        number;

}





export class DecisionContextBuilder {



    build(

        world:
            WorldIdentifier,


        observations:
            WorldObservationContract[],


        pattern:
            PatternAnalysisResult

    ):
        DecisionContext {



        return {


            contextId:
                `CTX-${Date.now()}`,



            world,



            observations,



            patternDetected:
                pattern.patternDetected,



            confidence:
                this.calculateConfidence(

                    observations,

                    pattern

                ),



            createdAt:
                Date.now()

        };

    }





    private calculateConfidence(

        observations:
            WorldObservationContract[],


        pattern:
            PatternAnalysisResult

    ):
        number {



        const observationConfidence =

            observations.length > 0

                ? 0.6

                : 0.3;



        const patternConfidence =

            pattern.patternDetected

                ? pattern.confidence

                : 0.5;



        return (

            observationConfidence +

            patternConfidence

        ) / 2;

    }

}