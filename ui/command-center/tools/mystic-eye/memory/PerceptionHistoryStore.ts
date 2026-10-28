/**
 * Mystic Eye Perception History Store
 *
 * MXA-EYE-008.A.1
 */

import {
    PerceptionHistory,
    PerceptionObservation,
} from "./PerceptionHistory";

export class PerceptionHistoryStore {

    private history:
        PerceptionHistory[] = [];

    save(
        observation: PerceptionObservation
    ): PerceptionHistory {

        const record:
            PerceptionHistory = {

            source:
                "MYSTIC_EYE",

            timestamp:
                new Date().toISOString(),

            observation,

            authority:
                "PERCEPTION_ONLY"

        };

        this.history.push(record);

        return record;

    }

    getHistory():
        PerceptionHistory[] {

        return this.history;

    }

}