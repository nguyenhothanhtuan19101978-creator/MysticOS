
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
intent:any
){

return this.engine.generate(
intent
);


}


}

