import type {
PredictionResult
} from "./PredictionResult";


export class PredictiveMemoryStore {


private history:
PredictionResult[]=[];



store(
prediction:PredictionResult
){

this.history.push(
prediction
);

}



all(){

return this.history;

}


}
