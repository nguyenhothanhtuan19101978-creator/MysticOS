import type {
    MysticOSArchitectPlan
} from "../planning/MysticOSArchitectPlan";

import type {
    MysticOSArchitectPlanValidationResult
} from "../validation/MysticOSArchitectPlanValidationResult";

import type {
    MysticOSArchitectVerificationResult
} from "../verification/MysticOSArchitectVerificationResult";

import type {
    MysticOSArchitectLearningFeedback
} from "../learning/MysticOSArchitectLearningFeedback";

import {
    MysticOSArchitectCycleTransitionEngine
} from "./MysticOSArchitectCycleTransitionEngine";

import type {
    MysticOSArchitectCycleState
} from "./MysticOSArchitectCycleState";

export interface MysticOSArchitectCycleInput {

    cycleId:string;

    plan:
        MysticOSArchitectPlan;

    validation:
        MysticOSArchitectPlanValidationResult;

    governanceDecision?:
        "ALLOW"
        | "REVIEW"
        | "BLOCK";

    executionAuthorized:boolean;

    verification?:
        MysticOSArchitectVerificationResult;

    learning?:
        MysticOSArchitectLearningFeedback;

}

export class MysticOSArchitectClosedLoopCycleCoordinator {

    private readonly transition:
        MysticOSArchitectCycleTransitionEngine;

    constructor(){

        this.transition =
            new MysticOSArchitectCycleTransitionEngine();

    }

    coordinate(
        input:
            MysticOSArchitectCycleInput
    ):MysticOSArchitectCycleState {

        let state:
            MysticOSArchitectCycleState = {

                cycleId:
                    input.cycleId,

                phase:
                    "OBSERVE",

                status:
                    "RUNNING",

                planId:
                    input.plan.planId,

                governanceDecision:
                    input.governanceDecision,

                executionAuthorized:
                    false,

                learningCompleted:
                    false,

                startedAt:
                    Date.now()

            };

        state =
            this.transition.transition(
                state,
                "INTERPRET",
                "Operational observation received."
            );

        state =
            this.transition.transition(
                state,
                "REASON",
                "Architect reasoning initiated."
            );

        state =
            this.transition.transition(
                state,
                "SELECT",
                "Adaptive capability selection completed."
            );

        state =
            this.transition.transition(
                state,
                "PLAN",
                "Autonomous plan available."
            );

        if (
            !input.validation.valid
        ){

            return this.halt(
                state,
                "Plan validation failed."
            );

        }

        state =
            this.transition.transition(
                state,
                "VALIDATE",
                "Plan validation passed."
            );

        if (
            input.governanceDecision !==
            "ALLOW"
        ){

            state =
                this.transition.transition(
                    state,
                    "GOVERN",
                    "Governance authorization not granted."
                );

            return this.halt(
                state,
                input.governanceDecision ===
                    "REVIEW"
                    ? "Governance review required."
                    : "Explicit governance ALLOW required."
            );

        }

        state =
            this.transition.transition(
                state,
                "GOVERN",
                "Governance ALLOW received."
            );

        if (
            !input.executionAuthorized
        ){

            return this.halt(
                state,
                "Execution authorization is missing."
            );

        }

        state =
            {

                ...state,

                phase:
                    "EXECUTE",

                executionAuthorized:true

            };

        if (
            !input.verification
        ){

            return this.halt(
                state,
                "Execution verification result is missing."
            );

        }

        state =
            this.transition.transition(
                state,
                "VERIFY",
                "Execution verification received."
            );

        state =
            this.transition.transition(
                state,
                "RECONCILE",
                "Reality reconciliation completed."
            );

        if (
            !input.learning ||
            !input.learning.memoryEligible
        ){

            return this.halt(
                state,
                "Learning feedback is unavailable or not eligible."
            );

        }

        state =
            {

                ...state,

                phase:
                    "LEARN",

                learningCompleted:true

            };

        return {

            ...state,

            phase:
                "COMPLETE",

            status:
                "COMPLETED",

            completedAt:
                Date.now()

        };

    }

    private halt(
        state:
            MysticOSArchitectCycleState,

        reason:string
    ):MysticOSArchitectCycleState {

        return {

            ...state,

            phase:
                "HALTED",

            status:
                "HALTED",

            executionAuthorized:
                state.executionAuthorized,

            learningCompleted:
                false,

            haltReason:
                reason,

            completedAt:
                Date.now()

        };

    }

}
