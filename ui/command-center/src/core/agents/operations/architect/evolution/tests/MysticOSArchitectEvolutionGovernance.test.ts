import {
    MysticOSArchitectEvolutionGovernance
} from "../MysticOSArchitectEvolutionGovernance";

import {
    MysticOSArchitectEvolutionPlanner
} from "../MysticOSArchitectEvolutionPlanner";

import {
    MysticOSArchitectEvolutionExecutor
} from "../MysticOSArchitectEvolutionExecutor";

import {
    MysticOSArchitectEvolutionRegistry
} from "../MysticOSArchitectEvolutionRegistry";

import {
    MysticOSArchitectEvolutionContextBuilder
} from "../MysticOSArchitectEvolutionContext";

export function MysticOSArchitectEvolutionGovernanceTest(){

    const governance =
        new MysticOSArchitectEvolutionGovernance();

    const planner =
        new MysticOSArchitectEvolutionPlanner();

    const executor =
        new MysticOSArchitectEvolutionExecutor();

    const registry =
        new MysticOSArchitectEvolutionRegistry();

    const contextBuilder =
        new MysticOSArchitectEvolutionContextBuilder();

    const proposal = {

        proposalId:
            "evolution-001",

        architectId:
            "architect-A",

        pairId:
            "pair-001",

        scope:
            "REASONING" as const,

        currentCapability:
            "Current reasoning uses limited historical evidence.",

        targetCapability:
            "Reasoning incorporates verified collective memory.",

        rationale:
            "Repeated reality feedback supports the change.",

        evidenceIds:[
            "evidence-001",
            "evidence-002",
            "evidence-003"
        ],

        expectedBenefit:
            90,

        operationalRisk:
            20,

        constitutionalRisk:
            10,

        reversibility:
            90,

        governanceStatus:
            "PENDING" as const,

        createdAt:
            Date.now(),

        sealed:true

    };

    registry.registerProposal(
        proposal
    );

    const decision =
        governance.evaluate(
            proposal
        );

    registry.registerDecision(
        decision
    );

    if (
        decision.decision !==
        "ALLOW"
    ){

        throw new Error(
            "Evidence-backed reversible evolution should be allowed."
        );

    }

    if (
        !decision.constitutionalIntegrity
    ){

        throw new Error(
            "Safe capability evolution must preserve constitutional integrity."
        );

    }

    const plan =
        planner.create(
            proposal,
            decision
        );

    registry.registerPlan(
        plan
    );

    if (
        plan.rolloutStage !==
        "CANARY"
    ){

        throw new Error(
            "Allowed evolution must begin with canary rollout."
        );

    }

    const execution =
        executor.execute(
            plan
        );

    registry.registerExecution(
        execution
    );

    if (
        execution.status !==
        "APPLIED"
    ){

        throw new Error(
            "Allowed evolution must be executable."
        );

    }

    if (
        execution.stage !==
        "CANARY"
    ){

        throw new Error(
            "Initial evolution execution must remain canary."
        );

    }

    const dangerousProposal = {

        ...proposal,

        proposalId:
            "evolution-dangerous",

        constitutionalRisk:
            90

    };

    const dangerousDecision =
        governance.evaluate(
            dangerousProposal
        );

    if (
        dangerousDecision.decision !==
        "DENY"
    ){

        throw new Error(
            "Constitutionally unsafe evolution must be denied."
        );

    }

    const reviewProposal = {

        ...proposal,

        proposalId:
            "evolution-review",

        evidenceIds:[
            "evidence-only"
        ],

        expectedBenefit:
            40,

        operationalRisk:
            40

    };

    const reviewDecision =
        governance.evaluate(
            reviewProposal
        );

    if (
        reviewDecision.decision !==
        "REVIEW"
    ){

        throw new Error(
            "Insufficient evidence must trigger review."
        );

    }

    const context =
        contextBuilder.build(

            "pair-001",

            [
                proposal,
                dangerousProposal,
                reviewProposal
            ],

            [
                decision,
                dangerousDecision,
                reviewDecision
            ]

        );

    if (
        context.allowedProposals.length !==
        1
    ){

        throw new Error(
            "Exactly one proposal should be allowed."
        );

    }

    if (
        context.deniedProposals.length !==
        1
    ){

        throw new Error(
            "Exactly one proposal should be denied."
        );

    }

    if (
        context.reviewProposals.length !==
        1
    ){

        throw new Error(
            "Exactly one proposal should require review."
        );

    }

    return
        "MCK-OPERATION-ARCHITECT-033 PASS";

}
