
import type {
TemplePurposeState
}
from "./TemplePurposeState";


export class TemplePurposeRegistry {


private states:
TemplePurposeState[];



constructor(){

this.states=[];

}



register(
state:TemplePurposeState
){

this.states.push(
state
);

}



list(){

return this.states;

}


}

