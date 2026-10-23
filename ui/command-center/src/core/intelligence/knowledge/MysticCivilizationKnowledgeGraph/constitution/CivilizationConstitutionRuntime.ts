import {
ConstitutionValidator
} from "./ConstitutionValidator";


export class CivilizationConstitutionRuntime {


private validator =
new ConstitutionValidator();



check(
rule:any,
proposal:any
){

return this.validator.validate(
rule,
proposal
);


}


}
