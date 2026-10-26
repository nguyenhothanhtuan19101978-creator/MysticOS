
import {
TempleCosmicGovernanceEngine
}
from "./TempleCosmicGovernanceEngine";


export class TempleGovernanceController {


private engine:
TempleCosmicGovernanceEngine;



constructor(){

this.engine =
new TempleCosmicGovernanceEngine();

}



audit(
law: Parameters<TempleCosmicGovernanceEngine["evaluate"]>[0]
){

return this.engine.evaluate(
law
);


}


}

