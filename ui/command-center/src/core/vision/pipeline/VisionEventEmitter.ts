import { eventBus } from "../../events";

export class VisionEventEmitter {

    emitReady() {

        eventBus.publish(

            "vision.pipeline.ready",

            {}

        );

    }

}

export const visionEventEmitter =
    new VisionEventEmitter();