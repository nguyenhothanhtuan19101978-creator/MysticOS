import { InsightDiscoveryModel }
from "./InsightDiscoveryModel";

import { InsightRankingEngine }
from "./InsightRankingEngine";

import { InsightValidationManager }
from "./InsightValidationManager";


export class AutonomousInsightEngine {


    private discovery =
        new InsightDiscoveryModel();


    private ranking =
        new InsightRankingEngine();


    private validation =
        new InsightValidationManager();



    generate(reasoning: unknown) {


        const insight =
            this.discovery.discover(
                reasoning
            );


        const ranking =
            this.ranking.rank(
                insight
            );


        return this.validation.validate({

            insight,

            ranking

        });

    }


}
