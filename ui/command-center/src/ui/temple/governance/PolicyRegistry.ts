import type { Policy } from "./Policy";

export class PolicyRegistry {

    private readonly policies: Policy[] = [];

    register(policy: Policy) {

        this.policies.push(policy);

    }

    list() {

        return [...this.policies];

    }

}