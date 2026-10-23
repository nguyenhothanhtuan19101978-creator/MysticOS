export interface LearningExperienceContract {

 id:string;

 source:
  | "ARCHITECT"
  | "MYSTIC_EYES"
  | "RUNTIME";


event:string;


result:
 | "SUCCESS"
 | "FAILURE";


lesson:string;

}
