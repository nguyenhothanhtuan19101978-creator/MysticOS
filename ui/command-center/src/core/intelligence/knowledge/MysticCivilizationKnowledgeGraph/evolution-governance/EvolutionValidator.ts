import type {
EvolutionProposal
} from "./EvolutionProposal";


import type {
EvolutionDecision
} from "./EvolutionDecision";


import type {
EvolutionGovernancePolicy
} from "./EvolutionGovernancePolicy";


export class EvolutionValidator {


private policy: EvolutionGovernancePolicy;


constructor(
policy: EvolutionGovernancePolicy
){

this.policy = policy;

}



validate(
proposal: EvolutionProposal
): EvolutionDecision {


if(
this.policy.requireEvidence &&
!proposal.evidence
){

return {

status:
"REJECTED",

reason:
"missing evidence"

};

}



if(
proposal.confidence <
this.policy.minimumConfidence
){

return {

status:
"REVIEW",

reason:
"low confidence"

};

}



return {

status:
"APPROVED",

reason:
"meets governance policy"

};


}


}