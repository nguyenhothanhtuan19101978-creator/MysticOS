/**
 * MysticOS Constitution Dashboard
 *
 * Constitution Dashboard State Model v1.0
 *
 * Purpose:
 * - Define readonly dashboard state
 * - Adapt Constitution query output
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



export interface ConstitutionDashboardState {


    module:
        "CONSTITUTION_DASHBOARD_SURFACE";


    governanceState:
        string;


    observation:
        ConstitutionGovernanceObservation
        | null;


    latestAudit:
        ConstitutionAuditRecord
        | null;


    confidence:
        number;


    readonly:
        true;


    updatedAt:
        number;
}