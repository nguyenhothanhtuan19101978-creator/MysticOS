import type {
    MysticOSGovernanceDecisionRecord
} from "./MysticOSGovernanceDecision";

export class MysticOSGovernanceDecisionRegistry {

    private readonly decisions =
        new Map<
            string,
            MysticOSGovernanceDecisionRecord
        >();

    register(
        decision:MysticOSGovernanceDecisionRecord
    ){

        if (
            !decision.sealed
        ){

            throw new Error(
                "Only sealed governance decisions may be registered."
            );

        }

        this.decisions.set(
            decision.decisionId,
            decision
        );

        return decision;

    }

    get(
        decisionId:string
    ){

        return this.decisions.get(
            decisionId
        );

    }

    listByPair(
        pairId:string
    ){

        return [
            ...this.decisions.values()
        ].filter(
            decision =>
                decision.pairId ===
                pairId
        );

    }

}
