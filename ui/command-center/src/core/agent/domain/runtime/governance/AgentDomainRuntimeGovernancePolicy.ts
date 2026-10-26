import type { AgentDomainRuntimeGovernanceContract }
    from "./AgentDomainRuntimeGovernanceContract";

import type { AgentDomainRuntimeContext }
    from "../AgentDomainRuntimeContext";

export class AgentDomainRuntimeGovernancePolicy
    implements AgentDomainRuntimeGovernanceContract {

    public evaluate(
        _context:
            AgentDomainRuntimeContext,
    ): boolean {

        void _context;

        return true;

    }

}
