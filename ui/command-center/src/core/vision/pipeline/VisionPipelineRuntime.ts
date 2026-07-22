import { visionRegistry } from "../VisionRegistry";
import { visionPipeline } from "./VisionPipeline";
import { visionAnalyzer } from "./VisionAnalyzer";

export class VisionPipelineRuntime {

    async tick() {

        const frame =
            visionRegistry.latest();

        if (!frame) return;

        const objects =
            await visionPipeline.process(frame);

        await visionAnalyzer.analyze(objects);

    }

}

export const visionPipelineRuntime =
    new VisionPipelineRuntime();