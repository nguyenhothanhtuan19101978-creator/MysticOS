
import {
TempleHarmonyIntelligenceEngine
}
from "./TempleHarmonyIntelligenceEngine";


export class TempleBalanceController {


private engine:
TempleHarmonyIntelligenceEngine;



constructor(){

this.engine =
new TempleHarmonyIntelligenceEngine();

}



balance(
metrics: Parameters<TempleHarmonyIntelligenceEngine["analyze"]>[0]
){


return this.engine.analyze(
metrics
);


}


}

