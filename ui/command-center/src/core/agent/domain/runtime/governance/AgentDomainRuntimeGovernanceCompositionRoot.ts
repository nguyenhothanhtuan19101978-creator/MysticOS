import { AgentDomainRuntimeGovernancePolicy }
    from "./AgentDomainRuntimeGovernancePolicy";

import { AgentDomainRuntimeGovernanceEvaluationEngine }
    from "./AgentDomainRuntimeGovernanceEvaluationEngine";

export class AgentDomainRuntimeGovernanceCompositionRoot {

    public create(): AgentDomainRuntimeGovernanceEvaluationEngine {

        const policy =
            new AgentDomainRuntimeGovernancePolicy();

        return new AgentDomainRuntimeGovernanceEvaluationEngine(
            policy,
        );

    }

}
