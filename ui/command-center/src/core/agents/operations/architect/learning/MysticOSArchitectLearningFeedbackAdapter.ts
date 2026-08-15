import type {
    MysticOSArchitectPlan
} from "../planning/MysticOSArchitectPlan";

import type {
    MysticOSArchitectVerificationResult
} from "../verification/MysticOSArchitectVerificationResult";

import {
    MysticOSArchitectLearningFeedbackEngine
} from "./MysticOSArchitectLearningFeedbackEngine";

import {
    MysticOSArchitectMemoryEngine
} from "../memory/MysticOSArchitectMemoryEngine";

export class MysticOSArchitectLearningFeedbackAdapter {

    private readonly engine:
        MysticOSArchitectLearningFeedbackEngine;

    private readonly memory:
        MysticOSArchitectMemoryEngine;

    constructor(
        memory:
            MysticOSArchitectMemoryEngine
    ){

        this.engine =
            new MysticOSArchitectLearningFeedbackEngine();

        this.memory =
            memory;

    }

    learn(
        plan:
            MysticOSArchitectPlan,

        verification:
            MysticOSArchitectVerificationResult
    ){

        const feedback =
            this.engine.build(
                plan,
                verification
            );

        if (
            feedback.memoryEligible
        ){

            this.memory.remember({

                experienceId:
                    feedback.feedbackId,

                cycleId:
                    feedback.cycleId,

                phasesCompleted:[
                    "OBSERVE",
                    "INTERPRET",
                    "REASON",
                    "RECOMMEND",
                    "GOVERN",
                    "EXECUTE",
                    "VERIFY",
                    "LEARN"
                ],

                capabilitiesInvoked:
                    plan.steps.map(
                        step =>
                            step.capability
                    ),

                governanceDecision:
                    plan.governanceRequired
                        ? "ALLOW"
                        : "ALLOW",

                executionAuthorized:true,

                verificationCompleted:true,

                learningCompleted:true,

                outcome:
                    feedback.outcome ===
                    "SUCCESS"
                        ? "SUCCESS"
                        : "HALTED",

                lesson:
                    feedback.lessons.join(" "),

                timestamp:
                    feedback.createdAt

            });

        }

        return feedback;

    }

}
