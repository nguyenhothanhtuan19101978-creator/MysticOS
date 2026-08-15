import type {
    MysticOSArchitectProposal
} from "./MysticOSArchitectProposal";

export interface MysticOSArchitectProposalValidation {

    valid:boolean;

    independent:boolean;

    evidencePresent:boolean;

    risksDeclared:boolean;

    reason:string;

}

export class MysticOSArchitectProposalValidator {

    validate(
        proposal:MysticOSArchitectProposal,
        original?:MysticOSArchitectProposal
    ):MysticOSArchitectProposalValidation {

        if (
            proposal.type ===
            "PROPOSAL"
        ){

            return {

                valid:
                    proposal.sealed &&
                    proposal.evidenceIds.length > 0 &&
                    proposal.risks.length > 0,

                independent:true,

                evidencePresent:
                    proposal.evidenceIds.length > 0,

                risksDeclared:
                    proposal.risks.length > 0,

                reason:
                    "Primary proposal validated."

            };

        }

        if (
            !original
        ){

            return {

                valid:false,

                independent:false,

                evidencePresent:
                    proposal.evidenceIds.length > 0,

                risksDeclared:
                    proposal.risks.length > 0,

                reason:
                    "Counter-proposal requires an original proposal."

            };

        }

        const independent =
            proposal.architectId !==
            original.architectId;

        const evidencePresent =
            proposal.evidenceIds.length > 0;

        const risksDeclared =
            proposal.risks.length > 0;

        const valid =
            proposal.sealed &&
            independent &&
            evidencePresent &&
            risksDeclared &&
            proposal.basedOnProposalId ===
                original.proposalId;

        return {

            valid,

            independent,

            evidencePresent,

            risksDeclared,

            reason:
                valid
                    ? "Counter-proposal independently challenges the original proposal."
                    : "Counter-proposal failed independence or evidence validation."

        };

    }

}
