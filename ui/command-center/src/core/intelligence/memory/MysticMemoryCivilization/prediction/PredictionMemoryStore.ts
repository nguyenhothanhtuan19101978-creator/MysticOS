import type {
PredictionResult
} from "./PredictionEngine";


export class PredictionMemoryStore {


private predictions:
PredictionResult[]=[];



store(
prediction:PredictionResult
){

this.predictions.push(
prediction
);

}



all(){

return this.predictions;

}


}
