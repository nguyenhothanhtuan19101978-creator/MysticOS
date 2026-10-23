import type { Detector } from "./Detector";
import type { VisionFrame } from "../VisionTypes";
import type { VisionObject } from "../pipeline/VisionObject";

export class TextDetector implements Detector {

    readonly id = "text";

    async detect(
        _frame: VisionFrame
    ): Promise<VisionObject[]> {

        return [];

    }

}

export const textDetector =
    new TextDetector();