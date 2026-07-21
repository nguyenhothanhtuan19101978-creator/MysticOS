import type { Decision } from "./Decision";

export class DecisionRegistry {

    private items: Decision[] = [];

    register(

        decision: Decision

    ) {

        this.items.push(decision);

    }

    all() {

        return this.items;

    }

}

export const decisionRegistry =

    new DecisionRegistry();