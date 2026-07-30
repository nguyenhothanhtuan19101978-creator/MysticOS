import { ContextHypothesisBuilder } 
from "./ContextHypothesisBuilder";

import { ContextEvidenceAnalyzer } 
from "./ContextEvidenceAnalyzer";

import { ContextReasoningReportBuilder } 
from "./ContextReasoningReport";


export class ContextReasoningEngine {


    private hypothesis =
        new ContextHypothesisBuilder();


    private evidence =
        new ContextEvidenceAnalyzer();


    private report =
        new ContextReasoningReportBuilder();



    reason(context: unknown) {


        const hypothesis =
            this.hypothesis.build(context);


        const evidence =
            this.evidence.analyze(context);


        return this.report.create(
            hypothesis,
            evidence
        );

    }


}
