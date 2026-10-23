export type FounderEmergencyProtectionState =
    | "NORMAL"
    | "PROTECTION_ACTIVE"
    | "CONTINUITY_PRESERVATION"
    | "SAFE_MODE";


export interface FounderEmergencyTriggerContext {

    triggerId: string;

    state:
        FounderEmergencyProtectionState;

    reason: string;

    authority:
        "FOUNDER";

    timestamp: number;
}


export class FounderEmergencyProtectionTrigger {


    activate(
        reason: string
    ):
        FounderEmergencyTriggerContext {


        return {

            triggerId:
                "founder-emergency-trigger-" +
                Date.now(),

            state:
                "PROTECTION_ACTIVE",

            reason,

            authority:
                "FOUNDER",

            timestamp:
                Date.now()
        };
    }
}