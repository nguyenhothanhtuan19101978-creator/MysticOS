import {

MysticOSRealityReconstructionEngine

}
from "../engine/MysticOSRealityReconstructionEngine";


export class RealityReconstructionRuntime {


private engine =
new MysticOSRealityReconstructionEngine();


execute(){


return this.engine.reconstruct();


}


}

