import {
    MysticOSArchitectCognitiveLoop
} from "../cognition/MysticOSArchitectCognitiveLoop";

import {
    MysticOSArchitectCapabilityBindingEngine
} from "../capabilities/MysticOSArchitectCapabilityBindingEngine";

import type {
    MysticOSArchitectOrchestrationResult
} from "./MysticOSArchitectOrchestrationResult";

export class MysticOSArchitectCapabilityOrchestrator {

    private readonly loop:
        MysticOSArchitectCognitiveLoop;

    private readonly capabilities:
        MysticOSArchitectCapabilityBindingEngine;

    constructor(){

        this.loop =
            new MysticOSArchitectCognitiveLoop();

        this.capabilities =
            new MysticOSArchitectCapabilityBindingEngine();

    }

    run(
        governanceDecision:
            "ALLOW" |
            "REVIEW" |
            "BLOCK" =
                "ALLOW"
    ):MysticOSArchitectOrchestrationResult {

        const state =
            this.loop.createCycle();

        const phasesCompleted:string[] = [];

        const capabilitiesInvoked:string[] = [];

        let current =
            state;

        phasesCompleted.push(
            "OBSERVE"
        );

        const observation =
            this.capabilities.invoke(
                "WORKSHEET_INGESTION",
                "OBSERVE"
            );

        if (
            !observation.invoked
        ){

            return {

                cycleId:
                    state.cycleId,

                completed:false,

                halted:true,

                haltReason:
                    observation.reason,

                phasesCompleted,

                capabilitiesInvoked,

                executionAuthorized:false,

                verificationCompleted:false,

                learningCompleted:false

            };

        }

        capabilitiesInvoked.push(
            observation.capabilityId
        );

        current =
            this.loop.transition(
                current,
                "INTERPRET"
            );

        phasesCompleted.push(
            "INTERPRET"
        );

        const interpretation =
            this.capabilities.invoke(
                "WORKSHEET_SEMANTIC_INTERPRETATION",
                "INTERPRET"
            );

        if (
            !interpretation.invoked
        ){

            return {

                cycleId:
                    state.cycleId,

                completed:false,

                halted:true,

                haltReason:
                    interpretation.reason,

                phasesCompleted,

                capabilitiesInvoked,

                executionAuthorized:false,

                verificationCompleted:false,

                learningCompleted:false

            };

        }

        capabilitiesInvoked.push(
            interpretation.capabilityId
        );

        current =
            this.loop.transition(
                current,
                "REASON"
            );

        phasesCompleted.push(
            "REASON"
        );

        const reasoning =
            this.capabilities.invoke(
                "CAPABILITY_GAP_DETECTION",
                "REASON"
            );

        if (
            !reasoning.invoked
        ){

            return {

                cycleId:
                    state.cycleId,

                completed:false,

                halted:true,

                haltReason:
                    reasoning.reason,

                phasesCompleted,

                capabilitiesInvoked,

                executionAuthorized:false,

                verificationCompleted:false,

                learningCompleted:false

            };

        }

        capabilitiesInvoked.push(
            reasoning.capabilityId
        );

        current =
            this.loop.transition(
                current,
                "RECOMMEND"
            );

        phasesCompleted.push(
            "RECOMMEND"
        );

        const impact =
            this.capabilities.invoke(
                "IMPROVEMENT_IMPACT_PREDICTION",
                "RECOMMEND"
            );

        if (
            !impact.invoked
        ){

            return {

                cycleId:
                    state.cycleId,

                completed:false,

                halted:true,

                haltReason:
                    impact.reason,

                phasesCompleted,

                capabilitiesInvoked,

                executionAuthorized:false,

                verificationCompleted:false,

                learningCompleted:false

            };

        }

        capabilitiesInvoked.push(
            impact.capabilityId
        );

        current =
            this.loop.transition(
                current,
                "GOVERN"
            );

        phasesCompleted.push(
            "GOVERN"
        );

        current =
            this.loop.govern(
                current,
                governanceDecision
            );

        const governance =
            this.capabilities.invoke(
                "UPGRADE_GOVERNANCE",
                "GOVERN",
                governanceDecision
            );

        if (
            governanceDecision !==
            "ALLOW"
        ){

            return {

                cycleId:
                    state.cycleId,

                completed:false,

                halted:true,

                haltReason:
                    governanceDecision === "BLOCK"
                        ? "Governance blocked execution."
                        : "Governance requires review.",

                phasesCompleted,

                capabilitiesInvoked:
                    governance.invoked
                        ? [
                            ...capabilitiesInvoked,
                            governance.capabilityId
                        ]
                        : capabilitiesInvoked,

                governanceDecision,

                executionAuthorized:false,

                verificationCompleted:false,

                learningCompleted:false

            };

        }

        if (
            !governance.invoked
        ){

            return {

                cycleId:
                    state.cycleId,

                completed:false,

                halted:true,

                haltReason:
                    governance.reason,

                phasesCompleted,

                capabilitiesInvoked,

                governanceDecision,

                executionAuthorized:false,

                verificationCompleted:false,

                learningCompleted:false

            };

        }

        capabilitiesInvoked.push(
            governance.capabilityId
        );

        current =
            this.loop.transition(
                current,
                "EXECUTE"
            );

        phasesCompleted.push(
            "EXECUTE"
        );

        current =
            this.loop.execute(
                current
            );

        const execution =
            this.capabilities.invoke(
                "UPGRADE_EXECUTION_BOUNDARY",
                "EXECUTE",
                governanceDecision
            );

        if (
            !execution.invoked ||
            !execution.authorized
        ){

            return {

                cycleId:
                    state.cycleId,

                completed:false,

                halted:true,

                haltReason:
                    execution.reason,

                phasesCompleted,

                capabilitiesInvoked,

                governanceDecision,

                executionAuthorized:false,

                verificationCompleted:false,

                learningCompleted:false

            };

        }

        capabilitiesInvoked.push(
            execution.capabilityId
        );

        current =
            this.loop.transition(
                current,
                "VERIFY"
            );

        phasesCompleted.push(
            "VERIFY"
        );

        const verification =
            this.capabilities.invoke(
                "UPGRADE_VERIFICATION",
                "VERIFY"
            );

        if (
            !verification.invoked
        ){

            return {

                cycleId:
                    state.cycleId,

                completed:false,

                halted:true,

                haltReason:
                    verification.reason,

                phasesCompleted,

                capabilitiesInvoked,

                governanceDecision,

                executionAuthorized:true,

                verificationCompleted:false,

                learningCompleted:false

            };

        }

        capabilitiesInvoked.push(
            verification.capabilityId
        );

        current =
            this.loop.verify(
                current
            );

        current =
            this.loop.transition(
                current,
                "LEARN"
            );

        phasesCompleted.push(
            "LEARN"
        );

        const feedback =
            this.capabilities.invoke(
                "REALITY_FEEDBACK",
                "LEARN"
            );

        if (
            !feedback.invoked
        ){

            return {

                cycleId:
                    state.cycleId,

                completed:false,

                halted:true,

                haltReason:
                    feedback.reason,

                phasesCompleted,

                capabilitiesInvoked,

                governanceDecision,

                executionAuthorized:true,

                verificationCompleted:true,

                learningCompleted:false

            };

        }

        capabilitiesInvoked.push(
            feedback.capabilityId
        );

        current =
            this.loop.learn(
                current
            );

        return {

            cycleId:
                state.cycleId,

            completed:true,

            halted:false,

            phasesCompleted,

            capabilitiesInvoked,

            governanceDecision,

            executionAuthorized:
                current.executionAuthorized,

            verificationCompleted:
                current.verificationCompleted,

            learningCompleted:
                current.learningCompleted

        };

    }

}
