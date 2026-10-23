/**
 * MysticOS Constitution Command Surface
 *
 * Constitution Command State Model v1.0
 *
 * Purpose:
 * - Define readonly state exposed to Command Center
 * - Provide governance awareness data
 *
 * Boundary:
 * - Read only
 * - No authority
 * - No mutation
 * - No execution
 */


import type {
    ConstitutionGovernanceObservation
} from "../observation/ConstitutionGovernanceObservation";


import type {
    ConstitutionAuditRecord
} from "../audit/ConstitutionAuditRecord";



export interface ConstitutionCommandState {


    module:
        "CONSTITUTION_COMMAND_SURFACE";


    currentObservation:
        ConstitutionGovernanceObservation
        | null;


    latestAudit:
        ConstitutionAuditRecord
        | null;


    auditCount:
        number;


    confidence:
        number;


    readonly:
        true;


    updatedAt:
        number;
}