import {

RealityEvolutionLiveBridge

}
from "../bridge/RealityEvolutionLiveBridge";


export class RealityEvolutionLiveRuntime {


bridge =
new RealityEvolutionLiveBridge();



activate(){


return this.bridge.mount();


}


}

