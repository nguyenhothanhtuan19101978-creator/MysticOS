/**
 * MysticOS Runtime Constitution Awareness
 *
 * Runtime Constitution Awareness Bridge v1.0
 *
 * Responsibility:
 * - Convert Constitution Dashboard State
 * - Expose runtime awareness snapshot
 *
 * Boundary:
 * - Observation only
 * - Read only
 * - No authority
 * - No mutation
 * - No execution
 */


import type {
    ConstitutionDashboardState
} from "../../constitution/dashboard/ConstitutionDashboardState";


import type {
    RuntimeConstitutionAwarenessState
} from "./RuntimeConstitutionAwarenessState";



export class RuntimeConstitutionAwarenessBridge {



    public observe(
        dashboardState:
            ConstitutionDashboardState
    ):
        RuntimeConstitutionAwarenessState {



        return {


            module:
                "RUNTIME_CONSTITUTION_AWARENESS_BRIDGE",


            status:
                this.resolveStatus(
                    dashboardState.governanceState
                ),


            constitutionStatus:
                dashboardState.governanceState,


            confidence:
                dashboardState.confidence,


            evidenceId:
                dashboardState.observation
                    ?.evidenceId
                    ?? null,


            readonly:
                true,


            updatedAt:
                Date.now()
        };
    }




    private resolveStatus(
        governanceState:
            string
    ):
        RuntimeConstitutionAwarenessState["status"] {



        switch (
            governanceState
        ) {


            case "ESCALATION":

                return "DEGRADED";


            case "ATTENTION":

                return "DEGRADED";


            case "NORMAL":

                return "CONNECTED";


            default:

                return "UNAVAILABLE";
        }
    }
}