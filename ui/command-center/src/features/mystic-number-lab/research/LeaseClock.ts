/** Parse only canonical UTC ISO timestamps for persisted lease operations. */
export function parseCanonicalLeaseTimestamp(value: string): number {
    if (typeof value !== "string") {
        throw new Error("Lease timestamp must be a canonical UTC ISO timestamp.");
    }
    const timestamp = Date.parse(value);
    if (!Number.isFinite(timestamp) || new Date(timestamp).toISOString() !== value) {
        throw new Error("Lease timestamp must be a canonical UTC ISO timestamp.");
    }
    return timestamp;
}

/** Reject a caller clock that moves behind the latest accepted store observation. */
export function assertNondecreasingLeaseTime(timestamp: number, lastObservedAt: number): void {
    if (timestamp < lastObservedAt) {
        throw new Error("Lease clock moved backwards; operation rejected to preserve fencing.");
    }
}
