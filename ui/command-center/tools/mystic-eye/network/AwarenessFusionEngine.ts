import {
    AwarenessFusion
} from "./AwarenessFusion";

interface AwarenessSource {
    readonly domain?: string;
    readonly type?: string;
}

export class AwarenessFusionEngine {
    fuse(
        sources: readonly AwarenessSource[]
    ): AwarenessFusion {
        const domains =
            sources.map(
                source =>
                    source.domain ??
                    source.type ??
                    "UNKNOWN"
            );

        const level =
            sources.length >= 3
                ? "HIGH"
                : "NORMAL";

        const result: AwarenessFusion = {
            source: "MYSTIC_EYE",
            type: "AWARENESS_FUSION",
            fusion: {
                domains,
                awarenessLevel: level
            },
            authority: "PERCEPTION_ONLY"
        };

        return result;
    }
}