import {
    MCKLearningMemoryAdapter
} from "../MCKLearningMemoryAdapter";


import {
    MCKLearningIntelligenceEngine
} from "../MCKLearningIntelligenceEngine";



export class MCKLearningIntegrationTest {



    run(){


        const memory =
            new MCKLearningMemoryAdapter();



        memory.store({

            recordId:
                "MEM-001",


            mckId:
                "MCK-AUTO-015.3",


            outcome:
                "SUCCESS",


            decision:
                "EXECUTE",


            confidence:
                0.9,


            lesson:
                "Execution pattern validated",


            timestamp:
                Date.now()

        });



        const engine =
            new MCKLearningIntelligenceEngine();



        const insight =
            engine.analyze(

                memory.recall()

            );



        return {


            success:
                insight.confidenceAdjustment > 0,


            recommendation:
                insight.recommendation


        };


    }


}