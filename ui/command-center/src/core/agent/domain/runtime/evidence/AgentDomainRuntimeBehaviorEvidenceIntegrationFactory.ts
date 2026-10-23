import { AgentDomainRuntimeBehaviorEvidenceFactory }
    from "./AgentDomainRuntimeBehaviorEvidenceFactory";

import type {
    AgentDomainRuntimeBehaviorEvidenceRuntimeFacade
}
from "./AgentDomainRuntimeBehaviorEvidenceRuntimeFacade";

import type {
    AgentDomainRuntimeBehaviorEvidenceIntegration
}
from "./AgentDomainRuntimeBehaviorEvidenceIntegration";

import type {
    AgentDomainRuntimeBehaviorResult
}
from "../AgentDomainRuntimeBehaviorCoordinator";

import type {
    AgentDomainRuntimeBehaviorEvidenceContract
}
from "./AgentDomainRuntimeBehaviorEvidenceContract";


export class AgentDomainRuntimeBehaviorEvidenceIntegrationFactory
    implements AgentDomainRuntimeBehaviorEvidenceIntegration {


    private readonly factory:
        AgentDomainRuntimeBehaviorEvidenceFactory;


    private readonly runtime:
        AgentDomainRuntimeBehaviorEvidenceRuntimeFacade;


    constructor(
        runtime:
            AgentDomainRuntimeBehaviorEvidenceRuntimeFacade,
    ) {

        this.factory =
            new AgentDomainRuntimeBehaviorEvidenceFactory();

        this.runtime = runtime;

    }


    public capture(
        runtimeId: string,

        result:
            AgentDomainRuntimeBehaviorResult,

    ):
        AgentDomainRuntimeBehaviorEvidenceContract {


        const evidence =
            this.factory.create(
                runtimeId,
                result,
            );


        this.runtime
            .evidenceRepository()
            .save(
                evidence,
            );


        return evidence;

    }

}