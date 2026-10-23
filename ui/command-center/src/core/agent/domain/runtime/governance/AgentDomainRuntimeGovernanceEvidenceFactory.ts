import type { AgentDomainRuntimeGovernanceEvidence }
    from "./AgentDomainRuntimeGovernanceEvidence";

import type { AgentDomainRuntimeGovernanceResult }
    from "./AgentDomainRuntimeGovernanceResult";

export class AgentDomainRuntimeGovernanceEvidenceFactory {

    public create(
        result: AgentDomainRuntimeGovernanceResult,
    ): AgentDomainRuntimeGovernanceEvidence {

        return {
            result,
            timestamp: new Date().toISOString(),
        };

    }

}