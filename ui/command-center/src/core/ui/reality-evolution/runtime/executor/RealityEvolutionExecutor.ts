export class RealityEvolutionExecutor {


execute(proposal:{ approved: boolean; change: unknown }){


if(!proposal.approved){

return {


status:
"WAITING_COUNCIL_APPROVAL"


};

}


return {


status:
"EVOLUTION_APPLIED",


target:
proposal.change


};


}


}

