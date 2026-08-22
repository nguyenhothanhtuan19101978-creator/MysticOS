import type {
 ConstitutionRuleContract
} from "../contracts/ConstitutionRuleContract";

export class ConstitutionRuntime {

 private rules:
 ConstitutionRuleContract[] = [

 {
  id:"RULE-001",
  type:"preservation",
  description:
   "Protect stable reality contracts",
  enabled:true
 },

 {
  id:"RULE-002",
  type:"evidence",
  description:
   "Evolution requires evidence",
  enabled:true
 }

 ];


 getRules(){

  return this.rules;

 }

}
