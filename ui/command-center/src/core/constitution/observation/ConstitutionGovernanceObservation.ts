/**
 * MysticOS Constitution Governance Observation
 *
 * Governance Observation Model v1.0
 *
 * Purpose:
 * - Combine Constitution Intelligence outputs
 * - Provide audit/awareness observation record
 *
 * Boundary:
 * - Read only
 * - No authority
 * - No mutation
 * - No execution
 */


import type {
    ConstitutionInsight
} from "../intelligence/ConstitutionInsight";


import type {
    ConstitutionReasoningInsight
} from "../reasoning/ConstitutionReasoningInsight";



export type ConstitutionObservationStatus =
    | "NORMAL"
    | "ATTENTION"
    | "ESCALATION";



export interface ConstitutionGovernanceObservation {


    observationId:
        string;


    evidenceId:
        string;


    status:
        ConstitutionObservationStatus;


    insight:
        ConstitutionInsight;


    reasoning:
        ConstitutionReasoningInsight;


    summary:
        string;


    confidence:
        number;


    readonly:
        true;


    createdAt:
        number;
}