import type { VisionObject } from "../vision/pipeline/VisionObject";
import type { ScreenModel } from "./ScreenModel";

export class PerceptionEngine {

    build(
        objects: VisionObject[]
    ): ScreenModel {

        return {

            timestamp: Date.now(),

            nodes: objects.map(o => ({

                id: o.id,

                type: o.type,

                label: o.label,

            })),

            relationships: [],

        };

    }

}

export const perceptionEngine =
    new PerceptionEngine();