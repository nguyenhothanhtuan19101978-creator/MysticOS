import { IntelligenceSourceManager }
from "./IntelligenceSourceManager";

import { ConsensusKnowledgeAggregator }
from "./ConsensusKnowledgeAggregator";

import { UnifiedInsightModel }
from "./UnifiedInsightModel";


export class CollectiveFusionEngine {


    private sources =
        new IntelligenceSourceManager();


    private consensus =
        new ConsensusKnowledgeAggregator();


    private insight =
        new UnifiedInsightModel();



    fuse(
        inputs: unknown[]
    ) {


        const collected =
            this.sources.collect(
                inputs
            );


        const knowledge =
            this.consensus.aggregate(
                collected
            );


        return this.insight.create(
            knowledge
        );

    }


}
