import type {
    MysticRuntimeBrainState
} from "../providers/MysticRuntimeBrainProvider";

import type {
    MysticIntelligenceBrainState
} from "../providers/MysticIntelligenceBrainProvider";

import type {
    MysticConstitutionBrainState
} from "../providers/MysticConstitutionBrainProvider";

import type {
    MysticSpatialBindingContract
} from "./MysticSpatialBindingContract";

interface MysticSpatialBindingInput {
    runtime: MysticRuntimeBrainState;
    intelligence: MysticIntelligenceBrainState;
    constitution: MysticConstitutionBrainState;
}

export function createSpatialBinding(
    source: MysticSpatialBindingInput
): MysticSpatialBindingContract {
    return {
        runtime: {
            status: source.runtime.status ?? "UNKNOWN",
            health: typeof source.runtime.health === "string"
                ? source.runtime.health
                : "UNKNOWN",
            services: source.runtime.services,
            worlds: source.runtime.worlds,
            lifecycle: source.runtime.lifecycle,
            currentWorld: source.runtime.currentWorld
        },
        intelligence: {
            state: source.intelligence.state ?? "DORMANT",
            confidence: source.intelligence.confidence ?? 0,
            observations: source.intelligence.observations ?? 0,
            approved: source.intelligence.approved ?? 0,
            rejected: source.intelligence.rejected ?? 0
        },
        governance: {
            state: source.constitution.state ?? "PENDING",
            evidence: source.constitution.evidence ?? 0,
            approved: source.constitution.approved ?? false
        }
    };
}
