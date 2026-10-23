export class RealityEvolutionMaturityMemory {


 private history:number[]=[];


 record(
 score:number
 ){

 this.history.push(score);

 }


 size(){

 return this.history.length;

 }

}
