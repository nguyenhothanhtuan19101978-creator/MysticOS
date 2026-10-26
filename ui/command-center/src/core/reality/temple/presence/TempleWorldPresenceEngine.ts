
import {
TempleEmotionAnalyzer
}
from "./TempleEmotionAnalyzer";


import {
TemplePresenceExpressionEngine
}
from "./TemplePresenceExpressionEngine";


import {
TempleAtmosphereAdapter
}
from "./TempleAtmosphereAdapter";



export class TempleWorldPresenceEngine {



private analyzer:
TempleEmotionAnalyzer;


private expression:
TemplePresenceExpressionEngine;


private atmosphere:
TempleAtmosphereAdapter;



constructor(){


this.analyzer =
new TempleEmotionAnalyzer();


this.expression =
new TemplePresenceExpressionEngine();


this.atmosphere =
new TempleAtmosphereAdapter();


}



update(
memory: Parameters<TempleEmotionAnalyzer["analyze"]>[0]
){


const emotion =
this.analyzer.analyze(
memory
);



const expression =
this.expression.express(
emotion
);



this.atmosphere.apply({

light:
emotion.intensity,


ambient:
emotion.stability,


energy:
emotion.intensity


});



return {


emotion,

expression


};


}


}

