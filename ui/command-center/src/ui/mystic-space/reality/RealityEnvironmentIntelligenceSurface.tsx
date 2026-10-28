import {
RealityIntelligenceSurfaceAdapter
}
from "../../../core/spatial/reality/ui/RealityIntelligenceSurfaceAdapter";



export function RealityEnvironmentIntelligenceSurface(){


    const adapter =
        new RealityIntelligenceSurfaceAdapter();



    const state =
        adapter.getState();



    return (

        <section
            data-reality-intelligence-surface="true"
        >

            <h3>
                Reality Conscious Environment
            </h3>


            <div>
                Reality:
                {state.realityId}
            </div>


            <div>
                Awareness:
                {state.awarenessLevel}
            </div>


            <div>
                Environment:
                {state.environmentStatus}
            </div>


            <div>
                Governance:
                {state.governanceState}
            </div>


            <div>
                Evidence:
                {
                    state.evidenceAvailable
                    ?
                    "AVAILABLE"
                    :
                    "MISSING"
                }
            </div>


        </section>

    );


}
