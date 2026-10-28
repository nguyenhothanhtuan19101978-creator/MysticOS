import {

RefinementEngine

}
from "../engine/RefinementEngine";


export class CommandCenterRefinementRuntime {


private engine =
new RefinementEngine();



refine(review:any){


return this.engine.analyze(review);


}


}

