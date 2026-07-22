import type { VisionObject } from "./VisionObject";

export class VisionAnalyzer {

    async analyze(

        objects: VisionObject[]

    ) {

        console.log(

            "[Vision Analyzer]",

            objects.length,

            "objects"

        );

    }

}

export const visionAnalyzer =
    new VisionAnalyzer();