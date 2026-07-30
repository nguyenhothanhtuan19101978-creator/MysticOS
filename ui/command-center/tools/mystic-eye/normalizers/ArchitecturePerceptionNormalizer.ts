/**
 * Mystic Eye Architecture Perception Normalizer
 *
 * MXA-EYE-001.A.2.1
 *
 * Convert raw architecture observation
 * into standard perception signal.
 *
 * No decision authority.
 */


export class ArchitecturePerceptionNormalizer {



    normalize(
        observation:any
    ){


        const violations =
            Array.isArray(
                observation.signals?.violations
            )
            ?
            observation.signals.violations.length
            :
            0;



        const cycles =
            Array.isArray(
                observation.signals?.cycles
            )
            ?
            observation.signals.cycles.length
            :
            0;



        const files =
            observation.signals?.files ?? 0;



        let health =
            "HEALTHY";



        if(
            violations > 0
            ||
            cycles > 0
        ){

            health =
                "WARNING";

        }



        return {


            source:
                "MYSTIC_EYE_ARCHITECTURE",


            status:
                "OBSERVED",


            health,


            metrics:{


                files,


                cycles,


                violations


            },


            risks:


                violations > 0

                ?

                [

                    "Architecture layer violation detected"

                ]

                :

                []



        };


    }


}
