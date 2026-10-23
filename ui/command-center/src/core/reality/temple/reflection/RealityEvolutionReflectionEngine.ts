export class RealityEvolutionReflectionEngine {


 compare(
 previous:string,
 current:string
 ){

 return {

 changed:
 previous!==current,

 previous,

 current

 };

 }


}
