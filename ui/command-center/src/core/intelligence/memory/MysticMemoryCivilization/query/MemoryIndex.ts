import type {
 MemoryRecord
} from "../contracts/MemoryRecordContract";


export class MemoryIndex {


private index:
Map<string,MemoryRecord[]> =
new Map();



add(
memory:MemoryRecord
){

const key =
memory.subject.toLowerCase();


const list =
this.index.get(key) ?? [];


list.push(memory);


this.index.set(
key,
list
);

}



find(
subject:string
){

return this.index.get(
subject.toLowerCase()
) ?? [];

}


}
