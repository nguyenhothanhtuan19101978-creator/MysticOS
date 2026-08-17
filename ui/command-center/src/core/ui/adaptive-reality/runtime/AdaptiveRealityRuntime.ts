import {

RealityMemoryObserver

}
from "../observation/RealityMemoryObserver";


import {

AdaptiveRealityEngine

}
from "../engine/AdaptiveRealityEngine";



export class AdaptiveRealityRuntime {


observer =
new RealityMemoryObserver();



engine =
new AdaptiveRealityEngine();



evolve(){


const observation =
this.observer.collect();


return this.engine.evaluate(
observation
);


}


}

