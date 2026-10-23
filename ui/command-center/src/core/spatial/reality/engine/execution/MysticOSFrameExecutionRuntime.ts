import type {
MysticOSFrameExecutionContract
}
from "./MysticOSFrameExecutionContract";


export class MysticOSFrameExecutionRuntime {



private executed:
MysticOSFrameExecutionContract[] = [];



execute(
frame:MysticOSFrameExecutionContract
){

const result =
{

...frame,

state:
"executed"

};


this.executed.push(
result
);


return result;

}



latest(){

return this.executed[
this.executed.length - 1
];

}



count(){

return this.executed.length;

}


}
