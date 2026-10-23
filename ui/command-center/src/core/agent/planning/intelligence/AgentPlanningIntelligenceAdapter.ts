/**
 * MysticOS Agent Planning Intelligence Adapter
 *
 * MCK-086.3
 *
 * Provides intelligence projection
 * from planning artifacts.
 *
 * Rules:
 * - MUST NOT create plans
 * - MUST NOT execute actions
 * - MUST NOT mutate runtime state
 */


import type {
    AgentPlanningContract
} from "../AgentPlanningContract";


import type {
    AgentPlanningEvidence
} from "../evidence/AgentPlanningEvidence";


export interface AgentPlanningIntelligenceSnapshot {

    planningId: string;

    objective: string;

    confidence: number;

    stepCount: number;

    priority: string;

    evidenceId: string;

}


export class AgentPlanningIntelligenceAdapter {


    createSnapshot(
        contract: AgentPlanningContract,
        evidence: AgentPlanningEvidence
    ): AgentPlanningIntelligenceSnapshot {


        return {

            planningId: contract.id,

            objective: contract.objective,

            confidence: evidence.confidence,

            stepCount: evidence.stepCount,

            priority: contract.priority,

            evidenceId: evidence.id

        };

    }

}