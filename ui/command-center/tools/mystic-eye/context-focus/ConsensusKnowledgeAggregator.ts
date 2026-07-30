export interface ConsensusKnowledge {

    knowledge: string;

    confidence: number;

}


export class ConsensusKnowledgeAggregator {


    aggregate(
        sources: unknown[]
    ): ConsensusKnowledge {


        return {

            knowledge:
                "collective-consensus-knowledge",

            confidence:
                0.5

        };

    }


}
