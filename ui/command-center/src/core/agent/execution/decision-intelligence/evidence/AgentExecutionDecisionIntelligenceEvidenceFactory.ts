/**
 * Agent Execution Decision Intelligence Evidence Factory
 *
 * MCK-030.1
 *
 * Responsible for creating immutable evidence records.
 *
 * MUST NOT contain:
 * - execution logic
 * - governance decisions
 * - persistence logic
 */


import type {
    AgentExecutionDecisionIntelligenceEvidence
} from "./AgentExecutionDecisionIntelligenceEvidence";


export interface AgentExecutionDecisionIntelligenceEvidenceInput {

    readonly source: string;

    readonly confidence: number;

    readonly observation: string;

    readonly metadata?: Readonly<Record<string, unknown>>;
}


export class AgentExecutionDecisionIntelligenceEvidenceFactory {


    static create(
        input: AgentExecutionDecisionIntelligenceEvidenceInput
    ): AgentExecutionDecisionIntelligenceEvidence {


        return {

            id: crypto.randomUUID(),

            timestamp: new Date().toISOString(),

            source: input.source,

            confidence: input.confidence,

            observation: input.observation,

            metadata: input.metadata

        };
    }
}