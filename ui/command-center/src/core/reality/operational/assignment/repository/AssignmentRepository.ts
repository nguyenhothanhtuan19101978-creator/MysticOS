import { AssignmentPlan } from "../domain/AssignmentPlan";


export class AssignmentRepository {


private plans:AssignmentPlan[]=[];


save(
 plan:AssignmentPlan
){

 this.plans.push(plan);

}


findByRoute(
 routeId:string
){

 return this.plans.filter(
  item=>item.routeId===routeId
 );

}


}
