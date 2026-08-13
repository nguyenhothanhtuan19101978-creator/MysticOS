export class RealityEvolutionIntentMemory {


 private intents:string[]=[];


 store(
 intent:string
 ){

 this.intents.push(intent);

 }


 size(){

 return this.intents.length;

 }

}
