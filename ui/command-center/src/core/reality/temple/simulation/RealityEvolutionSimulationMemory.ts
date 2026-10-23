export class RealityEvolutionSimulationMemory {


 private records:string[]=[];


 store(
 record:string
 ){

 this.records.push(record);

 }


 size(){

 return this.records.length;

 }


}
