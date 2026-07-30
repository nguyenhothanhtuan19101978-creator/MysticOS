export interface AbstractKnowledge {

    concept: string;

    confidence: number;

}


export class KnowledgeAbstractionManager {


    abstract(
        pattern: unknown
    ): AbstractKnowledge {


        return {

            concept:
                "abstracted-intelligence-knowledge",

            confidence:
                0.5

        };

    }


}
