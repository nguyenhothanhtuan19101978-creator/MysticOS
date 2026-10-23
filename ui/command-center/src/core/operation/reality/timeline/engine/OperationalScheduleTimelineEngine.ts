import type {
 OperationalScheduleTimelineItem
}
from "../contracts/OperationalScheduleTimelineContract";


export class OperationalScheduleTimelineEngine {



 generate(
    assignments:
    {
        mst:string;
        routeName:string;
        driver:string;
        departureTime:string;
        arrivalTime:string;
    }[]
 )
 : OperationalScheduleTimelineItem[] {



    return assignments.map(
        assignment => ({


            routeId:
            assignment.mst,


            routeName:
            assignment.routeName,


            driver:
            assignment.driver,


            startTime:
            assignment.departureTime,


            endTime:
            assignment.arrivalTime


        })
    );


 }


}

