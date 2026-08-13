import type {
MysticOSWorldEventContract
}
from "./MysticOSWorldEventContract";


export class MysticOSWorldEventRuntime {


private events =
new Map<
string,
MysticOSWorldEventContract
>();



emit(
event:MysticOSWorldEventContract
){

this.events.set(
event.id,
event
);

}



get(
id:string
){

return this.events.get(id);

}



all(){

return Array.from(
this.events.values()
);

}


}
