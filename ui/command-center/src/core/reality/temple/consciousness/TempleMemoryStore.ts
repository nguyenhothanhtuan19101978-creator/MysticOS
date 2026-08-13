
import type {
TempleMemoryRecord
}
from "./TempleMemoryRecord";


export class TempleMemoryStore {


private memories:
TempleMemoryRecord[]=[];



remember(
memory:TempleMemoryRecord
){

this.memories.push(
memory
);

}



recall(){

return this.memories;

}


}

