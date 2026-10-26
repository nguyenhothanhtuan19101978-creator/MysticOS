import type { ConstitutionRule } from "./ConstitutionRule";
import { ConstitutionValidator } from "./ConstitutionValidator";

export interface ConstitutionProposal {
  evidence?: unknown;
}

export class CivilizationConstitutionRuntime {
  private validator = new ConstitutionValidator();

  check(rule: ConstitutionRule, proposal: ConstitutionProposal) {
    return this.validator.validate(rule, proposal);
  }
}
