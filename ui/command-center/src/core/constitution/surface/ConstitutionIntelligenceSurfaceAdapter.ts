import type {

    ConstitutionIntelligenceReport

} from "../intelligence/evidence/ConstitutionEvidenceFederationContract";



import type {

    ConstitutionIntelligenceSurfaceState

} from "./ConstitutionIntelligenceSurfaceContract";



export class ConstitutionIntelligenceSurfaceAdapter {



    adapt(

        report:

            ConstitutionIntelligenceReport

    ):

        ConstitutionIntelligenceSurfaceState {



        return {


            constitutionId:

                report.constitutionId,


            status:

                "ACTIVE",


            health:

                report.health,


            confidence:

                report.averageConfidence,


            evidenceCount:

                report.totalEvidence,


            governanceReady:

                report.averageConfidence >= 0.8,


            updatedAt:

                Date.now()

        };

    }

}