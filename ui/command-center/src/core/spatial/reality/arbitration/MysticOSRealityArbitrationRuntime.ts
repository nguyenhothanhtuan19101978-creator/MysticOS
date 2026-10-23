export class MysticOSRealityArbitrationRuntime {



private history:any[] = [];



record(
decision:any
){

this.history.push(
decision
);

}



getHistory(){

return this.history;

}


}
