export type FounderSupremeMode =
    | "NORMAL"
    | "GOVERNANCE"
    | "PROTECTION"
    | "CONTINUITY";


export interface FounderSupremeState {

    mode:
        FounderSupremeMode;


    intentAvailable:
        boolean;


    sovereigntyActive:
        boolean;


    continuityProtected:
        boolean;


    emergencyProtectionActive:
        boolean;


    authority:
        "FOUNDER";


    timestamp:
        number;
}


export interface FounderStateInput {


    intentAvailable:
        boolean;


    sovereigntyActive:
        boolean;


    continuityProtected:
        boolean;


    emergencyProtectionActive:
        boolean;
}



export class FounderSupremeStateAggregator {


    aggregate(
        input:
            FounderStateInput
    ):
        FounderSupremeState {


        let mode:
            FounderSupremeMode =
            "NORMAL";


        if (
            input.emergencyProtectionActive
        ) {

            mode =
                "PROTECTION";

        } else if (
            input.continuityProtected
        ) {

            mode =
                "CONTINUITY";

        } else if (
            input.sovereigntyActive
        ) {

            mode =
                "GOVERNANCE";
        }



        return {

            mode,

            intentAvailable:
                input.intentAvailable,

            sovereigntyActive:
                input.sovereigntyActive,

            continuityProtected:
                input.continuityProtected,

            emergencyProtectionActive:
                input.emergencyProtectionActive,

            authority:
                "FOUNDER",

            timestamp:
                Date.now()
        };
    }
}