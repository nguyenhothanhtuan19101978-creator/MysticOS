import type { ConstitutionRule } from "./ConstitutionRule";
import type { ConstitutionProposal } from "./CivilizationConstitutionRuntime";

export class ConstitutionValidator {
  validate(rule: ConstitutionRule, proposal: ConstitutionProposal) {
    if (rule.requirement && !proposal.evidence) {
      return {
        allowed: false,
        reason: "constitution requires evidence",
      };
    }

    return {
      allowed: true,
      reason: "constitution approved",
    };
  }
}
