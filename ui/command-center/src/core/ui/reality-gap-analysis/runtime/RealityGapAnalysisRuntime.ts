import {

RealityGapAnalyzer

}
from "../analyzer/RealityGapAnalyzer";


export class RealityGapAnalysisRuntime {


private analyzer =
new RealityGapAnalyzer();



analyze(report: Parameters<RealityGapAnalyzer["analyze"]>[0]){


return this.analyzer.analyze(report);


}


}

