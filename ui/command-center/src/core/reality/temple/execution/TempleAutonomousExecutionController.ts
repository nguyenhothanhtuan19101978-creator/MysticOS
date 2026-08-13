
import {
TempleAutonomousExecutor
}
from "./TempleAutonomousExecutor";


import {
TempleExecutionMonitor
}
from "./TempleExecutionMonitor";



export class TempleAutonomousExecutionController {



private executor:
TempleAutonomousExecutor;


private monitor:
TempleExecutionMonitor;



constructor(){


this.executor =
new TempleAutonomousExecutor();


this.monitor =
new TempleExecutionMonitor();


}



run(
task:any,
state:any
){


return {


result:
this.executor.execute(
task
),


monitor:
this.monitor.observe(
state
)


};


}


}

