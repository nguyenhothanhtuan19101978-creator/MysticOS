/**
 * MysticOS Governance Bootstrap v1.0
 *
 * Role:
 * - Initialize governance subsystem
 * - Register built-in constitutional rules
 * - Provide governance engine instance
 */


import {
    GovernanceRuleRegistry
} from "./GovernanceRuleRegistry";


import {
    GovernanceRuleEngine
} from "./GovernanceRuleEngine";


import {
    createSafetyRules
} from "./rules/SafetyRules";


import {
    createSecurityRules
} from "./rules/SecurityRules";


import {
    createConstitutionRules
} from "./rules/ConstitutionRules";







export function createGovernanceRuleEngine():

    GovernanceRuleEngine {



    const registry =

        new GovernanceRuleRegistry();







    const rules = [

        ...createConstitutionRules(),

        ...createSecurityRules(),

        ...createSafetyRules()

    ];







    for(
        const rule
        of rules
    ){

        registry.register(

            rule

        );

    }







    return new GovernanceRuleEngine(

        registry

    );

}