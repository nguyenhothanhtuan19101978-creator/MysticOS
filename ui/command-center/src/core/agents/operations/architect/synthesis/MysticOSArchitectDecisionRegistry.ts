import type {
    MysticOSArchitectDecision
} from "./MysticOSArchitectDecision";

export class MysticOSArchitectDecisionRegistry {

    private readonly decisions =
        new Map<
            string,
            MysticOSArchitectDecision
        >();

    register(
        decision:MysticOSArchitectDecision
    ){

        if (
            !decision.sealed
        ){

            throw new Error(
                "Only sealed decisions may be registered."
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

    getForPair(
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

    getEscalations(
        pairId:string
    ){

        return this.getForPair(
            pairId
        ).filter(
            decision =>
                decision.action ===
                "ESCALATE"
        );

    }

}
