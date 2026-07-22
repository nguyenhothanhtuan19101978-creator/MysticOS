import type { Detector } from "./Detector";
import type { VisionFrame } from "../VisionTypes";
import type { VisionObject } from "../pipeline/VisionObject";

export class ButtonDetector implements Detector {

    readonly id = "button";

    async detect(
        _frame: VisionFrame
    ): Promise<VisionObject[]> {
        return [];
    }

}

export const buttonDetector = new ButtonDetector();