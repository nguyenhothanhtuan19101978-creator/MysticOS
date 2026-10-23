/**
 * MysticOS Agent Planning Governance Boundary
 *
 * MCK-086.4
 *
 * Defines governance boundary
 * for planning intelligence.
 *
 * Rules:
 * - MUST NOT execute plans
 * - MUST NOT mutate runtime state
 * - MUST provide governance decision
 */


import type {
    AgentPlanningIntelligenceSnapshot
} from "../intelligence/AgentPlanningIntelligenceAdapter";


export type AgentPlanningGovernanceDecision =
    | "ALLOW"
    | "REVIEW"
    | "BLOCK";


export interface AgentPlanningGovernanceResult {


    decision: AgentPlanningGovernanceDecision;


    planningId: string;


    confidence: number;


    reason: string;


}


export class AgentPlanningGovernanceBoundary {


    evaluate(
        snapshot: AgentPlanningIntelligenceSnapshot
    ): AgentPlanningGovernanceResult {


        if (snapshot.confidence >= 0.8) {

            return {

                decision: "ALLOW",

                planningId: snapshot.planningId,

                confidence: snapshot.confidence,

                reason:
                    "Planning confidence within governance threshold."

            };

        }


        if (snapshot.confidence >= 0.5) {

            return {

                decision: "REVIEW",

                planningId: snapshot.planningId,

                confidence: snapshot.confidence,

                reason:
                    "Planning requires additional review."

            };

        }


        return {

            decision: "BLOCK",

            planningId: snapshot.planningId,

            confidence: snapshot.confidence,

            reason:
                "Planning confidence below governance threshold."

        };

    }

}