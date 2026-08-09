import type {
    AgentDomainRuntimeBehaviorEvidenceContract
}
from "../evidence/AgentDomainRuntimeBehaviorEvidenceContract";


import type {
    AgentDomainRuntimeBehaviorContextGateway
}
from "../context/AgentDomainRuntimeBehaviorContextGateway";


import {
    AgentDomainRuntimeBehaviorContextFactory
}
from "../AgentDomainRuntimeBehaviorContextFactory";


export class AgentDomainRuntimeBehaviorContextMaterializer {


    private readonly factory:
        AgentDomainRuntimeBehaviorContextFactory;


    private readonly gateway:
        AgentDomainRuntimeBehaviorContextGateway;



    constructor(
        gateway:
            AgentDomainRuntimeBehaviorContextGateway,
    ) {

        this.factory =
            new AgentDomainRuntimeBehaviorContextFactory();


        this.gateway =
            gateway;

    }



    public materialize(
        evidence:
            AgentDomainRuntimeBehaviorEvidenceContract,
    ):
        void {


        const context =
            this.factory.create(
                evidence,
            );


        this.gateway.publish(
            context,
        );

    }


}