
 // src/core/policy/PolicyEngine.ts

import { PolicyEvaluator } from "./PolicyEvaluator";
import type { PolicyContext } from "./PolicyContext";
import type { Policy } from "../governance/Policy";

export class PolicyEngine {
    private evaluator: PolicyEvaluator;

    private policies: Policy[] = [];

    constructor() {
        this.evaluator = new PolicyEvaluator();
    }

    register(policy: Policy): void {
        this.policies.push(policy);
    }

    evaluate(context: PolicyContext) {
        return this.evaluator.evaluate(
            context,
            this.policies
        );
    }

    list(): Policy[] {
        return [...this.policies];
    }
}
