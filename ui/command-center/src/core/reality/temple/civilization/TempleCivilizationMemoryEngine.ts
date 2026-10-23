
import type {
TempleCultureMemory
}
from "./TempleCultureMemory";


export class TempleCivilizationMemoryEngine {


private memories:
TempleCultureMemory[];



constructor(){

this.memories=[];

}



store(
memory:TempleCultureMemory
){

this.memories.push(
memory
);

}



recall(){

return this.memories;

}


}

