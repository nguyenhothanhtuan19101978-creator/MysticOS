import {
    RealityEnvironmentIntelligenceAdapter
}
from "../../../core/agent/domain/runtime/intelligence/spatial/RealityEnvironmentIntelligenceAdapter";


export function RealityAwarenessIndicator(){


    const adapter =
        new RealityEnvironmentIntelligenceAdapter();


    const state =
        adapter.getContext();


    return (

        <div
            data-reality-awareness="true"
        >

            Reality Awareness:
            {state.awarenessLevel}

        </div>

    );

}
