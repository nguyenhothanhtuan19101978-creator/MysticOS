import {
UIRealitySimulationEngine
}
from "../simulation/UIRealitySimulationEngine";


export class RealitySimulationRuntime {


private engine =
new UIRealitySimulationEngine();



simulate(surface:string){

return this.engine.simulate(
surface
);

}


}
