import {
    CouncilAwarenessStatus
} from "./CouncilAwarenessStatus";

interface CouncilPerception {
    readonly health?: number;
    readonly trend?: string;
    readonly confidence?: number;
}

export class CouncilAwarenessDashboard {
    generate(
        perception: CouncilPerception
    ): CouncilAwarenessStatus {
        const dashboard:
            CouncilAwarenessStatus = {
            source: "MYSTIC_EYE",
            target: "COUNCIL",
            type: "AWARENESS_STATUS",
            status: {
                health:
                    perception.health ?? 0,
                trend:
                    perception.trend ??
                    "UNKNOWN",
                confidence:
                    perception.confidence ??
                    0
            },
            authority:
                "GOVERNANCE_REVIEW"
        };

        return dashboard;
    }
}