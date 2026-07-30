import { InsightClassificationModel }
from "./InsightClassificationModel";

import { InsightPriorityRanker }
from "./InsightPriorityRanker";

import { InsightKnowledgeConnector }
from "./InsightKnowledgeConnector";


export class ContextInsightEngine {


    private classifier =
        new InsightClassificationModel();


    private ranker =
        new InsightPriorityRanker();


    private connector =
        new InsightKnowledgeConnector();



    generate(context: unknown) {


        const classification =
            this.classifier.classify(context);


        const priority =
            this.ranker.rank(context);


        const knowledge =
            this.connector.connect(context);


        return {

            classification,

            priority,

            knowledge

        };

    }


}
