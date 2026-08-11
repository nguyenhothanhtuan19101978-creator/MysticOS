import type {
    StrategicPlanContract,
    StrategicPlanningStatus
} from "./CivilizationStrategicPlanningContract";

export interface StrategicPlanningLifecycleResult {
    success: boolean;
    plan: StrategicPlanContract;
    from: StrategicPlanningStatus;
    to: StrategicPlanningStatus;
    reason: string;
    transitionedAt: number;
}

export class CivilizationStrategicPlanningLifecycle {

    canTransition(
        from: StrategicPlanningStatus,
        to: StrategicPlanningStatus
    ): boolean {

        if (from === to) {
            return false;
        }

        switch (from) {

            case "PROPOSED":
                return (
                    to === "APPROVED" ||
                    to === "BLOCKED" ||
                    to === "CANCELLED"
                );

            case "APPROVED":
                return (
                    to === "ACTIVE" ||
                    to === "BLOCKED" ||
                    to === "CANCELLED"
                );

            case "ACTIVE":
                return (
                    to === "COMPLETED" ||
                    to === "BLOCKED" ||
                    to === "CANCELLED"
                );

            case "COMPLETED":
                return false;

            case "BLOCKED":
                return false;

            case "CANCELLED":
                return false;

            default:
                return false;
        }
    }

    transition(
        plan: StrategicPlanContract,
        to: StrategicPlanningStatus
    ): StrategicPlanningLifecycleResult {

        const from = plan.status;
        const transitionedAt = Date.now();

        if (!this.canTransition(from, to)) {

            return {
                success: false,
                plan,
                from,
                to,
                reason:
                    `Invalid strategic plan lifecycle transition: ${from} -> ${to}.`,
                transitionedAt
            };
        }

        const updatedPlan: StrategicPlanContract = {
            ...plan,
            status: to,
            updatedAt: transitionedAt
        };

        return {
            success: true,
            plan: updatedPlan,
            from,
            to,
            reason:
                `Strategic plan lifecycle transition accepted: ${from} -> ${to}.`,
            transitionedAt
        };
    }
}
