export type CrossDomainMap =
    Record<string, readonly string[]>;

export interface CrossDomainAwarenessMap {
    source: "MYSTIC_EYE";
    type: "CROSS_DOMAIN_AWARENESS_MAP";
    map: CrossDomainMap;
    authority: "PERCEPTION_ONLY";
}