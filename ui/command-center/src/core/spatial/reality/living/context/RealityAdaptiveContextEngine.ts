import {
RealityEvolutionDetector
}
from "./RealityEvolutionDetector";


import type {
RealityAdaptiveContextState
}
from "./RealityAdaptiveContextState";



export class RealityAdaptiveContextEngine {



    private detector =
        new RealityEvolutionDetector();



    analyze(
        realityId:string,
        snapshots:number
    ):
    RealityAdaptiveContextState {



        const signal =
            this.detector.detect(
                snapshots
            );



        return {


            realityId,


            memorySnapshots:
                snapshots,


            awarenessTrend:
                signal.signal === "EVOLUTION"
                ?
                "INCREASING"
                :
                "STABLE",


            adaptiveLevel:
                signal.confidence



        };


    }


}
