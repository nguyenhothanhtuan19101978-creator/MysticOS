import type { ConstitutionRule } from "./ConstitutionRule";
import type { ConstitutionProposal } from "./ConstitutionValidator";
import { ConstitutionValidator } from "./ConstitutionValidator";

export class CivilizationConstitutionRuntime {
    private validator = new ConstitutionValidator();

    check(rule: ConstitutionRule, proposal: ConstitutionProposal) {
        return this.validator.validate(rule, proposal);
    }
}