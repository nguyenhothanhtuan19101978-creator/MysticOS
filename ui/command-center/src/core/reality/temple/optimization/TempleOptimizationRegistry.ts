
import type {
TempleImprovementProposal
}
from "./TempleImprovementProposal";


export class TempleOptimizationRegistry {


private proposals:
TempleImprovementProposal[];



constructor(){

this.proposals=[];

}



register(
proposal:TempleImprovementProposal
){

this.proposals.push(
proposal
);

}



list(){

return this.proposals;

}


}

