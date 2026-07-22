import type { CaptureFrame } from "./capture";
import type { VisionRuntimeState } from "./VisionState";

class VisionManager {

    private state: VisionRuntimeState = {

        status: "OFFLINE",

    };

    updateFrame(frame: CaptureFrame) {

        this.state.lastFrame = frame;

        this.state.lastCapture = frame.timestamp;

        this.state.status = "ONLINE";

    }

    setStatus(
        status: VisionRuntimeState["status"]
    ) {

        this.state.status = status;

    }

    getState() {

        return this.state;

    }

    reset() {

        this.state = {

            status: "OFFLINE",

        };

    }

}

export const visionManager =
    new VisionManager();