import type { AgentExecutionPlan } from "../AgentExecutionPlan";
import type { AgentExecutionGovernanceContract } from "./AgentExecutionGovernanceContract";
import type { AgentExecutionGovernanceResult } from "./AgentExecutionGovernanceResult";

export class AgentExecutionGovernanceEvaluationEngine {

    private readonly governance:
        AgentExecutionGovernanceContract;

    constructor(
        governance: AgentExecutionGovernanceContract,
    ) {
        this.governance = governance;
    }

    evaluate(
        plan: AgentExecutionPlan,
    ): AgentExecutionGovernanceResult {

        return this.governance.evaluate(
            plan,
        );

    }

}