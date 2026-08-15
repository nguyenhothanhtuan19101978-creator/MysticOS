import type {
    MysticOSGovernanceDecisionRecord
} from "./MysticOSGovernanceDecision";

export class MysticOSGovernanceExecutionBoundary {

    canExecute(
        decision:MysticOSGovernanceDecisionRecord
    ):boolean {

        if (
            !decision.sealed
        ){

            return false;

        }

        if (
            decision.decision !==
            "ALLOW"
        ){

            return false;

        }

        if (
            !decision.executionPermitted
        ){

            return false;

        }

        return true;

    }

    assertExecutionAllowed(
        decision:MysticOSGovernanceDecisionRecord
    ):void {

        if (
            !this.canExecute(
                decision
            )
        ){

            throw new Error(
                "Governance decision does not permit execution."
            );

        }

    }

}
