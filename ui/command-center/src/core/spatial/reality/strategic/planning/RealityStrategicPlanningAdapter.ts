export class RealityStrategicPlanningAdapter {


static adapt(
recommendation:any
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
