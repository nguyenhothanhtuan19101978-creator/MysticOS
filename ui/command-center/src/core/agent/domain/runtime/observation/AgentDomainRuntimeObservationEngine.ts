import type { AgentDomainRuntimeObservationRequest }
    from "./AgentDomainRuntimeObservationRequest";

import type { AgentDomainRuntimeObservationResult }
    from "./AgentDomainRuntimeObservationResult";

import type { AgentDomainRuntimeObservationContract }
    from "./AgentDomainRuntimeObservationContract";

export class AgentDomainRuntimeObservationEngine {

    private readonly publisher:
        AgentDomainRuntimeObservationContract;

    constructor(
        publisher: AgentDomainRuntimeObservationContract,
    ) {

        this.publisher = publisher;

    }

    public publish(
        request: AgentDomainRuntimeObservationRequest,
    ): AgentDomainRuntimeObservationResult {

        this.publisher.publish(
            request.observation,
        );

        return {

            accepted: true,

            timestamp: new Date().toISOString(),

        };

    }

}