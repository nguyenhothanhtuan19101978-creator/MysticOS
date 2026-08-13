export class RealityEvolutionPlanningMemory {


 private plans:string[]=[];


 store(
 plan:string
 ){

 this.plans.push(plan);

 }


 size(){

 return this.plans.length;

 }

}
