export class RealityStrategicPlanningAdapter {


static adapt(
recommendation:{ strategy: unknown; confidence: number; evidence: Array<Record<string, unknown>>; timestamp: unknown }
){


return {


strategy:
recommendation.strategy,


confidence:
recommendation.confidence,


evidence:
recommendation.evidence,


timestamp:
recommendation.timestamp


};


}

}
