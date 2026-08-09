import {
    AgentDomainRuntimeBehaviorEvidenceRegistry
}
from "../../evidence/AgentDomainRuntimeBehaviorEvidenceRegistry";

import {
    AgentDomainRuntimeBehaviorEvidenceRuntimeFacade
}
from "../../evidence/AgentDomainRuntimeBehaviorEvidenceRuntimeFacade";

import {
    AgentDomainRuntimeBehaviorEvidenceIntegrationFactory
}
from "../../evidence/AgentDomainRuntimeBehaviorEvidenceIntegrationFactory";

import {
    AgentDomainRuntimeBehaviorContextMaterializer
}
from "../materialization/AgentDomainRuntimeBehaviorContextMaterializer";



import {
    AgentDomainRuntimeBehaviorInMemoryContextGateway
}
from "../adapters/AgentDomainRuntimeBehaviorInMemoryContextGateway";


export function runAgentDomainRuntimeBehaviorContextIntegrationTest(){


    const evidenceRegistry =
        new AgentDomainRuntimeBehaviorEvidenceRegistry();



    const evidenceRuntimeFacade =
        new AgentDomainRuntimeBehaviorEvidenceRuntimeFacade(
            evidenceRegistry,
        );



    const evidenceIntegration =
        new AgentDomainRuntimeBehaviorEvidenceIntegrationFactory(
            evidenceRuntimeFacade,
        );



    const behaviorResult = {

        approved:
            true,

        orchestrated:
            true,

        observed:
            true,

        timestamp:
            new Date().toISOString(),

    };



    const evidence =
        evidenceIntegration.capture(
            "runtime-context-test",
            behaviorResult,
        );



    const contextGateway =
        new AgentDomainRuntimeBehaviorInMemoryContextGateway();



    const contextMaterializer =
        new AgentDomainRuntimeBehaviorContextMaterializer(
            contextGateway,
        );



    const context =
        contextMaterializer.materialize(
            evidence,
        );



    contextGateway.publish(
        context,
    );



    const latest =
        contextGateway.latest(
            "runtime-context-test",
        );



    return {

        success:
            latest !== undefined,

        evidenceId:
            evidence.evidenceId,

        contextId:
            latest?.contextId
            ??
            null,

        approved:
            latest?.approved
            ??
            false,

        orchestrated:
            latest?.orchestrated
            ??
            false,

        observed:
            latest?.observed
            ??
            false,

    };

}