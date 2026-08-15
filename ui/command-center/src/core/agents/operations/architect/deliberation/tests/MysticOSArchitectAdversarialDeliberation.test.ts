import {
    MysticOSArchitectDeliberationFactory
} from "../MysticOSArchitectDeliberationFactory";

import {
    MysticOSArchitectAdversarialDeliberationEngine
} from "../MysticOSArchitectAdversarialDeliberationEngine";

import {
    MysticOSDeliberationEvidenceFactory
} from "../MysticOSDeliberationEvidence";

export function MysticOSArchitectAdversarialDeliberationTest(){

    const factory =
        new MysticOSArchitectDeliberationFactory();

    const engine =
        new MysticOSArchitectAdversarialDeliberationEngine();

    const proposal = {

        proposalId:"proposal-001",
        pairId:"pair-001",
        architectId:"architect-A",
        type:"PROPOSAL" as const,
        title:"Redistribute capacity",
        objective:"Improve utilization.",
        hypothesis:"Redistribution improves balance.",
        assumptions:["Demand is persistent."],
        actions:["Reassign capacity."],
        expectedOutcomes:["Higher utilization."],
        risks:["Wrong demand interpretation."],
        evidenceIds:["evidence-001"],
        confidence:82,
        createdAt:Date.now(),
        sealed:true

    };

    const counterProposal = {

        proposalId:"counter-001",
        pairId:"pair-001",
        architectId:"architect-B",
        type:"COUNTER_PROPOSAL" as const,
        title:"Delay redistribution",
        objective:"Avoid premature changes.",
        hypothesis:"Demand may be temporary.",
        assumptions:["Observation window is limited."],
        actions:["Collect more evidence."],
        expectedOutcomes:["Lower execution risk."],
        risks:["Delayed optimization."],
        evidenceIds:["evidence-002"],
        confidence:77,
        basedOnProposalId:"proposal-001",
        createdAt:Date.now(),
        sealed:true

    };

    const session =
        factory.create(
            proposal,
            counterProposal
        );

    engine.register(
        session
    );

    const phases = [

        "CHALLENGE" as const,
        "DEFENSE" as const,
        "REBUTTAL" as const,
        "FINAL_POSITION" as const

    ];

    const architects = [
        "architect-A",
        "architect-B"
    ];

    for (
        const phase of phases
    ){

        for (
            const architectId of architects
        ){

            engine.submitStatement(

                session.sessionId,

                architectId,

                phase +
                " statement from " +
                architectId,

                [
                    "evidence-" +
                    architectId
                ],

                architectId ===
                    "architect-A"
                        ? 80
                        : 75

            );

        }

        if (
            phase !==
            "FINAL_POSITION"
        ){

            engine.advance(
                session.sessionId
            );

        }

    }

    const completed =
        engine.advance(
            session.sessionId
        );

    if (
        !completed.sealed
    ){

        throw new Error(
            "Completed deliberation must be sealed."
        );

    }

    if (
        !completed.outcome
    ){

        throw new Error(
            "Completed deliberation must produce an outcome."
        );

    }

    if (
        completed.statements.length !==
        8
    ){

        throw new Error(
            "Four phases require eight architect statements."
        );

    }

    const evidenceFactory =
        new MysticOSDeliberationEvidenceFactory();

    const governanceEvidence =
        evidenceFactory.create(
            completed
        );

    if (
        !governanceEvidence.sealed
    ){

        throw new Error(
            "Governance evidence must be sealed."
        );

    }

    return
        "MCK-OPERATION-ARCHITECT-025 PASS";

}
