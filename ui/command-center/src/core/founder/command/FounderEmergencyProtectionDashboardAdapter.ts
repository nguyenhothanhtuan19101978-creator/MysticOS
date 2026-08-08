import type {
    MysticOSEmergencyState
} from "../emergency/MysticOSEmergencyProtectionStateManager";

import type {
    MysticOSEmergencyEvidenceRecord
} from "../emergency/MysticOSEmergencyProtectionEvidenceLedger";


export interface FounderEmergencyDashboardState {

    protectionState:
        string;

    active:
        boolean;

    triggerId:
        string;

    reason:
        string;

    latestEvidence:
        MysticOSEmergencyEvidenceRecord | undefined;

    authority:
        "FOUNDER";

    timestamp:
        number;
}


export class FounderEmergencyProtectionDashboardAdapter {


    map(
        state:
            MysticOSEmergencyState,

        latestEvidence:
            MysticOSEmergencyEvidenceRecord | undefined
    ):
        FounderEmergencyDashboardState {


        return {

            protectionState:
                state.currentState,

            active:
                state.currentState !==
                "NORMAL",

            triggerId:
                state.triggerId,

            reason:
                state.reason,

            latestEvidence,

            authority:
                "FOUNDER",

            timestamp:
                Date.now()
        };
    }
}