
import type {
TempleArchiveState
}
from "./TempleArchiveState";


export class TempleArchiveRegistry {


private states:
TempleArchiveState[];



constructor(){

this.states=[];

}



register(
state:TempleArchiveState
){

this.states.push(
state
);

}



list(){

return this.states;

}


}

