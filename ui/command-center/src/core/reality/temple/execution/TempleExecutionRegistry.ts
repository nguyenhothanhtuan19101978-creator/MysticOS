
import type {
TempleExecutionTask
}
from "./TempleExecutionTask";


export class TempleExecutionRegistry {


private tasks:
TempleExecutionTask[];



constructor(){

this.tasks=[];

}



register(
task:TempleExecutionTask
){

this.tasks.push(
task
);

}



list(){

return this.tasks;

}


}

