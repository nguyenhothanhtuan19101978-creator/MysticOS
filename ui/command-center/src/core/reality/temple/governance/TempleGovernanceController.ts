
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
law:any
){

return this.engine.evaluate(
law
);


}


}

