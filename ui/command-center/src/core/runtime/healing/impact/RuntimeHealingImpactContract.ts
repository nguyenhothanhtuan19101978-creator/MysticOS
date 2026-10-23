/**
 * Runtime Healing Impact Contract
 *
 * Foundation contract for the Runtime Healing Impact pipeline.
 *
 * Flow
 * ----
 * Request
 *      ↓
 * Context
 *      ↓
 * Lifecycle
 *      ↓
 * Result
 */

export type RuntimeHealingImpactLifecycleState =
    | "created"
    | "validated"
    | "authorized"
    | "approved"
    | "executing"
    | "completed"
    | "failed";

export interface RuntimeHealingImpactRequest {

    id: string;

    source: string;

    capability: string;

    action: string;

    requestedAt: string;

    payload?: unknown;

    metadata?: Record<string, unknown>;

}

export interface RuntimeHealingImpactContext {

    traceId: string;

    executionId: string;

    runtimeId?: string;

    governanceId?: string;

    boundaryId?: string;

    initiatedBy: string;

    createdAt: string;

    metadata?: Record<string, unknown>;

}

export interface RuntimeHealingImpactLifecycle {

    currentState:
        RuntimeHealingImpactLifecycleState;

    previousState?:
        RuntimeHealingImpactLifecycleState;

    updatedAt: string;

}

export interface RuntimeHealingImpactResult {

    success: boolean;

    state:
        RuntimeHealingImpactLifecycleState;

    completedAt: string;

    message?: string;

    payload?: unknown;

}

export interface RuntimeHealingImpactEvent {

    id: string;

    traceId: string;

    timestamp: string;

    source: string;

    state:
        RuntimeHealingImpactLifecycleState;

    message: string;

    payload?: unknown;

}

export interface RuntimeHealingImpactContract {

    request:
        RuntimeHealingImpactRequest;

    context:
        RuntimeHealingImpactContext;

    lifecycle:
        RuntimeHealingImpactLifecycle;

    result?:
        RuntimeHealingImpactResult;

    events:
        RuntimeHealingImpactEvent[];

}