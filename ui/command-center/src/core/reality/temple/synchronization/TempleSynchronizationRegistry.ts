
import type {
TempleSharedAwarenessState
}
from "./TempleSharedAwarenessState";


export class TempleSynchronizationRegistry {


private states:
TempleSharedAwarenessState[];



constructor(){

this.states=[];

}



register(
state:TempleSharedAwarenessState
){

this.states.push(
state
);

}



list(){

return this.states;

}


}

