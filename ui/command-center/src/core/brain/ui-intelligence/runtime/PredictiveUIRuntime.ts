import {
UIPredictiveEngine
}
from "../prediction/UIPredictiveEngine";


export class PredictiveUIRuntime {


private engine =
new UIPredictiveEngine();



forecast(surface:string){


return this.engine.predict(
surface
);


}


}
