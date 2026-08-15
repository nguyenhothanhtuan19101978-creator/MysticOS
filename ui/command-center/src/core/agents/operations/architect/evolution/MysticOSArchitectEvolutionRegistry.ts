import type {
    MysticOSArchitectEvolutionProposal
} from "./MysticOSArchitectEvolutionProposal";

import type {
    MysticOSArchitectEvolutionDecision
} from "./MysticOSArchitectEvolutionDecision";

import type {
    MysticOSArchitectEvolutionPlan
} from "./MysticOSArchitectEvolutionPlanner";

import type {
    MysticOSArchitectEvolutionExecution
} from "./MysticOSArchitectEvolutionExecutor";

export class MysticOSArchitectEvolutionRegistry {

    private readonly proposals =
        new Map<
            string,
            MysticOSArchitectEvolutionProposal
        >();

    private readonly decisions =
        new Map<
            string,
            MysticOSArchitectEvolutionDecision
        >();

    private readonly plans =
        new Map<
            string,
            MysticOSArchitectEvolutionPlan
        >();

    private readonly executions =
        new Map<
            string,
            MysticOSArchitectEvolutionExecution
        >();

    registerProposal(
        proposal:MysticOSArchitectEvolutionProposal
    ){

        this.proposals.set(
            proposal.proposalId,
            proposal
        );

        return proposal;

    }

    registerDecision(
        decision:MysticOSArchitectEvolutionDecision
    ){

        this.decisions.set(
            decision.decisionId,
            decision
        );

        return decision;

    }

    registerPlan(
        plan:MysticOSArchitectEvolutionPlan
    ){

        this.plans.set(
            plan.planId,
            plan
        );

        return plan;

    }

    registerExecution(
        execution:MysticOSArchitectEvolutionExecution
    ){

        this.executions.set(
            execution.executionId,
            execution
        );

        return execution;

    }

    getPairProposals(
        pairId:string
    ){

        return [
            ...this.proposals.values()
        ].filter(
            proposal =>
                proposal.pairId ===
                pairId
        );

    }

}
