import {

MysticEyesSpatialScanner

}
from "../scanner/MysticEyesSpatialScanner";


import {

SpatialRealityAnalyzer

}
from "../analyzer/SpatialRealityAnalyzer";



export class MysticEyesSpatialRuntime {


scanner =
new MysticEyesSpatialScanner();



analyzer =
new SpatialRealityAnalyzer();



execute(){


const geometry =
this.scanner.scan();



return this.analyzer.analyze(

geometry

);



}


}

