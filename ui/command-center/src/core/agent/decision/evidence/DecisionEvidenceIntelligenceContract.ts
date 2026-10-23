/**
 * MysticOS Decision Evidence Intelligence Contract
 *
 * MCK-099.1
 *
 * Defines read-only evidence intelligence boundary
 * for Decision Intelligence.
 *
 * MUST NOT:
 * - execute decisions
 * - mutate decision state
 * - override governance outcome
 */


export interface DecisionEvidenceIntelligenceContract {


    readonly module:
        "DECISION_EVIDENCE_INTELLIGENCE";


    readonly evidenceId:
        string;


    readonly decisionId:
        string;


    readonly confidence:
        number;


    readonly traceable:
        boolean;


    readonly observedAt:
        number;


}
