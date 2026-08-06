import { AgentDomainRuntimeObservationEngine }
    from "./AgentDomainRuntimeObservationEngine";

import { AgentDomainRuntimeObservationPublisher }
    from "./AgentDomainRuntimeObservationPublisher";

export class AgentDomainRuntimeObservationCompositionRoot {

    public create(): AgentDomainRuntimeObservationEngine {

        const publisher =
            new AgentDomainRuntimeObservationPublisher();

        return new AgentDomainRuntimeObservationEngine(
            publisher,
        );

    }

}