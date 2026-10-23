import type {

    ConstitutionIntelligenceReport

} from "../ConstitutionEvidenceFederationContract";



import type {

    GovernanceEvidencePayload

} from "./ConstitutionGovernanceEvidenceContract";



export class ConstitutionGovernanceEvidenceAdapter {



    adapt(

        report:

            ConstitutionIntelligenceReport

    ):

        GovernanceEvidencePayload {



        return {


            evidenceId:

                `CONST-EVIDENCE-${Date.now()}`,


            constitutionId:

                report.constitutionId,


            source:

                "Constitution Intelligence",


            health:

                report.health,


            confidence:

                report.averageConfidence,


            summary:

                `Generated from ${report.totalEvidence} intelligence evidence records`,


            createdAt:

                Date.now()

        };

    }

}