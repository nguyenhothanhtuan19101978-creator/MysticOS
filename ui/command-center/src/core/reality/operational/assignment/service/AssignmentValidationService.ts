import { AssignmentPlan } from "../domain/AssignmentPlan";


export class AssignmentValidationService {


validate(
 assignment:AssignmentPlan
){

 return {

  valid:true,

  assignment

 };

}


}
