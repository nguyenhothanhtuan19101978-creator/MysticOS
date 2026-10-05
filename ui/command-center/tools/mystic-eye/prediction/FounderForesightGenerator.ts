import {
    FounderForesightStream
} from "./FounderForesightStream";

interface FounderAwarenessSignal {
    readonly signal?: {
        readonly area?: string;
        readonly risk?: string;
        readonly future?: string;
        readonly confidence?: number;
    };
}

export class FounderForesightGenerator {
    generate(
        awareness: FounderAwarenessSignal
    ): FounderForesightStream {
        const result:
            FounderForesightStream = {
            source: "MYSTIC_EYE",
            target: "FOUNDER",
            type: "FORESIGHT_STREAM",
            foresight: {
                attention:
                    awareness.signal?.area ??
                    "UNKNOWN",
                futureRisk:
                    awareness.signal?.risk ??
                    "LOW",
                trend:
                    awareness.signal?.future ??
                    "UNKNOWN",
                confidence:
                    awareness.signal?.confidence ??
                    0
            },
            authority:
                "FOUNDER_REVIEW"
        };

        return result;
    }
}