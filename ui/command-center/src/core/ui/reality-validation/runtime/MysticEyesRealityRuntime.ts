import {
RealityValidationEngine
}
from "../validation/RealityValidationEngine";


export class MysticEyesRealityRuntime {


private engine =
new RealityValidationEngine();



observe(surface:string){


return this.engine.validate(
surface
);


}


}
