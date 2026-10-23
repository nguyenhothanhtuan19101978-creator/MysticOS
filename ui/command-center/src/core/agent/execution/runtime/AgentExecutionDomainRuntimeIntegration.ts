import type { AgentDomainRuntimeCoordinator }
    from "../../domain/runtime/AgentDomainRuntimeCoordinator";

import type { AgentExecutionRuntimeFacade }
    from "../AgentExecutionRuntimeFacade";

export class AgentExecutionDomainRuntimeIntegration {

    private readonly runtime:
        AgentDomainRuntimeCoordinator;

    private readonly execution:
        AgentExecutionRuntimeFacade;

    constructor(
        runtime: AgentDomainRuntimeCoordinator,
        execution: AgentExecutionRuntimeFacade,
    ) {

        this.runtime = runtime;
        this.execution = execution;

    }

    public runtimeCoordinator():
        AgentDomainRuntimeCoordinator {

        return this.runtime;

    }

    public executionRuntime():
        AgentExecutionRuntimeFacade {

        return this.execution;

    }

}