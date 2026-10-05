import {
    AwarenessPatternEvolution
}
from "./AwarenessPatternEvolution";


interface AwarenessHistoryEntry {

    domain?: string;

    status?: string;

}


export class AwarenessPatternEvolutionEngine {


    analyze(
        history: AwarenessHistoryEntry[]
    ): AwarenessPatternEvolution {


        const first =
            history[0];


        const evolution =
            history.map(
                item =>
                    item.status
            );


        const trend =
            evolution.length > 1
                ?
                "ESCALATING"
                :
                "STABLE";


        const result:
            AwarenessPatternEvolution = {


            source:
                "MYSTIC_EYE",


            type:
                "AWARENESS_PATTERN_EVOLUTION",


            pattern:
                {

                    domain:
                        first?.domain ?? "UNKNOWN",

                    evolution,

                    trend

                },


            authority:
                "PERCEPTION_ONLY"


        };


        return result;


    }


}