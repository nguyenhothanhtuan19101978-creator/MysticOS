import type {
    MysticOSArchitectCognitivePhase
} from "./MysticOSArchitectCognitivePhase";

import type {
    MysticOSArchitectObservation
} from "./MysticOSArchitectObservation";

import type {
    MysticOSArchitectReasoning
} from "./MysticOSArchitectReasoning";

import type {
    MysticOSArchitectCognitiveState
} from "./MysticOSArchitectCognitiveState";

export class MysticOSArchitectCognitiveLoop {

    private readonly phases:
        MysticOSArchitectCognitivePhase[] = [

            "OBSERVE",
            "INTERPRET",
            "REASON",
            "RECOMMEND",
            "GOVERN",
            "EXECUTE",
            "VERIFY",
            "LEARN"

        ];

    createCycle():
        MysticOSArchitectCognitiveState {

        return {

            phase:"OBSERVE",

            cycleId:
                "architect-cycle-" +
                Date.now(),

            executionAuthorized:false,

            verificationCompleted:false,

            learningCompleted:false

        };

    }

    observe(
        source:string,
        subject:string,
        evidence:string[]
    ):MysticOSArchitectObservation {

        return {

            observationId:
                "observation-" +
                Date.now(),

            source,

            subject,

            evidence,

            timestamp:
                Date.now()

        };

    }

    interpret(
        observation:
            MysticOSArchitectObservation
    ):MysticOSArchitectReasoning {

        return {

            reasoningId:
                "reasoning-" +
                Date.now(),

            observationId:
                observation.observationId,

            findings:
                observation.evidence.length > 0
                    ? [
                        "Evidence received for interpretation."
                    ]
                    : [
                        "No evidence available for interpretation."
                    ],

            confidence:
                observation.evidence.length > 0
                    ? 80
                    : 20,

            timestamp:
                Date.now()

        };

    }

    transition(
        state:
            MysticOSArchitectCognitiveState,

        phase:
            MysticOSArchitectCognitivePhase
    ):MysticOSArchitectCognitiveState {

        const currentIndex =
            this.phases.indexOf(state.phase);

        const targetIndex =
            this.phases.indexOf(phase);

        if (
            currentIndex === -1 ||
            targetIndex === -1
        ) {

            return state;

        }

        if (
            targetIndex <
            currentIndex
        ) {

            return state;

        }

        return {

            ...state,

            phase

        };

    }

    govern(
        state:
            MysticOSArchitectCognitiveState,

        decision:
            "ALLOW" |
            "REVIEW" |
            "BLOCK"
    ):MysticOSArchitectCognitiveState {

        if (
            state.phase !==
            "GOVERN"
        ) {

            return state;

        }

        return {

            ...state,

            governanceDecision:
                decision,

            executionAuthorized:
                decision === "ALLOW"

        };

    }

    execute(
        state:
            MysticOSArchitectCognitiveState
    ):MysticOSArchitectCognitiveState {

        if (
            state.phase !==
            "EXECUTE"
        ) {

            return state;

        }

        if (
            state.governanceDecision !==
            "ALLOW"
        ) {

            return {

                ...state,

                executionAuthorized:false

            };

        }

        return {

            ...state,

            executionAuthorized:true

        };

    }

    verify(
        state:
            MysticOSArchitectCognitiveState
    ):MysticOSArchitectCognitiveState {

        if (
            state.phase !==
            "VERIFY"
        ) {

            return state;

        }

        return {

            ...state,

            verificationCompleted:true

        };

    }

    learn(
        state:
            MysticOSArchitectCognitiveState
    ):MysticOSArchitectCognitiveState {

        if (
            state.phase !==
            "LEARN"
        ) {

            return state;

        }

        return {

            ...state,

            learningCompleted:true

        };

    }

}
