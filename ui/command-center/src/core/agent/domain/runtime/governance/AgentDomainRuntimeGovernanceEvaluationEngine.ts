import type { AgentDomainRuntimeGovernanceContract }
    from "./AgentDomainRuntimeGovernanceContract";

import type { AgentDomainRuntimeGovernanceRequest }
    from "./AgentDomainRuntimeGovernanceRequest";

import type { AgentDomainRuntimeGovernanceResult }
    from "./AgentDomainRuntimeGovernanceResult";

export class AgentDomainRuntimeGovernanceEvaluationEngine {

    private readonly contract:
        AgentDomainRuntimeGovernanceContract;

    constructor(
        contract:
            AgentDomainRuntimeGovernanceContract,
    ) {

        this.contract = contract;

    }

    public evaluate(
        request:
            AgentDomainRuntimeGovernanceRequest,
    ): AgentDomainRuntimeGovernanceResult {

        const approved =
            this.contract.evaluate(
                request.context,
            );

        return {

            approved,

            reason:
                approved
                    ? "APPROVED"
                    : "REJECTED",

        };

    }

}