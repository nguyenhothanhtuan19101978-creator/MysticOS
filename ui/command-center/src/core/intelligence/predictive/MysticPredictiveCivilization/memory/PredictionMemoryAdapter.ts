export class PredictionMemoryAdapter {


private history: unknown[] = [];


store(data: unknown){

this.history.push(data);

}


all(){

return this.history;

}

}
