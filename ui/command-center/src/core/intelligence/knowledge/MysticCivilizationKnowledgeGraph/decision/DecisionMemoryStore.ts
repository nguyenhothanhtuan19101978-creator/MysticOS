import type {
DecisionRecommendation
} from "./DecisionRecommendation";


export class DecisionMemoryStore {


private decisions:
DecisionRecommendation[]=[];



store(
decision:DecisionRecommendation
){

this.decisions.push(
decision
);

}



all(){

return this.decisions;

}


}
