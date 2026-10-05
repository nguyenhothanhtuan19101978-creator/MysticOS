import {
    AwarenessIntelligenceMesh
} from "./AwarenessIntelligenceMesh";

type AwarenessMap = Record<string, readonly string[]>;

export class AwarenessMeshBuilder {
    build(
        map: AwarenessMap
    ): AwarenessIntelligenceMesh {
        const nodes =
            Object.keys(map);

        let connections = 0;

        nodes.forEach(
            node => {
                connections +=
                    map[node]?.length ?? 0;
            }
        );

        const result:
            AwarenessIntelligenceMesh = {
            source: "MYSTIC_EYE",
            type:
                "AWARENESS_INTELLIGENCE_MESH",
            mesh: {
                nodes: nodes.length,
                connections,
                state:
                    connections > 0
                        ? "CONNECTED"
                        : "ISOLATED"
            },
            authority:
                "PERCEPTION_ONLY"
        };

        return result;
    }
}