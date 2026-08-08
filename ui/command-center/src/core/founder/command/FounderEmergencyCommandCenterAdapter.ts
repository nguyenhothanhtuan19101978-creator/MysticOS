import type {
    FounderEmergencyAuthorityContext
} from "../emergency/FounderEmergencyKeyAuthorityGateway";


export interface FounderEmergencyCommandCenterState {

    available: boolean;

    status:
        | "READY"
        | "VERIFIED"
        | "BLOCKED";

    command:
        string | null;

    authority:
        "FOUNDER";

    timestamp: number;
}


export class FounderEmergencyCommandCenterAdapter {


    map(
        context:
            FounderEmergencyAuthorityContext
    ):
        FounderEmergencyCommandCenterState {


        return {

            available:
                context.verified,

            status:
                context.verified

                    ? "VERIFIED"

                    : "BLOCKED",

            command:
                context.command,

            authority:
                "FOUNDER",

            timestamp:
                Date.now()
        };
    }
}