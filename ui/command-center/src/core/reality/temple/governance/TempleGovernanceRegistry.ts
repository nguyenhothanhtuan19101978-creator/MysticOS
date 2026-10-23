
import type {
TempleGovernanceState
}
from "./TempleGovernanceState";


export class TempleGovernanceRegistry {


private states:
TempleGovernanceState[];



constructor(){

this.states=[];

}



register(
state:TempleGovernanceState
){

this.states.push(
state
);

}



list(){

return this.states;

}


}

