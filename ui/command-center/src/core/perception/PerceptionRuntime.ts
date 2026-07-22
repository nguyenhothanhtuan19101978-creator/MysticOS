import { perceptionEngine } from "./PerceptionEngine";
import { perceptionRegistry } from "./PerceptionRegistry";
import type { VisionObject } from "../vision/pipeline/VisionObject";

export class PerceptionRuntime {

    update(
        objects: VisionObject[]
    ) {

        const model =
            perceptionEngine.build(objects);

        perceptionRegistry.update(model);

    }

}

export const perceptionRuntime =
    new PerceptionRuntime();