import {
    CrossDomainAwarenessMap,
    CrossDomainMap
} from "./CrossDomainAwarenessMap";

export class CrossDomainMapper {
    map(
        domains: readonly string[]
    ): CrossDomainAwarenessMap {
        const awarenessMap:
            Record<string, string[]> = {};

        domains.forEach(
            domain => {
                awarenessMap[domain] = [];
            }
        );

        if (
            domains.includes(
                "SYSTEM_HEALTH"
            ) &&
            domains.includes("RISK")
        ) {
            awarenessMap[
                "SYSTEM_HEALTH"
            ].push("RISK");
        }

        if (
            domains.includes("MEMORY") &&
            domains.includes(
                "SYSTEM_HEALTH"
            )
        ) {
            awarenessMap[
                "MEMORY"
            ].push("SYSTEM_HEALTH");
        }

        const map:
            CrossDomainMap =
                awarenessMap;

        const result:
            CrossDomainAwarenessMap = {
            source: "MYSTIC_EYE",
            type:
                "CROSS_DOMAIN_AWARENESS_MAP",
            map,
            authority:
                "PERCEPTION_ONLY"
        };

        return result;
    }
}