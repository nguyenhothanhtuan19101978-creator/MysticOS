export type ConstitutionRuleType =
  | "preservation"
  | "evolution"
  | "evidence";

export interface ConstitutionRuleContract {

  id: string;

  type: ConstitutionRuleType;

  description: string;

  enabled: boolean;

}
