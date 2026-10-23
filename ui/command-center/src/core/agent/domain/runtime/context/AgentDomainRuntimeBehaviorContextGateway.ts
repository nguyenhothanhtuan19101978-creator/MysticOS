import type {
    AgentDomainRuntimeBehaviorContextContract
}
from "./AgentDomainRuntimeBehaviorContextContract";


export interface AgentDomainRuntimeBehaviorContextGateway {


    publish(
        context:
            AgentDomainRuntimeBehaviorContextContract,
    ):
        void;


    latest(
        runtimeId:
            string,
    ):
        AgentDomainRuntimeBehaviorContextContract
        | undefined;


}