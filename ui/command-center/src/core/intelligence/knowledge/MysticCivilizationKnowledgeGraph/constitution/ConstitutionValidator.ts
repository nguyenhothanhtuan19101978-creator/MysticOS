import type {
ConstitutionRule
} from "./ConstitutionRule";


export class ConstitutionValidator {


validate(
rule:ConstitutionRule,
proposal:any
){


if(
rule.requirement &&
!proposal.evidence
){

return {

allowed:false,

reason:
"constitution requires evidence"

};

}



return {

allowed:true,

reason:
"constitution approved"

};


}


}
