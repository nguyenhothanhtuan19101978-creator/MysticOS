import type { OperationalScheduleComparisonContext }
from "./OperationalScheduleComparisonContext";


import type { ScheduleComparisonResult }
from "./ScheduleComparisonResult";


export class ScheduleComparisonEngine {


    compare(

        context:
        OperationalScheduleComparisonContext

    ):ScheduleComparisonResult {


        return {


            scheduleId:
            context.currentSnapshot.id,


            deviation:
            "NO_CHANGE",


            evidence:
            "Comparison initialized"


        };


    }


}
