
import {
TempleCivilizationLearningEngine
}
from "./TempleCivilizationLearningEngine";


import {
TempleAdaptationIntelligenceEngine
}
from "./TempleAdaptationIntelligenceEngine";



export class TempleLearningAdaptationController {



private learning:
TempleCivilizationLearningEngine;


private adaptation:
TempleAdaptationIntelligenceEngine;



constructor(){


this.learning =
new TempleCivilizationLearningEngine();


this.adaptation =
new TempleAdaptationIntelligenceEngine();


}



process(
experience: Parameters<TempleCivilizationLearningEngine["learn"]>[0],
pattern: Parameters<TempleAdaptationIntelligenceEngine["adapt"]>[0]
){


return {


learning:
this.learning.learn(
experience
),


adaptation:
this.adaptation.adapt(
pattern
)


};


}


}

