export class CollectiveInsightAggregator {


    aggregate(insights: unknown[]) {

        return {

            insights,

            unified: true,

            confidence: 0.5

        };

    }


}
