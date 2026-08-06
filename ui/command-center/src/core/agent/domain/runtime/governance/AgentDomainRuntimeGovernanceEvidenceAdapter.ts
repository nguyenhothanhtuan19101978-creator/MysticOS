import type { AgentDomainRuntimeGovernanceEvidence }
    from "./AgentDomainRuntimeGovernanceEvidence";

import type { AgentDomainRuntimeGovernanceEvidenceSnapshot }
    from "./AgentDomainRuntimeGovernanceEvidenceSnapshot";

export class AgentDomainRuntimeGovernanceEvidenceAdapter {

    public adapt(
        evidence: AgentDomainRuntimeGovernanceEvidence,
    ): AgentDomainRuntimeGovernanceEvidenceSnapshot {

        return {
            evidence,
        };

    }

}