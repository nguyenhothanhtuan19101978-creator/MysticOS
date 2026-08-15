import {
    MysticOSArchitectCapabilityOrchestrator
} from "../MysticOSArchitectCapabilityOrchestrator";

export function MysticOSArchitectCapabilityOrchestratorTest(){

    const orchestrator =
        new MysticOSArchitectCapabilityOrchestrator();

    const successful =
        orchestrator.run(
            "ALLOW"
        );

    if (
        successful.completed !==
        true
    ){

        throw new Error(
            "ALLOW cognitive cycle must complete"
        );

    }

    if (
        successful.halted !==
        false
    ){

        throw new Error(
            "Successful cycle must not halt"
        );

    }

    const expectedPhases = [

        "OBSERVE",
        "INTERPRET",
        "REASON",
        "RECOMMEND",
        "GOVERN",
        "EXECUTE",
        "VERIFY",
        "LEARN"

    ];

    if (
        JSON.stringify(
            successful.phasesCompleted
        ) !==
        JSON.stringify(
            expectedPhases
        )
    ){

        throw new Error(
            "Cognitive phase ordering is invalid"
        );

    }

    if (
        successful.capabilitiesInvoked.length !==
        8
    ){

        throw new Error(
            "All eight capabilities must be invoked"
        );

    }

    if (
        successful.executionAuthorized !==
        true
    ){

        throw new Error(
            "ALLOW must authorize execution"
        );

    }

    if (
        successful.verificationCompleted !==
        true
    ){

        throw new Error(
            "Verification must complete"
        );

    }

    if (
        successful.learningCompleted !==
        true
    ){

        throw new Error(
            "Learning must complete"
        );

    }

    const review =
        orchestrator.run(
            "REVIEW"
        );

    if (
        review.completed !==
        false
    ){

        throw new Error(
            "REVIEW must not complete execution cycle"
        );

    }

    if (
        review.halted !==
        true
    ){

        throw new Error(
            "REVIEW must halt the cycle"
        );

    }

    if (
        review.executionAuthorized !==
        false
    ){

        throw new Error(
            "REVIEW must not authorize execution"
        );

    }

    const blocked =
        orchestrator.run(
            "BLOCK"
        );

    if (
        blocked.completed !==
        false
    ){

        throw new Error(
            "BLOCK must not complete execution cycle"
        );

    }

    if (
        blocked.halted !==
        true
    ){

        throw new Error(
            "BLOCK must halt the cycle"
        );

    }

    if (
        blocked.executionAuthorized !==
        false
    ){

        throw new Error(
            "BLOCK must not authorize execution"
        );

    }

    return
        "MysticOS Architect Capability Orchestration PASS";

}
