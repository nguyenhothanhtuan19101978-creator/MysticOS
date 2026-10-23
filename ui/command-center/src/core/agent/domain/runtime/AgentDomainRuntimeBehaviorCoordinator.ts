import type { AgentDomainRuntimeContext }
    from "./AgentDomainRuntimeContext";

import type { AgentDomainRuntimeGovernanceRuntimeFacade }
    from "./governance/AgentDomainRuntimeGovernanceRuntimeFacade";

import type { AgentDomainRuntimeOrchestrationRuntimeFacade }
    from "./orchestration/AgentDomainRuntimeOrchestrationRuntimeFacade";

import type { AgentDomainLifecycleManager }
    from "../lifecycle/AgentDomainLifecycleManager";


export interface AgentDomainRuntimeBehaviorResult {

    readonly approved: boolean;

    readonly orchestrated: boolean;

    readonly observed: boolean;

    readonly timestamp: string;

}


export class AgentDomainRuntimeBehaviorCoordinator {

    private readonly governance:
        AgentDomainRuntimeGovernanceRuntimeFacade;

    private readonly orchestration:
        AgentDomainRuntimeOrchestrationRuntimeFacade;

    private readonly lifecycle:
        AgentDomainLifecycleManager;


    constructor(
        governance:
            AgentDomainRuntimeGovernanceRuntimeFacade,

        orchestration:
            AgentDomainRuntimeOrchestrationRuntimeFacade,

        lifecycle:
            AgentDomainLifecycleManager,
    ) {

        this.governance = governance;

        this.orchestration = orchestration;

        this.lifecycle = lifecycle;

    }


    public execute(
        context:
            AgentDomainRuntimeContext,

        operation:
            string,

    ): AgentDomainRuntimeBehaviorResult {


        const governanceResult =
            this.governance
                .evaluationEngine()
                .evaluate({
                    context,
                });


        const orchestrationResult =
            this.orchestration
                .orchestrationEngine()
                .orchestrate({
                    domainId:
                        context.runtimeId,

                    operation,

                });


        this.lifecycle.latest(
            context.runtimeId,
        );


        return {

            approved:
                governanceResult.approved,

            orchestrated:
                orchestrationResult.success,

            observed:
                false,

            timestamp:
                new Date().toISOString(),

        };

    }

}