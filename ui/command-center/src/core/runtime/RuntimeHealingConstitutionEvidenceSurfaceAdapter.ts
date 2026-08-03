/**
 * MysticOS Runtime Healing Constitution Evidence Surface Adapter v1.0
 *
 * Role:
 * - Convert governance evidence into UI observation data
 * - Read-only boundary
 */


import type {

    ConstitutionGovernanceEvidence

}
from "./RuntimeHealingConstitutionGovernanceEvidenceLayer";



export interface ConstitutionEvidenceSurfaceState {


    evidenceId:string;


    source:string;


    state:string;


    confidence:number;


    observation:string;


    readonly:boolean;


    createdAt:number;


}





export class RuntimeHealingConstitutionEvidenceSurfaceAdapter {



    adapt(

        evidence:

            ConstitutionGovernanceEvidence

    ):

    ConstitutionEvidenceSurfaceState {



        return {


            evidenceId:

                evidence.evidenceId,


            source:

                evidence.source,


            state:

                evidence.state,


            confidence:

                evidence.confidence,


            observation:

                evidence.observation,


            readonly:

                true,


            createdAt:

                evidence.createdAt


        };


    }


}



export const runtimeHealingConstitutionEvidenceSurfaceAdapter =

    new RuntimeHealingConstitutionEvidenceSurfaceAdapter();