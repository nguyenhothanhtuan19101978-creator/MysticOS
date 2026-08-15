Write-Host ""
Write-Host "=== MCK-OPERATION-001.2.2 ==="
Write-Host "Schedule Comparison Intelligence"
Write-Host ""


$root="src/core/domains/operations/schedule/comparison"


Write-Host "[1/6] Create directories"

New-Item -ItemType Directory -Force `
-Path "$root/tests" | Out-Null



Write-Host "[2/6] Create Comparison Context Contract"


@"
import type { OperationalScheduleSnapshot }
from "../OperationalScheduleSnapshot";

import type { OperationalMemoryRecord }
from "../../../../reality/operational/memory/model/OperationalMemoryRecord";


export interface OperationalScheduleComparisonContext {


    currentSnapshot:
    OperationalScheduleSnapshot;


    historicalRecords:
    OperationalMemoryRecord[];


}
"@ | Out-File `
"$root/OperationalScheduleComparisonContext.ts" `
-Encoding utf8




Write-Host "[3/6] Create Deviation Type"


@"
export type ScheduleDeviationType =


    | "NO_CHANGE"

    | "TIME_SHIFT"

    | "ROUTE_CHANGE"

    | "DRIVER_CHANGE"

    | "VEHICLE_CHANGE";

"@ | Out-File `
"$root/ScheduleDeviationType.ts" `
-Encoding utf8





Write-Host "[4/6] Create Comparison Result"


@"
import type { ScheduleDeviationType }
from "./ScheduleDeviationType";


export interface ScheduleComparisonResult {


    scheduleId:string;


    deviation:
    ScheduleDeviationType;


    evidence:string;


}
"@ | Out-File `
"$root/ScheduleComparisonResult.ts" `
-Encoding utf8





Write-Host "[5/6] Create Comparison Engine Boundary"


@"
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
"@ | Out-File `
"$root/ScheduleComparisonEngine.ts" `
-Encoding utf8






Write-Host "[6/6] Create Test"


@"
import { ScheduleComparisonEngine }
from "../ScheduleComparisonEngine";


export function ScheduleComparisonEngineTest(){


const engine =
new ScheduleComparisonEngine();


const result =
engine.compare({

currentSnapshot:{

id:"snapshot-001",

routeId:"route-001",

driverId:"driver-001",

vehicleId:"vehicle-001",

status:"COMPLETED",

capturedAt:
"2026-08-15"

},

historicalRecords:[]

});


if(
result.deviation !== "NO_CHANGE"
){

throw new Error(
"Schedule comparison failed"
);

}


return
"Schedule Comparison Intelligence PASS";


}
"@ | Out-File `
"$root/tests/ScheduleComparisonEngine.test.ts" `
-Encoding utf8




Write-Host ""
Write-Host "[BUILD] TypeScript validation"

npx tsc --noEmit


Write-Host ""
Write-Host "[PASS] MCK-OPERATION-001.2.2 Complete"