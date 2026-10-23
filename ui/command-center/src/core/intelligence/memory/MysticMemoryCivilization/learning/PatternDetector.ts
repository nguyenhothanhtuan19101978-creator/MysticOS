import type {
ExperienceRecord
} from "./ExperienceExtractor";


export interface LearningPattern {

    pattern:string;

    confidence:number;

}



export class PatternDetector {


detect(
experience:ExperienceRecord[]
):LearningPattern {


if(experience.length===0){

return {

pattern:"No experience",

confidence:0

};

}


return {

pattern:
"Repeated experience detected",

confidence:
0.5

};


}


}
