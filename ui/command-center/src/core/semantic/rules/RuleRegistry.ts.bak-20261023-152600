import type { Rule } from "./Rule";

class RuleRegistry {

    private rules: Rule[] = [];

    register(rule: Rule) {

        this.rules.push(rule);

    }

    resolve(object: any) {

        return this.rules.find(r => r.match(object));

    }

}

export const ruleRegistry =
    new RuleRegistry();