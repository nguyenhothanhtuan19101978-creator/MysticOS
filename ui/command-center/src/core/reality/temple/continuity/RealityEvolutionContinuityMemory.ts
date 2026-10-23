export class RealityEvolutionContinuityMemory {


 private records:string[]=[];


 store(
 id:string
 ){

 this.records.push(id);

 }


 size(){

 return this.records.length;

 }

}
