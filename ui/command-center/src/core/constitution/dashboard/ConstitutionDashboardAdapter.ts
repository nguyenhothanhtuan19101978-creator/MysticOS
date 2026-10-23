/**
 * MysticOS Constitution Dashboard
 *
 * Constitution Dashboard Adapter v1.0
 *
 * Responsibility:
 * - Convert Query Result
 * - Produce Dashboard State
 *
 * Boundary:
 * - Read only
 * - No authority
 * - No mutation
 * - No execution
 */


import type {
    ConstitutionQueryResult
} from "../query/ConstitutionQueryResult";


import type {
    ConstitutionDashboardState
} from "./ConstitutionDashboardState";



export class ConstitutionDashboardAdapter {



    public adapt(
        result: ConstitutionQueryResult
    ): ConstitutionDashboardState {


        return {


            module:
                "CONSTITUTION_DASHBOARD_SURFACE",


            governanceState:
                result.state
                    .currentObservation
                    ?.status
                    ?? "UNKNOWN",


            observation:
                result.state.currentObservation,


            latestAudit:
                result.state.latestAudit,


            confidence:
                result.state.confidence,


            readonly:
                true,


            updatedAt:
                Date.now()
        };
    }
}