
import {
TemplePurposeIntelligenceEngine
}
from "./TemplePurposeIntelligenceEngine";


import {
TempleDestinyEvolutionEngine
}
from "./TempleDestinyEvolutionEngine";



export class TempleDestinyController {


private purpose:
TemplePurposeIntelligenceEngine;


private destiny:
TempleDestinyEvolutionEngine;



constructor(){


this.purpose =
new TemplePurposeIntelligenceEngine();


this.destiny =
new TempleDestinyEvolutionEngine();


}



analyze(
purpose:any,
vector:any
){


return {


purpose:
this.purpose.evaluate(
purpose
),


destiny:
this.destiny.evolve(
vector
)


};


}


}

