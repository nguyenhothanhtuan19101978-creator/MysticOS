import {
    MysticOSArchitectProposalBuilder
} from "../MysticOSArchitectProposalBuilder";

import {
    MysticOSArchitectProposalRegistry
} from "../MysticOSArchitectProposalRegistry";

import {
    MysticOSArchitectProposalExchangeGateway
} from "../MysticOSArchitectProposalExchangeGateway";

export function MysticOSArchitectProposalCounterProposalTest(){

    const builder =
        new MysticOSArchitectProposalBuilder();

    const registry =
        new MysticOSArchitectProposalRegistry();

    const gateway =
        new MysticOSArchitectProposalExchangeGateway();

    const proposal =
        builder.createProposal(

            "pair-001",

            "architect-001-A",

            "Redistribute route capacity",

            "Reduce operational imbalance.",

            "Capacity redistribution will improve utilization.",

            [
                "Demand increase is persistent."
            ],

            [
                "Compare route demand.",
                "Reassign available capacity."
            ],

            [
                "Higher utilization.",
                "Lower operational imbalance."
            ],

            [
                "Incorrect demand interpretation."
            ],

            [
                "evidence-001"
            ],

            82

        );

    registry.register(
        proposal
    );

    const counter =
        builder.createCounterProposal(

            proposal,

            "architect-001-B",

            "Delay redistribution pending evidence",

            "Avoid premature structural changes.",

            "Current demand increase may be temporary.",

            [
                "Observation window is limited."
            ],

            [
                "Collect additional observations.",
                "Compare historical baseline."
            ],

            [
                "Lower risk of premature change."
            ],

            [
                "Delayed optimization opportunity."
            ],

            [
                "evidence-001",
                "evidence-003"
            ],

            77

        );

    registry.register(
        counter
    );

    if (
        counter.basedOnProposalId !==
        proposal.proposalId
    ){

        throw new Error(
            "Counter-proposal must reference original proposal."
        );

    }

    if (
        counter.architectId ===
        proposal.architectId
    ){

        throw new Error(
            "Counter-proposal must originate from another architect."
        );

    }

    const exchange =
        gateway.exchange(
            proposal,
            counter
        );

    if (
        !exchange.independent
    ){

        throw new Error(
            "Proposal exchange must preserve independent perspectives."
        );

    }

    if (
        !exchange.readyForDeliberation
    ){

        throw new Error(
            "Valid proposal pair must be ready for deliberation."
        );

    }

    const pair =
        registry.getPairProposals(
            "pair-001"
        );

    if (
        pair.length !==
        2
    ){

        throw new Error(
            "Registry must contain both proposal perspectives."
        );

    }

    return
        "MCK-OPERATION-ARCHITECT-024 PASS";

}
