import type {

    ConstitutionLearningGovernanceEvidence

} from "../reflection/governance/ConstitutionLearningGovernanceEvidenceContract";


import type {

    ConstitutionEvolutionProposal

} from "./ConstitutionEvolutionProposalContract";



export class ConstitutionEvolutionProposalContextEngine {



    create(

        evidence:

            ConstitutionLearningGovernanceEvidence

    ):

        ConstitutionEvolutionProposal {



        return {


            constitutionId:

                evidence.entityId,


            proposalId:

                `EVOLUTION-${Date.now()}`,


            sourceLearning:

                evidence.summary,


            targetArea:

                evidence.patternType,


            status:

                "DRAFT",


            confidence:

                evidence.confidence,


            createdAt:

                Date.now()

        };

    }

}