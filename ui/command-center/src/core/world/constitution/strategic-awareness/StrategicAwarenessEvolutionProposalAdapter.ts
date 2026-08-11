import type {
    StrategicAwarenessEvolutionProposalContract
}
from "./StrategicAwarenessEvolutionProposalContract";


import type {
    StrategicAwarenessEvolutionProposalContext
}
from "./StrategicAwarenessEvolutionProposalContext";


import type {
    StrategicAwarenessEvolutionProposalResult
}
from "./StrategicAwarenessEvolutionProposalResult";


export class StrategicAwarenessEvolutionProposalAdapter
implements StrategicAwarenessEvolutionProposalContract {


    createProposal(
        context:
            StrategicAwarenessEvolutionProposalContext
    ):
        StrategicAwarenessEvolutionProposalResult {


        const valid =

            context.executionStatus === "PROPOSED"
            &&
            context.proposalEvidence.length > 0;



        return {

            proposalId:
                "evolution-proposal-001",

            status:
                valid
                    ? "CREATED"
                    : "BLOCKED",

            governanceReviewRequired:
                true

        };

    }

}
