import type {
 OperationalRealityMemoryRecord
}
from "../contracts/OperationalRealityMemoryContract";



export class OperationalMemoryConsolidationEngine {



 consolidate(
    timeline:
    {
        routeId:string;
        routeName:string;
        driver:string;
        startTime:string;
        endTime:string;
    }[],
    date:string
 )
 :
 OperationalRealityMemoryRecord[]
 {



    return timeline.map(
        item => ({


            memoryId:
            `${item.routeId}-${date}`,


            routeId:
            item.routeId,


            routeName:
            item.routeName,


            date,


            driver:
            item.driver,


            departureTime:
            item.startTime,


            arrivalTime:
            item.endTime,


            source:
            "TIMELINE_IMPORT"


        })
    );


 }


}

