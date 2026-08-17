import {
MysticEyesLiveEvidenceCollector
}
from "../collector/MysticEyesLiveEvidenceCollector";


import {
MysticEyesRepairBridge
}
from "../bridge/MysticEyesRepairBridge";



export class MysticEyesLiveRepairRuntime {


collector =
new MysticEyesLiveEvidenceCollector();


bridge =
new MysticEyesRepairBridge();



observe(){


const evidence =

this.collector.capture();



return this.bridge.process(

evidence

);


}


}

