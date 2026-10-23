import type { Detector } from "./Detector";
import type { VisionFrame } from "../VisionTypes";
import type { VisionObject } from "../pipeline/VisionObject";

export class WindowDetector implements Detector {

    readonly id = "window";

    async detect(
        _frame: VisionFrame
    ): Promise<VisionObject[]> {

        void _frame;
        return [];

    }

}

export const windowDetector =
    new WindowDetector();