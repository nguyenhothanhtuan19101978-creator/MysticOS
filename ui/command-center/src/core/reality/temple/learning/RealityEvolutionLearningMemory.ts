export class RealityEvolutionLearningMemory {


 private signals:string[]=[];


 remember(
 signal:string
 ){

 this.signals.push(signal);

 }


 size(){

 return this.signals.length;

 }

}
