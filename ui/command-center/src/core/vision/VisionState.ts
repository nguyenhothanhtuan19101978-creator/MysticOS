export type VisionSource =
    | "runtime"
    | "graph"
    | "workflow"
    | "kernel"
    | "system";

export type VisionLevel =
    | "info"
    | "warning"
    | "error"
    | "critical";

export interface VisionState {

    id: string;

    source: VisionSource;

    level: VisionLevel;

    message: string;

    timestamp: number;

}