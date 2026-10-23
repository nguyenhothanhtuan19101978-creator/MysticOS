export class RealityEvolutionIdentityMemory {


 private identities:string[]=[];


 store(
 id:string
 ){

 this.identities.push(id);

 }


 size(){

 return this.identities.length;

 }

}
