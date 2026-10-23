import type {
ConstitutionRule
} from "./ConstitutionRule";


export class ConstitutionMemoryStore {


private history:
ConstitutionRule[]=[];



record(
rule:ConstitutionRule
){

this.history.push(
rule
);

}



all(){

return this.history;

}


}
