import {
PredictionEngine
} from "./PredictionEngine";


import {
PredictionMemoryStore
} from "./PredictionMemoryStore";


export class PredictiveMemoryRuntime {


private engine =
new PredictionEngine();


private store =
new PredictionMemoryStore();



predict(
pattern: Parameters<PredictionEngine["predict"]>[0]
){

const result =
this.engine.predict(
pattern
);


this.store.store(
result
);


return result;

}



memory(){

return this.store.all();

}


}
