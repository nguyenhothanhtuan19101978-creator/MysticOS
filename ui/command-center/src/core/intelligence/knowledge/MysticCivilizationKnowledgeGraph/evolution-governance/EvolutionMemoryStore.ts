import type {
EvolutionDecision
} from "./EvolutionDecision";


export class EvolutionMemoryStore {


private history:
EvolutionDecision[]=[];



record(
decision:EvolutionDecision
){

this.history.push(
decision
);

}



all(){

return this.history;

}


}
