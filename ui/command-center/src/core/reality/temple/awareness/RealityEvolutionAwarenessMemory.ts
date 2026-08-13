export class RealityEvolutionAwarenessMemory {


 private signals:string[]=[];


 record(
 signal:string
 ){

 this.signals.push(signal);

 }


 size(){

 return this.signals.length;

 }

}
