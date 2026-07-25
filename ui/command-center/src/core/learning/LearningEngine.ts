// src/core/learning/LearningEngine.ts


import type {
    LearningRecord,
    LearningType
} from "./LearningRecord";



import type {
    MemoryInsight
} from "../memory/MemoryAnalyzer";





/**
 * MysticOS Learning Engine
 *
 * Converts analyzed experience
 * into reusable knowledge.
 */
export class LearningEngine {



    id = "learning-engine";






    /**
     * Create learning from insight
     */
    learn(
        insight: MemoryInsight
    ): LearningRecord {



        return {


            id:
                crypto.randomUUID(),



            type:
                this.detectType(
                    insight
                ),



            sourceMemoryIds:
                [],



            conclusion:

                insight.summary,



            confidence:

                this.calculateConfidence(
                    insight
                ),



            createdAt:

                Date.now()


        };

    }







    /**
     * Detect learning category
     */
    private detectType(
        insight: MemoryInsight
    ): LearningType {



        if(
            insight.important > 0
        ){

            return "PATTERN";

        }



        return "KNOWLEDGE";

    }







    /**
     * Calculate confidence
     */
    private calculateConfidence(
        insight:MemoryInsight
    ):number {



        if(
            insight.total === 0
        ){

            return 0;

        }



        const ratio =

            insight.important /
            insight.total;



        return Math.min(
            100,
            Math.round(
                ratio * 100
            )
        );

    }



}