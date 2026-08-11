import type {
    StrategicAwarenessEvolutionProposalContext
}
from "./StrategicAwarenessEvolutionProposalContext";


import type {
    StrategicAwarenessEvolutionGovernanceResult
}
from "./StrategicAwarenessEvolutionGovernanceResult";


export interface StrategicAwarenessSelfEvolutionGovernanceContract {


    evaluate(
        context:
            StrategicAwarenessEvolutionProposalContext
    ):
        StrategicAwarenessEvolutionGovernanceResult;


}
