import type { VisionFrame } from "../VisionTypes";
import type { VisionObject } from "./VisionObject";

export class VisionPipeline {

    async process(

        frame: VisionFrame

    ): Promise<VisionObject[]> {

        console.log(

            "[Vision Pipeline] Processing frame",

            frame.provider

        );

        return [];

    }

}

export const visionPipeline =
    new VisionPipeline();