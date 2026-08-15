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
