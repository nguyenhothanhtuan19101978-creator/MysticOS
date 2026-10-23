/**
 * Agent Execution Decision Intelligence Evidence Validator
 *
 * MCK-030.2
 *
 * Validates evidence integrity before governance processing.
 *
 * MUST NOT contain:
 * - mutation logic
 * - persistence logic
 * - execution logic
 * - governance decision logic
 */


import type {
    AgentExecutionDecisionIntelligenceEvidence
} from "./AgentExecutionDecisionIntelligenceEvidence";


export class AgentExecutionDecisionIntelligenceEvidenceValidator {


    static validate(
        evidence: AgentExecutionDecisionIntelligenceEvidence
    ): boolean {


        if (!evidence.id) {
            return false;
        }


        if (!evidence.timestamp) {
            return false;
        }


        if (!evidence.source) {
            return false;
        }


        if (
            typeof evidence.confidence !== "number" ||
            evidence.confidence < 0 ||
            evidence.confidence > 1
        ) {
            return false;
        }


        if (!evidence.observation) {
            return false;
        }


        return true;
    }
}