/**
 * MysticOS Runtime Healing Constitution Council Review Visibility Adapter v1.0
 *
 * Role:
 * - Convert governance evidence into council observation view
 * - No decision authority
 */



import type {

    ConstitutionGovernanceEvidence

}
from "./RuntimeHealingConstitutionGovernanceEvidenceLayer";







export interface CouncilObservationView {


    evidenceId:string;


    source:string;


    state:string;


    confidence:number;


    observation:string;


    reviewRequired:boolean;


    timestamp:number;


}








export class RuntimeHealingConstitutionCouncilReviewVisibilityAdapter {







    adapt(

        evidence:

            ConstitutionGovernanceEvidence

    ):

    CouncilObservationView {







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



            reviewRequired:

                true,



            timestamp:

                evidence.createdAt


        };



    }





}







export const runtimeHealingConstitutionCouncilReviewVisibilityAdapter =

    new RuntimeHealingConstitutionCouncilReviewVisibilityAdapter();