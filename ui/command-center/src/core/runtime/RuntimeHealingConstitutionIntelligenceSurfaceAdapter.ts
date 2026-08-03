/**
 * MysticOS Runtime Healing Constitution Intelligence Surface Adapter v1.0
 *
 * Role:
 * - Prepare constitution intelligence state for UI
 * - Read-only presentation boundary
 */



import type {

    ConstitutionGovernanceEvidence

}
from "./RuntimeHealingConstitutionGovernanceEvidenceLayer";



import type {

    CouncilObservationView

}
from "./RuntimeHealingConstitutionCouncilReviewVisibilityAdapter";







export interface ConstitutionIntelligenceSurfaceState {


    module:string;


    governanceState:string;


    confidence:number;


    evidenceId:string;


    observation:string;


    readonly:boolean;


    updatedAt:number;


}







export class RuntimeHealingConstitutionIntelligenceSurfaceAdapter {





    create(

        evidence:

            ConstitutionGovernanceEvidence,

        council:

            CouncilObservationView

    ):

    ConstitutionIntelligenceSurfaceState {





        return {


            module:

                "CONSTITUTION_INTELLIGENCE_SURFACE",



            governanceState:

                council.state,



            confidence:

                evidence.confidence,



            evidenceId:

                evidence.evidenceId,



            observation:

                evidence.observation,



            readonly:

                true,



            updatedAt:

                Date.now()


        };

    }



}





export const runtimeHealingConstitutionIntelligenceSurfaceAdapter =

    new RuntimeHealingConstitutionIntelligenceSurfaceAdapter();