import type {
    WorldObservationContract
} from "./WorldObservationContract";



export interface PatternAnalysisResult {


    patternDetected:
        boolean;



    description:
        string;



    confidence:
        number;

}



export class CrossWorldPatternAnalyzer {



    analyze(
        observations:
            WorldObservationContract[]

    ):
        PatternAnalysisResult {



        const hasWarning =
            observations.some(

                observation =>
                    observation.severity ===
                    "WARNING"

            );



        const hasCritical =
            observations.some(

                observation =>
                    observation.severity ===
                    "CRITICAL"

            );



        const worlds =
            new Set(

                observations.map(

                    observation =>
                        observation.world

                )

            );



        if (

            worlds.size >= 2 &&

            (hasWarning || hasCritical)

        ) {


            return {


                patternDetected:
                    true,


                description:
                    "Cross world instability pattern detected",


                confidence:
                    hasCritical
                        ? 0.90
                        : 0.75

            };

        }



        return {


            patternDetected:
                false,


            description:
                "No significant cross world pattern detected",


            confidence:
                0.95

        };

    }

}