import type {
    ArchitectureDecision
} from "./ArchitectureDecision";


export class DecisionMatcher {


    match(
        decisions: ArchitectureDecision[],
        target: string
    ):
        ArchitectureDecision | undefined {


        return decisions.find(
            decision =>
                decision.target === target
                &&
                decision.status === "approved"
        );

    }



    isApprovedException(
        decisions: ArchitectureDecision[],
        target: string
    ): boolean {


        return Boolean(
            this.match(
                decisions,
                target
            )
        );

    }


}


export const architectureDecisionMatcher =
    new DecisionMatcher();
