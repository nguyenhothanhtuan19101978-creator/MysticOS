/**
 * MysticOS Agent Planning Contract
 *
 * MCK-086.1
 *
 * Defines planning intent generated
 * after reasoning phase.
 *
 * Rules:
 * - MUST NOT execute actions
 * - MUST NOT mutate runtime state
 * - MUST provide explainable plan structure
 */


export type AgentPlanningPriority =
    | "LOW"
    | "MEDIUM"
    | "HIGH"
    | "CRITICAL";


export interface AgentPlanningStep {

    id: string;

    description: string;

    order: number;

}


export interface AgentPlanningContract {

    id: string;


    /**
     * Source reasoning reference
     */
    reasoningEvidenceId: string;


    /**
     * Planning objective
     */
    objective: string;


    /**
     * Generated plan steps
     */
    steps: AgentPlanningStep[];


    /**
     * Planning confidence
     */
    confidence: number;


    /**
     * Priority classification
     */
    priority: AgentPlanningPriority;


    /**
     * Creation timestamp
     */
    createdAt: number;

}