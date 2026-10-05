interface PerceptionSignal {
    readonly [key: string]: unknown;
}

export class MysticPerceptionFusionCore {
    fuse(
        architecture: PerceptionSignal,
        runtime: PerceptionSignal,
        council: PerceptionSignal
    ): {
        readonly source: "MYSTIC_PERCEPTION_FUSION";
        readonly status: "OBSERVED";
        readonly health: "WARNING" | "HEALTHY";
        readonly observations: {
            readonly architecture: PerceptionSignal;
            readonly runtime: PerceptionSignal;
            readonly council: PerceptionSignal;
        };
        readonly warnings: string[];
    } {
        const warnings: string[] = [];

        if (architecture?.health === "WARNING") {
            warnings.push(
                "Architecture warning detected"
            );
        }

        const signals = council?.signals;
        if (
            typeof signals === "object" &&
            signals !== null &&
            "weaknesses" in signals &&
            Array.isArray(signals.weaknesses) &&
            signals.weaknesses.length > 0
        ) {
            warnings.push(
                "Council improvement area detected"
            );
        }

        return {
            source: "MYSTIC_PERCEPTION_FUSION",
            status: "OBSERVED",
            health:
                warnings.length > 0
                    ? "WARNING"
                    : "HEALTHY",
            observations: {
                architecture,
                runtime,
                council
            },
            warnings
        };
    }
}