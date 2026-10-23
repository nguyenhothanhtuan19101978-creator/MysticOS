import {
    MCKDecisionIntelligenceEngine
} from "../MCKDecisionIntelligenceEngine";



export class MCKDecisionIntelligenceTest {



    run(){



        const engine =
            new MCKDecisionIntelligenceEngine();



        const result =
            engine.decide({

                mckId:
                    "MCK-AUTO-015.2",


                executionScore:
                    0.90,


                governanceScore:
                    1.0,


                evidenceScore:
                    1.0,


                riskScore:
                    0.1,


                timestamp:
                    Date.now()

            });



        return {


            success:
                result.action ===
                "EXECUTE",


            action:
                result.action,


            confidence:
                result.confidence

        };


    }


}