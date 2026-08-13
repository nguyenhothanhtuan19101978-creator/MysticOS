export class RealityEvolutionOptimizationMemory {


 private proposals:string[]=[];


 remember(
 proposal:string
 ){

 this.proposals.push(proposal);

 }


 size(){

 return this.proposals.length;

 }

}
