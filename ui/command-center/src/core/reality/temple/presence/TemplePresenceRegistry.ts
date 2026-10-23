
import type {
TemplePresenceState
}
from "./TemplePresenceState";


export class TemplePresenceRegistry {


private states:
TemplePresenceState[];



constructor(){

this.states=[];

}



register(
state:TemplePresenceState
){

this.states.push(
state
);

}



list(){

return this.states;

}


}

