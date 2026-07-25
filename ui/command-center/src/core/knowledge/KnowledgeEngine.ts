// src/core/knowledge/KnowledgeEngine.ts


import type {
    LearningRecord
} from "../learning/LearningRecord";



import type {
    KnowledgeRecord,
    KnowledgeType
} from "./KnowledgeRecord";







/**
 * MysticOS Knowledge Engine
 *
 * Converts learning into
 * persistent knowledge.
 */
export class KnowledgeEngine {



    id = "knowledge-engine";







    /**
     * Transform learning
     * into knowledge
     */
    createKnowledge(

        learning:LearningRecord

    ):

    KnowledgeRecord {



        return {


            id:

                crypto.randomUUID(),



            type:

                this.detectType(
                    learning
                ),



            content:

                learning.conclusion,



            sourceLearningIds:

                [
                    learning.id
                ],



            confidence:

                learning.confidence,



            importance:

                this.calculateImportance(
                    learning
                ),



            createdAt:

                Date.now(),



            updatedAt:

                Date.now()


        };


    }







    /**
     * Detect knowledge category
     */
    private detectType(

        learning:LearningRecord

    ):

    KnowledgeType {



        switch(
            learning.type
        ){


            case "DECISION":

                return "DECISION";



            case "PATTERN":

                return "PATTERN";



            case "OPTIMIZATION":

                return "STRATEGY";



            default:

                return "CONCEPT";


        }


    }







    /**
     * Calculate importance
     */
    private calculateImportance(

        learning:LearningRecord

    ):

    number {


        return Math.min(

            100,

            Math.round(

                (
                    learning.confidence
                    +
                    50

                )
                /
                1.5

            )

        );


    }



}