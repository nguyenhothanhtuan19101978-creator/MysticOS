import { AgentDomainRuntimeGovernanceCompositionRoot }
    from "./AgentDomainRuntimeGovernanceCompositionRoot";

import { AgentDomainRuntimeGovernanceEvaluationEngine }
    from "./AgentDomainRuntimeGovernanceEvaluationEngine";

export class AgentDomainRuntimeGovernanceRuntimeFacade {

    private readonly engine:
        AgentDomainRuntimeGovernanceEvaluationEngine;

    constructor() {

        this.engine =
            new AgentDomainRuntimeGovernanceCompositionRoot()
                .create();

    }

    public evaluationEngine():
        AgentDomainRuntimeGovernanceEvaluationEngine {

        return this.engine;

    }

}