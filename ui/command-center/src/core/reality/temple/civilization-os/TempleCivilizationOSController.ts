
import {
TempleCivilizationRuntime
}
from "./TempleCivilizationRuntime";


import {
TempleCivilizationScheduler
}
from "./TempleCivilizationScheduler";



export class TempleCivilizationOSController {



private runtime:
TempleCivilizationRuntime;


private scheduler:
TempleCivilizationScheduler;



constructor(){


this.runtime =
new TempleCivilizationRuntime();


this.scheduler =
new TempleCivilizationScheduler();


}



operate(
modules: Parameters<TempleCivilizationScheduler["schedule"]>[0]
){


const ordered =
this.scheduler.schedule(
modules
);



ordered.forEach(
module =>
this.runtime.load(module)
);



return this.runtime.execute();


}


}

