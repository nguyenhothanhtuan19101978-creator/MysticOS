import type { SpatialDashboardView } from "../dashboard/SpatialDashboardView";
import type { SpatialMemoryRecord } from "./SpatialMemoryRecord";


export class SpatialIntelligenceMemoryConnector {


    record(
        view: SpatialDashboardView
    ): SpatialMemoryRecord {


        return {

            module:
                "MCK-SPACE-002.2",


            sceneId:
                view.module,


            status:
                view.status,


            confidence:
                view.confidence,


            timestamp:
                Date.now()

        };

    }

}