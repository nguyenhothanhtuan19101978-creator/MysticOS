import { describe, expect, it } from "vitest";


import {
    StrategicAwarenessIntelligenceEngine
}
from "../StrategicAwarenessIntelligenceEngine";


import {
    StrategicAwarenessRuntimeBindingAdapter
}
from "../StrategicAwarenessRuntimeBindingAdapter";


import {
    StrategicAwarenessRuntimeActivationGate
}
from "../StrategicAwarenessRuntimeActivationGate";


describe(
    "MCK-126.6.6.5 Strategic Awareness Runtime Activation Gate",
    () => {


        it(
            "should activate awareness without bypassing governance",
            () => {


                const engine =
                    new StrategicAwarenessIntelligenceEngine();


                const adapter =
                    new StrategicAwarenessRuntimeBindingAdapter(
                        engine
                    );


                const gate =
                    new StrategicAwarenessRuntimeActivationGate(
                        adapter
                    );


                const result =
                    gate.activate(
                        {
                            civilization:
                                "runtime-context"
                        }
                    );


                expect(
                    result.awarenessId
                )
                .toBe(
                    "strategic-awareness-runtime"
                );


            }
        );


    }
);
