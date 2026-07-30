import { ContextPatternAnalyzer } from "./ContextPatternAnalyzer";
import { ConfidenceAdjustment } from "./ConfidenceAdjustment";

export class AdaptiveContextLearner {

    private analyzer =
        new ContextPatternAnalyzer();

    private confidence =
        new ConfidenceAdjustment();


    learn(context: unknown) {

        const pattern =
            this.analyzer.analyze(context);

        return this.confidence.adjust({
            context,
            pattern
        });

    }

}
