import {

RealityMetricsCollector

}
from "../metrics/RealityMetricsCollector";


import {

RealityRealityAnalyzer

}
from "../analyzer/RealityRealityAnalyzer";



export class MysticEyesRealityVerificationRuntime {



collector =
new RealityMetricsCollector();


analyzer =
new RealityRealityAnalyzer();



execute(){


const metrics =

this.collector.collect();



return this.analyzer.analyze(

metrics

);



}


}

