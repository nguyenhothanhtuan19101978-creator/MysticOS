import type { AgentDomainRegistry }
    from "../domain/AgentDomainRegistry";

import { AgentExecutionDomainAdapter }
    from "./AgentExecutionDomainAdapter";

export class AgentExecutionDomainRegistration {

    register(
        registry: AgentDomainRegistry,
    ): void {

        const adapter =
            new AgentExecutionDomainAdapter();

        registry.register(
            adapter.metadata(),
        );

    }

}