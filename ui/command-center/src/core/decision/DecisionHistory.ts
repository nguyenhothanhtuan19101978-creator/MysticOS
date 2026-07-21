import type { DecisionResult }
from "./DecisionResult";

class DecisionHistory {

    private history: DecisionResult[] = [];

    add(result: DecisionResult) {

        this.history.push(result);

    }

    list() {

        return this.history;

    }

}

export const decisionHistory =
    new DecisionHistory();