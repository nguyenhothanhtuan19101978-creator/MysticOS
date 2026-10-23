import type {
LearningEvaluation
} from "./LearningEvaluation";


export class MetaKnowledgeStore {


private lessons:
LearningEvaluation[]=[];



store(
lesson:LearningEvaluation
){

this.lessons.push(
lesson
);

}



all(){

return this.lessons;

}


}
