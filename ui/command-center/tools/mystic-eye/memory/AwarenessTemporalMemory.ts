/**
 * Mystic Eye Awareness Temporal Memory
 *
 * MXA-EYE-014.A.1
 *
 * Responsibility:
 * Store awareness evolution timeline.
 *
 * Authority:
 * PERCEPTION_ONLY
 */

import { AwarenessPatternEvolution } from "../adaptive/AwarenessPatternEvolution";
import { AwarenessTimeline } from "./AwarenessTimeline";

interface AwarenessHistoryEntry {
    readonly timestamp: string;
    readonly pattern: unknown;
}

export class AwarenessTemporalMemory {

    private history:
        AwarenessHistoryEntry[] = [];

    record(
        awareness:
            AwarenessPatternEvolution
    ): AwarenessTimeline {

        this.history.push({

            timestamp:
                new Date().toISOString(),

            pattern:
                awareness.pattern

        });

        return {

            source:
                "MYSTIC_EYE",

            type:
                "AWARENESS_TIMELINE",

            timeline:
                this.history,

            authority:
                "PERCEPTION_ONLY"
        };

    }

    getTimeline():
        AwarenessTimeline {

        return {

            source:
                "MYSTIC_EYE",

            type:
                "AWARENESS_TIMELINE",

            timeline:
                this.history,

            authority:
                "PERCEPTION_ONLY"
        };

    }

}