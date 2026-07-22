import type { VisionFrame } from "../VisionTypes";
import type { VisionObject } from "../pipeline/VisionObject";

export interface Detector {

    readonly id: string;

    detect(
        frame: VisionFrame
    ): Promise<VisionObject[]>;

}