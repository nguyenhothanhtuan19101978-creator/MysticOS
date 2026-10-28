import type {
    MysticSpatialBindingContract
} from "./MysticSpatialBindingContract";

type SpatialBindingSource = {
    runtime?: {
        status?: string | null;
        health?: unknown;
        services?: number | null;
    } | null;
    intelligence?: {
        state?: string | null;
        confidence?: number | null;
        observations?: number | null;
    } | null;
    constitution?: {
        state?: string | null;
        evidence?: number | null;
        approved?: boolean | null;
    } | null;
};

function toFiniteNumber(value: unknown): number {
    if (typeof value === "number" && Number.isFinite(value)) {
        return value;
    }

    if (typeof value === "string" && value.trim() !== "") {
        const parsed = Number(value);
        if (Number.isFinite(parsed)) {
            return parsed;
        }
    }

    return 0;
}

function toStringOrFallback(value: unknown, fallback: string): string {
    return typeof value === "string" ? value : fallback;
}

export function createSpatialBinding(
    source: SpatialBindingSource
): MysticSpatialBindingContract {
    return {
        runtime: {
            status: source.runtime?.status ?? "UNKNOWN",
            health: toStringOrFallback(source.runtime?.health, "UNKNOWN"),
            services: toFiniteNumber(source.runtime?.services),
        },
        intelligence: {
            state: source.intelligence?.state ?? "DORMANT",
            confidence: source.intelligence?.confidence ?? 0,
            observations: source.intelligence?.observations ?? 0,
        },
        governance: {
            state: source.constitution?.state ?? "PENDING",
            evidence: toFiniteNumber(source.constitution?.evidence),
            approved: source.constitution?.approved ?? false,
        },
    };
}
