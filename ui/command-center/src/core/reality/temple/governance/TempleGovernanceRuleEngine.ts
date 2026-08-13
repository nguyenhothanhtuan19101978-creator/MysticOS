
import type {
TempleGovernanceRule
}
from "./TempleGovernanceRule";


export class TempleGovernanceRuleEngine {


evaluate(
rules:TempleGovernanceRule[]
){


return rules.filter(
rule =>
rule.enabled
);


}


}

