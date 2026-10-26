
import {
TempleRealityGenesisEngine
}
from "./TempleRealityGenesisEngine";


export class TempleCreationRuntime {


private engine:
TempleRealityGenesisEngine;



constructor(){

this.engine =
new TempleRealityGenesisEngine();

}



create(
intent: Parameters<TempleRealityGenesisEngine["generate"]>[0]
){

return this.engine.generate(
intent
);


}


}

