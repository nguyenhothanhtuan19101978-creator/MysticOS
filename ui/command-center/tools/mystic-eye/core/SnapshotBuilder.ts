 /**
 * Mystic Eye Snapshot Builder
 *
 * MXA-EYE-001.A.1
 */

import type {
    PerceptionSnapshot,
} from "./PerceptionSnapshot";

export class SnapshotBuilder {
    create(
        source: string,
        signals: unknown,
    ): PerceptionSnapshot {
        return {
            id: `eye-${Date.now()}`,
            source,
            observedAt: new Date().toISOString(),
            signals,
            status: "OBSERVED",
        };
    }
}