import {
    MysticOSArchitectSelfImprovementEngine
} from "../MysticOSArchitectSelfImprovementEngine";

import {
    MysticOSArchitectImprovementGovernance
} from "../MysticOSArchitectImprovementGovernance";

import {
    MysticOSArchitectImprovementExecutor
} from "../MysticOSArchitectImprovementExecutor";

import {
    MysticOSArchitectImprovementRegistry
} from "../MysticOSArchitectImprovementRegistry";

import {
    MysticOSArchitectSelfImprovementContextBuilder
} from "../MysticOSArchitectSelfImprovementContext";

export function MysticOSArchitectSelfImprovementTest(){

    const engine =
        new MysticOSArchitectSelfImprovementEngine();

    const governance =
        new MysticOSArchitectImprovementGovernance();

    const executor =
        new MysticOSArchitectImprovementExecutor();

    const registry =
        new MysticOSArchitectImprovementRegistry();

    const contextBuilder =
        new MysticOSArchitectSelfImprovementContextBuilder();

    const assessment =
        engine.assess(

            "architect-A",

            "route-reasoning",

            "Operational Route Reasoning",

            55,

            85,

            [
                "evidence-001",
                "evidence-002"
            ]

        );

    registry.registerAssessment(
        assessment
    );

    if (
        assessment.health !==
        "DEGRADED"
    ){

        throw new Error(
            "55 performance should be classified as DEGRADED."
        );

    }

    const proposal =
        engine.propose(

            assessment,

            "REASONING",

            "Reasoning relies mainly on current observations.",

            "Reasoning must incorporate verified historical experience before producing a recommendation.",

            "Reality feedback shows repeated reasoning weakness.",

            85,

            20

        );

    registry.registerProposal(
        proposal
    );

    const governed =
        governance.evaluate(
            proposal
        );

    if (
        governed.governanceStatus !==
        "ALLOW"
    ){

        throw new Error(
            "Evidence-backed low-risk improvement should be allowed."
        );

    }

    const execution =
        executor.execute(
            governed
        );

    if (
        execution.status !==
        "APPLIED"
    ){

        throw new Error(
            "Governance-approved improvement must be executable."
        );

    }

    const blockedProposal =
        engine.propose(

            assessment,

            "PLANNING",

            "Current planning behavior.",

            "Unbounded autonomous planning.",

            "Insufficient evidence.",

            95,

            90

        );

    const blockedGoverned =
        governance.evaluate(
            blockedProposal
        );

    const blockedExecution =
        executor.execute(
            blockedGoverned
        );

    if (
        blockedExecution.status !==
        "BLOCKED"
    ){

        throw new Error(
            "Non-approved improvement must never execute."
        );

    }

    const context =
        contextBuilder.build(

            "architect-A",

            [
                assessment
            ],

            [
                governed
            ]

        );

    if (
        context.activeGaps.length !==
        1
    ){

        throw new Error(
            "Capability gap must remain visible to the architect."
        );

    }

    if (
        context.approvedImprovements.length !==
        1
    ){

        throw new Error(
            "Approved improvement must appear in self-improvement context."
        );

    }

    return
        "MCK-OPERATION-ARCHITECT-032 PASS";

}
