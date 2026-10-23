
import type {
TempleLearningExperience
}
from "./TempleLearningExperience";


export class TempleLearningRegistry {


private experiences:
TempleLearningExperience[];



constructor(){

this.experiences=[];

}



register(
experience:TempleLearningExperience
){

this.experiences.push(
experience
);

}



list(){

return this.experiences;

}


}

