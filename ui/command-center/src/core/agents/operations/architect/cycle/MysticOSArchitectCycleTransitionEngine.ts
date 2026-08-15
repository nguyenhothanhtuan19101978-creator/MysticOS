import type {
    MysticOSArchitectCyclePhase,
    MysticOSArchitectCycleState
} from "./MysticOSArchitectCycleState";

export interface MysticOSArchitectCycleTransition {

    from:
        MysticOSArchitectCyclePhase;

    to:
        MysticOSArchitectCyclePhase;

    reason:string;

    timestamp:number;

}

export class MysticOSArchitectCycleTransitionEngine {

    transition(
        state:
            MysticOSArchitectCycleState,

        to:
            MysticOSArchitectCyclePhase,

        reason:string
    ):MysticOSArchitectCycleState {

        return {

            ...state,

            phase:
                to,

            completedAt:
                to === "COMPLETE" ||
                to === "HALTED"
                    ? Date.now()
                    : state.completedAt

        };

    }

}
