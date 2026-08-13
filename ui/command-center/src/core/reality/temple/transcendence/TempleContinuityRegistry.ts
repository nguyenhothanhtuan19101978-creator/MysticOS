
import type {
TempleTranscendenceRecord
}
from "./TempleTranscendenceRecord";


export class TempleContinuityRegistry {


private records:
TempleTranscendenceRecord[];



constructor(){

this.records=[];

}



register(
record:TempleTranscendenceRecord
){

this.records.push(
record
);

}



list(){

return this.records;

}


}

