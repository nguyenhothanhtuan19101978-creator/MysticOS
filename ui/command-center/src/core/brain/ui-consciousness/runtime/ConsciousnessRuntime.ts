import {
UIConsciousnessCoordinator
}
from "../coordinator/UIConsciousnessCoordinator";


export class ConsciousnessRuntime {


private coordinator =
new UIConsciousnessCoordinator();



process(signal:string){


return this.coordinator.coordinate(
signal
);


}


}
