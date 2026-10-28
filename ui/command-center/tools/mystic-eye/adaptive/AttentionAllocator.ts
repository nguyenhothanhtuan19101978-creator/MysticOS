 /**
 * Mystic Eye Attention Allocator
 *
 * MXA-EYE-010.A.2
 */

import {
    AttentionAllocation,
} from "./AttentionAllocation";

interface AttentionSignal {
    readonly health?: number;
    readonly anomaly?: boolean;
    readonly area?: string;
}

export class AttentionAllocator {
    allocate(
        signals: readonly AttentionSignal[],
    ): AttentionAllocation {
        const attention: Record<string, string> = {};

        for (
            const signal of signals
        ) {
            let priority = "NORMAL";

            if (
                signal.health !== undefined &&
                signal.health < 80
            ) {
                priority = "HIGH";
            }

            if (
                signal.anomaly === true
            ) {
                priority = "HIGH";
            }

            attention[
                signal.area ?? "UNKNOWN"
            ] = priority;
        }

        const result: AttentionAllocation = {
            source: "MYSTIC_EYE",
            type: "ATTENTION_ALLOCATION",
            attention,
            authority: "PERCEPTION_ONLY",
        };

        return result;
    }
}