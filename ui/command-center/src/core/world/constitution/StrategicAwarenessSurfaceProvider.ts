import type {
  StrategicAwarenessMetric,
  StrategicAwarenessSurface,
  StrategicAwarenessSurfaceProvider as StrategicAwarenessSurfaceProviderContract
} from "./StrategicAwarenessSurfaceContract";


import {
  strategicPlanningWorldStateProjectionProvider
} from "./StrategicPlanningWorldStateProjectionProvider";



export class StrategicAwarenessSurfaceProvider
implements StrategicAwarenessSurfaceProviderContract {


  getSurface():
    StrategicAwarenessSurface {


    const projection =
      strategicPlanningWorldStateProjectionProvider.project();



    const metrics: StrategicAwarenessMetric[] = [
      {
        id:
          "strategic.total-plans",

        name:
          "Total Strategic Plans",

        value:
          projection.totalPlans,

        status:
          projection.totalPlans > 0
            ? "HEALTHY"
            : "WARNING"
      },


      {
        id:
          "strategic.active-plans",

        name:
          "Active Strategic Plans",

        value:
          projection.activePlans,

        status:
          projection.activePlans > 0
            ? "HEALTHY"
            : "WARNING"
      },


      {
        id:
          "strategic.completed-plans",

        name:
          "Completed Strategic Plans",

        value:
          projection.completedPlans,

        status:
          "HEALTHY"
      }
    ];



    return {

      surfaceId:
        crypto.randomUUID(),


      timestamp:
        Date.now(),


      awarenessLevel:
        projection.totalPlans > 0
          ? "ACTIVE"
          : "OBSERVING",


      health:
        projection.totalPlans >= 0
          ? "HEALTHY"
          : "DEGRADED",


      metrics,


      signals: [

        {
          signalId:
            projection.projectionId,

          source:
            "StrategicPlanningWorldStateProjection",

          level:
            projection.totalPlans > 0
              ? "ACTIVE"
              : "OBSERVING",

          message:
            "Strategic planning awareness projection updated.",

          timestamp:
            projection.timestamp
        }

      ]

    };

  }

}


export const strategicAwarenessSurfaceProvider =
  new StrategicAwarenessSurfaceProvider();


