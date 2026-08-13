
import type {
TemplePredictionRecord
}
from "./TemplePredictionRecord";


export class TemplePredictionRegistry {


private records:
TemplePredictionRecord[];



constructor(){

this.records=[];

}



register(
record:TemplePredictionRecord
){

this.records.push(
record
);

}



list(){

return this.records;

}


}

