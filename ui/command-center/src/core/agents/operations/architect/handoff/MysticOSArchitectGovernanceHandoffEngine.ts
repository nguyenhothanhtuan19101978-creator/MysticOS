import type {
    MysticOSArchitectExecutionProposal
} from "./MysticOSArchitectExecutionProposal";

import type {
    MysticOSArchitectGovernanceHandoff
} from "./MysticOSArchitectGovernanceHandoff";

export class MysticOSArchitectGovernanceHandoffEngine {

    handoff(
        proposal:MysticOSArchitectExecutionProposal
    ):MysticOSArchitectGovernanceHandoff {

        if (
            !proposal.sealed
        ){

            throw new Error(
                "Unsealed execution proposal cannot enter governance."
            );

        }

        if (
            proposal.status !==
            "READY_FOR_GOVERNANCE"
        ){

            throw new Error(
                "Proposal is not ready for governance."
            );

        }

        return {

            handoffId:
                proposal.proposalId +
                "-handoff-" +
                Date.now(),

            proposalId:
                proposal.proposalId,

            decisionId:
                proposal.decisionId,

            pairId:
                proposal.pairId,

            submittedBy:
                "DUAL_ARCHITECT_PAIR",

            governanceRequired:
                true,

            governanceAuthority:
                "CONSTITUTIONAL_GOVERNANCE",

            requiredChecks:
                [
                    "CONSTITUTION_COMPLIANCE",
                    "FOUNDER_INTENT_ALIGNMENT",
                    "REALITY_EVIDENCE",
                    "ROLLBACK_CAPABILITY",
                    "POST_EXECUTION_FEEDBACK"
                ],

            evidenceIds:
                [
                    ...proposal.evidenceIds
                ],

            conditions:
                [
                    ...proposal.conditions
                ],

            createdAt:
                Date.now(),

            sealed:true

        };

    }

}
