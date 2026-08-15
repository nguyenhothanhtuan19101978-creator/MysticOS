import {
    MysticOSArchitectImprovementExecutionBoundary
} from "../MysticOSArchitectImprovementExecutionBoundary";

import {
    MysticOSArchitectExecutionRegistry
} from "../MysticOSArchitectExecutionRegistry";

import {
    MysticOSArchitectImprovementClosureEngine
} from "../MysticOSArchitectImprovementClosure";

import {
    MysticOSArchitectLearningFeedbackAdapter
} from "../MysticOSArchitectLearningFeedbackAdapter";

export function MysticOSArchitectImprovementExecutionTest(){

    const boundary =
        new MysticOSArchitectImprovementExecutionBoundary();

    const registry =
        new MysticOSArchitectExecutionRegistry();

    const closureEngine =
        new MysticOSArchitectImprovementClosureEngine();

    const feedback =
        new MysticOSArchitectLearningFeedbackAdapter();

    const denied =
        boundary.authorize(

            "proposal-001",

            "pair-001",

            "reasoning",

            "DISSENT",

            "ALLOW"

        );

    if (
        denied.governanceDecision !==
        "DENY"
    ){

        throw new Error(
            "Dissent must prevent execution authorization."
        );

    }

    const blocked =
        boundary.execute(
            denied,
            "v4",
            "v5"
        );

    if (
        blocked.status !==
        "BLOCKED"
    ){

        throw new Error(
            "Denied authorization must block execution."
        );

    }

    const allowed =
        boundary.authorize(

            "proposal-002",

            "pair-001",

            "reasoning",

            "CONSENSUS",

            "ALLOW"

        );

    if (
        allowed.governanceDecision !==
        "ALLOW"
    ){

        throw new Error(
            "Consensus plus governance approval must authorize execution."
        );

    }

    registry.registerAuthorization(
        allowed
    );

    const execution =
        boundary.execute(
            allowed,
            "v4",
            "v5"
        );

    if (
        execution.status !==
        "EXECUTED"
    ){

        throw new Error(
            "Authorized improvement must execute."
        );

    }

    registry.registerExecution(
        execution
    );

    const closure =
        closureEngine.create(
            execution
        );

    if (
        closure.state !==
        "AWAITING_REALITY"
    ){

        throw new Error(
            "Executed improvement must await Reality verification."
        );

    }

    const verified =
        closureEngine.applyVerification(
            closure,
            "PASS",
            "verification-002"
        );

    if (
        verified.state !==
        "VERIFIED"
    ){

        throw new Error(
            "Passing Reality verification must close improvement successfully."
        );

    }

    if (
        verified.learningSignal !==
        "POSITIVE"
    ){

        throw new Error(
            "Successful improvement must produce positive learning."
        );

    }

    const learningSignal =
        feedback.toLearningSignal(
            verified
        );

    if (
        learningSignal.type !==
        "SUCCESS"
    ){

        throw new Error(
            "Positive closure must become SUCCESS learning."
        );

    }

    const failed =
        closureEngine.applyVerification(
            closure,
            "FAIL",
            "verification-fail"
        );

    if (
        failed.state !==
        "ROLLBACK_REQUIRED"
    ){

        throw new Error(
            "Failed Reality verification must require rollback."
        );

    }

    const failedLearning =
        feedback.toLearningSignal(
            failed
        );

    if (
        failedLearning.type !==
        "REGRESSION"
    ){

        throw new Error(
            "Failed improvement must become REGRESSION learning."
        );

    }

    const inconclusive =
        closureEngine.applyVerification(
            closure,
            "INCONCLUSIVE",
            "verification-inconclusive"
        );

    if (
        inconclusive.state !==
        "AWAITING_REALITY"
    ){

        throw new Error(
            "Inconclusive verification must keep the loop open."
        );

    }

    if (
        registry.getByPair(
            "pair-001"
        ).length !==
        1
    ){

        throw new Error(
            "Execution registry must retain the executed improvement."
        );

    }

    return
        "MCK-OPERATION-ARCHITECT-041 PASS";

}
