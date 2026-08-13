
import type {
TempleHarmonyState
}
from "./TempleHarmonyState";


export class TempleHarmonyRegistry {


private states:
TempleHarmonyState[];



constructor(){

this.states=[];

}



register(
state:TempleHarmonyState
){

this.states.push(
state
);

}



list(){

return this.states;

}


}

