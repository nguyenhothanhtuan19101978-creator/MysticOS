import type {
    StrategicAwarenessRuntimeContract,
    StrategicAwarenessReport
}
from "./StrategicAwarenessRuntimeContract";


export class StrategicAwarenessRuntimeBindingAdapter {


    private readonly engine:
        StrategicAwarenessRuntimeContract;


    constructor(
        engine:
            StrategicAwarenessRuntimeContract
    ){

        this.engine = engine;

    }


    observe(
        runtimeState: unknown
    ): StrategicAwarenessReport {

        return this.engine.analyze(runtimeState);

    }

}
