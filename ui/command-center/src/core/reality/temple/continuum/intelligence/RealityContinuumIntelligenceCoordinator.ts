import {
RealityContinuumIntelligenceSynthesizer
}
from "./RealityContinuumIntelligenceSynthesizer";


export class RealityContinuumIntelligenceCoordinator {


private synthesizer:
RealityContinuumIntelligenceSynthesizer;



constructor(){

    this.synthesizer =
        new RealityContinuumIntelligenceSynthesizer();

}



evaluate(
signals:number[]
){

    return this.synthesizer
        .synthesize(
            signals
        );

}


}


export const realityContinuumIntelligenceCoordinator =
new RealityContinuumIntelligenceCoordinator();
