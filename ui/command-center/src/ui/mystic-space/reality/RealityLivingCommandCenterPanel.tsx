import {
RealityLivingCommandCenterProvider
}
from "../../../core/spatial/reality/living/command/RealityLivingCommandCenterProvider";



export function RealityLivingCommandCenterPanel(){


    const provider =
        new RealityLivingCommandCenterProvider();



    const state =
        provider.provide();



    return (

        <section
        data-reality-command-center="true"
        >

            <h3>
                Reality Living Intelligence
            </h3>


            <div>
                Reality:
                {state.realityId}
            </div>


            <div>
                Intelligence:
                {state.intelligenceStatus}
            </div>


            <div>
                Evidence:
                {state.evidenceStatus}
            </div>


            <div>
                Evolution:
                {state.evolutionState}
            </div>


        </section>

    );


}
