import type {
    MysticOSArchitectCapabilityAssessment
} from "./MysticOSArchitectCapabilityAssessment";

import type {
    MysticOSArchitectImprovementProposal
} from "./MysticOSArchitectImprovementProposal";

export interface MysticOSArchitectSelfImprovementContext {

    architectId:string;

    assessments:
        MysticOSArchitectCapabilityAssessment[];

    proposals:
        MysticOSArchitectImprovementProposal[];

    activeGaps:string[];

    approvedImprovements:string[];

}

export class MysticOSArchitectSelfImprovementContextBuilder {

    build(
        architectId:string,
        assessments:MysticOSArchitectCapabilityAssessment[],
        proposals:MysticOSArchitectImprovementProposal[]
    ):MysticOSArchitectSelfImprovementContext {

        const ownedAssessments =
            assessments.filter(
                assessment =>
                    assessment.architectId ===
                    architectId
            );

        const ownedProposals =
            proposals.filter(
                proposal =>
                    proposal.architectId ===
                    architectId
            );

        return {

            architectId,

            assessments:
                ownedAssessments,

            proposals:
                ownedProposals,

            activeGaps:
                ownedAssessments
                    .filter(
                        assessment =>
                            assessment.gap > 0
                    )
                    .map(
                        assessment =>
                            assessment.capabilityId
                    ),

            approvedImprovements:
                ownedProposals
                    .filter(
                        proposal =>
                            proposal.governanceStatus ===
                            "ALLOW"
                    )
                    .map(
                        proposal =>
                            proposal.proposalId
                    )

        };

    }

}
