
import type {
TempleEvolutionState
}
from "./TempleEvolutionState";


export class TempleCivilizationRegistry {


private states:
TempleEvolutionState[];



constructor(){

this.states=[];

}



register(
state:TempleEvolutionState
){

this.states.push(
state
);

}



list(){

return this.states;

}


}

