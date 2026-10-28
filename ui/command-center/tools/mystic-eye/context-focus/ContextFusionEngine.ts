import { ContextSignalMerger } from "./ContextSignalMerger";
import { ContextInsightGenerator } from "./ContextInsightGenerator";


export class ContextFusionEngine {

    private merger =
        new ContextSignalMerger();

    private insight =
        new ContextInsightGenerator();


    fuse(inputs: unknown[]) {

        const merged =
            this.merger.merge(inputs);

        return {
            intelligence: merged,
            insight:
                this.insight.generate(merged)
        };

    }

}
