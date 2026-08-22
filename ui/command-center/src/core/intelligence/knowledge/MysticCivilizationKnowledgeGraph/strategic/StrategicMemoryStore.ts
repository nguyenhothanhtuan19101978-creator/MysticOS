import type {
StrategyEvaluation
} from "./StrategyEvaluation";


export class StrategicMemoryStore {


private history:
StrategyEvaluation[]=[];



store(
evaluation:StrategyEvaluation
){

this.history.push(
evaluation
);

}



all(){

return this.history;

}


}
