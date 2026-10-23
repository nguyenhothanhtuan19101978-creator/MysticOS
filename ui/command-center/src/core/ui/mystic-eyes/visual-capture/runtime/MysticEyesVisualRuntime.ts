import {

MysticEyesScreenshotCapture

}
from "../capture/MysticEyesScreenshotCapture";


import {

VisualRealityAnalyzer

}
from "../analysis/VisualRealityAnalyzer";



export class MysticEyesVisualRuntime {


capture =
new MysticEyesScreenshotCapture();



analyzer =
new VisualRealityAnalyzer();



execute(){


const snapshot =
this.capture.capture();



return this.analyzer.analyze(snapshot);


}


}

