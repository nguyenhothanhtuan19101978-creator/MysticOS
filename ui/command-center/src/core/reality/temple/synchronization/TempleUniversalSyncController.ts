
import {
TempleConsciousnessSynchronizationEngine
}
from "./TempleConsciousnessSynchronizationEngine";


import {
TempleUniversalConsciousnessBridge
}
from "./TempleUniversalConsciousnessBridge";



export class TempleUniversalSyncController {



private engine:
TempleConsciousnessSynchronizationEngine;


private bridge:
TempleUniversalConsciousnessBridge;



constructor(){


this.engine =
new TempleConsciousnessSynchronizationEngine();


this.bridge =
new TempleUniversalConsciousnessBridge();


}



synchronize(){


return this.engine.synchronize(
this.bridge.stream()
);


}


}

