import {
RealityAdaptiveLoopEngine
}
from "../loop/RealityAdaptiveLoopEngine";


export class AdaptiveInterfaceRuntime {


private engine =
new RealityAdaptiveLoopEngine();



process(
surface:string,
issue:string
){


return this.engine.adapt(
surface,
issue
);


}


}
