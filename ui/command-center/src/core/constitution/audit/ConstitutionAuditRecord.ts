/**
 * MysticOS Constitution Audit
 *
 * Constitution Audit Record Model v1.0
 *
 * Purpose:
 * - Store immutable Constitution observations
 * - Preserve historical governance awareness
 *
 * Boundary:
 * - Read only
 * - No mutation
 * - No authority
 * - No execution
 */


import type {
    ConstitutionGovernanceObservation
} from "../observation/ConstitutionGovernanceObservation";



export type ConstitutionAuditEventType =
    | "OBSERVATION_CREATED"
    | "STATE_REVIEWED";



export interface ConstitutionAuditRecord {


    auditId:
        string;


    eventType:
        ConstitutionAuditEventType;


    evidenceId:
        string;


    observationId:
        string;


    observation:
        ConstitutionGovernanceObservation;


    timestamp:
        number;


    readonly:
        true;
}