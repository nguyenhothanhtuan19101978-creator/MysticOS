import type {
    AgentDomainRuntimeBehaviorContextContract
}
from "../AgentDomainRuntimeBehaviorContextContract";


import type {
    AgentDomainRuntimeBehaviorContextGateway
}
from "../AgentDomainRuntimeBehaviorContextGateway";


export class AgentDomainRuntimeBehaviorInMemoryContextGateway
    implements AgentDomainRuntimeBehaviorContextGateway {


    private readonly contexts:
        Map<string, AgentDomainRuntimeBehaviorContextContract>;


    constructor() {

        this.contexts =
            new Map();

    }


    public publish(
        context:
            AgentDomainRuntimeBehaviorContextContract,
    ):
        void {

        this.contexts.set(
            context.runtimeId,
            context,
        );

    }



    public latest(
        runtimeId:
            string,
    ):
        AgentDomainRuntimeBehaviorContextContract
        | undefined {


        return this.contexts.get(
            runtimeId,
        );

    }


}