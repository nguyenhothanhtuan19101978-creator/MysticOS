import { IntelligenceConsensusManager }
from "./IntelligenceConsensusManager";

import { KnowledgeExchangeProtocol }
from "./KnowledgeExchangeProtocol";

import { CollectiveInsightAggregator }
from "./CollectiveInsightAggregator";


export class CollectiveIntelligenceEngine {


    private consensus =
        new IntelligenceConsensusManager();


    private exchange =
        new KnowledgeExchangeProtocol();


    private aggregator =
        new CollectiveInsightAggregator();



    process(sources: unknown[]) {


        const packets =
            sources.map(source =>
                this.exchange.exchange(
                    "intelligence-source",
                    source
                )
            );


        const consensus =
            this.consensus.analyze(
                packets
            );


        const insight =
            this.aggregator.aggregate(
                packets
            );


        return {

            consensus,

            insight

        };

    }


}
