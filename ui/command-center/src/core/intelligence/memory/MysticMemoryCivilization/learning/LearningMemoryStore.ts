import type {
LearningPattern
} from "./PatternDetector";


export class LearningMemoryStore {


private lessons:
LearningPattern[]=[];



store(
lesson:LearningPattern
){

this.lessons.push(
lesson
);

}



all(){

return this.lessons;

}


}
