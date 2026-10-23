/**
 * Runtime Observability Event
 *
 * Unified event model shared by:
 * - Runtime Trace
 * - Metrics
 * - Audit
 * - Health
 * - Runtime Healing
 * - Command Center
 */


export type RuntimeObservabilityEventType =
    | "trace"
    | "metric"
    | "health"
    | "audit";


export type RuntimeObservabilityStatus =
    | "success"
    | "failure"
    | "warning"
    | "critical"
    | "unknown";



export interface RuntimeObservabilityEvent {


    id: string;


    timestamp: string;


    type: RuntimeObservabilityEventType;


    source: string;


    service?: string;


    capability?: string;


    caller?: string;


    traceId?: string;


    parentTraceId?: string;


    status: RuntimeObservabilityStatus;


    durationMs?: number;


    payload?: unknown;


    metadata?: Record<string, unknown>;

}