import type {
    MysticIntelligenceBinding
} from "../binding/MysticSpatialBindingContract";

export interface MysticIntelligenceSurface {
    state: string;
    confidence: number;
    observations: number;
}

export function adaptIntelligenceSurface(
    intelligence: MysticIntelligenceBinding
): MysticIntelligenceSurface {
    return {
        state: intelligence.state ?? "DORMANT",
        confidence: intelligence.confidence ?? 0,
        observations: intelligence.observations ?? 0
    };
}
