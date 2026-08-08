import type {
    FounderEmergencyTriggerContext
} from "./FounderEmergencyProtectionTrigger";


export type MysticOSProtectionState =
    | "NORMAL"
    | "PROTECTION_ACTIVE"
    | "CONTINUITY_PRESERVATION"
    | "SAFE_MODE";


export interface MysticOSEmergencyState {

    currentState:
        MysticOSProtectionState;

    activatedBy:
        "FOUNDER";

    triggerId: string;

    reason: string;

    timestamp: number;
}


export class MysticOSEmergencyProtectionStateManager {


    private state:
        MysticOSEmergencyState = {

        currentState:
            "NORMAL",

        activatedBy:
            "FOUNDER",

        triggerId:
            "",

        reason:
            "",

        timestamp:
            Date.now()
    };


    activate(
        context:
            FounderEmergencyTriggerContext
    ):
        MysticOSEmergencyState {


        this.state = {

            currentState:
                context.state,

            activatedBy:
                "FOUNDER",

            triggerId:
                context.triggerId,

            reason:
                context.reason,

            timestamp:
                Date.now()
        };


        return this.state;
    }


    getState():
        MysticOSEmergencyState {

        return {
            ...this.state
        };
    }
}