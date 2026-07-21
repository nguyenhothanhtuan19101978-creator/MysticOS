import type { Plan } from "./Plan";

export class PlanningRegistry {

    private plans: Plan[] = [];

    register(plan: Plan) {

        this.plans.push(plan);

    }

    all() {

        return this.plans;

    }

}

export const planningRegistry =

    new PlanningRegistry();