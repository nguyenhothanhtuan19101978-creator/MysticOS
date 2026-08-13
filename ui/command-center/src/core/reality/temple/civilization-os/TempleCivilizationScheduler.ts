
import type {
TempleOperatingModule
}
from "./TempleOperatingModule";


export class TempleCivilizationScheduler {



schedule(
modules:TempleOperatingModule[]
){

return modules.sort(
(a,b)=>
b.priority-a.priority
);


}


}

