import type { AgentDomainRuntimeObservation }
    from "./AgentDomainRuntimeObservation";

import type { AgentDomainRuntimeObservationSnapshot }
    from "./AgentDomainRuntimeObservationSnapshot";

export class AgentDomainRuntimeObservationAdapter {

    public adapt(
        observation: AgentDomainRuntimeObservation,
    ): AgentDomainRuntimeObservationSnapshot {

        return {

            observation,

        };

    }

}