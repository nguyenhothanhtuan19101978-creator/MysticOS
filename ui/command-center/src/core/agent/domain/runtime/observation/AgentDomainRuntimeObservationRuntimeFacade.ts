import { AgentDomainRuntimeObservationCompositionRoot }
    from "./AgentDomainRuntimeObservationCompositionRoot";

import { AgentDomainRuntimeObservationEngine }
    from "./AgentDomainRuntimeObservationEngine";

export class AgentDomainRuntimeObservationRuntimeFacade {

    private readonly engine:
        AgentDomainRuntimeObservationEngine;

    constructor() {

        this.engine =
            new AgentDomainRuntimeObservationCompositionRoot()
                .create();

    }

    public observationEngine():
        AgentDomainRuntimeObservationEngine {

        return this.engine;

    }

}