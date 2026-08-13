
import type {
TempleEternalMemoryRecord
}
from "./TempleEternalMemoryRecord";


export class TempleEternalMemoryEngine {


private memories:
TempleEternalMemoryRecord[];



constructor(){

this.memories=[];

}



store(
memory:TempleEternalMemoryRecord
){

this.memories.push(
memory
);

}



retrieve(){

return this.memories;

}


}

