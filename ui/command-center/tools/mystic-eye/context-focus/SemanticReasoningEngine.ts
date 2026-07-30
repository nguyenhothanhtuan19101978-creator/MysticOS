import { ContextMeaningAnalyzer }
from "./ContextMeaningAnalyzer";

import { KnowledgeInferenceEngine }
from "./KnowledgeInferenceEngine";

import { ReasoningConfidenceManager }
from "./ReasoningConfidenceManager";


export class SemanticReasoningEngine {


    private analyzer =
        new ContextMeaningAnalyzer();


    private inference =
        new KnowledgeInferenceEngine();


    private confidence =
        new ReasoningConfidenceManager();



    reason(context: unknown) {


        const meaning =
            this.analyzer.analyze(
                context
            );


        const result =
            this.inference.infer(
                meaning
            );


        return this.confidence.evaluate(
            result
        );

    }


}
