import {
    DecisionContextBuilder
} from "../DecisionContextBuilder";


import {
    DecisionIntelligenceEngine
} from "../DecisionIntelligenceEngine";


import {
    DecisionGovernanceBoundary
} from "../DecisionGovernanceBoundary";


import type {
    WorldObservationContract
} from "../../observation/WorldObservationContract";


import type {
    PatternAnalysisResult
} from "../../observation/CrossWorldPatternAnalyzer";



export class ThreeWorldsDecisionIntegrationTest {



    run() {


        const contextBuilder =
            new DecisionContextBuilder();



        const intelligenceEngine =
            new DecisionIntelligenceEngine();



        const governanceBoundary =
            new DecisionGovernanceBoundary();




        const observation:
            WorldObservationContract =
        {

            observationId:
                "OBS-DECISION-001",


            world:
                "MACHINE_WORLD",


            observationType:
                "RUNTIME_STATE",


            severity:
                "WARNING",


            description:
                "Machine runtime degraded",


            timestamp:
                Date.now()

        };




        const pattern:
            PatternAnalysisResult =
        {

            patternDetected:
                true,


            confidence:
                0.82,


            patterns:
                [
                    "RUNTIME_INSTABILITY"
                ]

        };




        const context =
            contextBuilder.build(

                "MACHINE_WORLD",

                [
                    observation
                ],

                pattern

            );




        const decision =
            intelligenceEngine.generate(

                context

            );




        const governance =
            governanceBoundary.evaluate(

                decision

            );




        return {


            contextCreated:
                !!context.contextId,


            decisionCreated:
                !!decision.decisionId,


            decisionStatus:
                decision.status,


            governanceEvaluated:
                !!governance,


            approved:
                governance.approved,


            riskLevel:
                governance.riskLevel,


            confidence:
                governance.confidence

        };

    }

}