import type {
    AgentDomainRuntimeBehaviorEvidenceContract
}
from "../../evidence/AgentDomainRuntimeBehaviorEvidenceContract";

import type {
    AgentDomainRuntimeBehaviorContextGateway
}
from "../AgentDomainRuntimeBehaviorContextGateway";

import {
    AgentDomainRuntimeBehaviorContextFactory
}
from "../AgentDomainRuntimeBehaviorContextFactory";

import type {
    AgentDomainRuntimeBehaviorContextContract
}
from "../AgentDomainRuntimeBehaviorContextContract";


export class AgentDomainRuntimeBehaviorContextMaterializer {


    private readonly gateway:
        AgentDomainRuntimeBehaviorContextGateway;


    private readonly factory:
        AgentDomainRuntimeBehaviorContextFactory;



    constructor(
        gateway:
            AgentDomainRuntimeBehaviorContextGateway,
    ){

        this.gateway =
            gateway;


        this.factory =
            new AgentDomainRuntimeBehaviorContextFactory();

    }





    public materialize(
        evidence:
            AgentDomainRuntimeBehaviorEvidenceContract,
    ):
        AgentDomainRuntimeBehaviorContextContract {


        const context =
            this.factory.create(
                evidence,
            );



        this.gateway.publish(
            context,
        );



        return context;

    }

}