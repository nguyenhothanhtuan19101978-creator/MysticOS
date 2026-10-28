import {
LivingWorldConsciousnessSurfaceProvider
}
from "../../../core/spatial/reality/synchronization/surface/LivingWorldConsciousnessSurfaceProvider";



export function LivingWorldConsciousnessCommandSurface(){


    const provider =
    new LivingWorldConsciousnessSurfaceProvider();


    const state =
    provider.provide();



    return (

        <section
        data-living-world-consciousness="true"
        >

            <h3>
                Living World Consciousness
            </h3>


            <div>
                World:
                {state.worldId}
            </div>


            <div>
                Sync Health:
                {state.synchronizationHealth}
            </div>


            <div>
                Drift:
                {state.driftLevel}
            </div>


            <div>
                Evolution:
                {state.evolutionDirection}
            </div>


            <div>
                Governance:
                {state.governanceState}
            </div>


        </section>

    );


}
