import {
RealityPatternForecastEngine
}
from "../forecasting/RealityPatternForecastEngine";


export class RealityForesightRuntime {


private engine =
new RealityPatternForecastEngine();


analyze(
signals:any[]
){


return this.engine.forecast(
signals
);


}

}
