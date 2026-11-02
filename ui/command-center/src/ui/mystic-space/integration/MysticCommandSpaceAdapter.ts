export interface MysticCommandSpaceContext {
    runtime: unknown;
    intelligence: unknown;
    constitution: unknown;
    founder: unknown;
}

function isRecord(
    value: unknown
): value is Record<string, unknown> {
    return typeof value === "object" && value !== null;
}

export function createMysticCommandSpaceContext(
    source: unknown
): MysticCommandSpaceContext {
    const data = isRecord(source) ? source : {};

    return {
        runtime: data.runtime ?? {},
        intelligence: data.intelligence ?? {},
        constitution: data.constitution ?? {},
        founder: data.founder ?? {}
    };
}