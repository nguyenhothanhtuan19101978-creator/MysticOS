import { detectorRegistry } from "./DetectorRegistry";
import type { VisionFrame } from "../VisionTypes";
import type { VisionObject } from "../pipeline/VisionObject";

export class DetectorRuntime {

    async detect(
        frame: VisionFrame
    ) {

        const objects: VisionObject[] = [];

        for (const detector of detectorRegistry.list()) {

            const result =
                await detector.detect(frame);

            objects.push(...result);

        }

        return objects;

    }

}

export const detectorRuntime =
    new DetectorRuntime();