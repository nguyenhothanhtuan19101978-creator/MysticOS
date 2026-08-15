import {
    MysticOSArchitectCognitiveLoop
} from "../MysticOSArchitectCognitiveLoop";

export function MysticOSArchitectCognitiveLoopTest(){

    const loop =
        new MysticOSArchitectCognitiveLoop();

    const state =
        loop.createCycle();

    if (
        state.phase !==
        "OBSERVE"
    ) {

        throw new Error(
            "Cognitive cycle must start at OBSERVE"
        );

    }

    const observation =
        loop.observe(

            "WORKSHEET",

            "Operational schedule",

            [
                "worksheet-evidence-001"
            ]

        );

    if (
        observation.evidence.length !==
        1
    ) {

        throw new Error(
            "Observation evidence was not captured"
        );

    }

    const reasoning =
        loop.interpret(
            observation
        );

    if (
        reasoning.confidence !==
        80
    ) {

        throw new Error(
            "Evidence interpretation confidence invalid"
        );

    }

    let current =
        loop.transition(
            state,
            "INTERPRET"
        );

    current =
        loop.transition(
            current,
            "REASON"
        );

    current =
        loop.transition(
            current,
            "RECOMMEND"
        );

    current =
        loop.transition(
            current,
            "GOVERN"
        );

    if (
        current.phase !==
        "GOVERN"
    ) {

        throw new Error(
            "Cognitive transition to GOVERN failed"
        );

    }

    current =
        loop.govern(
            current,
            "ALLOW"
        );

    if (
        current.executionAuthorized !==
        true
    ) {

        throw new Error(
            "ALLOW must authorize execution"
        );

    }

    current =
        loop.transition(
            current,
            "EXECUTE"
        );

    current =
        loop.execute(
            current
        );

    if (
        current.executionAuthorized !==
        true
    ) {

        throw new Error(
            "Authorized execution failed"
        );

    }

    current =
        loop.transition(
            current,
            "VERIFY"
        );

    current =
        loop.verify(
            current
        );

    if (
        current.verificationCompleted !==
        true
    ) {

        throw new Error(
            "Verification phase failed"
        );

    }

    current =
        loop.transition(
            current,
            "LEARN"
        );

    current =
        loop.learn(
            current
        );

    if (
        current.learningCompleted !==
        true
    ) {

        throw new Error(
            "Learning phase failed"
        );

    }

    const blockedCycle =
        loop.createCycle();

    let blockedState =
        loop.transition(
            blockedCycle,
            "GOVERN"
        );

    blockedState =
        loop.govern(
            blockedState,
            "BLOCK"
        );

    blockedState =
        loop.transition(
            blockedState,
            "EXECUTE"
        );

    blockedState =
        loop.execute(
            blockedState
        );

    if (
        blockedState.executionAuthorized !==
        false
    ) {

        throw new Error(
            "BLOCK must prevent execution"
        );

    }

    return
        "MysticOS Architect Cognitive Loop PASS";

}
