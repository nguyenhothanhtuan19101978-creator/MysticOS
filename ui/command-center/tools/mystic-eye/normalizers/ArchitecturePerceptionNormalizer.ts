interface ArchitectureSignals {
    readonly violations?: readonly unknown[];
    readonly cycles?: readonly unknown[];
    readonly files?: number;
}

interface ArchitectureObservation {
    readonly signals?: ArchitectureSignals;
}

export class ArchitecturePerceptionNormalizer {
    normalize(
        observation: ArchitectureObservation
    ): {
        readonly source:
            "MYSTIC_EYE_ARCHITECTURE";
        readonly status: "OBSERVED";
        readonly health:
            "HEALTHY" | "WARNING";
        readonly metrics: {
            readonly files: number;
            readonly cycles: number;
            readonly violations: number;
        };
        readonly risks: readonly string[];
    } {
        const violations =
            Array.isArray(
                observation.signals?.violations
            )
                ? observation.signals.violations.length
                : 0;

        const cycles =
            Array.isArray(
                observation.signals?.cycles
            )
                ? observation.signals.cycles.length
                : 0;

        const files =
            observation.signals?.files ?? 0;

        let health:
            "HEALTHY" | "WARNING" =
            "HEALTHY";

        if (
            violations > 0 ||
            cycles > 0
        ) {
            health = "WARNING";
        }

        return {
            source:
                "MYSTIC_EYE_ARCHITECTURE",
            status: "OBSERVED",
            health,
            metrics: {
                files,
                cycles,
                violations
            },
            risks:
                violations > 0
                    ? [
                        "Architecture layer violation detected"
                    ]
                    : []
        };
    }
}