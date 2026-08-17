import {

MysticEyesInteractionCapture

}
from "../capture/MysticEyesInteractionCapture";


import {

InteractionRealityAnalyzer

}
from "../analyzer/InteractionRealityAnalyzer";



export class MysticEyesInteractionRuntime {


capture =
new MysticEyesInteractionCapture();



analyzer =
new InteractionRealityAnalyzer();



activate(){


this.capture.start();



}



report(){


return this.analyzer.analyze(

this.capture.capture()

);


}


}

