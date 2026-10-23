export class MysticOSRealityEvolutionRuntime {



private proposals:any[] = [];



submit(
proposal:any
){

this.proposals.push(
proposal
);

}



all(){

return this.proposals;

}


}
