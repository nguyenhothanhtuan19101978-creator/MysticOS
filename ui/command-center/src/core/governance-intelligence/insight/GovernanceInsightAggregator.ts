import type {
    GovernanceInsight
} from "../GovernanceInsight";



export interface GovernanceInsightMetrics {


    score:number;


    source:string;


}



export class GovernanceInsightAggregator {



    aggregate(

        insights:GovernanceInsight[]

    ):

    GovernanceInsightMetrics[] {



        return insights.map(

            insight => ({


                score:

                    insight.confidence,


                source:

                    insight.source



            })

        );


    }



}



export const governanceInsightAggregator =
    new GovernanceInsightAggregator();

