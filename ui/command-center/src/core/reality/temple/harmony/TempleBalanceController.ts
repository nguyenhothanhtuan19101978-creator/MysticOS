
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
metrics:any[]
){


return this.engine.analyze(
metrics
);


}


}

