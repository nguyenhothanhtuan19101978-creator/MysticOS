import type {
    MysticOSArchitectImprovementOpportunity
} from "./MysticOSArchitectImprovementOpportunity";

import type {
    MysticOSArchitectImprovementProposal
} from "./MysticOSArchitectImprovementProposal";

export class MysticOSArchitectAutonomousImprovementEngine {

    propose(
        opportunity:MysticOSArchitectImprovementOpportunity,
        architects:string[]
    ):MysticOSArchitectImprovementProposal {

        if (
            !opportunity.sealed
        ){

            throw new Error(
                "Unsealed opportunity cannot generate an improvement proposal."
            );

        }

        if (
            architects.length !== 2
        ){

            throw new Error(
                "Autonomous improvement requires exactly two architects."
            );

        }

        if (
            architects[0] ===
            architects[1]
        ){

            throw new Error(
                "Improvement pair must contain distinct architects."
            );

        }

        return {

            proposalId:
                opportunity.opportunityId +
                "-proposal-" +
                Date.now(),

            opportunityId:
                opportunity.opportunityId,

            pairId:
                opportunity.pairId,

            capabilityId:
                opportunity.capabilityId,

            objective:
                opportunity.description,

            expectedImprovement:
                opportunity.priority,

            evidenceIds:
                opportunity.evidenceIds,

            riskScore:
                100 -
                opportunity.confidence,

            proposedBy:
                architects,

            requiresDeliberation:
                true,

            requiresGovernance:
                true,

            status:
                "DELIBERATION_REQUIRED",

            createdAt:
                Date.now(),

            sealed:true

        };

    }

}
