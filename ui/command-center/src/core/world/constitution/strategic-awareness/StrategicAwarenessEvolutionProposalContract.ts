import type {
    StrategicAwarenessEvolutionProposalContext
}
from "./StrategicAwarenessEvolutionProposalContext";


import type {
    StrategicAwarenessEvolutionProposalResult
}
from "./StrategicAwarenessEvolutionProposalResult";


export interface StrategicAwarenessEvolutionProposalContract {


    createProposal(
        context:
            StrategicAwarenessEvolutionProposalContext
    ):
        StrategicAwarenessEvolutionProposalResult;


}
