import type {
    MysticIntelligenceBrainState
} from "../providers/MysticIntelligenceBrainProvider";

export interface MysticIntelligenceSurface {
    state: string;
    confidence: number;
    observations: number;
}

export function adaptIntelligenceSurface(
    intelligence: MysticIntelligenceBrainState
): MysticIntelligenceSurface {
    return {
        state: intelligence.state ?? "DORMANT",
        confidence: intelligence.confidence ?? 0,
        observations: intelligence.observations ?? 0
    };
}