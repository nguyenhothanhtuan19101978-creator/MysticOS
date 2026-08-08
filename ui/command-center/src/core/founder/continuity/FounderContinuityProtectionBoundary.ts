import type {
    FounderLegacyRecord
} from "./FounderLegacyMemoryEngine";


export interface FounderContinuityProtectionResult {

    protected: boolean;

    reason: string;

    authority:
        "FOUNDER";

    timestamp: number;
}


export class FounderContinuityProtectionBoundary {


    validate(
        record:
            FounderLegacyRecord
    ):
        FounderContinuityProtectionResult {


        if (
            record.preservedBy !==
            "FOUNDER"
        ) {

            return {

                protected: false,

                reason:
                    "Legacy authority validation failed",

                authority:
                    "FOUNDER",

                timestamp:
                    Date.now()
            };
        }


        return {

            protected: true,

            reason:
                "Founder continuity protection accepted",

            authority:
                "FOUNDER",

            timestamp:
                Date.now()
        };
    }
}