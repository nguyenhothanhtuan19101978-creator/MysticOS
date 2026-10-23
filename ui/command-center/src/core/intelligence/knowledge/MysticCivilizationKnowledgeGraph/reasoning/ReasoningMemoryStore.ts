import type {
KnowledgeInference
} from "./KnowledgeInference";


export class ReasoningMemoryStore {


private insights:
KnowledgeInference[]=[];



store(
inference:KnowledgeInference
){

this.insights.push(
inference
);

}



all(){

return this.insights;

}


}
