import {

MysticEyesPerformanceObserver

}
from "../observer/MysticEyesPerformanceObserver";


import {

PerformanceRealityAnalyzer

}
from "../analyzer/PerformanceRealityAnalyzer";


export class MysticEyesPerformanceRuntime {


observer =
new MysticEyesPerformanceObserver();



analyzer =
new PerformanceRealityAnalyzer();



execute(){


const evidence =
this.observer.capture();



return this.analyzer.analyze(

evidence

);


}


}

