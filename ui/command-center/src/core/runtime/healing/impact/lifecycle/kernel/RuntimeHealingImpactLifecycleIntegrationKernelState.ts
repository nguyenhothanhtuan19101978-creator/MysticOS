/**
 * MysticOS Runtime Healing
 *
 * Runtime Healing Impact Lifecycle Integration Kernel State v1.0
 *
 * Purpose:
 * - Represent composed lifecycle pipeline state
 * - Provide final observation surface
 *
 * Boundary:
 * - Read only
 * - No execution
 * - No authorization creation
 * - No mutation
 */


export type RuntimeHealingImpactLifecycleIntegrationKernelStatus =
    | "READY"
    | "WAITING_REVIEW"
    | "BLOCKED";



export interface RuntimeHealingImpactLifecycleIntegrationKernelState {


    module:
        "RUNTIME_HEALING_IMPACT_LIFECYCLE_INTEGRATION_KERNEL";


    status:
        RuntimeHealingImpactLifecycleIntegrationKernelStatus;


    reason:
        string;


    evidenceId:
        string | null;


    confidence:
        number;


    readonly:
        true;


    createdAt:
        number;
}