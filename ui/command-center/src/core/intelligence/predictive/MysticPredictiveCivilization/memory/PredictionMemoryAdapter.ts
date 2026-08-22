export class PredictionMemoryAdapter {


private history:any[]=[];


store(data:any){

this.history.push(data);

}


all(){

return this.history;

}

}
