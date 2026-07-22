import type { VisionFrame } from "./VisionTypes";

class VisionRegistry {

    private latestFrame?: VisionFrame;

    update(frame: VisionFrame) {

        this.latestFrame = frame;

    }

    latest() {

        return this.latestFrame;

    }

}

export const visionRegistry =
    new VisionRegistry();