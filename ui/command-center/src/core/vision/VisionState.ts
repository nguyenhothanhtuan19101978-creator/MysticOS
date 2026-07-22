import type {
    VisionSource,
    VisionLevel,
} from "./VisionTypes";

import type { CaptureFrame } from "./capture";

export interface VisionState {

    id: string;

    source: VisionSource;

    level: VisionLevel;

    message: string;

    timestamp: number;

}

export interface VisionRuntimeState {

    status:
        | "OFFLINE"
        | "ONLINE"
        | "CAPTURING"
        | "ANALYZING";

    lastFrame?: CaptureFrame;

    lastCapture?: number;

}