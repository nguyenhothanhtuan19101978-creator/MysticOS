import type { VisionObject } from "../../vision/pipeline/VisionObject";
import type { Rule } from "./Rule";

class RuleRegistry {

    private rules: Rule[] = [];

    register(rule: Rule) {

        this.rules.push(rule);

    }

    resolve(object: VisionObject) {

        return this.rules.find(r => r.match(object));

    }

}

export const ruleRegistry =
    new RuleRegistry();

