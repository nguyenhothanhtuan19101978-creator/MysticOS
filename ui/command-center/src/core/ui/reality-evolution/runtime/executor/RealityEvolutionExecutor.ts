export class RealityEvolutionExecutor {


execute(proposal:any){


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

