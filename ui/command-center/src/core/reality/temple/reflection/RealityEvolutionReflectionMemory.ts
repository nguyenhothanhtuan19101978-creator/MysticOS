export class RealityEvolutionReflectionMemory {


 private history:string[]=[];


 record(
 insight:string
 ){

 this.history.push(insight);

 }


 size(){

 return this.history.length;

 }

}
