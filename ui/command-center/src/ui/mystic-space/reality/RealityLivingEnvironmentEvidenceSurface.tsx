import {
RealityLivingEvidenceAdapter
}
from "../../../core/spatial/reality/living/evidence/RealityLivingEvidenceAdapter";



export function RealityLivingEnvironmentEvidenceSurface(){


    const adapter =
        new RealityLivingEvidenceAdapter();



    const evidence =
        adapter.generate();



    return (

        <section
        data-reality-living-evidence="true"
        >

            <h3>
                Living Environment Intelligence
            </h3>


            <div>
                Reality:
                {evidence.realityId}
            </div>


            <div>
                Memory Depth:
                {evidence.memoryDepth}
            </div>


            <div>
                Adaptive Level:
                {evidence.adaptiveLevel}
            </div>


            <div>
                Evolution:
                {evidence.evolutionState}
            </div>


            <div>
                Confidence:
                {evidence.confidence}
            </div>


            <div>
                Governance:
                {
                evidence.governanceReady
                ?
                "READY"
                :
                "WAITING"
                }
            </div>


        </section>

    );


}
