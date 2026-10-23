import type {
    StrategicAwarenessReport
}
from "./StrategicAwarenessRuntimeContract";

import type {
    StrategicAwarenessRuntimeBindingAdapter
}
from "./StrategicAwarenessRuntimeBindingAdapter";


import type {
    StrategicAwarenessRuntimeActivationContract
}
from "./StrategicAwarenessRuntimeActivationContract";


export class StrategicAwarenessRuntimeActivationGate
implements StrategicAwarenessRuntimeActivationContract {


    private readonly adapter:
        StrategicAwarenessRuntimeBindingAdapter;


    constructor(
        adapter:
            StrategicAwarenessRuntimeBindingAdapter
    ){

        this.adapter = adapter;

    }


    activate(
        runtimeContext: unknown
    ): StrategicAwarenessReport {

        return this.adapter.observe(
            runtimeContext
        );

    }

}
