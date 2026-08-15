import {
    MysticOSArchitectIndependentReasoningRuntime
} from "../MysticOSArchitectIndependentReasoningRuntime";

import {
    MysticOSArchitectObservationFactory
} from "../MysticOSArchitectObservationFactory";

export function MysticOSArchitectIndependentReasoningTest(){

    const factory =
        new MysticOSArchitectObservationFactory();

    const runtime =
        new MysticOSArchitectIndependentReasoningRuntime();

    const observationA =
        factory.create(

            "pair-001",

            "architect-001-A",

            "reality-001",

            "Operational worksheet reality snapshot.",

            [
                "Route demand increased.",
                "Vehicle utilization is uneven."
            ],

            [
                "evidence-001",
                "evidence-002"
            ]

        );

    const observationB =
        factory.create(

            "pair-001",

            "architect-001-B",

            "reality-001",

            "Operational worksheet reality snapshot.",

            [
                "Route demand increased.",
                "Vehicle utilization is uneven."
            ],

            [
                "evidence-001",
                "evidence-002"
            ]

        );

    const contextA =
        runtime.begin(
            observationA
        );

    const contextB =
        runtime.begin(
            observationB
        );

    if (
        contextA.priorReasoningVisible
    ){

        throw new Error(
            "Architect A must begin with isolated reasoning."
        );

    }

    if (
        contextB.priorReasoningVisible
    ){

        throw new Error(
            "Architect B must begin with isolated reasoning."
        );

    }

    const reasoningA =
        runtime.reason(

            contextA,

            "Demand should be redistributed across available capacity.",

            [
                "Demand increase is persistent."
            ],

            [
                "Compare route demand.",
                "Compare available capacity.",
                "Identify imbalance."
            ],

            82

        );

    const reasoningB =
        runtime.reason(

            contextB,

            "Demand increase may be temporary and should not immediately trigger redistribution.",

            [
                "Current observation window is limited."
            ],

            [
                "Check historical baseline.",
                "Check duration of demand change.",
                "Avoid premature structural changes."
            ],

            74

        );

    if (
        !reasoningA.sealed ||
        !reasoningB.sealed
    ){

        throw new Error(
            "Independent reasoning must be sealed."
        );

    }

    if (
        reasoningA.architectId ===
        reasoningB.architectId
    ){

        throw new Error(
            "Independent reasoning requires distinct architects."
        );

    }

    if (
        reasoningA.hypothesis ===
        reasoningB.hypothesis
    ){

        throw new Error(
            "Test requires independent hypotheses."
        );

    }

    const deliberationInputs =
        runtime.exposeToDeliberation(
            "pair-001"
        );

    if (
        deliberationInputs.length !==
        2
    ){

        throw new Error(
            "Deliberation must receive both independent reasoning outputs."
        );

    }

    const sealedContext =
        runtime.getContext(
            "pair-001",
            "architect-001-A"
        );

    if (
        !sealedContext?.sealed
    ){

        throw new Error(
            "Reasoning context must remain sealed after reasoning."
        );

    }

    return
        "MCK-OPERATION-ARCHITECT-023 PASS";

}
