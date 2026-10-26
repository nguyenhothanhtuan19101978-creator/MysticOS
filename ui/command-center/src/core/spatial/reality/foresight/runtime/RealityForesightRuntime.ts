import {
RealityPatternForecastEngine
}
from "../forecasting/RealityPatternForecastEngine";


export class RealityForesightRuntime {


private engine =
new RealityPatternForecastEngine();


analyze(
signals:Array<Record<string, unknown>>
){


return this.engine.forecast(
signals
);


}

}
