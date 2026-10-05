import {
    FounderStrategicAwareness
} from "./FounderStrategicAwareness";

interface StrategicMesh {
    readonly mesh?: {
        readonly state?:
            | "CONNECTED"
            | "ISOLATED";
        readonly connections?: number;
    };
}

export class FounderStrategicAwarenessGenerator {
    generate(
        mesh: StrategicMesh
    ): FounderStrategicAwareness {
        const result:
            FounderStrategicAwareness = {
            source: "MYSTIC_EYE",
            target: "FOUNDER",
            type: "STRATEGIC_AWARENESS",
            awareness: {
                domains: [
                    "SYSTEM_HEALTH",
                    "RISK",
                    "MEMORY"
                ],
                networkState:
                    mesh.mesh?.state ??
                    "UNKNOWN",
                awarenessLevel:
                    (mesh.mesh?.connections ?? 0) > 0
                        ? "HIGH"
                        : "NORMAL"
            },
            authority:
                "FOUNDER_REVIEW"
        };

        return result;
    }
}