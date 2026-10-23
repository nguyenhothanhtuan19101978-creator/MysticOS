import {
UIDesignReasoningEngine
}
from "../design-reasoning/UIDesignReasoningEngine";


export class DesignIntelligenceRuntime {


private engine =
new UIDesignReasoningEngine();



analyze(surface:string){


return this.engine.evaluate(
surface
);


}


}
