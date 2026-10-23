import type { AgentDomainRuntimeCoordinator }
    from "../../domain/runtime/AgentDomainRuntimeCoordinator";

import type { AgentExecutionRuntimeFacade }
    from "../AgentExecutionRuntimeFacade";

import { AgentExecutionDomainRuntimeIntegration }
    from "./AgentExecutionDomainRuntimeIntegration";

export class AgentExecutionDomainRuntimeIntegrationFactory {

    public create(
        runtime: AgentDomainRuntimeCoordinator,
        execution: AgentExecutionRuntimeFacade,
    ): AgentExecutionDomainRuntimeIntegration {

        return new AgentExecutionDomainRuntimeIntegration(
            runtime,
            execution,
        );

    }

}