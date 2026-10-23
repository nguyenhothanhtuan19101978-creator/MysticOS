/**
 * MysticOS Constitution Evidence Panel v1.0
 *
 * Role:
 * - Display constitution governance evidence
 * - Read-only observation surface
 */


import {

    runtimeHealingConstitutionEvidenceSurfaceAdapter

}
from "../../core/runtime/RuntimeHealingConstitutionEvidenceSurfaceAdapter";


import type {

    ConstitutionGovernanceEvidence

}
from "../../core/runtime/RuntimeHealingConstitutionGovernanceEvidenceLayer";




interface ConstitutionEvidencePanelProps {


    evidence:

        ConstitutionGovernanceEvidence;


}





export function ConstitutionEvidencePanel(

    {

        evidence

    }:

    ConstitutionEvidencePanelProps

){



    const surface =

        runtimeHealingConstitutionEvidenceSurfaceAdapter

            .adapt(

                evidence

            );



    return (

        <section>


            <h2>

                Constitution Evidence

            </h2>



            <div>

                Evidence ID:

                {" "}

                {surface.evidenceId}

            </div>



            <div>

                Source:

                {" "}

                {surface.source}

            </div>



            <div>

                State:

                {" "}

                {surface.state}

            </div>



            <div>

                Confidence:

                {" "}

                {surface.confidence}

            </div>



            <div>

                Observation:

                {" "}

                {surface.observation}

            </div>



            <div>

                Access:

                {" "}

                READ ONLY

            </div>


        </section>

    );

}