
import type {
TempleExecutionState
}
from "./TempleExecutionState";


export class TempleExecutionMonitor {



observe(
state:TempleExecutionState
){


return {


healthy:
state.status !== "FAILED",


progress:
state.progress


};


}


}

