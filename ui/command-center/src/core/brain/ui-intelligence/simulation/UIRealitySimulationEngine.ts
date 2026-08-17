import {
ScenarioSimulationRunner
}
from "./ScenarioSimulationRunner";


import {
RealityImpactAnalyzer
}
from "./RealityImpactAnalyzer";


import {
SimulationOutcomeEvaluator
}
from "./SimulationOutcomeEvaluator";


export class UIRealitySimulationEngine {


runner =
new ScenarioSimulationRunner();


impact =
new RealityImpactAnalyzer();


evaluator =
new SimulationOutcomeEvaluator();



simulate(surface:string){


const result =
this.runner.run(surface);


const analysis =
this.impact.analyze(result);


return {

simulation:
result,


analysis,


outcome:
this.evaluator.evaluate(
analysis
)


};


}


}
