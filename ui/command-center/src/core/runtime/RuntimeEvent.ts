// src/core/intelligence/runtime/RuntimeEvent.ts

export type RuntimeEventLevel =
    | "info"
    | "warning"
    | "error"
    | "critical";



export interface RuntimeEvent {

    id: string;

    timestamp: number;

    type: string;

    source: string;

    level: RuntimeEventLevel;

    payload?: unknown;

}
