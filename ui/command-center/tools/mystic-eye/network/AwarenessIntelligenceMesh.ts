export interface AwarenessMeshData {
    readonly nodes: number;
    readonly connections: number;
    readonly state: "CONNECTED" | "ISOLATED";
}

export interface AwarenessIntelligenceMesh {
    source: "MYSTIC_EYE";
    type: "AWARENESS_INTELLIGENCE_MESH";
    mesh: AwarenessMeshData;
    authority: "PERCEPTION_ONLY";
}