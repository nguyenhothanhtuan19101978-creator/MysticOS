export type VisionProviderId =
    | "browser"
    | "desktop"
    | "window";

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

export interface VisionFrame {

    provider: VisionProviderId;

    timestamp: number;

    width: number;

    height: number;

    image?: ImageBitmap | Blob | string;

}