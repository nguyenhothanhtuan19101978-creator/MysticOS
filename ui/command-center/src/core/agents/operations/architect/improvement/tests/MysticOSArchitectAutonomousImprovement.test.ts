import {
    MysticOSArchitectImprovementOpportunityDetector
} from "../MysticOSArchitectImprovementOpportunityDetector";

import {
    MysticOSArchitectAutonomousImprovementEngine
} from "../MysticOSArchitectAutonomousImprovementEngine";

import {
    MysticOSArchitectImprovementGovernanceBoundary
} from "../MysticOSArchitectImprovementGovernanceBoundary";

import {
    MysticOSArchitectImprovementRegistry
} from "../MysticOSArchitectImprovementRegistry";

export function MysticOSArchitectAutonomousImprovementTest(){

    const detector =
        new MysticOSArchitectImprovementOpportunityDetector();

    const engine =
        new MysticOSArchitectAutonomousImprovementEngine();

    const governance =
        new MysticOSArchitectImprovementGovernanceBoundary();

    const registry =
        new MysticOSArchitectImprovementRegistry();

    const opportunities =
        detector.detect(

            "pair-001",

            "reasoning",

            {

                regressions:
                    1,

                dissentCount:
                    3,

                confidence:
                    82,

                performanceGap:
                    15,

                successCount:
                    4

            }

        );

    if (
        opportunities.length !==
        4
    ){

        throw new Error(
            "Improvement detector must identify all active improvement signals."
        );

    }

    const highestPriority =
        opportunities[0];

    if (
        highestPriority.type !==
        "REGRESSION"
    ){

        throw new Error(
            "Regression must receive the highest improvement priority."
        );

    }

    for (
        const opportunity
        of opportunities
    ){

        registry.registerOpportunity(
            opportunity
        );

    }

    const proposal =
        engine.propose(

            highestPriority,

            [
                "architect-A",
                "architect-B"
            ]

        );

    registry.registerProposal(
        proposal
    );

    if (
        !proposal.requiresDeliberation
    ){

        throw new Error(
            "Autonomous improvement must require dual-agent deliberation."
        );

    }

    if (
        !proposal.requiresGovernance
    ){

        throw new Error(
            "Autonomous improvement must require governance."
        );

    }

    if (
        proposal.status !==
        "DELIBERATION_REQUIRED"
    ){

        throw new Error(
            "New autonomous improvement must begin in deliberation."
        );

    }

    const dissent =
        governance.evaluate(
            proposal,
            "DISSENT"
        );

    if (
        dissent.allowed
    ){

        throw new Error(
            "Dissent must block autonomous improvement."
        );

    }

    const incomplete =
        governance.evaluate(
            proposal,
            "INCONCLUSIVE"
        );

    if (
        incomplete.allowed
    ){

        throw new Error(
            "Incomplete deliberation must block autonomous improvement."
        );

    }

    const consensus =
        governance.evaluate(
            proposal,
            "CONSENSUS"
        );

    if (
        !consensus.allowed
    ){

        throw new Error(
            "Consensus must permit governance progression."
        );

    }

    if (
        consensus.status !==
        "GOVERNANCE_REQUIRED"
    ){

        throw new Error(
            "Architect consensus must still stop at governance."
        );

    }

    const registeredProposals =
        registry.getProposals(
            "pair-001"
        );

    if (
        registeredProposals.length !==
        1
    ){

        throw new Error(
            "Improvement proposal must be registered."
        );

    }

    return
        "MCK-OPERATION-ARCHITECT-040 PASS";

}
